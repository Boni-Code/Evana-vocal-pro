#!/usr/bin/env python3
"""
================================================================================
          WIKIMEZMUR.ORG ROBUST ENTERPRISE SCRAPER & CRAWLER
================================================================================
A highly optimized, resilient, and polite recursive crawler designed as an 
expert-level data engineering solution to extract Protestant Mezmur lyrics from 
wikimezmur.org (MediaWiki-based architecture).

Target output: src/data/mezmurs_universal.json
================================================================================
"""

import os
import re
import sys
import json
import time
import logging
import hashlib
from typing import Dict, List, Set, Tuple, Optional
from urllib.parse import urljoin, urlparse, unquote
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor, as_completed

# Try imports with graceful fallback recommendations
try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    print("❌ Missing required libraries. Please run: pip install requests beautifulsoup4 lxml")
    sys.exit(1)

# ============================================================================
# 1. LOGGING & CONTEXT CONFIGURATION
# ============================================================================
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("mezmur_scraper_run.log", encoding="utf-8")
    ]
)
logger = logging.getLogger("MezmurDataEngineer")

class ScraperConfig:
    BASE_URL = "https://wikimezmur.org"
    USER_AGENT = "evana-vocal-pro-Scraper/2.0 (Contact: data-engineer@vocalpro.app; Spiritual/Educational Use)"
    
    # Polite throttling (crucial for wikimezmur.org's cloud defenses)
    REQUEST_DELAY = 1.0  # seconds between hits
    REQUEST_TIMEOUT = 15  # seconds
    MAX_RETRIES = 3
    BACKOFF_FACTOR = 2.0
    
    # Concurrency control (respectful load)
    MAX_WORKERS = 4
    
    # Save target coordinates
    DEFAULT_OUTPUT = os.path.join("src", "data", "mezmurs_universal.json")
    CHECKPOINT_FILE = ".mezmur_crawler_state.json"


# ============================================================================
# 2. INTELLECTUAL VOICE CLASSIFICATION METADATA (UNIVERSAL SCHEMAS)
# ============================================================================
class VocalClassifier:
    """
    Intelligently analyzes Ge'ez / Amharic lyric content and categorizes
    it into standard human voice type classifications (suggested_voice_type).
    """
    @staticmethod
    def classify_mezmur_vocal_ranges(lyrics: str, title: str) -> List[str]:
        voice_types = []
        combined_text = (lyrics + " " + title).lower()
        
        # High Register Indicators (Ringing/Soaring terms)
        # e.g., "ሰማይ" (sky), "ክብር" (glory), "እልልታ" (rejoice), "ሃሌሉያ" (hallelujah)
        high_register_signals = ["ሰማይ", "ክብር", "እልል", "ሃሌሉያ", "ዙፋን", "ከፍታ"]
        # Low Register Indicators (Warm, rich, deep terms)
        # e.g., "ጥልቅ" (deep), "ምድር" (earth), "ስግደት" (prostration), "ጸሎት" (prayer)
        low_register_signals = ["ጥልቅ", "ምድር", "ሰግድ", "ጸሎት", "ይቅር", "ነፍሴ"]

        has_high = any(sig in combined_text for sig in high_register_signals)
        has_low = any(sig in combined_text for sig in low_register_signals)
        
        # Heuristics based on vocal range overlap:
        if has_high:
            voice_types.append("Soprano")
            voice_types.append("Tenor")
        if has_low:
            voice_types.append("Alto")
            voice_types.append("Baritone")
            voice_types.append("Bass")
            
        # Add Mezzo-Soprano as a highly versatile middle ground
        if len(voice_types) <= 1 or ("ፍቅር" in combined_text or "ምስጋና" in combined_text):
            voice_types.append("Mezzo-Soprano")
            if "Baritone" not in voice_types:
                voice_types.append("Baritone")
                
        # Deduplicate and sort
        return sorted(list(set(voice_types)))


