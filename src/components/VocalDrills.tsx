import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Volume2,
  Award,
  Flame,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Music2,
  Heart,
  Zap,
  Target,
  ChevronRight,
  Minus,
  Plus,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Activity,
  Shield,
  Gauge,
  FlipHorizontal2
} from "lucide-react";
import { MAJOR_SCALE_EXERCISES, MajorScaleExercise } from "../data/majorScales";

// =============================================================
// TYPES
// =============================================================
type VoiceType = "bass" | "baritone" | "tenor" | "alto" | "mezzo" | "soprano";
type DrillCategory = "chest" | "mix" | "head" | "scale" | "advanced";
type Gender = "male" | "female";

interface Drill {
  id: string;
  category: DrillCategory;
  voiceType?: VoiceType;
  title: string;
  subtitle: string;
  description: string;
  duration: number;
  baseFreq: number;
  pattern: number[];
  patternDuration: number;
  rangeLabel: string; // e.g. "E2 - E4"
  color: string;
  glowColor: string;
  bgGradient: string;
  icon: typeof Heart;
  benefits: string[];
  tips: string[];
  // Advanced features
  isMajorScale?: boolean;
  classification?: string;
  biomechanicalFocus?: string;
  performanceMetrics?: string[];
  notes?: string;
  tempoTargets?: { beginner: number; advanced: number };
}

interface VoiceProfile {
  id: VoiceType;
  gender: Gender;
  label: string;
  amharic: string;
  range: string;
  description: string;
  midiLow: number;
  midiHigh: number;
  color: string;
  glowColor: string;
  emoji: string;
}

// =============================================================
// VOICE PROFILES
// =============================================================
const VOICE_PROFILES: VoiceProfile[] = [
  // Male voices
  {
    id: "bass",
    gender: "male",
    label: "Bass",
    amharic: "ቤዝ",
    range: "E2 – E4",
    description: "Deepest male voice — rich, dark, powerful low frequencies",
    midiLow: 40, // E2
    midiHigh: 64, // E4
    color: "from-amber-700 to-orange-800",
    glowColor: "amber-700",
    emoji: "🌑"
  },
  {
    id: "baritone",
    gender: "male",
    label: "Baritone",
    amharic: "ባሪቶን",
    range: "A2 – A4",
    description: "Most common male voice — warm, balanced, expressive mid-range",
    midiLow: 45, // A2
    midiHigh: 69, // A4
    color: "from-orange-500 to-red-600",
    glowColor: "orange-500",
    emoji: "🔥"
  },
  {
    id: "tenor",
    gender: "male",
    label: "Tenor",
    amharic: "ቴኖር",
    range: "C3 – C5",
    description: "Highest male voice — bright, soaring, brilliant high notes",
    midiLow: 48, // C3
    midiHigh: 72, // C5
    color: "from-yellow-500 to-amber-600",
    glowColor: "yellow-500",
    emoji: "☀️"
  },
  // Female voices
  {
    id: "alto",
    gender: "female",
    label: "Alto",
    amharic: "አልቶ",
    range: "E3 – F5",
    description: "Lowest female voice — rich, contralto, soulful chest tones",
    midiLow: 52, // E3
    midiHigh: 77, // F5
    color: "from-fuchsia-600 to-purple-700",
    glowColor: "fuchsia-500",
    emoji: "🌹"
  },
  {
    id: "mezzo",
    gender: "female",
    label: "Mezzo-Soprano",
    amharic: "ሜዞ-ሶፕራኖ",
    range: "A3 – A5",
    description: "Middle female voice — versatile, warm with bright agility",
    midiLow: 57, // A3
    midiHigh: 81, // A5
    color: "from-pink-500 to-rose-600",
    glowColor: "pink-500",
    emoji: "🌸"
  },
  {
    id: "soprano",
    gender: "female",
    label: "Soprano",
    amharic: "ሶፕራኖ",
    range: "C4 – C6",
    description: "Highest female voice — brilliant, ringing, crystal-clear highs",
    midiLow: 60, // C4
    midiHigh: 84, // C6
    color: "from-sky-400 to-cyan-500",
    glowColor: "sky-400",
    emoji: "✨"
  }
];

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function midiToNoteName(midi: number): string {
  const noteIndex = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return NOTE_NAMES[noteIndex] + octave;
}

function freqToNoteName(freq: number): string {
  const midi = Math.round(12 * Math.log2(freq / 440) + 69);
  return midiToNoteName(midi);
}

function getScaleDegree(semitone: number): string {
  // Rest marker for staccato exercises
  if (semitone <= -50) return "•";
  
  // Map both positive and negative semitones to scale degrees.
  // Octave-aware: degrees in upper octaves get a tick mark (1' = octave above).
  const baseDegrees: Record<number, string> = {
    0: "1",   // Tonic
    2: "2",   // Supertonic
    4: "3",   // Mediant
    5: "4",   // Subdominant
    7: "5",   // Dominant
    9: "6",   // Submediant
    11: "7",  // Leading Tone
  };

  // Normalize negative semitones to positive equivalents within an octave
  let normalized = semitone;
  let octaveShift = 0;
  
  while (normalized < 0) {
    normalized += 12;
    octaveShift -= 1;
  }
  while (normalized >= 12) {
    normalized -= 12;
    octaveShift += 1;
  }

  const baseDegree = baseDegrees[normalized];
  if (!baseDegree) {
    // Chromatic note (sharps/flats not in major scale)
    return "♭/♯";
  }

  // Add tick marks for upper octaves (1' = next octave, 1'' = two octaves up)
  if (octaveShift > 0) {
    return baseDegree + "'".repeat(octaveShift);
  }
  if (octaveShift < 0) {
    return baseDegree + ",".repeat(Math.abs(octaveShift));
  }
  return baseDegree;
}

// =============================================================
// DRILL FACTORY — generates appropriate drills per voice type
// =============================================================
function generateDrillsForVoice(profile: VoiceProfile): Drill[] {
  const { id: voiceType, midiLow, midiHigh, color, glowColor } = profile;
  const midiRange = midiHigh - midiLow;

  const chestStart = midiLow + Math.floor(midiRange * 0.1); // Lower 10%
  const mixStart = midiLow + Math.floor(midiRange * 0.4);   // Middle 40%
  const headStart = midiLow + Math.floor(midiRange * 0.6);  // Upper 60%
  const scaleStart = midiLow + Math.floor(midiRange * 0.25); // Low-mid

  const bgGradient = (() => {
    if (voiceType === "bass") return "from-amber-700/20 via-orange-700/10 to-transparent";
    if (voiceType === "baritone") return "from-orange-500/20 via-red-500/10 to-transparent";
    if (voiceType === "tenor") return "from-yellow-500/20 via-amber-500/10 to-transparent";
    if (voiceType === "alto") return "from-fuchsia-500/20 via-purple-500/10 to-transparent";
    if (voiceType === "mezzo") return "from-pink-500/20 via-rose-500/10 to-transparent";
    return "from-sky-400/20 via-cyan-500/10 to-transparent";
  })();

  return [
    // CHEST VOICE DRILL
    {
      id: `${voiceType}-chest`,
      category: "chest",
      voiceType,
      title: `${profile.label} Chest Voice`,
      subtitle: `Foundation • ${midiToNoteName(chestStart)}`,
      description: `Build powerful chest resonance in your natural ${profile.label.toLowerCase()} low register`,
      duration: 240,
      baseFreq: midiToFreq(chestStart),
      pattern: [0, 2, 4, 5, 4, 2, 0], // 5-note diatonic
      patternDuration: 700,
      rangeLabel: `${midiToNoteName(chestStart)} – ${midiToNoteName(chestStart + 5)}`,
      color,
      glowColor,
      bgGradient,
      icon: Flame,
      benefits: ["Deep resonance", "Vocal weight", "Power & projection"],
      tips: getChestTips(voiceType)
    },
    // MIX VOICE DRILL
    {
      id: `${voiceType}-mix`,
      category: "mix",
      voiceType,
      title: `${profile.label} Mix Voice`,
      subtitle: `Bridge • ${midiToNoteName(mixStart)}`,
      description: `Master the seamless transition through your ${profile.label.toLowerCase()} passaggio`,
      duration: 240,
      baseFreq: midiToFreq(mixStart),
      pattern: [0, 4, 7, 12, 7, 4, 0], // Major arpeggio
      patternDuration: 600,
      rangeLabel: `${midiToNoteName(mixStart)} – ${midiToNoteName(mixStart + 12)}`,
      color,
      glowColor,
      bgGradient,
      icon: Sparkles,
      benefits: ["Smooth bridge", "No vocal break", "Versatile range"],
      tips: getMixTips(voiceType)
    },
    // HEAD VOICE DRILL
    {
      id: `${voiceType}-head`,
      category: "head",
      voiceType,
      title: `${profile.label} Head Voice`,
      subtitle: `Brilliance • ${midiToNoteName(headStart)}`,
      description: `Develop clear, ringing head tones in your ${profile.label.toLowerCase()} upper register`,
      duration: 240,
      baseFreq: midiToFreq(headStart),
      pattern: [0, 7, 12, 7, 0], // Octave + fifth pattern
      patternDuration: 700,
      rangeLabel: `${midiToNoteName(headStart)} – ${midiToNoteName(headStart + 12)}`,
      color,
      glowColor,
      bgGradient,
      icon: Heart,
      benefits: ["Higher range", "Bright tone", "Effortless highs"],
      tips: getHeadTips(voiceType)
    },
    // SCALE DRILL
    {
      id: `${voiceType}-scale`,
      category: "scale",
      voiceType,
      title: `${profile.label} Scale Mastery`,
      subtitle: `Agility • Full ${profile.label} Range`,
      description: `Train pitch accuracy across your full ${profile.label.toLowerCase()} comfortable range`,
      duration: 240,
      baseFreq: midiToFreq(scaleStart),
      pattern: [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0], // Full major scale
      patternDuration: 450,
      rangeLabel: `${midiToNoteName(scaleStart)} – ${midiToNoteName(scaleStart + 12)}`,
      color,
      glowColor,
      bgGradient,
      icon: Target,
      benefits: ["Pitch accuracy", "Vocal agility", "Range extension"],
      tips: getScaleTips(voiceType)
    }
  ];
}

