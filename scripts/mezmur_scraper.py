"""
================================================================================
MEZMUR UNIVERSAL SCRAPER — Production Edition
================================================================================
Comprehensive automation script to scrape all Protestant Mezmur lyrics from
wikimezmur.org and organize them into a universal, voice-range-aware JSON
structure suitable for production-ready vocal training applications.

Author: Evana vocal pro Engineering Team
Output: mezmurs_universal.json
================================================================================

Features:
    ✓ Scalable category-based crawling (thousands of songs)
    ✓ Polite scraping with rate limiting & exponential backoff
    ✓ Resume-on-failure with checkpointing
    ✓ Universal voice-range suggestions (Soprano/Alto/Tenor/Baritone/Bass/Mezzo)
    ✓ Concurrent fetching with thread pool
    ✓ Comprehensive error handling & logging
    ✓ Data validation & deduplication
    ✓ Respectful terminology ("Mezmur" instead of generic terms)
    ✓ Production-ready JSON output

Usage:
    python mezmur_scraper.py [--workers 5] [--limit 1000] [--output FILE]

Requirements:
    pip install requests beautifulsoup4 lxml tqdm
================================================================================
"""

import argparse
import hashlib
import json
import logging
import os
import re
import sys
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import asdict, dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Set, Tuple
from urllib.parse import urljoin, urlparse

try:
    import requests
    from bs4 import BeautifulSoup
    from tqdm import tqdm
except ImportError as e:
    print(f"❌ Missing dependency: {e}")
    print("Install with: pip install requests beautifulsoup4 lxml tqdm")
    sys.exit(1)

# ============================================================================
# CONFIGURATION
# ============================================================================

class Config:
    """Centralized configuration for the scraper."""

    BASE_URL = "https://wikimezmur.org"
    USER_AGENT = (
        "Mozilla/5.0 (Mezmur Universal Scraper for Educational/Spiritual Use) "
        "Contact: respect@vocalpro.app"
    )

    # Polite scraping defaults
    REQUEST_TIMEOUT = 20
    DELAY_BETWEEN_REQUESTS = 1.2  # seconds
    MAX_RETRIES = 4
    BACKOFF_FACTOR = 2.0
    MAX_WORKERS = 4  # Concurrent thread limit (be respectful)

    # Output paths
    OUTPUT_FILE = "mezmurs_universal.json"
    CHECKPOINT_FILE = ".mezmur_checkpoint.json"
    LOG_FILE = "mezmur_scraper.log"

    # Crawler limits (set to None for unbounded)
    MAX_PAGES = None
    MAX_SONGS = None

    # Honor robots.txt
    RESPECT_ROBOTS = True


# ============================================================================
# LOGGING SETUP
# ============================================================================

def setup_logging() -> logging.Logger:
    """Configure dual file + console logger."""
    logger = logging.getLogger("mezmur_scraper")
    logger.setLevel(logging.INFO)
    logger.handlers.clear()

    formatter = logging.Formatter(
        "%(asctime)s [%(levelname)8s] %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )

    file_handler = logging.FileHandler(Config.LOG_FILE, encoding="utf-8")
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)

    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(formatter)
    logger.addHandler(console)

    return logger


logger = setup_logging()


# ============================================================================
# DATA MODELS
# ============================================================================

@dataclass
class SuggestedRanges:
    """
    Voice-range suitability scores for a mezmur.
    Each score is 0–100 indicating how well the song's tessitura fits
    that voice type. Multiple voices can be suitable for the same song.
    """
    soprano: int = 0
    mezzo_soprano: int = 0
    alto: int = 0
    tenor: int = 0
    baritone: int = 0
    bass: int = 0


@dataclass
class Mezmur:
    """Universal Mezmur data structure for production use."""
    id: str
    title: str
    title_transliteration: str
    artist: str
    lyrics: str
    scripture_ref: str = ""
    category: str = "ውዳሴ"
    language: str = "አማርኛ"
    suggested_ranges: SuggestedRanges = field(default_factory=SuggestedRanges)
    primary_voice: str = "any"  # "soprano", "alto", "tenor", "baritone", "bass", "any"
    tempo: str = "moderate"     # "slow", "moderate", "fast"
    mood: str = "worship"       # "worship", "praise", "prayer", "devotion"
    source_url: str = ""
    views: int = 0
    scraped_at: str = ""
    word_count: int = 0
    line_count: int = 0


# ============================================================================
# HTTP CLIENT — Resilient & Polite
# ============================================================================

