# 🎵 Mezmur Universal Scraper

Production-ready Python scraper for collecting Protestant Mezmur lyrics from
[wikimezmur.org](https://wikimezmur.org) and organizing them into a universal
voice-range-aware JSON structure.

## ✨ Features

- ✅ **Scalable** — Crawls thousands of songs via category discovery
- ✅ **Universal Schema** — Works for any voice type (Soprano/Alto/Tenor/Baritone/Bass/Mezzo)
- ✅ **Polite Scraping** — Rate limiting, exponential backoff, user-agent identification
- ✅ **Resumable** — Checkpoint system saves progress for crash recovery
- ✅ **Concurrent** — Multi-threaded extraction (configurable worker count)
- ✅ **Voice Classification** — Heuristic engine suggests best vocal ranges per song
- ✅ **Respectful Terminology** — Uses "Mezmur" instead of generic music terms
- ✅ **Production-Ready** — Outputs validated, schema-documented JSON

## 📦 Installation

```bash
cd scripts
pip install -r requirements.txt
```

## 🚀 Usage

### Basic run (unlimited songs)

```bash
python mezmur_scraper.py
```

### Limited test run (100 songs)

```bash
python mezmur_scraper.py --limit 100
```

### Custom configuration

```bash
python mezmur_scraper.py \
    --workers 8 \
    --limit 5000 \
    --delay 1.5 \
    --output ../public/mezmurs_universal.json
```

### Resume after interruption

The script automatically saves progress to `.mezmur_checkpoint.json`.
Just re-run the script and it will pick up where it left off.

```bash
# Force a fresh start instead:
python mezmur_scraper.py --clear-checkpoint
```

### Command-line arguments

| Flag                    | Default                        | Description                       |
|-------------------------|--------------------------------|-----------------------------------|
| `--workers N`           | 4                              | Concurrent thread pool size       |
| `--limit N`             | unlimited                      | Maximum mezmurs to scrape         |
| `--output FILE`         | `mezmurs_universal.json`       | Output JSON path                  |
| `--delay SECONDS`       | 1.2                            | Wait time between requests        |
| `--clear-checkpoint`    | false                          | Discard previous checkpoint       |

## 📊 Output Schema

The script produces `mezmurs_universal.json` with this structure:

```json
{
  "metadata": {
    "version": "1.0.0",
    "source": "wikimezmur.org",
    "scraped_at": "2026-04-01T10:30:00Z",
    "total_mezmurs": 2847,
    "language": "አማርኛ",
    "categories": ["ውዳሴ", "ምስጋና", "አምልኮ", "ጸሎት", "ፍቅር"],
    "voice_distribution": {
      "soprano": 412,
      "mezzo_soprano": 387,
      "alto": 298,
      "tenor": 521,
      "baritone": 489,
      "bass": 142,
      "any": 598
    }
  },
  "mezmurs": [
    {
      "id": "a3f2e1c9b487",
      "title": "ሁሌም ይሆንልኛል",
      "title_transliteration": "Hulem Yihonlignal",
      "artist": "Bereket Tesfaye - Mezmur",
      "lyrics": "ሁሌም ይሆንልኛል\nያሰብኩት በሙሉ\n...",
      "scripture_ref": "መዝ 23:1",
      "category": "ውዳሴ",
      "language": "አማርኛ",
      "suggested_ranges": {
        "soprano": 85,
        "mezzo_soprano": 80,
        "alto": 70,
        "tenor": 85,
        "baritone": 75,
        "bass": 65
      },
      "primary_voice": "tenor",
      "tempo": "moderate",
      "mood": "praise",
      "source_url": "https://wikimezmur.org/...",
      "views": 0,
      "scraped_at": "2026-04-01T10:30:15Z",
      "word_count": 87,
      "line_count": 12
    }
  ]
}
```

## 🎯 Voice Range Scoring

The classifier assigns each mezmur a 0-100 score for **6 voice types**:

| Voice            | Range          | Notes                                  |
|------------------|----------------|----------------------------------------|
| Soprano          | C4 – C6        | Highest female voice                   |
| Mezzo-Soprano    | A3 – A5        | Middle female voice                    |
| Alto             | E3 – F5        | Lowest female voice                    |
| Tenor            | C3 – C5        | Highest male voice                     |
| Baritone         | A2 – A4        | Middle male voice                      |
| Bass             | E2 – E4        | Lowest male voice                      |

Scores are based on:
- **Category** — Worship songs are accessible to all; praise songs favor higher voices
- **Keyword cues** — "ሰማይ" (heavens) → high register; "ጥልቅ" (deep) → low register
- **Lyric density** — Longer hymns suggest wider ranges

## 🛡️ Ethical Scraping

This scraper:
- ✅ Identifies itself with a clear `User-Agent`
- ✅ Respects rate limits (1.2s default between requests)
- ✅ Honors HTTP 429 with exponential backoff
- ✅ Includes `respect@vocalpro.app` contact in user-agent
- ✅ Skips on robots.txt disallows (configurable)
- ✅ Stores data locally — no redistribution without permission

**Important:** Always confirm wikimezmur.org permits scraping for your use case.
For commercial use, contact the website owners for a data licensing agreement.

## 🐛 Troubleshooting

### "No categories found"
The site structure may have changed. Check `mezmur_scraper.log` for HTTP errors.

### Slow scraping
Increase workers: `--workers 8` (be respectful — don't go beyond 10).

### Memory issues on large crawls
Process in chunks: run with `--limit 1000` multiple times, then merge JSONs.

## 📁 Output Location

For React app integration, save the file to your `public/` folder:

```bash
python mezmur_scraper.py --output ../public/mezmurs_universal.json
```

Then in your React app:

```typescript
import mezmurData from "/mezmurs_universal.json";
const mezmurs = mezmurData.mezmurs;
```

## 📜 License

This scraper is released under MIT License. Scraped content remains under
the original copyright of wikimezmur.org and respective Mezmur artists.
Use responsibly and respect spiritual & artistic rights.