// =============================================================
// VOICE-SPECIFIC TRAINING TIPS
// =============================================================
function getChestTips(voiceType: VoiceType): string[] {
  const baseTips = ["Keep your throat relaxed and open", "Maintain consistent breath flow"];
  switch (voiceType) {
    case "bass":
      return ["Feel deep vibrations in chest & lower abdomen", "Don't push for darkness — let it resonate naturally", ...baseTips];
    case "baritone":
      return ["Engage chest resonance with warm forward placement", "Avoid going too dark — keep some brightness", ...baseTips];
    case "tenor":
      return ["Don't strain into baritone territory — stay light", "Use chest sparingly to preserve high register", ...baseTips];
    case "alto":
      return ["Embrace your rich, soulful chest mix", "Power your chest voice without sounding heavy", ...baseTips];
    case "mezzo":
      return ["Anchor your sound in warm chest tones", "Blend chest voice with forward placement early", ...baseTips];
    case "soprano":
      return ["Use chest voice gently — sopranos use it minimally", "Avoid pulling chest weight up too high", ...baseTips];
  }
}

function getMixTips(voiceType: VoiceType): string[] {
  const baseTips = ["Keep larynx neutral and stable", "Use 'ng' or 'noo' to find mix placement"];
  switch (voiceType) {
    case "bass":
      return ["Your mix bridges F3-A3 — practice this carefully", "Imagine sound going forward, not up", ...baseTips];
    case "baritone":
      return ["Your passaggio is around D4-F#4 — train this zone", "Blend chest weight with head lightness", ...baseTips];
    case "tenor":
      return ["Your bridge is the famous 'tenor passaggio' (F4-G4)", "Master this for your money notes above", ...baseTips];
    case "alto":
      return ["Your mix bridges A4-C5 — own this zone", "Mix gives you incredible vocal versatility", ...baseTips];
    case "mezzo":
      return ["Your sweet spot is C5-E5 mix", "Develop strong mix for musical theater repertoire", ...baseTips];
    case "soprano":
      return ["Your mix bridges E5-G5 — keep it light & forward", "Mix lets you avoid pure heady sound on belted notes", ...baseTips];
  }
}

function getHeadTips(voiceType: VoiceType): string[] {
  const baseTips = ["Lift the soft palate (yawn position)", "Stay light and floaty — no pushing"];
  switch (voiceType) {
    case "bass":
      return ["Bass head voice is rare — explore it for color", "Use falsetto for notes above your chest range", ...baseTips];
    case "baritone":
      return ["Develop head voice for falsetto color & range extension", "Place sound in forehead, never throat", ...baseTips];
    case "tenor":
      return ["This is your money zone — practice diligently", "Resonate behind the eyes for ringing brilliance", ...baseTips];
    case "alto":
      return ["Develop head voice carefully — altos rely less on it", "Place sound forward to avoid sounding hooty", ...baseTips];
    case "mezzo":
      return ["Strong head voice extends your range upward", "Smile gently to brighten your tone", ...baseTips];
    case "soprano":
      return ["Head voice is your domain — soar effortlessly", "Use 'forward placement' for ringing high notes", ...baseTips];
  }
}

function getScaleTips(voiceType: VoiceType): string[] {
  const baseTips = ["Use 'ah' or 'la' vowel for clarity", "Match each pitch precisely — don't slide between notes"];
  switch (voiceType) {
    case "bass":
      return ["Take your time — bass notes need to settle", "Maintain breath support throughout descents", ...baseTips];
    case "baritone":
      return ["Focus on smooth chest-to-mix transitions", "Keep your tone color even across the scale", ...baseTips];
    case "tenor":
      return ["Practice scales through your passaggio gently", "Keep larynx low to avoid throat tension", ...baseTips];
    case "alto":
      return ["Sing scales with rich, warm tone", "Practice descending scales to develop chest power", ...baseTips];
    case "mezzo":
      return ["Maintain clarity through your wide middle range", "Practice both ascending and descending equally", ...baseTips];
    case "soprano":
      return ["Sing scales lightly to preserve vocal cords", "Use coloratura runs to build agility", ...baseTips];
  }
}

// =============================================================
// COMPONENT PROPS
// =============================================================
interface VocalDrillsProps {
  isDark: boolean;
  bgCard: string;
  bgSubtle: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  userVocalType?: string; // From user profile (e.g. "Tenor (ቴኖር)")
  userGender: Gender;
  onComplete: (drillId: string) => void;
  triggerToast: (message: string, type?: "success" | "error" | "info") => void;
}

