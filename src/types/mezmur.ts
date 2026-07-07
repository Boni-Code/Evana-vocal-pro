/**
 * Universal Mezmur Type Definitions
 *
 * Matches the JSON schema produced by `scripts/mezmur_scraper.py`
 * Designed to work for ANY voice type (Soprano, Alto, Tenor, Baritone, Bass, Mezzo)
 */

export type VoiceType =
  | "soprano"
  | "mezzo_soprano"
  | "alto"
  | "tenor"
  | "baritone"
  | "bass"
  | "any";

export type Tempo = "slow" | "moderate" | "fast";
export type Mood = "worship" | "praise" | "prayer" | "devotion";

export interface SuggestedRanges {
  soprano: number;       // 0-100 suitability score
  mezzo_soprano: number;
  alto: number;
  tenor: number;
  baritone: number;
  bass: number;
}

export interface UniversalMezmur {
  id: string;
  title: string;
  title_transliteration?: string;
  artist: string;
  lyrics: string;
  scripture_ref?: string;
  category?: string;
  language?: string;
  suggested_ranges?: SuggestedRanges;
  suggested_voice_type?: string[]; // Array of strings (e.g. ['Soprano', 'Baritone'])
  primary_voice?: VoiceType;
  tempo?: Tempo;
  mood?: Mood;
  source_url?: string;
  views?: number;
  scraped_at?: string;
  word_count?: number;
  line_count?: number;
}

export interface MezmurDataset {
  metadata: {
    version: string;
    source: string;
    generator?: string;
    scraped_at: string;
    total_mezmurs: number;
    language: string;
    schema?: Record<string, unknown>;
    categories: string[];
    voice_distribution: Record<VoiceType, number>;
  };
  mezmurs: UniversalMezmur[];
}

// Voice profile metadata for UI rendering
export interface VoiceProfile {
  id: VoiceType;
  label: string;
  amharic: string;
  range: string;
  emoji: string;
  color: string;
  description: string;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: "soprano",
    label: "Soprano",
    amharic: "ሶፕራኖ",
    range: "C4 – C6",
    emoji: "✨",
    color: "from-sky-400 to-cyan-500",
    description: "Highest female voice — brilliant & soaring"
  },
  {
    id: "mezzo_soprano",
    label: "Mezzo-Soprano",
    amharic: "ሜዞ-ሶፕራኖ",
    range: "A3 – A5",
    emoji: "🌸",
    color: "from-pink-500 to-rose-600",
    description: "Middle female voice — versatile & warm"
  },
  {
    id: "alto",
    label: "Alto",
    amharic: "አልቶ",
    range: "E3 – F5",
    emoji: "🌹",
    color: "from-fuchsia-600 to-purple-700",
    description: "Lowest female voice — rich & soulful"
  },
  {
    id: "tenor",
    label: "Tenor",
    amharic: "ቴኖር",
    range: "C3 – C5",
    emoji: "☀️",
    color: "from-yellow-500 to-amber-600",
    description: "Highest male voice — bright & soaring"
  },
  {
    id: "baritone",
    label: "Baritone",
    amharic: "ባሪቶን",
    range: "A2 – A4",
    emoji: "🔥",
    color: "from-orange-500 to-red-600",
    description: "Middle male voice — warm & balanced"
  },
  {
    id: "bass",
    label: "Bass",
    amharic: "ቤዝ",
    range: "E2 – E4",
    emoji: "🌑",
    color: "from-amber-700 to-orange-800",
    description: "Deepest male voice — rich low frequencies"
  }
];

/**
 * Get a voice profile by ID (with fallback to first profile)
 */
export function getVoiceProfile(voice: VoiceType): VoiceProfile {
  return VOICE_PROFILES.find((p) => p.id === voice) || VOICE_PROFILES[0];
}

/**
 * Get the suitability score for a specific voice from a Mezmur
 */
export function getVoiceScore(mezmur: UniversalMezmur, voice: VoiceType): number {
  // If the modern array format exists (e.g., suggested_voice_type: ['Soprano', 'Baritone'])
  if (mezmur.suggested_voice_type && Array.isArray(mezmur.suggested_voice_type)) {
    if (voice === "any") return 100;
    
    // Normalize matching keys (case-insensitive and handling spaces)
    const normalizedVoice = voice.toLowerCase().replace("_", "");
    const match = mezmur.suggested_voice_type.some((v) => {
      const nv = v.toLowerCase().replace("-", "").replace(" ", "");
      return nv === normalizedVoice;
    });
    return match ? 100 : 0;
  }

  // Fallback to older suggested_ranges object structure if present
  if (mezmur.suggested_ranges) {
    if (voice === "any") {
      const scores = Object.values(mezmur.suggested_ranges) as number[];
      if (scores.length === 0) return 100;
      return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    }
    return mezmur.suggested_ranges[voice as keyof SuggestedRanges] ?? 0;
  }

  return 100; // Default high suitability if no metadata exists
}

/**
 * Filter & sort mezmurs by voice suitability
 */
export function sortByVoiceFit(
  mezmurs: UniversalMezmur[],
  voice: VoiceType,
  minScore: number = 60
): UniversalMezmur[] {
  return mezmurs
    .filter((m) => getVoiceScore(m, voice) >= minScore)
    .sort((a, b) => getVoiceScore(b, voice) - getVoiceScore(a, voice));
}