# ============================================================================
# 3. POLITE NETWORK CLIENT WITH RETRIES & TIMEOUTS
# ============================================================================
class PoliteHTTPClient:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": ScraperConfig.USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "am,en-US;q=0.8,en;q=0.6"
        })
        self.last_request_time = 0.0

    def fetch(self, url: str) -> Optional[str]:
        # Enforce rate-limiting delay
        elapsed = time.time() - self.last_request_time
        if elapsed < ScraperConfig.REQUEST_DELAY:
            time.sleep(ScraperConfig.REQUEST_DELAY - elapsed)
            
        for attempt in range(ScraperConfig.MAX_RETRIES):
            try:
                self.last_request_time = time.time()
                response = self.session.get(url, timeout=ScraperConfig.REQUEST_TIMEOUT)
                
                if response.status_code == 200:
                    return response.text
                elif response.status_code == 429:
                    wait_time = ScraperConfig.BACKOFF_FACTOR ** (attempt + 2)
                    logger.warning(f"⚠️ Rate limited (429). Retrying in {wait_time}s for {url}")
                    time.sleep(wait_time)
                elif response.status_code == 404:
                    logger.debug(f"404 Not Found: {url}")
                    return None
                else:
                    logger.warning(f"HTTP {response.status_code} for URL: {url}")
                    
            except requests.RequestException as e:
                wait_time = ScraperConfig.BACKOFF_FACTOR ** attempt
                logger.warning(f"Connection issue: {e}. Retrying in {wait_time}s...")
                time.sleep(wait_time)
                
        logger.error(f"❌ Failed to download {url} after {ScraperConfig.MAX_RETRIES} attempts.")
        return None