export default function VocalDrills({
  isDark,
  bgCard,
  bgSubtle,
  borderColor,
  textPrimary,
  textSecondary,
  textMuted,
  userVocalType,
  userGender,
  onComplete,
  triggerToast
}: VocalDrillsProps) {
  // Drills category: standard voice types vs 10 Major Scale Exercises
  const [suiteMode, setSuiteMode] = useState<"standard" | "major_scales">("standard");

  // Vowel select targets for major scales (Ah, Eh, Ee, Oh, Oo)
  const [targetVowel, setTargetVowel] = useState<"Ah" | "Eh" | "Ee" | "Oh" | "Oo">("Ah");

  // Custom adjustable BPM tempo target (affects patternDuration on play)
  const [customBpm, setCustomBpm] = useState<number>(85);

  // Auto-detect user's voice type from their profile string
  const detectVoiceType = (): VoiceType | null => {
    if (!userVocalType) return null;
    const lower = userVocalType.toLowerCase();
    if (lower.includes("bass")) return "bass";
    if (lower.includes("baritone")) return "baritone";
    if (lower.includes("tenor")) return "tenor";
    if (lower.includes("mezzo")) return "mezzo";
    if (lower.includes("soprano")) return "soprano";
    if (lower.includes("alto")) return "alto";
    return null;
  };

  const detectedVoice = detectVoiceType();

  const [selectedVoice, setSelectedVoice] = useState<VoiceType | null>(() => {
    const saved = localStorage.getItem("vocal_drills_voice");
    if (saved) return saved as VoiceType;
    return detectedVoice;
  });

  // When user vocal type updates, auto-select
  useEffect(() => {
    if (detectedVoice && !selectedVoice) {
      setSelectedVoice(detectedVoice);
    }
  }, [userVocalType]);

  useEffect(() => {
    if (selectedVoice) {
      localStorage.setItem("vocal_drills_voice", selectedVoice);
    }
  }, [selectedVoice]);

  const [activeDrill, setActiveDrill] = useState<Drill | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [isReversed, setIsReversed] = useState(false);
  const [showWaterBreak, setShowWaterBreak] = useState(false);
  const [cycleBreakSeconds, setCycleBreakSeconds] = useState(0);
  const [completedDrills, setCompletedDrills] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("vocal_drills_completed_v3");
    if (saved) {
      try { return new Set(JSON.parse(saved)); } catch (e) {}
    }
    return new Set();
  });
  const [streak, setStreak] = useState(0);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; vx: number; vy: number; life: number }[]>([]);
  const originalPatternRef = useRef<number[] | null>(null);
  const isReversedRef = useRef(false);
  useEffect(() => { isReversedRef.current = isReversed; }, [isReversed]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeNotesRef = useRef<{ oscillators: OscillatorNode[]; gain: GainNode }[]>([]);
  const intervalRef = useRef<any>(null);
  const noteIntervalRef = useRef<any>(null);
  const cycleBreakTimerRef = useRef<any>(null);
  const elapsedMsRef = useRef(0);
  const noteIdxRef = useRef(0);
  const waterBreakShownRef = useRef(false);
  const progressionScrollRef = useRef<HTMLDivElement | null>(null);
  const activeStepRef = useRef<HTMLDivElement | null>(null);
  const particleIdRef = useRef(0);
  const isPlayingRef = useRef(false);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  useEffect(() => {
    if (!activeDrill || !progressionScrollRef.current || !activeStepRef.current) return;

    const container = progressionScrollRef.current;
    const activeStep = activeStepRef.current;
    const patternLength =
      isReversedRef.current && originalPatternRef.current
        ? originalPatternRef.current.length
        : activeDrill.pattern.length;

    // Only auto-center long note sequences. Short exercises should remain
    // naturally centered without large artificial side padding.
    if (patternLength <= 14) {
      container.scrollTo({ left: 0, behavior: "auto" });
      return;
    }

    const targetLeft =
      activeStep.offsetLeft - container.clientWidth / 2 + activeStep.clientWidth / 2;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: isPlaying ? "smooth" : "auto",
    });
  }, [currentNoteIndex, isPlaying, isReversed, activeDrill?.id]);

  useEffect(() => {
    localStorage.setItem("vocal_drills_completed_v3", JSON.stringify(Array.from(completedDrills)));
  }, [completedDrills]);

  const startCycleBreak = (resumePlayback: () => void) => {
    clearInterval(cycleBreakTimerRef.current);
    setCycleBreakSeconds(1);

    let remaining = 1;
    cycleBreakTimerRef.current = setInterval(() => {
      remaining -= 1;
      setCycleBreakSeconds(Math.max(remaining, 0));

      if (remaining <= 0) {
        clearInterval(cycleBreakTimerRef.current);
        if (isPlayingRef.current) {
          resumePlayback();
        }
      }
    }, 1000);
  };

  // ===========================================================
  // TRANSPOSE CONTROL
  // ===========================================================
  const [transpose, setTranspose] = useState(0); // semitones up/down from base
  const transposeRef = useRef(0);
  useEffect(() => { transposeRef.current = transpose; }, [transpose]);

  // Auto-step mode (gradually moves up/down with each cycle)
  const [autoStepMode, setAutoStepMode] = useState<"off" | "ascending" | "descending">("off");
  const autoStepRef = useRef<"off" | "ascending" | "descending">("off");
  useEffect(() => { autoStepRef.current = autoStepMode; }, [autoStepMode]);

  // Reset transpose when changing drill or voice
  useEffect(() => {
    setTranspose(0);
    setAutoStepMode("off");
  }, [activeDrill?.id, selectedVoice]);

  // Calculate if transposed notes are within voice range (for safety warning)
  const getTransposeStatus = (drill: Drill | null, transposeSemis: number): {
    safe: boolean;
    warning: string | null;
    highestMidi: number;
    lowestMidi: number;
  } => {
    if (!drill || !selectedVoice) {
      return { safe: true, warning: null, highestMidi: 0, lowestMidi: 0 };
    }
    const profile = VOICE_PROFILES.find((p) => p.id === selectedVoice)!;
    // Calculate base MIDI from base frequency
    const baseMidi = Math.round(12 * Math.log2(drill.baseFreq / 440) + 69);
    const minSemi = Math.min(...drill.pattern);
    const maxSemi = Math.max(...drill.pattern);
    const lowestMidi = baseMidi + minSemi + transposeSemis;
    const highestMidi = baseMidi + maxSemi + transposeSemis;

    if (highestMidi > profile.midiHigh + 4) {
      return {
        safe: false,
        warning: `Notes exceed your ${profile.label} range (max ${midiToNoteName(profile.midiHigh)}). May strain voice.`,
        highestMidi,
        lowestMidi
      };
    }
    if (lowestMidi < profile.midiLow - 4) {
      return {
        safe: false,
        warning: `Notes below your ${profile.label} range (min ${midiToNoteName(profile.midiLow)}). May feel uncomfortable.`,
        highestMidi,
        lowestMidi
      };
    }
    if (highestMidi > profile.midiHigh) {
      return {
        safe: true,
        warning: `Pushing into upper range — train carefully`,
        highestMidi,
        lowestMidi
      };
    }
    if (lowestMidi < profile.midiLow) {
      return {
        safe: true,
        warning: `Going below comfortable range`,
        highestMidi,
        lowestMidi
      };
    }
    return { safe: true, warning: null, highestMidi, lowestMidi };
  };

  // ===========================================================
  // AUDIO ENGINE — Additive synthesis for natural voice timbre
  // ===========================================================
  const initAudioContext = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      audioCtxRef.current = ctx;
      const master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      masterGainRef.current = master;
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playNote = (freq: number, durationMs: number) => {
    try {
      const ctx = initAudioContext();
      const master = masterGainRef.current!;
      const now = ctx.currentTime;
      const durationSec = durationMs / 1000;

      const noteGain = ctx.createGain();
      noteGain.connect(master);

      const attack = 0.04;
      const decay = 0.08;
      const sustainLevel = 0.7;
      const release = 0.15;
      const peak = 0.25;

      const sustainEnd = Math.max(attack + decay + 0.05, durationSec - release);

      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + attack);
      noteGain.gain.linearRampToValueAtTime(peak * sustainLevel, now + attack + decay);
      noteGain.gain.setValueAtTime(peak * sustainLevel, now + sustainEnd);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      const harmonics = [
        { mult: 1, amp: 1.0 },
        { mult: 2, amp: 0.5 },
        { mult: 3, amp: 0.25 },
        { mult: 4, amp: 0.15 },
        { mult: 5, amp: 0.08 },
        { mult: 6, amp: 0.05 }
      ];

      const oscillators: OscillatorNode[] = [];

      harmonics.forEach((h) => {
        const osc = ctx.createOscillator();
        const harmGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq * h.mult, now);
        harmGain.gain.value = h.amp;
        osc.connect(harmGain).connect(noteGain);
        osc.start(now);
        osc.stop(now + durationSec + 0.05);
        oscillators.push(osc);
      });

      // Vibrato for sustained notes
      if (durationMs > 300) {
        const vibratoOsc = ctx.createOscillator();
        const vibratoGain = ctx.createGain();
        vibratoOsc.frequency.value = 5;
        vibratoGain.gain.value = freq * 0.005;
        vibratoOsc.connect(vibratoGain);
        oscillators.forEach((osc) => vibratoGain.connect(osc.frequency));
        vibratoOsc.start(now);
        vibratoOsc.stop(now + durationSec + 0.05);
        oscillators.push(vibratoOsc);
      }

      activeNotesRef.current.push({ oscillators, gain: noteGain });

      setTimeout(() => {
        activeNotesRef.current = activeNotesRef.current.filter((n) => n.gain !== noteGain);
        try { noteGain.disconnect(); } catch (e) {}
      }, durationMs + 200);
    } catch (e) {
      console.error("Audio play error:", e);
    }
  };

  const stopAudio = () => {
    activeNotesRef.current.forEach(({ oscillators, gain }) => {
      try {
        if (audioCtxRef.current) {
          const now = audioCtxRef.current.currentTime;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(gain.gain.value, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        }
        oscillators.forEach((osc) => {
          try { osc.stop(audioCtxRef.current!.currentTime + 0.06); } catch (e) {}
        });
      } catch (e) {}
    });
    activeNotesRef.current = [];
  };

  const closeAudio = () => {
    stopAudio();
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      try { audioCtxRef.current.close(); } catch (e) {}
      audioCtxRef.current = null;
      masterGainRef.current = null;
    }
  };

  // ===========================================================
  // EXERCISE CONTROL
  // ===========================================================
  const startDrill = (drill: Drill) => {
    clearInterval(intervalRef.current);
    clearInterval(noteIntervalRef.current);
    clearInterval(cycleBreakTimerRef.current);
    stopAudio();
    initAudioContext();

    setActiveDrill(drill);
    setIsPlaying(true);
    isPlayingRef.current = true;
    setProgress(0);
    setCurrentNoteIndex(0);
    setShowWaterBreak(false);
    setCycleBreakSeconds(0);
    elapsedMsRef.current = 0;
    noteIdxRef.current = 0;
    waterBreakShownRef.current = false;
    // Save original pattern on drill start
    originalPatternRef.current = [...drill.pattern];
    setIsReversed(false);

    const startTime = Date.now();
    const totalMs = drill.duration * 1000;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min(100, (elapsed / totalMs) * 100);
      elapsedMsRef.current = elapsed;
      setProgress(newProgress);
      if (!waterBreakShownRef.current && elapsed >= totalMs / 2) {
        waterBreakShownRef.current = true;
        setShowWaterBreak(true);
        setCycleBreakSeconds(0);
        clearInterval(cycleBreakTimerRef.current);
        setIsPlaying(false);
        isPlayingRef.current = false;
        clearInterval(intervalRef.current);
        clearInterval(noteIntervalRef.current);
        stopAudio();
        triggerToast("💧 Water break! Hydrate before the next half.", "info");
        return;
      }
      if (elapsed >= totalMs) completeDrill(drill);
    }, 100);

    // Dynamic tempo support: calculates note spacing based on custom BPM setting
    // Standard spacing formula: 60,000 / BPM = ms per beat (quarter note)
    const calculatedNoteSpacing = drill.isMajorScale 
      ? Math.round(60000 / customBpm) 
      : drill.patternDuration;
      
    const noteLength = calculatedNoteSpacing * 0.92;

    const playPattern = () => {
      if (!isPlayingRef.current) return;
      // Use reversed pattern if isReversed is true
      const currentPattern = isReversedRef.current && originalPatternRef.current 
        ? [...originalPatternRef.current].reverse() 
        : drill.pattern;
      const patternIndex = noteIdxRef.current % currentPattern.length;
      const semitone = currentPattern[patternIndex];
      // Apply transpose offset — skip rest markers (staccato silence)
      if (semitone > -50) {
        const freq = drill.baseFreq * Math.pow(2, (semitone + transposeRef.current) / 12);
        playNote(freq, noteLength);
        spawnParticles();
      }
      setCurrentNoteIndex(patternIndex);
      noteIdxRef.current++;

      // Auto-step at the end of each full pattern cycle without stopping playback.
      // This keeps the audio engine alive while moving the exercise up/down by semitone.
      if (patternIndex === currentPattern.length - 1) {
        const mode = autoStepRef.current;
        if (mode === "ascending") {
          setTranspose((prev) => {
            const next = Math.min(prev + 1, 12);
            transposeRef.current = next;
            return next;
          });
        } else if (mode === "descending") {
          setTranspose((prev) => {
            const next = Math.max(prev - 1, -12);
            transposeRef.current = next;
            return next;
          });
        }

        clearInterval(noteIntervalRef.current);
        startCycleBreak(() => {
          playPattern();
          noteIntervalRef.current = setInterval(playPattern, calculatedNoteSpacing);
        });
      }
    };

    playPattern();
    noteIntervalRef.current = setInterval(playPattern, calculatedNoteSpacing);
  };

  const completeDrill = (drill: Drill) => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    clearInterval(intervalRef.current);
    clearInterval(noteIntervalRef.current);
    clearInterval(cycleBreakTimerRef.current);
    setCycleBreakSeconds(0);
    stopAudio();
    setProgress(100);
    setCompletedDrills((prev) => new Set(prev).add(drill.id));
    setStreak((s) => s + 1);
    onComplete(drill.id);
    burstParticles();
    setTimeout(() => {
      setActiveDrill(null);
      setProgress(0);
    }, 2500);
  };

  const togglePause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      clearInterval(intervalRef.current);
      clearInterval(noteIntervalRef.current);
      stopAudio();
    } else if (activeDrill) {
      startDrill(activeDrill);
    }
  };

  const continueAfterWaterBreak = () => {
    if (!activeDrill) return;
    clearInterval(intervalRef.current);
    clearInterval(noteIntervalRef.current);
    stopAudio();
    initAudioContext();

    setShowWaterBreak(false);
    setIsPlaying(true);
    isPlayingRef.current = true;

    const drill = activeDrill;
    const totalMs = drill.duration * 1000;
    const startTime = Date.now() - elapsedMsRef.current;
    const calculatedNoteSpacing = drill.isMajorScale
      ? Math.round(60000 / customBpm)
      : drill.patternDuration;
    const noteLength = calculatedNoteSpacing * 0.92;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min(100, (elapsed / totalMs) * 100);
      elapsedMsRef.current = elapsed;
      setProgress(newProgress);
      if (elapsed >= totalMs) completeDrill(drill);
    }, 100);

    const playPattern = () => {
      if (!isPlayingRef.current) return;
      const currentPattern = isReversedRef.current && originalPatternRef.current
        ? [...originalPatternRef.current].reverse()
        : drill.pattern;
      const patternIndex = noteIdxRef.current % currentPattern.length;
      const semitone = currentPattern[patternIndex];
      if (semitone > -50) {
        const freq = drill.baseFreq * Math.pow(2, (semitone + transposeRef.current) / 12);
        playNote(freq, noteLength);
        spawnParticles();
      }
      setCurrentNoteIndex(patternIndex);
      noteIdxRef.current++;

      if (patternIndex === currentPattern.length - 1) {
        clearInterval(noteIntervalRef.current);
        startCycleBreak(() => {
          playPattern();
          noteIntervalRef.current = setInterval(playPattern, calculatedNoteSpacing);
        });
      }
    };

    playPattern();
    noteIntervalRef.current = setInterval(playPattern, calculatedNoteSpacing);
  };

  const exitDrill = () => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    clearInterval(intervalRef.current);
    clearInterval(noteIntervalRef.current);
    clearInterval(cycleBreakTimerRef.current);
    setCycleBreakSeconds(0);
    stopAudio();
    setActiveDrill(null);
    setProgress(0);
  };

  const handleReverse = () => {
    if (!activeDrill || !originalPatternRef.current) return;
    
    // Toggle reverse state
    const newIsReversed = !isReversed;
    setIsReversed(newIsReversed);
    
    // Reset note index to start from beginning of new pattern direction
    setCurrentNoteIndex(0);
    
    // Show toast notification
    triggerToast(newIsReversed ? "🔄 Pattern reversed! Playing descending" : "▶️ Pattern restored! Playing ascending", "info");
  };

  // Particles
  const spawnParticles = () => {
    const newParticles = Array.from({ length: 6 }).map(() => ({
      id: particleIdRef.current++,
      x: 50 + (Math.random() - 0.5) * 30,
      y: 50 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 4,
      vy: -2 - Math.random() * 3,
      life: 1
    }));
    setParticles((prev) => [...prev.slice(-50), ...newParticles]);
  };

  const burstParticles = () => {
    const newParticles = Array.from({ length: 40 }).map(() => ({
      id: particleIdRef.current++,
      x: 50,
      y: 50,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.5) * 12,
      life: 1
    }));
    setParticles((prev) => [...prev, ...newParticles]);
  };

  useEffect(() => {
    if (particles.length === 0) return;
    const frame = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.15,
            life: p.life - 0.02
          }))
          .filter((p) => p.life > 0)
      );
    }, 30);
    return () => clearInterval(frame);
  }, [particles.length > 0]);

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearInterval(noteIntervalRef.current);
      closeAudio();
    };
  }, []);

  // Play a quick 4-note preview of selected range
  const playRangePreview = (profile: VoiceProfile) => {
    initAudioContext();
    const notes = [profile.midiLow, profile.midiLow + 7, profile.midiLow + 12, profile.midiHigh];
    notes.forEach((midi, i) => {
      setTimeout(() => playNote(midiToFreq(midi), 600), i * 350);
    });
  };

  // ===========================================================
  // DATA ADAPTERS (Translates MajorScaleExercise -> Drill)
  // ===========================================================
  const adaptScaleExerciseToDrill = (scaleEx: MajorScaleExercise, voiceProfile: VoiceProfile): Drill => {
    const baseMidi = scaleEx.id === "ex_02" ? voiceProfile.midiHigh - 12 : voiceProfile.midiLow + 5;
    return {
      id: scaleEx.id,
      category: "advanced",
      title: scaleEx.title,
      subtitle: scaleEx.purpose,
      description: scaleEx.notes,
      duration: 240,
      baseFreq: midiToFreq(baseMidi),
      pattern: scaleEx.pattern,
      patternDuration: Math.round(60000 / customBpm), // Dyn BPM sync
      rangeLabel: `${midiToNoteName(baseMidi)} – ${midiToNoteName(baseMidi + Math.max(...scaleEx.pattern))}`,
      color: scaleEx.color,
      glowColor: scaleEx.glowColor,
      bgGradient: scaleEx.bgGradient,
      icon: scaleEx.id === "ex_01" || scaleEx.id === "ex_02" ? Heart : Target,
      benefits: scaleEx.performanceMetrics,
      tips: scaleEx.tips,
      isMajorScale: true,
      classification: scaleEx.classification,
      biomechanicalFocus: scaleEx.biomechanicalFocus,
      performanceMetrics: scaleEx.performanceMetrics,
      notes: scaleEx.notes,
      tempoTargets: scaleEx.tempoTargets
    };
  };

  // ===========================================================
  // RENDER: VOICE TYPE SELECTION (If no range is locked yet)
  // ===========================================================
  if (!selectedVoice) {
    const maleVoices = VOICE_PROFILES.filter((v) => v.gender === "male");
    const femaleVoices = VOICE_PROFILES.filter((v) => v.gender === "female");
    const recommendedVoices = userGender === "male" ? maleVoices : femaleVoices;
    const otherVoices = userGender === "male" ? femaleVoices : maleVoices;

    return (
      <div className="space-y-6">
        <div className={`${bgCard} border ${borderColor} rounded-2xl p-7 relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-violet-500/10 to-transparent rounded-full blur-3xl"></div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <Music2 className="w-4 h-4 text-violet-400" />
              <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">Step 1 of 2</span>
            </div>
            <h2 className={`text-2xl font-bold ${textPrimary}`}>Select your vocal range</h2>
            <p className={`text-xs ${textMuted} mt-1.5 max-w-2xl`}>
              We'll generate exercises perfectly tuned to your voice type. Each drill targets your specific register so you train safely without strain or pushing.
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2`}>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Recommended for {userGender === "male" ? "Male" : "Female"} Voices
              </h3>
              <p className={`text-[11px] ${textMuted} mt-0.5`}>Choose your natural vocal range</p>
            </div>
            {detectedVoice && (
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Detected: {detectedVoice}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedVoices.map((profile) => {
              const isDetected = detectedVoice === profile.id;
              return (
                <button
                  key={profile.id}
                  onClick={() => setSelectedVoice(profile.id)}
                  className={`relative ${bgCard} border-2 ${
                    isDetected ? "border-emerald-500/40" : borderColor
                  } rounded-2xl p-6 text-left hover:scale-[1.02] hover:shadow-2xl transition-all duration-300 group overflow-hidden`}
                >
                  <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl ${profile.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition`}></div>

                  {isDetected && (
                    <div className="absolute top-3 right-3">
                      <div className="bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[9px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Your voice
                      </div>
                    </div>
                  )}

                  <div className="relative">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${profile.color} flex items-center justify-center text-3xl shadow-2xl shadow-${profile.glowColor}/30 mb-4 group-hover:scale-110 transition`}>
                      {profile.emoji}
                    </div>

                    <h4 className={`text-lg font-bold ${textPrimary}`}>{profile.label}</h4>
                    <p className={`text-[11px] ${textMuted} font-medium`}>{profile.amharic}</p>

                    <div className={`mt-3 ${bgSubtle} rounded-lg px-3 py-2 inline-flex items-center gap-2`}>
                      <Music2 className={`w-3 h-3 text-${profile.glowColor}`} />
                      <span className={`text-[11px] font-bold ${textPrimary} tabular-nums`}>{profile.range}</span>
                    </div>

                    <p className={`text-[11px] ${textSecondary} mt-3 leading-relaxed`}>{profile.description}</p>

                    <div className="flex items-center gap-2 mt-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playRangePreview(profile);
                        }}
                        className={`${bgSubtle} hover:bg-${profile.glowColor}/10 border ${borderColor} text-[10px] font-bold ${textPrimary} px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition`}
                      >
                        <Play className="w-2.5 h-2.5" />
                        Preview range
                      </button>
                      <div className={`flex items-center gap-1 text-[10px] font-bold text-${profile.glowColor} opacity-0 group-hover:opacity-100 transition ml-auto`}>
                        Train this voice <ChevronRight className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className={`text-xs font-bold ${textMuted} mb-3 uppercase tracking-wider`}>Other Voice Types</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {otherVoices.map((profile) => (
              <button
                key={profile.id}
                onClick={() => setSelectedVoice(profile.id)}
                className={`${bgCard} border ${borderColor} rounded-xl p-4 text-left hover:border-${profile.glowColor}/30 hover:scale-[1.02] transition group flex items-center gap-3`}
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${profile.color} flex items-center justify-center text-xl flex-shrink-0`}>
                  {profile.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-xs font-bold ${textPrimary}`}>{profile.label}</h4>
                  <p className={`text-[10px] ${textMuted} tabular-nums mt-0.5`}>{profile.range}</p>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 ${textMuted} group-hover:text-${profile.glowColor} transition`} />
              </button>
            ))}
          </div>
        </div>

        {/* Range comparison chart visual */}
        <div className={`${bgCard} border ${borderColor} rounded-2xl p-5`}>
          <h3 className={`text-xs font-bold ${textPrimary} mb-4 uppercase tracking-wider flex items-center gap-2`}>
            <ArrowUp className="w-3.5 h-3.5 text-sky-400" />
            Voice Range Comparison
            <ArrowDown className="w-3.5 h-3.5 text-amber-400" />
          </h3>

          <div className="space-y-2">
            {VOICE_PROFILES.map((profile) => {
              const minMidi = 36, maxMidi = 96;
              const left = ((profile.midiLow - minMidi) / (maxMidi - minMidi)) * 100;
              const width = ((profile.midiHigh - profile.midiLow) / (maxMidi - minMidi)) * 100;
              return (
                <div key={profile.id} className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold ${textPrimary} w-20`}>{profile.label}</span>
                  <div className={`flex-1 h-5 ${bgSubtle} rounded-full relative`}>
                    <div
                      className={`absolute top-0 bottom-0 bg-gradient-to-r ${profile.color} rounded-full flex items-center justify-center shadow-lg`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    >
                      <span className="text-[9px] font-bold text-white tabular-nums px-2 truncate">{profile.range}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`flex justify-between text-[9px] ${textMuted} font-bold mt-3 tabular-nums`}>
            <span>C2 (65Hz)</span>
            <span>C4 (262Hz)</span>
            <span>C7 (2093Hz)</span>
          </div>
        </div>
      </div>
    );
  }

  const selectedProfile = VOICE_PROFILES.find((p) => p.id === selectedVoice)!;

  // Generate standard voice-type drills
  const standardDrills = generateDrillsForVoice(selectedProfile);

  // Generate the 10 core Major Scale exercises adapted for this voice profile
  const majorScaleDrills = MAJOR_SCALE_EXERCISES.map((scaleEx) =>
    adaptScaleExerciseToDrill(scaleEx, selectedProfile)
  );

  const activeDrillsList = suiteMode === "standard" ? standardDrills : majorScaleDrills;

  // ===========================================================
  // RENDER: ACTIVE DRILL IMMERSIVE PLAYER VIEW
  // ===========================================================
  if (activeDrill) {
    const drill = activeDrill;
    const Icon = drill.icon;
    const activePattern = isReversed && originalPatternRef.current
      ? [...originalPatternRef.current].reverse()
      : drill.pattern;
    const isLongPattern = activePattern.length > 14;
    const currentSemitone = activePattern[currentNoteIndex] ?? drill.pattern[0] ?? 0;
    const currentFreq = drill.baseFreq * Math.pow(2, (currentSemitone + transpose) / 12);
    const currentNote = freqToNoteName(currentFreq);
    const transposeStatus = getTransposeStatus(drill, transpose);

    const minSemitone = Math.min(...drill.pattern);
    const maxSemitone = Math.max(...drill.pattern);
    const range = Math.max(1, maxSemitone - minSemitone);

    return (
      <div className={`relative ${bgCard} border ${borderColor} rounded-2xl overflow-hidden`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${drill.bgGradient} pointer-events-none`}></div>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-1/4 -left-20 w-96 h-96 bg-${drill.glowColor}/10 rounded-full blur-3xl ${isPlaying ? "animate-pulse" : ""}`}></div>
          <div className={`absolute bottom-1/4 -right-20 w-96 h-96 bg-${drill.glowColor}/10 rounded-full blur-3xl ${isPlaying ? "animate-pulse" : ""}`} style={{ animationDelay: "1s" }}></div>
        </div>

        {/* Particles layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map((p) => (
            <div
              key={p.id}
              className={`absolute w-2 h-2 rounded-full bg-gradient-to-r ${drill.color}`}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                opacity: p.life,
                transform: `scale(${p.life * 1.5})`,
                boxShadow: `0 0 12px currentColor`
              }}
            ></div>
          ))}
        </div>

        <div className="relative p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-gradient-to-br ${drill.color} flex items-center justify-center shadow-2xl shadow-${drill.glowColor}/40`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className={`text-lg sm:text-xl font-bold ${textPrimary} truncate`}>{drill.title}</h2>
                <p className={`text-xs ${textMuted} font-semibold uppercase tracking-wider`}>
                  {drill.isMajorScale ? "Core Major Scale Suite" : drill.subtitle} • Range: {drill.rangeLabel}
                </p>
              </div>
            </div>
            <button
              onClick={exitDrill}
              className={`text-xs ${textMuted} hover:${textPrimary} font-semibold px-3 py-1.5 rounded-lg ${bgSubtle} border ${borderColor}`}
            >
              Exit Exercise
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
            <div className="lg:col-span-2">
              <div className={`relative ${bgSubtle} rounded-2xl p-4 sm:p-6 lg:p-8 overflow-hidden`}>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className={`w-64 h-64 rounded-full bg-gradient-to-br ${drill.color} opacity-10 transition-all duration-500 ${isPlaying ? "scale-110" : "scale-100"}`}></div>
                  <div className={`absolute w-48 h-48 rounded-full bg-gradient-to-br ${drill.color} opacity-20 transition-all duration-300 ${isPlaying ? "scale-110 animate-pulse" : "scale-100"}`}></div>
                </div>

                {/* Central note indicator */}
                <div className="relative text-center py-8 sm:py-12">
                  <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-widest mb-2`}>
                    {isPlaying ? `Sing on vowel: [${targetVowel}]` : "Ready to begin"}
                  </div>
                  
                  {/* Scale Degree Display (Big Number) */}
                  <div className="flex flex-col items-center justify-center">
                    <div className={`text-[9px] uppercase font-black tracking-widest mb-1 ${textMuted}`}>
                      Scale Degree
                    </div>
                    <div className={`text-6xl sm:text-7xl lg:text-8xl font-black tabular-nums bg-gradient-to-br ${drill.color} bg-clip-text text-transparent transition-all duration-200 leading-none ${isPlaying ? "scale-110 sm:scale-115" : "scale-100"}`}>
                      {getScaleDegree(currentSemitone)}
                    </div>
                    
                    {/* Note + Frequency Strip */}
                    <div className={`mt-3 inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full ${bgCard} border ${borderColor} transition-all duration-200 ${isPlaying ? "scale-105" : "scale-100"}`}>
                      <div className={`text-base font-bold bg-gradient-to-r ${drill.color} bg-clip-text text-transparent`}>
                        {currentNote}
                      </div>
                      <div className={`text-[10px] ${textMuted}`}>•</div>
                      <div className={`text-xs font-semibold ${textSecondary} tabular-nums`}>
                        {currentFreq.toFixed(1)} Hz
                      </div>
                    </div>
                  </div>
                </div>

                {/* Steps layout bar graph */}
                <div className="mt-4">
                  <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider mb-2 text-center`}>
                    Scale Progression {isReversed && <span className="text-violet-400">(Reversed)</span>}
                  </div>
                  <div
                    ref={progressionScrollRef}
                    className={`${
                      isLongPattern ? "overflow-x-auto" : "overflow-hidden"
                    } pb-2 -mx-2 px-0 [scrollbar-width:thin] scroll-smooth`}
                  >
                    <div
                      className={`grid items-end gap-2 min-w-full h-28 ${
                        isLongPattern ? "w-max" : "w-full"
                      }`}
                      style={{
                        gridTemplateColumns: `repeat(${
                          activePattern.length
                        }, ${isLongPattern ? "minmax(38px, 44px)" : "minmax(22px, 1fr)"})`,
                        paddingInline: isLongPattern ? "45%" : "0px",
                      }}
                    >
                    {activePattern.map((semitone, idx) => {
                      const isActive = idx === currentNoteIndex && isPlaying;
                      const heightPercent = ((semitone - minSemitone) / range) * 100;
                      return (
                        <div
                          key={idx}
                          ref={isActive ? activeStepRef : null}
                          className="flex min-w-0 flex-col items-center gap-1"
                        >
                          <div className="w-full flex items-end h-16 px-0.5">
                            <div
                              className={`w-full rounded-t-lg transition-all duration-300 ${
                                isActive
                                  ? `bg-gradient-to-t ${drill.color} shadow-lg shadow-${drill.glowColor}/40`
                                  : `${isDark ? "bg-white/10" : "bg-black/10"}`
                              }`}
                              style={{
                                height: `${Math.max(15, heightPercent)}%`,
                                transform: isActive ? "scaleY(1.1)" : "scaleY(1)"
                              }}
                            ></div>
                          </div>
                          <div className={`text-[11px] font-black transition ${isActive ? `text-${drill.glowColor}` : textPrimary}`}>
                            {getScaleDegree(semitone)}
                          </div>
                          <div className={`text-[8px] font-bold opacity-60 transition ${isActive ? `text-${drill.glowColor}` : textMuted}`}>
                            {freqToNoteName(drill.baseFreq * Math.pow(2, (semitone + transpose) / 12)).replace(/\d/g, "")}
                          </div>
                        </div>
                      );
                    })}
                    </div>
                  </div>
                </div>

                {isPlaying && (
                  <div className="mt-6 flex items-center justify-center gap-1 h-12">
                    {Array.from({ length: 24 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1 rounded-full bg-gradient-to-t ${drill.color}`}
                        style={{
                          height: `${20 + Math.abs(Math.sin((Date.now() / 100 + i * 0.5))) * 30}px`,
                          opacity: 0.5 + Math.random() * 0.5,
                          transition: "height 0.1s"
                        }}
                      ></div>
                    ))}
                  </div>
                )}
              </div>

              {/* Progress slider bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider`}>Progress</span>
                  <span className={`text-xs font-bold ${textPrimary} tabular-nums`}>
                    {(() => {
                      const elapsedSec = Math.floor((drill.duration * progress) / 100);
                      const totalSec = drill.duration;
                      const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
                      return `${fmt(elapsedSec)} / ${fmt(totalSec)}`;
                    })()}
                  </span>
                </div>
                <div className={`h-2 ${bgSubtle} rounded-full overflow-hidden`}>
                  <div
                    className={`h-full bg-gradient-to-r ${drill.color} transition-all duration-300 rounded-full shadow-lg shadow-${drill.glowColor}/40`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Transpose Key Control */}
              <div className={`mt-5 ${bgSubtle} rounded-xl p-4 border ${borderColor}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Music2 className={`w-3.5 h-3.5 text-${drill.glowColor}`} />
                    <span className={`text-[10px] font-bold ${textPrimary} uppercase tracking-wider`}>Transpose Key</span>
                  </div>
                  {transpose !== 0 && (
                    <button
                      onClick={() => setTranspose(0)}
                      className={`text-[10px] font-bold ${textMuted} hover:${textPrimary} flex items-center gap-1 transition`}
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-center gap-3 mb-3">
                  <button
                    onClick={() => setTranspose((p) => Math.max(p - 1, -12))}
                    disabled={transpose <= -12}
                    className={`w-11 h-11 rounded-xl ${bgCard} border ${borderColor} hover:bg-rose-500/10 hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition group`}
                    title="Lower by half-step"
                  >
                    <Minus className={`w-5 h-5 ${textPrimary} group-hover:text-rose-400 transition`} />
                  </button>

                  <div className="flex-1 text-center">
                    <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-widest mb-0.5`}>
                      {transpose === 0 ? "Original Key" : transpose > 0 ? "Higher" : "Lower"}
                    </div>
                    <div className={`flex items-center justify-center gap-2`}>
                      {transpose > 0 && <TrendingUp className={`w-4 h-4 text-emerald-400`} />}
                      {transpose < 0 && <TrendingDown className={`w-4 h-4 text-blue-400`} />}
                      <div className={`text-2xl font-black tabular-nums bg-gradient-to-br ${drill.color} bg-clip-text text-transparent min-w-[60px]`}>
                        {transpose > 0 ? "+" : ""}{transpose}
                      </div>
                      <div className={`text-[10px] font-bold ${textMuted}`}>
                        {Math.abs(transpose) === 1 ? "semitone" : "semitones"}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setTranspose((p) => Math.min(p + 1, 12))}
                    disabled={transpose >= 12}
                    className={`w-11 h-11 rounded-xl ${bgCard} border ${borderColor} hover:bg-emerald-500/10 hover:border-emerald-500/40 hover:text-emerald-400 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition group`}
                    title="Raise by half-step"
                  >
                    <Plus className={`w-5 h-5 ${textPrimary} group-hover:text-emerald-400 transition`} />
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5 mb-3">
                  {[-5, -2, 0, 2, 5].map((step) => (
                    <button
                      key={step}
                      onClick={() => setTranspose(step)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold transition border ${
                        transpose === step
                          ? `bg-gradient-to-r ${drill.color} text-white border-transparent shadow-lg`
                          : `${bgCard} ${borderColor} ${textSecondary} hover:${textPrimary}`
                      }`}
                    >
                      {step === 0 ? "Original" : step > 0 ? `+${step}` : step}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={1}
                    value={transpose}
                    onChange={(e) => setTranspose(parseInt(e.target.value))}
                    className={`w-full h-1.5 rounded-full appearance-none cursor-pointer accent-${drill.glowColor}`}
                    style={{
                      background: `linear-gradient(to right, rgb(59 130 246 / 0.3) 0%, rgb(59 130 246 / 0.3) 50%, rgb(16 185 129 / 0.3) 50%, rgb(16 185 129 / 0.3) 100%)`
                    }}
                  />
                  <div className={`flex justify-between text-[8px] ${textMuted} font-bold mt-1 tabular-nums`}>
                    <span>-12 (Octave ↓)</span>
                    <span>-6</span>
                    <span>0</span>
                    <span>+6</span>
                    <span>+12 (Octave ↑)</span>
                  </div>
                </div>

                {/* Auto-step mode */}
                <div className={`mt-3 pt-3 border-t ${borderColor}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className={`w-3 h-3 text-${drill.glowColor}`} />
                      <span className={`text-[10px] font-bold ${textPrimary} uppercase tracking-wider`}>Auto Step</span>
                    </div>
                    <span className={`text-[9px] ${textMuted} italic`}>Auto-shift between cycles</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => {
                        const next = autoStepMode === "descending" ? "off" : "descending";
                        autoStepRef.current = next;
                        setAutoStepMode(next);
                      }}
                      className={`py-2 rounded-lg text-[10px] font-bold transition border flex items-center justify-center gap-1 ${
                        autoStepMode === "descending"
                          ? "bg-blue-500/20 border-blue-500/40 text-blue-400"
                          : `${bgCard} ${borderColor} ${textSecondary} hover:${textPrimary}`
                      }`}
                    >
                      <TrendingDown className="w-3 h-3" />
                      Descending
                    </button>
                    <button
                      onClick={() => {
                        autoStepRef.current = "off";
                        setAutoStepMode("off");
                      }}
                      className={`py-2 rounded-lg text-[10px] font-bold transition border ${
                        autoStepMode === "off"
                          ? `bg-gradient-to-r ${drill.color} text-white border-transparent`
                          : `${bgCard} ${borderColor} ${textSecondary} hover:${textPrimary}`
                      }`}
                    >
                      Off
                    </button>
                    <button
                      onClick={() => {
                        const next = autoStepMode === "ascending" ? "off" : "ascending";
                        autoStepRef.current = next;
                        setAutoStepMode(next);
                      }}
                      className={`py-2 rounded-lg text-[10px] font-bold transition border flex items-center justify-center gap-1 ${
                        autoStepMode === "ascending"
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                          : `${bgCard} ${borderColor} ${textSecondary} hover:${textPrimary}`
                      }`}
                    >
                      <TrendingUp className="w-3 h-3" />
                      Ascending
                    </button>
                  </div>
                </div>

                {/* Range Warning */}
                {transposeStatus.warning && (
                  <div className={`mt-3 p-2.5 rounded-lg flex items-start gap-2 ${
                    transposeStatus.safe
                      ? "bg-amber-500/10 border border-amber-500/20"
                      : "bg-rose-500/10 border border-rose-500/20"
                  }`}>
                    <AlertTriangle className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${
                      transposeStatus.safe ? "text-amber-400" : "text-rose-400"
                    }`} />
                    <div>
                      <p className={`text-[10px] font-bold ${
                        transposeStatus.safe ? "text-amber-400" : "text-rose-400"
                      }`}>
                        {transposeStatus.safe ? "Range Notice" : "Out of Range"}
                      </p>
                      <p className={`text-[10px] ${textSecondary} mt-0.5 leading-relaxed`}>
                        {transposeStatus.warning}
                      </p>
                      <p className={`text-[9px] ${textMuted} mt-1 tabular-nums`}>
                        Now: {midiToNoteName(transposeStatus.lowestMidi)} – {midiToNoteName(transposeStatus.highestMidi)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Playback action triggers */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-5">
                <button
                  onClick={togglePause}
                  className={`px-4 sm:px-6 py-3 bg-gradient-to-r ${drill.color} text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-2xl shadow-${drill.glowColor}/40 hover:scale-105 transition`}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? "Pause" : "Resume"}
                </button>
                <button
                  onClick={() => startDrill(drill)}
                  className={`px-4 py-3 ${bgSubtle} border ${borderColor} ${textPrimary} font-bold rounded-xl text-xs sm:text-sm flex items-center gap-2 hover:scale-105 transition`}
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart
                </button>
                <button
                  onClick={handleReverse}
                  className={`px-4 py-3 ${bgSubtle} border ${borderColor} ${textPrimary} font-bold rounded-xl text-xs sm:text-sm flex items-center gap-2 hover:scale-105 transition`}
                  title={isReversed ? "Switch to ascending pattern" : "Switch to descending pattern"}
                >
                  <FlipHorizontal2 className={`w-4 h-4 ${isReversed ? "text-violet-400" : ""}`} />
                  {isReversed ? "Ascending" : "Descending"}
                </button>
              </div>
            </div>

            {/* RIGHT SIDEBAR: PROFESSIONAL METRICS & PEDAGOGY FOCUS */}
            <div className="space-y-4">
              
              {/* VOWEL MODIFIER CARD (Italian pure vowels Ah, Eh, Ee, Oh, Oo) */}
              {drill.isMajorScale && (
                <div className={`${bgSubtle} rounded-xl p-5 border ${borderColor}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Volume2 className={`w-4 h-4 text-${drill.glowColor}`} />
                    <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Italian Vowel Modifier</h4>
                  </div>
                  <p className={`text-[10px] ${textMuted} mb-3 leading-relaxed`}>
                    Practice using pure Italian vowels to lock in stable glottal alignment and consistent formants.
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(["Ah", "Eh", "Ee", "Oh", "Oo"] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => { setTargetVowel(v); triggerToast(`Vowel modified to [${v}]`, "info"); }}
                        className={`py-2 rounded-lg text-xs font-black transition border ${
                          targetVowel === v
                            ? `bg-gradient-to-r ${drill.color} text-white border-transparent shadow`
                            : `${bgCard} ${borderColor} ${textSecondary} hover:${textPrimary}`
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* CLASSIFICATION & PURPOSE CARD */}
              <div className={`${bgSubtle} rounded-xl p-5`}>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className={`w-4 h-4 text-${drill.glowColor}`} />
                  <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Exercise Classification</h4>
                </div>
                <div className={`text-xs font-bold ${textPrimary} mb-1`}>
                  {drill.isMajorScale ? drill.classification : "Standard Register Warm-Up"}
                </div>
                <p className={`text-[11px] ${textSecondary} leading-relaxed`}>
                  Mechanical Goal: <strong>{drill.subtitle}</strong>. Designed to condition consistent subglottal pressure and rapid cricothyroid coordination.
                </p>
              </div>

              {/* BIOMECHANICAL FOCUS CARD */}
              <div className={`${bgSubtle} rounded-xl p-5`}>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className={`w-4 h-4 text-${drill.glowColor}`} />
                  <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Biomechanical Focus</h4>
                </div>
                <p className={`text-[11px] ${textSecondary} leading-relaxed font-medium`}>
                  {drill.isMajorScale 
                    ? drill.biomechanicalFocus 
                    : "Condition steady cord-thinning on ascending intervals. Keep the soft palate lifted and shoulders completely silent."
                  }
                </p>
              </div>

              {/* PERFORMANCE METRICS CARD */}
              <div className={`${bgSubtle} rounded-xl p-5`}>
                <div className="flex items-center gap-2 mb-3">
                  <Target className={`w-4 h-4 text-${drill.glowColor}`} />
                  <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Performance Metrics</h4>
                </div>
                <ul className="space-y-2">
                  {(drill.isMajorScale ? drill.performanceMetrics : drill.benefits)?.map((metric, i) => (
                    <li key={i} className={`text-[11px] ${textSecondary} flex items-start gap-2 leading-relaxed`}>
                      <span className={`text-${drill.glowColor} font-bold mt-0.5`}>✓</span>
                      <span>{metric}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* DYNAMIC PROGRESSION TARGET CARD */}
              {drill.isMajorScale && drill.tempoTargets && (
                <div className={`${bgSubtle} rounded-xl p-5 border-2 border-dashed border-violet-500/20`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Gauge className={`w-4 h-4 text-${drill.glowColor}`} />
                    <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Dynamic Progression</h4>
                  </div>
                  
                  {/* Interactive tempo target */}
                  <div className="flex items-center justify-between mb-3 bg-black/20 p-2.5 rounded-lg border border-white/[0.05]">
                    <div>
                      <span className={`text-[9px] ${textMuted} uppercase font-bold block`}>Current BPM Tempo</span>
                      <strong className={`text-base font-black ${textPrimary} tabular-nums`}>{customBpm} BPM</strong>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => { setCustomBpm((b) => Math.max(60, b - 5)); }}
                        className={`w-7 h-7 rounded bg-white/5 border ${borderColor} hover:bg-white/10 text-xs font-bold flex items-center justify-center`}
                      >
                        -
                      </button>
                      <button 
                        onClick={() => { setCustomBpm((b) => Math.min(150, b + 5)); }}
                        className={`w-7 h-7 rounded bg-white/5 border ${borderColor} hover:bg-white/10 text-xs font-bold flex items-center justify-center`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 text-[10px]">
                    <div className="flex justify-between">
                      <span className={textSecondary}>Beginner Target:</span>
                      <strong className={textPrimary}>{drill.tempoTargets.beginner} BPM</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className={textSecondary}>Advanced Elite Target:</span>
                      <strong className="text-amber-400 font-bold">{drill.tempoTargets.advanced} BPM</strong>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {cycleBreakSeconds > 0 && !showWaterBreak && (
            <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center p-4">
              <div className={`${bgCard} border ${borderColor} rounded-2xl px-6 py-4 text-center shadow-2xl backdrop-blur-md`}> 
                <div className="text-3xl mb-1">⏸️</div>
                <div className={`text-sm font-black ${textPrimary}`}>Cycle Break</div>
                <div className={`text-xs ${textSecondary}`}>Next round starts in {cycleBreakSeconds}s</div>
              </div>
            </div>
          )}

          {/* Mid-session hydration break */}
          {showWaterBreak && (
            <div className="absolute inset-0 z-30 bg-black/65 backdrop-blur-md flex items-center justify-center p-4">
              <div className={`${bgCard} border-2 border-sky-400/40 rounded-2xl p-7 text-center max-w-sm shadow-2xl shadow-sky-500/20`}>
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-400 to-cyan-600 mx-auto flex items-center justify-center mb-4 shadow-2xl shadow-sky-500/40 animate-pulse">
                  <span className="text-4xl">💧</span>
                </div>
                <h3 className={`text-xl font-black ${textPrimary} mb-2`}>Water Break</h3>
                <p className={`text-xs ${textSecondary} mb-5 leading-relaxed`}>
                  You reached the middle of this 4-minute exercise. Take a few sips of water,
                  relax your jaw, reset your breath, then continue the second half.
                </p>
                <div className={`${bgSubtle} border ${borderColor} rounded-xl p-3 mb-5 text-left`}>
                  <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>Hydration cue</div>
                  <ul className={`text-[11px] ${textSecondary} space-y-1 list-disc pl-4`}>
                    <li>Keep shoulders relaxed</li>
                    <li>Release tongue and jaw tension</li>
                    <li>Inhale low before restarting</li>
                  </ul>
                </div>
                <button
                  onClick={continueAfterWaterBreak}
                  className="w-full bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-600 hover:to-cyan-700 text-white font-bold py-3 rounded-xl text-sm shadow-lg shadow-sky-500/20 transition"
                >
                  Continue Exercise
                </button>
              </div>
            </div>
          )}

          {/* Completion overlay */}
          {progress === 100 && !isPlaying && (
            <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-md flex items-center justify-center">
              <div className={`${bgCard} border-2 border-emerald-500/30 rounded-2xl p-8 text-center max-w-sm`}>
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 mx-auto flex items-center justify-center mb-4 shadow-2xl shadow-emerald-500/40 animate-bounce">
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </div>
                <h3 className={`text-xl font-bold ${textPrimary} mb-2`}>Drill Complete!</h3>
                <p className={`text-xs ${textSecondary} mb-4`}>+50 points • Advanced profile saved</p>
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                  Excellent work
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===========================================================
  // RENDER: DRILL SELECTION LIST VIEW (The Main Lobby)
  // ===========================================================
  const completedCount = activeDrillsList.filter((d) => completedDrills.has(d.id)).length;

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-6 relative overflow-hidden`}>
        <div className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl ${selectedProfile.color} opacity-5 rounded-full blur-3xl`}></div>
        
        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedProfile.color} flex items-center justify-center text-3xl shadow-2xl shadow-${selectedProfile.glowColor}/30`}>
              {selectedProfile.emoji}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className={`text-2xl font-bold ${textPrimary}`}>{selectedProfile.label}</h2>
                <span className={`text-sm ${textMuted} font-semibold`}>{selectedProfile.amharic}</span>
              </div>
              <div className={`flex items-center gap-3 text-[11px] ${textMuted}`}>
                <span className={`flex items-center gap-1 ${bgSubtle} px-2 py-0.5 rounded font-bold`}>
                  <Music2 className={`w-2.5 h-2.5 text-${selectedProfile.glowColor}`} />
                  {selectedProfile.range}
                </span>
                <span className="capitalize">{selectedProfile.gender} voice</span>
              </div>
              <p className={`text-xs ${textSecondary} mt-2 max-w-md`}>{selectedProfile.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className={`${bgSubtle} px-3 py-2 rounded-xl text-center`}>
              <div className={`text-lg font-bold ${textPrimary}`}>{completedCount}/{activeDrillsList.length}</div>
              <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider`}>Completed</div>
            </div>
            <div className={`${bgSubtle} px-3 py-2 rounded-xl text-center`}>
              <div className="text-lg font-bold text-orange-400 flex items-center gap-1 justify-center">
                <Flame className="w-3.5 h-3.5 fill-orange-400" />{streak}
              </div>
              <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider`}>Streak</div>
            </div>
            <button
              onClick={() => setSelectedVoice(null)}
              className={`${bgSubtle} hover:bg-violet-500/10 ${textSecondary} hover:text-violet-400 text-[11px] font-bold px-3 py-2 rounded-xl transition`}
            >
              Change voice
            </button>
          </div>
        </div>
      </div>

      {/* Mode Suite selection switcher tabs */}
      <div className={`${bgCard} border ${borderColor} rounded-xl p-1.5 flex gap-1`}>
        <button
          onClick={() => setSuiteMode("standard")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
            suiteMode === "standard"
              ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg"
              : `${textSecondary} hover:${textPrimary}`
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          Standard Register Warm-ups
          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
            suiteMode === "standard" ? "bg-white/20" : bgSubtle
          }`}>4 drills</span>
        </button>
        <button
          onClick={() => setSuiteMode("major_scales")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
            suiteMode === "major_scales"
              ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg"
              : `${textSecondary} hover:${textPrimary}`
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          10 Core Major Scale Exercises
          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
            suiteMode === "major_scales" ? "bg-white/20" : bgSubtle
          }`}>10 scales</span>
        </button>
      </div>

      {/* Scale BPM tempo & vowel customizer lobby (Only visible on Major Scales modes) */}
      {suiteMode === "major_scales" && (
        <div className={`${bgCard} border ${borderColor} rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4`}>
          {/* Target Vowel card selection */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Volume2 className="w-4 h-4 text-violet-400" />
              <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Choose Target Practice Vowel</h4>
            </div>
            <p className={`text-[10px] ${textMuted} mb-3`}>Target pure formants on pure Italian vowel modifiers.</p>
            <div className="grid grid-cols-5 gap-1.5">
              {(["Ah", "Eh", "Ee", "Oh", "Oo"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setTargetVowel(v)}
                  className={`py-2 rounded-lg text-xs font-black transition border ${
                    targetVowel === v
                      ? "bg-violet-600 border-transparent text-white shadow"
                      : `${bgSubtle} ${borderColor} ${textSecondary} hover:${textPrimary}`
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Target custom BPM selection */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-violet-400" />
                <h4 className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Set Practice BPM Tempo</h4>
              </div>
              <p className={`text-[10px] ${textMuted} mb-3`}>Adjust scale speeds (60 BPM - 150 BPM).</p>
            </div>
            <div className="flex items-center gap-4 bg-black/20 p-2.5 rounded-xl border border-white/[0.05]">
              <span className={`text-xs font-black ${textPrimary} flex-1`}>{customBpm} Beats Per Minute (BPM)</span>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => setCustomBpm((b) => Math.max(60, b - 5))}
                  className={`w-8 h-8 rounded-lg bg-white/5 border ${borderColor} hover:bg-white/10 text-sm font-bold flex items-center justify-center`}
                >
                  -
                </button>
                <button 
                  onClick={() => setCustomBpm((b) => Math.min(150, b + 5))}
                  className={`w-8 h-8 rounded-lg bg-white/5 border ${borderColor} hover:bg-white/10 text-sm font-bold flex items-center justify-center`}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drill selections grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeDrillsList.map((drill) => {
          const Icon = drill.icon;
          const isCompleted = completedDrills.has(drill.id);
          return (
            <div
              key={drill.id}
              className={`relative ${bgCard} border ${borderColor} rounded-2xl overflow-hidden group hover:border-${drill.glowColor}/40 hover:shadow-2xl hover:shadow-${drill.glowColor}/10 transition-all duration-300 cursor-pointer`}
              onClick={() => startDrill(drill)}
            >
              <div className={`absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl ${drill.bgGradient} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              <div className={`h-1 bg-gradient-to-r ${drill.color}`}></div>

              <div className="relative p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${drill.color} flex items-center justify-center shadow-xl shadow-${drill.glowColor}/30 group-hover:scale-110 transition`}>
                      <Icon className="w-6 h-6 text-white" />
                      <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${drill.color} opacity-0 group-hover:opacity-50 group-hover:animate-ping`}></div>
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${textPrimary}`}>{drill.title}</h3>
                      <p className={`text-[10px] ${textMuted} font-semibold uppercase tracking-wider mt-0.5`}>
                        {drill.isMajorScale ? "Core Major Scale Exercise" : drill.subtitle}
                      </p>
                    </div>
                  </div>

                  {isCompleted && (
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                  )}
                </div>

                <p className={`text-xs ${textSecondary} leading-relaxed mb-4`}>{drill.description}</p>

                {/* Pattern graph */}
                <div className={`${bgSubtle} rounded-lg p-3 mb-4`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider`}>Scale Pattern</div>
                    <div className={`text-[10px] font-bold ${textPrimary} tabular-nums`}>{drill.rangeLabel}</div>
                  </div>
                  <div className="flex items-end gap-1 h-12">
                    {drill.pattern.map((semitone, idx) => {
                      const minS = Math.min(...drill.pattern);
                      const maxS = Math.max(...drill.pattern);
                      const range = Math.max(1, maxS - minS);
                      const heightPct = ((semitone - minS) / range) * 100;
                      return (
                        <div
                          key={idx}
                          className={`flex-1 rounded-t bg-gradient-to-t ${drill.color} opacity-60 group-hover:opacity-100 transition-all duration-300`}
                          style={{
                            height: `${Math.max(20, heightPct)}%`,
                            transitionDelay: `${idx * 30}ms`
                          }}
                        ></div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Volume2 className={`w-3.5 h-3.5 text-${drill.glowColor}`} />
                      <span className={`text-[10px] font-bold ${textPrimary}`}>
                        {drill.isMajorScale ? `${Math.round(drill.pattern.length * (60 / customBpm))}s` : `${Math.floor(drill.duration / 60)}:${(drill.duration % 60).toString().padStart(2, "0")}`}
                      </span>
                    </div>
                    <div className={`w-px h-3 ${isDark ? "bg-white/10" : "bg-black/10"}`}></div>
                    <div className="flex items-center gap-1">
                      <Music2 className={`w-3.5 h-3.5 text-${drill.glowColor}`} />
                      <span className={`text-[10px] font-bold ${textPrimary}`}>{drill.pattern.length} notes</span>
                    </div>
                  </div>

                  <div className={`flex items-center gap-1.5 text-${drill.glowColor} text-xs font-bold opacity-0 group-hover:opacity-100 transition`}>
                    <span>Start drill</span>
                    <Play className="w-3 h-3 fill-current" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pro tip block */}
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-5 flex items-start gap-3`}>
        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${selectedProfile.color} flex items-center justify-center flex-shrink-0`}>
          <Zap className="w-4 h-4 text-white" />
        </div>
        <div>
          <h4 className={`text-xs font-bold ${textPrimary} mb-1`}>Tip for {selectedProfile.label} Singers</h4>
          <p className={`text-[11px] ${textSecondary} leading-relaxed`}>
            All exercises above are tuned to your {selectedProfile.label} range ({selectedProfile.range}). Start with chest voice to build foundation, then progress through mix to head voice. Never push beyond your comfortable range — vocal health comes first.
          </p>
        </div>
      </div>
    </div>
  );
}