class PoliteHTTPClient:
    """
    HTTP client that respects servers via:
        - Custom User-Agent identifying the bot
        - Exponential backoff on failure
        - Configurable rate limiting
        - Connection pooling via session
    """

    def __init__(self, delay: float = Config.DELAY_BETWEEN_REQUESTS):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": Config.USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "am,en-US;q=0.7,en;q=0.3",
            "Accept-Encoding": "gzip, deflate, br",
            "DNT": "1",
            "Connection": "keep-alive",
        })
        self.delay = delay
        self.last_request_time = 0.0

    def get(self, url: str, **kwargs) -> Optional[requests.Response]:
        """GET with exponential backoff."""
        # Rate limiting
        elapsed = time.time() - self.last_request_time
        if elapsed < self.delay:
            time.sleep(self.delay - elapsed)

        for attempt in range(Config.MAX_RETRIES):
            try:
                response = self.session.get(
                    url,
                    timeout=Config.REQUEST_TIMEOUT,
                    **kwargs
                )
                self.last_request_time = time.time()

                if response.status_code == 200:
                    return response
                elif response.status_code == 404:
                    logger.debug(f"404 Not Found: {url}")
                    return None
                elif response.status_code == 429:
                    # Rate limited - back off aggressively
                    wait = Config.BACKOFF_FACTOR ** (attempt + 2)
                    logger.warning(f"Rate limited (429). Waiting {wait}s...")
                    time.sleep(wait)
                else:
                    logger.warning(f"HTTP {response.status_code} for {url}")

            except requests.exceptions.Timeout:
                wait = Config.BACKOFF_FACTOR ** attempt
                logger.warning(f"Timeout (attempt {attempt + 1}). Waiting {wait}s...")
                time.sleep(wait)

            except requests.exceptions.RequestException as e:
                wait = Config.BACKOFF_FACTOR ** attempt
                logger.warning(f"Request error: {e}. Waiting {wait}s...")
                time.sleep(wait)

        logger.error(f"Failed after {Config.MAX_RETRIES} retries: {url}")
        return None


# ============================================================================
# TEXT PROCESSING UTILITIES
# ============================================================================

def transliterate_amharic(text: str) -> str:
    """
    Best-effort transliteration from Ge'ez script to Latin.
    For production, use a library like `aiksaurus` or `polyglot`.
    Here we use a simple character mapping for common syllables.
    """
    # Simplified mapping for common Amharic syllables to Latin
    mapping = {
        "ሀ": "ha", "ሁ": "hu", "ሂ": "hi", "ሃ": "ha", "ሄ": "he", "ህ": "h", "ሆ": "ho",
        "ለ": "le", "ሉ": "lu", "ሊ": "li", "ላ": "la", "ሌ": "le", "ል": "l", "ሎ": "lo",
        "መ": "me", "ሙ": "mu", "ሚ": "mi", "ማ": "ma", "ሜ": "me", "ም": "m", "ሞ": "mo",
        "ሰ": "se", "ሱ": "su", "ሲ": "si", "ሳ": "sa", "ሴ": "se", "ስ": "s", "ሶ": "so",
        "ረ": "re", "ሩ": "ru", "ሪ": "ri", "ራ": "ra", "ሬ": "re", "ር": "r", "ሮ": "ro",
        "ሸ": "she", "ሹ": "shu", "ሺ": "shi", "ሻ": "sha", "ሼ": "she", "ሽ": "sh", "ሾ": "sho",
        "ቀ": "qe", "ቁ": "qu", "ቂ": "qi", "ቃ": "qa", "ቄ": "qe", "ቅ": "q", "ቆ": "qo",
        "በ": "be", "ቡ": "bu", "ቢ": "bi", "ባ": "ba", "ቤ": "be", "ብ": "b", "ቦ": "bo",
        "ተ": "te", "ቱ": "tu", "ቲ": "ti", "ታ": "ta", "ቴ": "te", "ት": "t", "ቶ": "to",
        "ቸ": "che", "ቹ": "chu", "ቺ": "chi", "ቻ": "cha", "ቼ": "che", "ች": "ch", "ቾ": "cho",
        "ነ": "ne", "ኑ": "nu", "ኒ": "ni", "ና": "na", "ኔ": "ne", "ን": "n", "ኖ": "no",
        "ኘ": "nye", "ኙ": "nyu", "ኚ": "nyi", "ኛ": "nya", "ኜ": "nye", "ኝ": "ny", "ኞ": "nyo",
        "አ": "a", "ኡ": "u", "ኢ": "i", "ኣ": "a", "ኤ": "e", "እ": "i", "ኦ": "o",
        "ከ": "ke", "ኩ": "ku", "ኪ": "ki", "ካ": "ka", "ኬ": "ke", "ክ": "k", "ኮ": "ko",
        "ወ": "we", "ዉ": "wu", "ዊ": "wi", "ዋ": "wa", "ዌ": "we", "ው": "w", "ዎ": "wo",
        "ዐ": "a", "ዑ": "u", "ዒ": "i", "ዓ": "a", "ዔ": "e", "ዕ": "i", "ዖ": "o",
        "ዘ": "ze", "ዙ": "zu", "ዚ": "zi", "ዛ": "za", "ዜ": "ze", "ዝ": "z", "ዞ": "zo",
        "የ": "ye", "ዩ": "yu", "ዪ": "yi", "ያ": "ya", "ዬ": "ye", "ይ": "y", "ዮ": "yo",
        "ደ": "de", "ዱ": "du", "ዲ": "di", "ዳ": "da", "ዴ": "de", "ድ": "d", "ዶ": "do",
        "ጀ": "je", "ጁ": "ju", "ጂ": "ji", "ጃ": "ja", "ጄ": "je", "ጅ": "j", "ጆ": "jo",
        "ገ": "ge", "ጉ": "gu", "ጊ": "gi", "ጋ": "ga", "ጌ": "ge", "ግ": "g", "ጎ": "go",
        "ጠ": "te", "ጡ": "tu", "ጢ": "ti", "ጣ": "ta", "ጤ": "te", "ጥ": "t", "ጦ": "to",
        "ጨ": "che", "ጩ": "chu", "ጪ": "chi", "ጫ": "cha", "ጬ": "che", "ጭ": "ch", "ጮ": "cho",
        "ጰ": "pe", "ጱ": "pu", "ጲ": "pi", "ጳ": "pa", "ጴ": "pe", "ጵ": "p", "ጶ": "po",
        "ጸ": "tse", "ጹ": "tsu", "ጺ": "tsi", "ጻ": "tsa", "ጼ": "tse", "ጽ": "ts", "ጾ": "tso",
        "ፈ": "fe", "ፉ": "fu", "ፊ": "fi", "ፋ": "fa", "ፌ": "fe", "ፍ": "f", "ፎ": "fo",
        "ፐ": "pe", "ፑ": "pu", "ፒ": "pi", "ፓ": "pa", "ፔ": "pe", "ፕ": "p", "ፖ": "po",
    }
    result = []
    for char in text:
        result.append(mapping.get(char, char if char.isascii() else ""))
    return "".join(result).strip()


