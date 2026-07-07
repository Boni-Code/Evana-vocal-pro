/**
 * Universal Mezmur Library Component
 *
 * A production-ready React component that:
 *   - Loads mezmurs from the universal JSON dataset
 *   - Allows filtering by voice type (Soprano/Alto/Tenor/Baritone/Bass/Mezzo)
 *   - Provides search by title, artist, lyrics
 *   - Shows voice-suitability scores per mezmur
 *   - Filters by category, mood, tempo
 *   - Displays scripture references
 *   - Downloadable lyrics
 *   - Respects "Mezmur" terminology throughout
 */

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Music2,
  Download,
  ChevronRight,
  Filter,
  X,
  Eye,
  BookOpen,
  Heart,
  Zap,
  TrendingUp,
  Volume2,
  Star,
  CheckCircle2
} from "lucide-react";
import {
  UniversalMezmur,
  MezmurDataset,
  VoiceType,
  VOICE_PROFILES,
  getVoiceScore,
  getVoiceProfile
} from "../types/mezmur";
import { MEZMURS_UNIVERSAL_DATA } from "../data/mezmurs_universal_data";

interface UniversalMezmurLibraryProps {
  // Either pass the full dataset or fetch from URL
  dataset?: MezmurDataset;
  fetchUrl?: string;
  // Theme props
  isDark?: boolean;
  bgCard?: string;
  bgSubtle?: string;
  borderColor?: string;
  textPrimary?: string;
  textSecondary?: string;
  textMuted?: string;
}