# ============================================================================
# 4. RECURSIVE MEDIAWIKI SCRAPER & DATA CLEANER
# ============================================================================
class MezmurScraper:
    def __init__(self, output_path: str = ScraperConfig.DEFAULT_OUTPUT):
        self.client = PoliteHTTPClient()
        self.output_path = output_path
        self.crawled_urls: Set[str] = set()
        self.mezmurs_db: List[Dict] = []
        self._load_crawler_state()

    def _load_crawler_state(self):
        """Loads partial scrapings/states if interrupted."""
        if os.path.exists(ScraperConfig.CHECKPOINT_FILE):
            try:
                with open(ScraperConfig.CHECKPOINT_FILE, "r", encoding="utf-8") as f:
                    state = json.load(f)
                    self.crawled_urls = set(state.get("crawled_urls", []))
                    self.mezmurs_db = state.get("mezmurs_db", [])
                    logger.info(f"📥 Restored state: {len(self.crawled_urls)} URLs and {len(self.mezmurs_db)} parsed Mezmurs.")
            except Exception as e:
                logger.warning(f"Could not load checkpoint state: {e}. Starting fresh.")

    def _save_crawler_state(self):
        """Saves current crawling state for safety."""
        try:
            with open(ScraperConfig.CHECKPOINT_FILE, "w", encoding="utf-8") as f:
                json.dump({
                    "crawled_urls": list(self.crawled_urls),
                    "mezmurs_db": self.mezmurs_db
                }, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.warning(f"Failed to save state checkpoint: {e}")

    def discover_mezmur_links(self) -> Set[str]:
        """
        Discovers all individual Mezmur lyrics links by scanning MediaWiki categories
        such as 'Artists', 'Genres', and Alphabetical indexes.
        """
        logger.info("🕵️ Initiating recursive Category & Artist index sweep...")
        target_categories = [
            "/wiki/Category:Artists",
            "/wiki/Category:Genres",
            "/wiki/Category:Albums",
            "/wiki/Special:AllPages"
        ]
        
        discovered_mezmur_urls: Set[str] = set()
        visited_index_pages: Set[str] = set()
        
        for cat in target_categories:
            cat_url = urljoin(ScraperConfig.BASE_URL, cat)
            self._crawl_category_index(cat_url, discovered_mezmur_urls, visited_index_pages)
            
        logger.info(f"✨ Sweep complete! Discovered {len(discovered_mezmur_urls)} total Mezmur candidates.")
        return discovered_mezmur_urls

    def _crawl_category_index(self, url: str, song_set: Set[str], visited_set: Set[str]):
        if url in visited_set or len(song_set) >= 500:  # Safety cap for memory/demo limits
            return
        visited_set.add(url)
        
        html = self.client.fetch(url)
        if not html:
            return
            
        soup = BeautifulSoup(html, "lxml")
        
        # 1. Find all links that look like individual Mezmurs
        for a in soup.find_all("a", href=True):
            href = a["href"]
            text = a.get_text(strip=True)
            
            # Filter out utility links, keep clean wiki links
            if href.startswith("/wiki/") and not any(skip in href for skip in [
                "Category:", "Special:", "File:", "Help:", "Talk:", "Main_Page", "Wikimezmur:"
            ]):
                full_song_url = urljoin(ScraperConfig.BASE_URL, href)
                if full_song_url not in self.crawled_urls:
                    song_set.add(full_song_url)
                    
        # 2. Recursively crawl sub-categories and pagination
        for a in soup.find_all("a", href=True):
            href = a["href"]
            if href.startswith("/wiki/Category:") or "pagefrom=" in href.lower():
                next_page_url = urljoin(ScraperConfig.BASE_URL, href)
                if next_page_url not in visited_set:
                    logger.info(f"🔗 Traversing nested Category Index: {unquote(href)}")
                    self._crawl_category_index(next_page_url, song_set, visited_set)

    def extract_mezmur_details(self, url: str) -> Optional[Dict]:
        """
        Parses an individual Wiki Mezmur page, extracts the clean Amharic lyrics,
        title, artist, and maps the universal vocal suggested_voice_type metadata.
        """
        html = self.client.fetch(url)
        if not html:
            return None
            
        soup = BeautifulSoup(html, "lxml")
        
        # Remove mediawiki system elements
        for element in soup(["script", "style", "noscript", "iframe", "form", "table", "nav"]):
            element.decompose()
            
        # 1. Title Extraction
        title_tag = soup.find("h1", {"id": "firstHeading"}) or soup.find("h1")
        if not title_tag:
            return None
        title_text = title_tag.get_text(strip=True)
        # Standard cleaning
        title_text = re.sub(r"\s*-\s*Wiki ?Mezmur.*$", "", title_text, flags=re.IGNORECASE)
        
        # 2. Lyrics Extraction from #mw-content-text
        content_div = soup.find("div", {"id": "mw-content-text"})
        if not content_div:
            return None
            
        # Look for Ge'ez characters to isolate lyrics block
        paragraphs = content_div.find_all(["p", "pre", "div"])
        lyrics_lines = []
        geez_regex = re.compile(r"[\u1200-\u137F]") # Ge'ez / Amharic unicode range
        
        for p in paragraphs:
            text = p.get_text().strip()
            # If the block contains Amharic, keep it
            if text and geez_regex.search(text):
                # Clean Wiki metadata lines like "edit", "views", or timestamps
                clean_lines = [line.strip() for line in text.split("\n") if line.strip()]
                clean_lines = [line for line in clean_lines if not any(x in line.lower() for x in [
                    "category", "ክፍለ ዘመን", "ተጨማሪ", "ማሻሻያ", "እባክዎን", "edit", "share"
                ])]
                if clean_lines:
                    lyrics_lines.extend(clean_lines)
                    
        lyrics_body = "\n".join(lyrics_lines)
        if not lyrics_body or len(lyrics_body) < 30:
            return None # Skip empty/stub pages
            
        # 3. Artist Extraction
        # In MediaWiki, categories are listed at the bottom or meta tables
        artist_name = "Unknown Mezmurist"
        for a in soup.find_all("a", href=True):
            if "Category:" in a["href"]:
                cat_name = a.get_text(strip=True)
                # If category names don't look like Genres (ውዳሴ, አምልኮ), they are likely the Singer/Artist
                if cat_name and not any(g in cat_name for g in ["ውዳሴ", "ምስጋና", "አምልኮ", "ጸሎት", "ፍቅር", "Albums", "Genres"]):
                    artist_name = cat_name
                    break
                    
        # 4. Suggested Vocal Types
        suggested_types = VocalClassifier.classify_mezmur_vocal_ranges(lyrics_body, title_text)
        
        # Clean title & slug transliteration
        clean_title = re.sub(r"[\(\[].*?[\)\]]", "", title_text).strip()
        
        # Generate stable, unique ID
        stable_id = "mez-" + hashlib.sha1(url.encode()).hexdigest()[:8]
        
        return {
            "id": stable_id,
            "title": clean_title,
            "artist": f"{artist_name} - Mezmur",
            "lyrics": lyrics_body,
            "suggested_voice_type": suggested_types
        }

    def run(self, limit: Optional[int] = None):
        """Orchestrates category Sweeps, Concurrent Fetching, and exports JSON."""
        logger.info("🚀 Starting large-scale Mezmur crawler...")
        
        song_urls = self.discover_mezmur_links()
        logger.info(f"📋 Found {len(song_urls)} total Mezmurs to parse.")
        
        # Prioritize un-scraped links
        remaining_urls = [url for url in song_urls if url not in self.crawled_urls]
        if limit:
            remaining_urls = remaining_urls[:limit]
            
        if not remaining_urls:
            logger.info("✅ All discovered Mezmurs already scraped and cached!")
            return
            
        logger.info(f"⚡ Crawling {len(remaining_urls)} new Mezmurs using {ScraperConfig.MAX_WORKERS} threads...")
        
        successful_count = 0
        with ThreadPoolExecutor(max_workers=ScraperConfig.MAX_WORKERS) as executor:
            future_to_url = {
                executor.submit(self.extract_mezmur_details, url): url 
                for url in remaining_urls
            }
            
            for future in as_completed(future_to_url):
                url = future_to_url[future]
                self.crawled_urls.add(url)
                
                try:
                    data = future.result()
                    if data:
                        # Append to our in-memory database
                        # Deduplicate by ID
                        if not any(m["id"] == data["id"] for m in self.mezmurs_db):
                            self.mezmurs_db.append(data)
                            successful_count += 1
                            logger.info(f"✨ Scraped: {data['title']} | Voice Range Fit: {data['suggested_voice_type']}")
                except Exception as e:
                    logger.error(f"Error scraping {url}: {e}")
                    
                # Save state checkpoints periodically
                if (successful_count + 1) % 10 == 0:
                    self._save_crawler_state()
                    
        # final state save
        self._save_crawler_state()
        self._export_to_app()

    def _export_to_app(self):
        """Writes the gathered Mezmurs database directly into the React app directory."""
        os.makedirs(os.path.dirname(self.output_path), exist_ok=True)
        
        # Standardize structure for the react app consumption
        output_data = {
            "metadata": {
                "version": "1.3.0",
                "source": "wikimezmur.org Scraped Database",
                "scraped_at": datetime.utcnow().isoformat() + "Z",
                "total_mezmurs": len(self.mezmurs_db),
                "terminology": "Mezmur (Respectful Christian Terminology)"
            },
            "mezmurs": self.mezmurs_db
        }
        
        with open(self.output_path, "w", encoding="utf-8") as f:
            json.dump(output_data, f, ensure_ascii=False, indent=2)
            
        logger.info(f"💾 Successfully exported {len(self.mezmurs_db)} Mezmurs to {self.output_path}!")


# ============================================================================
# 5. CONVENIENT CLI INITIATION
# ============================================================================
if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Wikimezmur Protestant Mezmur Scraper Engine")
    parser.add_argument("--limit", type=int, default=100, help="Maximum Mezmurs to scrape in this run")
    parser.add_argument("--output", type=str, default=ScraperConfig.DEFAULT_OUTPUT, help="Output destination")
    parser.add_argument("--clean", action="store_true", help="Clear state and checkpoints")
    
    args = parser.parse_args()
    
    if args.clean:
        if os.path.exists(ScraperConfig.CHECKPOINT_FILE):
            os.remove(ScraperConfig.CHECKPOINT_FILE)
            logger.info("🧹 Cleared crawler state checkpoint.")
            
    scraper = MezmurScraper(output_path=args.output)
    scraper.run(limit=args.limit)