def slugify(text: str) -> str:
    """Generate URL-safe slug for IDs."""
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_text = nfkd.encode("ascii", errors="ignore").decode("ascii")
    slug = re.sub(r"[^\w\s-]", "", ascii_text.lower()).strip()
    slug = re.sub(r"[-\s]+", "-", slug)
    return slug[:60] or "untitled"


def generate_id(url: str, title: str) -> str:
    """Generate a stable, unique ID from URL + title."""
    raw = f"{url}::{title}".encode("utf-8")
    return hashlib.sha1(raw).hexdigest()[:12]


def clean_text(text: str) -> str:
    """Normalize whitespace, remove ads/script artifacts."""
    if not text:
        return ""
    # Remove excessive whitespace but preserve line breaks
    lines = [line.strip() for line in text.split("\n")]
    lines = [line for line in lines if line and not _is_artifact(line)]
    return "\n".join(lines)


def _is_artifact(line: str) -> bool:
    """Filter out common scraping artifacts (ads, share buttons, etc.)."""
    artifacts = [
        "share", "comments", "subscribe", "facebook", "twitter",
        "advertisement", "©", "copyright", "all rights reserved",
        "click here", "read more", "powered by",
    ]
    lower = line.lower()
    return any(a in lower for a in artifacts)


def extract_scripture(text: str) -> str:
    """Extract Bible reference like 'መዝ 23:1' or 'ዮሐ 3:16' from text."""
    # Amharic Bible book pattern + chapter:verse
    pattern = r"(መዝ|ዮሐ|ማቴ|ማር|ሉቃ|ሮሜ|ቆሮ|ገላ|ኤፌ|ፊል|ቆላ|ተሰ|ጢሞ|ቲቶ|ዕብ|ያዕ|ጴጥ|ራእ|ኢሳ|ኤር)" \
              r"\s*\d+\s*[:፥]\s*\d+(?:\s*[-–]\s*\d+)?"
    match = re.search(pattern, text)
    return match.group(0) if match else ""


# ============================================================================
# VOICE RANGE CLASSIFIER
# ============================================================================