export default function UniversalMezmurLibrary({
  dataset: initialDataset = MEZMURS_UNIVERSAL_DATA,
  isDark = true,
  bgCard = "bg-[#13131a]",
  bgSubtle = "bg-[#1a1a24]",
  borderColor = "border-white/[0.06]",
  textPrimary = "text-white",
  textSecondary = "text-white/60",
  textMuted = "text-white/40"
}: Omit<UniversalMezmurLibraryProps, "fetchUrl">) {
  const [dataset, setDataset] = useState<MezmurDataset | null>(initialDataset);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [selectedVoice, setSelectedVoice] = useState<VoiceType>("any");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedMood, setSelectedMood] = useState<string>("All");
  const [selectedTempo, setSelectedTempo] = useState<string>("All");
  const [minScore, setMinScore] = useState(60);
  const [sortBy, setSortBy] = useState<"alphabetical" | "fit" | "popular">("fit");

  // UI state
  const [activeMezmurId, setActiveMezmurId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Persist user voice preference
  useEffect(() => {
    const saved = localStorage.getItem("user_voice_type");
    if (saved) setSelectedVoice(saved as VoiceType);
  }, []);

  useEffect(() => {
    if (selectedVoice !== "any") {
      localStorage.setItem("user_voice_type", selectedVoice);
    }
  }, [selectedVoice]);

  // Statically integrated copy is used to prevent HTTP 404 errors in sandboxed/offline builds
  useEffect(() => {
    if (initialDataset) {
      setDataset(initialDataset);
      setError(null);
      setLoading(false);
    }
  }, [initialDataset]);

  // Compute filtered & sorted mezmurs
  const filteredMezmurs = useMemo(() => {
    if (!dataset) return [];

    let result = dataset.mezmurs;

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          (m.title_transliteration || "").toLowerCase().includes(q) ||
          m.artist.toLowerCase().includes(q) ||
          m.lyrics.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== "All") {
      result = result.filter((m) => m.category === selectedCategory);
    }

    // Mood filter
    if (selectedMood !== "All") {
      result = result.filter((m) => m.mood === selectedMood);
    }

    // Tempo filter
    if (selectedTempo !== "All") {
      result = result.filter((m) => m.tempo === selectedTempo);
    }

    // Voice score threshold
    if (selectedVoice !== "any") {
      result = result.filter((m) => getVoiceScore(m, selectedVoice) >= minScore);
    }

    // Sort
    if (sortBy === "alphabetical") {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "fit" && selectedVoice !== "any") {
      result = [...result].sort(
        (a, b) => getVoiceScore(b, selectedVoice) - getVoiceScore(a, selectedVoice)
      );
    } else if (sortBy === "popular") {
      result = [...result].sort((a, b) => (b.views || 0) - (a.views || 0));
    }

    return result;
  }, [dataset, searchQuery, selectedCategory, selectedMood, selectedTempo, selectedVoice, minScore, sortBy]);

  const downloadMezmur = (mezmur: UniversalMezmur) => {
    const text = `${mezmur.title}\n${"=".repeat(50)}\n` +
      `Artist: ${mezmur.artist}\n` +
      `Category: ${mezmur.category || ""} | Mood: ${mezmur.mood || ""} | Tempo: ${mezmur.tempo || ""}\n` +
      (mezmur.scripture_ref ? `Scripture: ${mezmur.scripture_ref}\n` : "") +
      `Best for: ${getVoiceProfile(mezmur.primary_voice || "any").label}\n\n` +
      `${mezmur.lyrics}\n\n` +
      `--\nSource: ${mezmur.source_url || ""}`;

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(mezmur.title_transliteration || "mezmur").replace(/\s+/g, "_")}_Mezmur.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ===========================================================
  // RENDER STATES
  // ===========================================================

  if (loading) {
    return (
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-12 text-center`}>
        <div className="inline-block w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className={`text-sm ${textSecondary}`}>Loading universal mezmur library...</p>
      </div>
    );
  }

  if (error || !dataset) {
    return (
      <div className={`${bgCard} border border-rose-500/30 rounded-2xl p-8 text-center`}>
        <X className="w-10 h-10 text-rose-400 mx-auto mb-3" />
        <h3 className={`text-base font-bold ${textPrimary} mb-1`}>Failed to load mezmurs</h3>
        <p className={`text-xs ${textMuted}`}>{error || "Dataset unavailable"}</p>
        <p className={`text-[10px] ${textMuted} mt-3`}>
          Run: <code className="bg-black/30 px-2 py-0.5 rounded">python scripts/mezmur_scraper.py</code>
        </p>
      </div>
    );
  }

  const categories = ["All", ...dataset.metadata.categories];
  const moods = ["All", "worship", "praise", "prayer", "devotion"];
  const tempos = ["All", "slow", "moderate", "fast"];
  const currentVoiceProfile = getVoiceProfile(selectedVoice);

  return (
    <div className="space-y-5">
      {/* ===== HEADER & VOICE SELECTOR ===== */}
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-6 relative overflow-hidden`}>
        <div className={`absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl ${currentVoiceProfile.color} opacity-5 rounded-full blur-3xl`}></div>

        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4 text-violet-400" />
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">
                  Universal Mezmur Library
                </span>
              </div>
              <h2 className={`text-2xl font-bold ${textPrimary}`}>
                {dataset.metadata.total_mezmurs.toLocaleString()} Protestant Mezmurs
              </h2>
              <p className={`text-xs ${textMuted} mt-1`}>
                Personalized for your voice type • Sourced from {dataset.metadata.source}
              </p>
            </div>

            <div className={`${bgSubtle} px-3 py-2 rounded-xl text-center min-w-[100px]`}>
              <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">Showing</div>
              <div className={`text-xl font-bold ${textPrimary} tabular-nums`}>
                {filteredMezmurs.length.toLocaleString()}
              </div>
              <div className={`text-[9px] ${textMuted}`}>matches</div>
            </div>
          </div>

          {/* Voice Selector Pills */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider flex items-center gap-2`}>
                <Music2 className="w-3.5 h-3.5 text-violet-400" />
                Filter by Your Voice Type
              </h3>
              {selectedVoice !== "any" && (
                <button
                  onClick={() => setSelectedVoice("any")}
                  className={`text-[10px] font-bold ${textMuted} hover:${textPrimary} flex items-center gap-1`}
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
              {/* "Any voice" option first */}
              <button
                onClick={() => setSelectedVoice("any")}
                className={`p-3 rounded-xl border-2 transition text-center ${
                  selectedVoice === "any"
                    ? "bg-gradient-to-br from-violet-500/20 to-indigo-500/10 border-violet-500/40"
                    : `${bgSubtle} ${borderColor} hover:border-violet-500/30`
                }`}
              >
                <div className="text-2xl mb-1">🎵</div>
                <div className={`text-[10px] font-bold ${textPrimary}`}>All Voices</div>
                <div className={`text-[9px] ${textMuted}`}>Any range</div>
              </button>

              {VOICE_PROFILES.map((profile) => {
                const isSelected = selectedVoice === profile.id;
                const count = dataset.metadata.voice_distribution[profile.id] ?? 0;
                return (
                  <button
                    key={profile.id}
                    onClick={() => setSelectedVoice(profile.id)}
                    className={`p-3 rounded-xl border-2 transition text-center group ${
                      isSelected
                        ? `bg-gradient-to-br ${profile.color} border-transparent shadow-2xl shadow-${profile.color.split(" ")[1]}/30`
                        : `${bgSubtle} ${borderColor} hover:border-violet-500/30`
                    }`}
                    title={profile.description}
                  >
                    <div className="text-2xl mb-1">{profile.emoji}</div>
                    <div className={`text-[10px] font-bold ${isSelected ? "text-white" : textPrimary}`}>
                      {profile.label}
                    </div>
                    <div className={`text-[9px] ${isSelected ? "text-white/80" : textMuted} tabular-nums`}>
                      {count} songs
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedVoice !== "any" && (
              <div className={`mt-3 ${bgSubtle} rounded-lg p-3 flex items-center gap-3`}>
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${currentVoiceProfile.color} flex items-center justify-center text-xl flex-shrink-0`}>
                  {currentVoiceProfile.emoji}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${textPrimary}`}>{currentVoiceProfile.label}</span>
                    <span className={`text-[10px] ${textMuted}`}>{currentVoiceProfile.amharic} • {currentVoiceProfile.range}</span>
                  </div>
                  <p className={`text-[11px] ${textSecondary} mt-0.5`}>{currentVoiceProfile.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className={`text-[10px] ${textMuted} font-bold`}>Min fit:</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={minScore}
                    onChange={(e) => setMinScore(parseInt(e.target.value))}
                    className="w-20 accent-violet-500"
                  />
                  <span className={`text-xs font-bold ${textPrimary} tabular-nums w-8`}>{minScore}%</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== SEARCH & FILTERS ===== */}
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-4`}>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className={`w-4 h-4 ${textMuted} absolute left-3 top-1/2 -translate-y-1/2`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, artist, transliteration, or lyrics..."
              className={`w-full ${bgSubtle} border ${borderColor} rounded-lg pl-10 pr-4 py-2.5 text-sm ${textPrimary} placeholder:${textMuted} focus:outline-none focus:border-violet-500/50`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className={`absolute right-3 top-1/2 -translate-y-1/2 ${textMuted} hover:${textPrimary}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className={`${bgSubtle} border ${borderColor} rounded-lg px-3 py-2.5 text-xs font-semibold ${textPrimary} focus:outline-none cursor-pointer`}
          >
            <option value="fit">Best fit for you</option>
            <option value="alphabetical">A-Z</option>
            <option value="popular">Most viewed</option>
          </select>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`${bgSubtle} hover:bg-violet-500/10 ${textPrimary} font-bold text-xs px-3 py-2.5 rounded-lg flex items-center gap-1.5 border ${
              showFilters ? "border-violet-500/40 text-violet-400" : borderColor
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1.5 block`}>
                Category
              </label>
              <div className="flex flex-wrap gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition ${
                      selectedCategory === cat
                        ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                        : `${bgSubtle} ${textSecondary} hover:${textPrimary} border ${borderColor}`
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1.5 block`}>
                Mood
              </label>
              <div className="flex flex-wrap gap-1">
                {moods.map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedMood(m)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold capitalize transition ${
                      selectedMood === m
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : `${bgSubtle} ${textSecondary} hover:${textPrimary} border ${borderColor}`
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1.5 block`}>
                Tempo
              </label>
              <div className="flex flex-wrap gap-1">
                {tempos.map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedTempo(t)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold capitalize transition ${
                      selectedTempo === t
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : `${bgSubtle} ${textSecondary} hover:${textPrimary} border ${borderColor}`
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===== MEZMUR LIST ===== */}
      <div className="space-y-2">
        {filteredMezmurs.length === 0 ? (
          <div className={`${bgCard} border ${borderColor} rounded-2xl p-12 text-center`}>
            <Search className={`w-10 h-10 ${textMuted} mx-auto mb-3`} />
            <h3 className={`text-sm font-bold ${textPrimary} mb-1`}>No mezmurs match your filters</h3>
            <p className={`text-xs ${textMuted}`}>Try lowering the minimum fit score or clearing search</p>
          </div>
        ) : (
          filteredMezmurs.map((mezmur) => {
            const isOpen = activeMezmurId === mezmur.id;
            const score = selectedVoice !== "any" ? getVoiceScore(mezmur, selectedVoice) : 0;
            const primaryVoiceProfile = getVoiceProfile(mezmur.primary_voice || "any");

            return (
              <div
                key={mezmur.id}
                className={`${bgCard} border ${
                  isOpen ? "border-violet-500/30" : borderColor
                } rounded-xl overflow-hidden transition-all`}
              >
                {/* Card header */}
                <button
                  onClick={() => setActiveMezmurId(isOpen ? null : mezmur.id)}
                  className="w-full p-4 text-left flex items-center gap-3 hover:bg-violet-500/5 transition"
                >
                  {/* Voice icon */}
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${primaryVoiceProfile.color} flex items-center justify-center text-xl flex-shrink-0 shadow-lg`}
                    title={`Best for ${primaryVoiceProfile.label}`}
                  >
                    {primaryVoiceProfile.emoji}
                  </div>

                  {/* Title & metadata */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`text-sm font-bold ${textPrimary}`}>{mezmur.title}</h4>
                      {mezmur.title_transliteration && (
                        <span className={`text-[10px] ${textMuted} italic`}>
                          ({mezmur.title_transliteration})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className={`text-[11px] ${textSecondary}`}>{mezmur.artist}</span>
                      <span className={`text-[10px] ${textMuted}`}>•</span>
                      <span className={`text-[10px] px-1.5 py-0.5 ${bgSubtle} rounded ${textMuted} font-semibold`}>
                        {mezmur.category}
                      </span>
                      <span className={`text-[10px] ${textMuted}`}>•</span>
                      <span className={`text-[10px] ${textMuted} capitalize flex items-center gap-1`}>
                        <Heart className="w-2.5 h-2.5" />
                        {mezmur.mood}
                      </span>
                      <span className={`text-[10px] ${textMuted}`}>•</span>
                      <span className={`text-[10px] ${textMuted} capitalize flex items-center gap-1`}>
                        <Zap className="w-2.5 h-2.5" />
                        {mezmur.tempo}
                      </span>
                      {mezmur.scripture_ref && (
                        <>
                          <span className={`text-[10px] ${textMuted}`}>•</span>
                          <span className={`text-[10px] ${textMuted} italic flex items-center gap-1`}>
                            <BookOpen className="w-2.5 h-2.5" />
                            {mezmur.scripture_ref}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Voice fit score */}
                  {selectedVoice !== "any" && (
                    <div className="flex-shrink-0 text-center min-w-[60px]">
                      <div
                        className={`text-base font-black tabular-nums ${
                          score >= 80
                            ? "text-emerald-400"
                            : score >= 60
                            ? "text-amber-400"
                            : "text-rose-400"
                        }`}
                      >
                        {score}%
                      </div>
                      <div className={`text-[9px] ${textMuted} font-bold uppercase tracking-wider`}>
                        fit
                      </div>
                    </div>
                  )}

                  <ChevronRight
                    className={`w-4 h-4 ${textMuted} flex-shrink-0 transition ${
                      isOpen ? "rotate-90 text-violet-400" : ""
                    }`}
                  />
                </button>

                {/* Expanded view */}
                {isOpen && (
                  <div className={`p-4 border-t ${borderColor} space-y-4`}>
                    {/* Voice suitability bars */}
                    <div className={`${bgSubtle} rounded-lg p-3`}>
                      <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider mb-2 flex items-center gap-1.5`}>
                        <TrendingUp className="w-3 h-3" />
                        Voice Suitability
                      </div>
                      <div className="space-y-1.5">
                        {VOICE_PROFILES.map((profile) => {
                          const score = getVoiceScore(mezmur, profile.id);
                          return (
                            <div key={profile.id} className="flex items-center gap-2">
                              <span className="text-base">{profile.emoji}</span>
                              <span className={`text-[10px] font-bold ${textPrimary} w-24 truncate`}>
                                {profile.label}
                              </span>
                              <div className={`flex-1 h-1.5 ${isDark ? "bg-white/10" : "bg-black/10"} rounded-full overflow-hidden`}>
                                <div
                                  className={`h-full bg-gradient-to-r ${profile.color} rounded-full transition-all`}
                                  style={{ width: `${score}%` }}
                                ></div>
                              </div>
                              <span
                                className={`text-[10px] font-bold tabular-nums w-8 text-right ${
                                  score >= 80
                                    ? "text-emerald-400"
                                    : score >= 60
                                    ? "text-amber-400"
                                    : textMuted
                                }`}
                              >
                                {score}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Lyrics */}
                    <div
                      className={`${bgSubtle} rounded-lg p-4 whitespace-pre-line text-xs leading-relaxed ${textSecondary} font-medium border-l-4`}
                      style={{ borderLeftColor: "rgb(139 92 246)" }}
                    >
                      {mezmur.lyrics}
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] ${textMuted} font-bold flex items-center gap-1`}>
                          <Volume2 className="w-2.5 h-2.5" />
                          {mezmur.word_count} words
                        </span>
                        <span className={`text-[10px] ${textMuted} font-bold flex items-center gap-1`}>
                          <Music2 className="w-2.5 h-2.5" />
                          {mezmur.line_count} lines
                        </span>
                        <span className={`text-[10px] ${textMuted} font-bold flex items-center gap-1`}>
                          <Eye className="w-2.5 h-2.5" />
                          {mezmur.views} views
                        </span>
                        {mezmur.primary_voice !== "any" && (
                          <span className={`text-[10px] font-bold flex items-center gap-1 px-2 py-0.5 rounded ${bgCard} border ${borderColor}`}>
                            <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                            Best: {primaryVoiceProfile.label}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => downloadMezmur(mezmur)}
                        className="bg-violet-500 hover:bg-violet-600 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition"
                      >
                        <Download className="w-3 h-3" />
                        Download Mezmur
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ===== FOOTER METADATA ===== */}
      <div className={`${bgCard} border ${borderColor} rounded-xl p-4 flex items-center justify-between text-[10px] ${textMuted}`}>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Universal dataset v{dataset.metadata.version}</span>
          <span>•</span>
          <span>Source: {dataset.metadata.source}</span>
          <span>•</span>
          <span>{dataset.metadata.total_mezmurs.toLocaleString()} total mezmurs</span>
        </div>
        <div>Last updated: {new Date(dataset.metadata.scraped_at).toLocaleDateString()}</div>
      </div>
    </div>
  );
}