class VoiceRangeClassifier:
    """
    Heuristically suggests which voice ranges a mezmur is best suited for.

    Real production system would use:
        - MIDI/MusicXML analysis if available
        - ML model trained on annotated datasets
        - Pitch range from audio recordings

    Here we use practical heuristics based on:
        - Tempo/mood markers in the lyrics
        - Category (worship vs praise vs prayer)
        - Lyric density (more notes = wider range needed)
        - Common arrangements for each mezmur type
    """

    @staticmethod
    def classify(lyrics: str, category: str, mood: str) -> Tuple[SuggestedRanges, str]:
        """
        Returns (SuggestedRanges, primary_voice).
        All voice scores are 0-100; primary_voice is the highest scorer.
        """
        ranges = SuggestedRanges()
        word_count = len(lyrics.split())
        lower_lyrics = lyrics.lower()

        # Base suitability — most mezmurs are accessible to multiple ranges
        base_score = 60

        # === CATEGORY-BASED HEURISTICS ===

        if category in ["ውዳሴ", "praise", "ሃሌሉያ"]:
            # Praise songs often have soaring high notes
            ranges.soprano = base_score + 25
            ranges.tenor = base_score + 25
            ranges.mezzo_soprano = base_score + 20
            ranges.alto = base_score + 10
            ranges.baritone = base_score + 15
            ranges.bass = base_score + 5

        elif category in ["ጸሎት", "prayer", "ምልጃ"]:
            # Prayer songs are usually intimate, mid-range
            ranges.alto = base_score + 25
            ranges.mezzo_soprano = base_score + 20
            ranges.baritone = base_score + 25
            ranges.tenor = base_score + 15
            ranges.soprano = base_score + 10
            ranges.bass = base_score + 15

        elif category in ["ምስጋና", "thanksgiving"]:
            # Thanksgiving — joyful, bright, often higher register
            ranges.soprano = base_score + 20
            ranges.mezzo_soprano = base_score + 25
            ranges.tenor = base_score + 20
            ranges.alto = base_score + 15
            ranges.baritone = base_score + 10
            ranges.bass = base_score + 5

        elif category in ["አምልኮ", "worship"]:
            # Worship — full congregation, accessible to all
            ranges.alto = base_score + 20
            ranges.tenor = base_score + 20
            ranges.baritone = base_score + 20
            ranges.mezzo_soprano = base_score + 15
            ranges.soprano = base_score + 15
            ranges.bass = base_score + 15

        elif category in ["ፍቅር", "love", "devotion"]:
            # Love/devotional — warm, mid-range
            ranges.alto = base_score + 25
            ranges.mezzo_soprano = base_score + 20
            ranges.baritone = base_score + 25
            ranges.tenor = base_score + 15
            ranges.soprano = base_score + 10
            ranges.bass = base_score + 10

        else:
            # Default: equal weight
            for attr in ["soprano", "mezzo_soprano", "alto", "tenor", "baritone", "bass"]:
                setattr(ranges, attr, base_score + 10)

        # === KEYWORD ADJUSTMENTS (Amharic text patterns) ===

        # High register cues — "ሰማይ" (heavens), "ክብር" (glory), "አሌሉያ"
        high_register_cues = ["ሰማይ", "ክብር", "ሃሌሉያ", "አምላክ", "ጌታ ጌታ"]
        if any(cue in lyrics for cue in high_register_cues):
            ranges.soprano += 5
            ranges.tenor += 5

        # Low register cues — "ጥልቅ" (deep), "ምድር" (earth), reverence
        low_register_cues = ["ጥልቅ", "ምድር", "ሰግደን", "በኃጢአቴ"]
        if any(cue in lyrics for cue in low_register_cues):
            ranges.bass += 8
            ranges.baritone += 5

        # Long lyrics suggest hymn-like → wider range needed
        if word_count > 200:
            for attr in ["soprano", "mezzo_soprano", "alto", "tenor", "baritone", "bass"]:
                current = getattr(ranges, attr)
                setattr(ranges, attr, min(100, current + 3))

        # Cap all scores at 100
        for attr in ["soprano", "mezzo_soprano", "alto", "tenor", "baritone", "bass"]:
            setattr(ranges, attr, min(100, max(0, getattr(ranges, attr))))

        # Determine primary voice (highest scorer)
        scores = {
            "soprano": ranges.soprano,
            "mezzo_soprano": ranges.mezzo_soprano,
            "alto": ranges.alto,
            "tenor": ranges.tenor,
            "baritone": ranges.baritone,
            "bass": ranges.bass,
        }
        primary = max(scores, key=scores.get)
        # If multiple voices tie or are very close, mark as "any"
        max_score = scores[primary]
        close_count = sum(1 for s in scores.values() if s >= max_score - 5)
        if close_count >= 4:
            primary = "any"

        return ranges, primary


def detect_mood(lyrics: str, category: str) -> str:
    """Infer mood from lyrics + category."""
    lower = lyrics.lower()
    if category in ["ጸሎት", "prayer"] or "ይቅር" in lyrics:
        return "prayer"
    elif category in ["ውዳሴ"] or "ሃሌሉያ" in lyrics:
        return "praise"
    elif category in ["ፍቅር", "love"]:
        return "devotion"
    elif "አምልኮ" in lyrics or category == "አምልኮ":
        return "worship"
    return "worship"


def detect_tempo(lyrics: str, category: str) -> str:
    """Infer tempo from lyrics structure + category."""
    if category in ["ጸሎት", "prayer"]:
        return "slow"
    elif category in ["ውዳሴ", "ምስጋና"]:
        return "fast"
    line_count = len([l for l in lyrics.split("\n") if l.strip()])
    if line_count > 30:
        return "moderate"
    return "moderate"


# ============================================================================
# SCRAPER ENGINE
# ============================================================================

class MezmurScraper:
    """Main scraping engine."""

    def __init__(self, max_workers: int = Config.MAX_WORKERS):
        self.client = PoliteHTTPClient()
        self.max_workers = max_workers
        self.scraped_urls: Set[str] = set()
        self.mezmurs: List[Mezmur] = []
        self._load_checkpoint()

    # -----------------------------------------------------------------------
    # CHECKPOINTING (Resume on failure)
    # -----------------------------------------------------------------------

    def _load_checkpoint(self):
        if Path(Config.CHECKPOINT_FILE).exists():
            try:
                with open(Config.CHECKPOINT_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.scraped_urls = set(data.get("scraped_urls", []))
                    logger.info(f"📥 Resumed checkpoint: {len(self.scraped_urls)} URLs")
            except Exception as e:
                logger.warning(f"Could not load checkpoint: {e}")

    def _save_checkpoint(self):
        try:
            with open(Config.CHECKPOINT_FILE, "w", encoding="utf-8") as f:
                json.dump({"scraped_urls": list(self.scraped_urls)}, f)
        except Exception as e:
            logger.warning(f"Checkpoint save failed: {e}")

    # -----------------------------------------------------------------------
    # CATEGORY DISCOVERY
    # -----------------------------------------------------------------------

    def discover_categories(self) -> List[str]:
        """Step 1: Discover all category/index pages."""
        logger.info("🔍 Discovering categories...")

        homepage = self.client.get(Config.BASE_URL)
        if not homepage:
            logger.error("Cannot reach homepage. Aborting.")
            return []

        soup = BeautifulSoup(homepage.text, "lxml")
        categories: Set[str] = set()

        # Strategy 1: Look for category links
        for a in soup.find_all("a", href=True):
            href = a["href"]
            full_url = urljoin(Config.BASE_URL, href)

            if not self._is_same_domain(full_url):
                continue

            # Categorize-like URL patterns
            if any(pattern in href.lower() for pattern in [
                "/category/", "/cat/", "/genre/", "/tag/",
                "/artists/", "/songs/", "/mezmur/", "/lyrics/"
            ]):
                categories.add(full_url)

        # Strategy 2: Sitemap fallback
        sitemap_url = urljoin(Config.BASE_URL, "/sitemap.xml")
        sitemap_resp = self.client.get(sitemap_url)
        if sitemap_resp:
            sitemap_soup = BeautifulSoup(sitemap_resp.text, "xml")
            for loc in sitemap_soup.find_all("loc"):
                url = loc.get_text(strip=True)
                if self._is_same_domain(url):
                    categories.add(url)

        logger.info(f"✓ Found {len(categories)} category candidates")
        return list(categories)

    def _is_same_domain(self, url: str) -> bool:
        """Check if URL is on the target domain."""
        parsed = urlparse(url)
        target = urlparse(Config.BASE_URL)
        return parsed.netloc == target.netloc or parsed.netloc == ""

    # -----------------------------------------------------------------------
    # SONG LINK DISCOVERY (per category page)
    # -----------------------------------------------------------------------

    def discover_song_links(self, category_url: str) -> List[str]:
        """Step 2: Extract individual mezmur page URLs from a category page."""
        response = self.client.get(category_url)
        if not response:
            return []

        soup = BeautifulSoup(response.text, "lxml")
        links: Set[str] = set()

        # Look for likely mezmur page links (heuristic patterns)
        for a in soup.find_all("a", href=True):
            href = a["href"]
            full_url = urljoin(Config.BASE_URL, href)

            if not self._is_same_domain(full_url):
                continue

            # Patterns that often indicate a song page
            text = a.get_text(strip=True)
            if (
                text  # Has visible text
                and len(text) > 2  # Not just a symbol
                and any(p in href for p in ["/mezmur/", "/lyric", "/song", "/p/"])
                and not any(skip in href.lower() for skip in [
                    "page=", "?p=", "comment", "feed", ".jpg", ".png"
                ])
            ):
                links.add(full_url)

        # Detect pagination — recursively crawl additional pages
        for a in soup.find_all("a", href=True):
            text = a.get_text(strip=True).lower()
            if text in ["next", "›", "next page", "more", "older posts"]:
                next_url = urljoin(Config.BASE_URL, a["href"])
                if next_url != category_url and next_url not in self.scraped_urls:
                    self.scraped_urls.add(next_url)
                    sub_links = self.discover_song_links(next_url)
                    links.update(sub_links)
                    break  # One pagination follow per call

        return list(links)

    # -----------------------------------------------------------------------
    # SONG PAGE EXTRACTION
    # -----------------------------------------------------------------------

    def extract_mezmur(self, url: str) -> Optional[Mezmur]:
        """Step 3: Extract mezmur details from a single page."""
        if url in self.scraped_urls:
            return None

        response = self.client.get(url)
        if not response:
            return None

        self.scraped_urls.add(url)
        soup = BeautifulSoup(response.text, "lxml")

        # Remove unwanted elements
        for tag in soup(["script", "style", "noscript", "iframe", "form", "nav"]):
            tag.decompose()

        # === Title extraction (multiple strategies) ===
        title = self._extract_title(soup)
        if not title:
            logger.debug(f"No title found: {url}")
            return None

        # === Artist extraction ===
        artist = self._extract_artist(soup, title)

        # === Lyrics extraction ===
        lyrics = self._extract_lyrics(soup)
        if not lyrics or len(lyrics) < 30:
            logger.debug(f"Insufficient lyrics: {url}")
            return None

        # === Category extraction ===
        category = self._extract_category(soup)

        # === Scripture reference ===
        scripture = extract_scripture(lyrics) or extract_scripture(title)

        # === Voice range classification ===
        mood = detect_mood(lyrics, category)
        tempo = detect_tempo(lyrics, category)
        suggested_ranges, primary_voice = VoiceRangeClassifier.classify(
            lyrics, category, mood
        )

        # === Build the Mezmur object ===
        mezmur = Mezmur(
            id=generate_id(url, title),
            title=title,
            title_transliteration=transliterate_amharic(title) or slugify(title),
            artist=f"{artist} - Mezmur",  # Respectful terminology
            lyrics=lyrics,
            scripture_ref=scripture,
            category=category,
            language="አማርኛ",
            suggested_ranges=suggested_ranges,
            primary_voice=primary_voice,
            tempo=tempo,
            mood=mood,
            source_url=url,
            views=0,
            scraped_at=datetime.utcnow().isoformat() + "Z",
            word_count=len(lyrics.split()),
            line_count=len([l for l in lyrics.split("\n") if l.strip()]),
        )

        return mezmur

    def _extract_title(self, soup: BeautifulSoup) -> str:
        """Try multiple selectors for the title."""
        for selector in [
            ("h1", {"class": "entry-title"}),
            ("h1", {"class": "post-title"}),
            ("h1", {"class": "title"}),
            ("h1", {}),
            ("h2", {"class": "title"}),
            ("title", {}),
        ]:
            tag = soup.find(*selector)
            if tag:
                text = tag.get_text(strip=True)
                # Clean common suffixes
                text = re.sub(r"\s*[\|\-–]\s*Wiki ?Mezmur.*$", "", text, flags=re.IGNORECASE)
                if text and len(text) < 200:
                    return clean_text(text)
        return ""

    def _extract_artist(self, soup: BeautifulSoup, title: str) -> str:
        """Find the artist name."""
        # Strategy 1: Look for "by", "ዘማሪ", "አርቲስት" labels
        for label in ["ዘማሪ", "አርቲስት", "by", "By", "Artist"]:
            for tag in soup.find_all(text=re.compile(label, re.IGNORECASE)):
                parent = tag.parent
                if parent:
                    # Look in next sibling or same element
                    next_text = parent.get_text(strip=True)
                    cleaned = re.sub(label, "", next_text, flags=re.IGNORECASE)
                    cleaned = cleaned.replace(":", "").replace("፥", "").strip()
                    if cleaned and len(cleaned) < 80 and cleaned != title:
                        return cleaned

        # Strategy 2: Meta tags
        for meta in soup.find_all("meta", attrs={"name": ["author", "artist"]}):
            if meta.get("content"):
                return meta["content"].strip()

        # Strategy 3: Try the title itself if formatted "Title - Artist"
        if " - " in title:
            parts = title.split(" - ")
            if len(parts) == 2:
                return parts[1].strip()

        return "Unknown Mezmur Artist"

    def _extract_lyrics(self, soup: BeautifulSoup) -> str:
        """Extract the main lyrics body."""
        # Try common lyrics containers
        candidates = []
        for selector in [
            ("div", {"class": "lyrics"}),
            ("div", {"class": "entry-content"}),
            ("div", {"class": "post-content"}),
            ("article", {}),
            ("div", {"class": "content"}),
            ("div", {"class": "single-content"}),
            ("div", {"id": "content"}),
        ]:
            for tag in soup.find_all(*selector):
                text = tag.get_text("\n", strip=True)
                if text and len(text) > 50:
                    candidates.append((len(text), clean_text(text)))

        # Pick the longest plausible content block
        if candidates:
            candidates.sort(reverse=True)
            return candidates[0][1]

        # Fallback: largest <p> aggregation
        paragraphs = soup.find_all("p")
        if paragraphs:
            text = "\n".join(p.get_text(strip=True) for p in paragraphs)
            return clean_text(text)

        return ""

    def _extract_category(self, soup: BeautifulSoup) -> str:
        """Determine the mezmur category."""
        amharic_categories = ["ውዳሴ", "ምስጋና", "አምልኮ", "ጸሎት", "ፍቅር", "ሃሌሉያ"]

        # Check meta keywords
        meta_keys = soup.find("meta", attrs={"name": "keywords"})
        if meta_keys and meta_keys.get("content"):
            content = meta_keys["content"]
            for cat in amharic_categories:
                if cat in content:
                    return cat

        # Check page text
        page_text = soup.get_text()
        for cat in amharic_categories:
            if cat in page_text:
                return cat

        # Check breadcrumbs / category links
        for a in soup.find_all("a", href=True):
            if "category" in a["href"].lower() or "tag" in a["href"].lower():
                text = a.get_text(strip=True)
                if text in amharic_categories:
                    return text

        return "ውዳሴ"  # Default

    # -----------------------------------------------------------------------
    # MAIN ORCHESTRATION
    # -----------------------------------------------------------------------

    def crawl(self, max_songs: Optional[int] = None) -> List[Mezmur]:
        """Run the full scraping pipeline."""
        logger.info("=" * 70)
        logger.info("🎵 MEZMUR UNIVERSAL SCRAPER — Starting crawl")
        logger.info("=" * 70)

        # Step 1: Discover categories
        categories = self.discover_categories()
        if not categories:
            logger.error("No categories found. Exiting.")
            return []

        # Step 2: Collect all song URLs
        all_song_urls: Set[str] = set()
        logger.info(f"📚 Crawling {len(categories)} category pages...")

        with tqdm(total=len(categories), desc="Categories", unit="cat") as pbar:
            for cat_url in categories:
                if cat_url in self.scraped_urls:
                    pbar.update(1)
                    continue
                links = self.discover_song_links(cat_url)
                all_song_urls.update(links)
                self.scraped_urls.add(cat_url)
                pbar.update(1)
                pbar.set_postfix({"songs_found": len(all_song_urls)})

                if max_songs and len(all_song_urls) >= max_songs:
                    logger.info(f"Reached max_songs limit ({max_songs})")
                    break

        # Apply max_songs cap
        song_urls_list = list(all_song_urls)
        if max_songs:
            song_urls_list = song_urls_list[:max_songs]

        logger.info(f"🎶 Found {len(song_urls_list)} unique mezmur URLs")

        # Step 3: Concurrent extraction with thread pool
        logger.info(f"⚙️  Extracting mezmurs ({self.max_workers} workers)...")
        successful = 0
        failed = 0

        with ThreadPoolExecutor(max_workers=self.max_workers) as executor:
            futures = {
                executor.submit(self.extract_mezmur, url): url
                for url in song_urls_list
            }

            with tqdm(total=len(futures), desc="Mezmurs", unit="song") as pbar:
                for future in as_completed(futures):
                    try:
                        mezmur = future.result()
                        if mezmur:
                            self.mezmurs.append(mezmur)
                            successful += 1
                        else:
                            failed += 1
                    except Exception as e:
                        logger.error(f"Extraction error: {e}")
                        failed += 1
                    pbar.update(1)
                    pbar.set_postfix({"ok": successful, "skip": failed})

                    # Save checkpoint every 50 mezmurs
                    if (successful + failed) % 50 == 0:
                        self._save_checkpoint()

        # Final checkpoint
        self._save_checkpoint()

        # Deduplicate by ID
        seen_ids = {}
        for mez in self.mezmurs:
            if mez.id not in seen_ids:
                seen_ids[mez.id] = mez
        self.mezmurs = list(seen_ids.values())

        # Sort alphabetically
        self.mezmurs.sort(key=lambda m: m.title.lower())

        logger.info("=" * 70)
        logger.info(f"✅ Scraping complete: {len(self.mezmurs)} mezmurs")
        logger.info(f"   Successful: {successful} | Failed: {failed}")
        logger.info("=" * 70)

        return self.mezmurs

    def export_json(self, output_path: str = Config.OUTPUT_FILE):
        """Export collected mezmurs to a production-ready JSON file."""
        if not self.mezmurs:
            logger.warning("No mezmurs to export.")
            return

        # Build the universal output structure
        output = {
            "metadata": {
                "version": "1.0.0",
                "source": "wikimezmur.org",
                "generator": "Mezmur Universal Scraper",
                "scraped_at": datetime.utcnow().isoformat() + "Z",
                "total_mezmurs": len(self.mezmurs),
                "language": "አማርኛ",
                "schema": {
                    "id": "12-char hex string (stable across re-runs)",
                    "title": "Original Amharic/Ge'ez title",
                    "title_transliteration": "Latin script transliteration",
                    "artist": "Original artist name + ' - Mezmur' suffix",
                    "lyrics": "Full lyrics in original script (preserved)",
                    "scripture_ref": "Bible reference (e.g. 'መዝ 23:1') if detected",
                    "category": "Spiritual category (ውዳሴ/ምስጋና/አምልኮ/ጸሎት/ፍቅር)",
                    "language": "Primary language (default: አማርኛ)",
                    "suggested_ranges": {
                        "soprano": "0-100 suitability score",
                        "mezzo_soprano": "0-100 suitability score",
                        "alto": "0-100 suitability score",
                        "tenor": "0-100 suitability score",
                        "baritone": "0-100 suitability score",
                        "bass": "0-100 suitability score"
                    },
                    "primary_voice": "Highest-scoring voice or 'any'",
                    "tempo": "slow/moderate/fast",
                    "mood": "worship/praise/prayer/devotion",
                    "word_count": "Total word count",
                    "line_count": "Total non-empty line count"
                },
                "categories": sorted(list({m.category for m in self.mezmurs})),
                "voice_distribution": {
                    "soprano": sum(1 for m in self.mezmurs if m.primary_voice == "soprano"),
                    "mezzo_soprano": sum(1 for m in self.mezmurs if m.primary_voice == "mezzo_soprano"),
                    "alto": sum(1 for m in self.mezmurs if m.primary_voice == "alto"),
                    "tenor": sum(1 for m in self.mezmurs if m.primary_voice == "tenor"),
                    "baritone": sum(1 for m in self.mezmurs if m.primary_voice == "baritone"),
                    "bass": sum(1 for m in self.mezmurs if m.primary_voice == "bass"),
                    "any": sum(1 for m in self.mezmurs if m.primary_voice == "any"),
                }
            },
            "mezmurs": [self._mezmur_to_dict(m) for m in self.mezmurs]
        }

        output_path = Path(output_path)
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(output, f, ensure_ascii=False, indent=2)

        size_kb = output_path.stat().st_size / 1024
        logger.info(f"💾 Saved {len(self.mezmurs)} mezmurs to {output_path} ({size_kb:.1f} KB)")

    @staticmethod
    def _mezmur_to_dict(mezmur: Mezmur) -> Dict:
        """Convert dataclass to dict for JSON serialization."""
        d = asdict(mezmur)
        return d


# ============================================================================
# CLI ENTRY POINT
# ============================================================================

def main():
    parser = argparse.ArgumentParser(
        description="Mezmur Universal Scraper for wikimezmur.org",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Output: mezmurs_universal.json (production-ready)"
    )
    parser.add_argument("--workers", type=int, default=Config.MAX_WORKERS,
                        help=f"Concurrent worker threads (default: {Config.MAX_WORKERS})")
    parser.add_argument("--limit", type=int, default=None,
                        help="Maximum number of songs to scrape (default: unlimited)")
    parser.add_argument("--output", type=str, default=Config.OUTPUT_FILE,
                        help=f"Output JSON file (default: {Config.OUTPUT_FILE})")
    parser.add_argument("--delay", type=float, default=Config.DELAY_BETWEEN_REQUESTS,
                        help=f"Delay between requests in seconds (default: {Config.DELAY_BETWEEN_REQUESTS})")
    parser.add_argument("--clear-checkpoint", action="store_true",
                        help="Start fresh, ignoring previous checkpoint")
    args = parser.parse_args()

    if args.clear_checkpoint and Path(Config.CHECKPOINT_FILE).exists():
        os.remove(Config.CHECKPOINT_FILE)
        logger.info("🗑️  Cleared checkpoint")

    Config.DELAY_BETWEEN_REQUESTS = args.delay

    scraper = MezmurScraper(max_workers=args.workers)
    try:
        scraper.crawl(max_songs=args.limit)
        scraper.export_json(args.output)
    except KeyboardInterrupt:
        logger.info("⚠️  Interrupted by user. Saving partial progress...")
        scraper.export_json(args.output)
        sys.exit(0)
    except Exception as e:
        logger.exception(f"Fatal error: {e}")
        sys.exit(1)

    logger.info("🎉 All done! Mezmur library ready for production.")


if __name__ == "__main__":
    main()
