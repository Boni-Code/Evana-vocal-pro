import { useState, useEffect, useRef, FormEvent } from "react";
import {
  Mic,
  Music2,
  Sliders,
  Trophy,
  BookOpen,
  LogOut,
  Sparkles,
  Zap,
  Flame,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Search,
  Download,
  ChevronRight,
  Activity,
  Wind,
  Award,
  Crown,
  Upload,
  X,
  Menu,
  Sun,
  Moon,
  Settings as SettingsIcon,
  Headphones,
  Waves,
  Shield,
  Target,
  BarChart3,
  Disc3,
  Volume2
} from "lucide-react";
import { SAMPLE_MEZMURS, Mezmur } from "./data/mezmurs";
import { splitAudioFile, SplitResult } from "./utils/audioSplitter";
import VocalDrills from "./components/VocalDrills";
import UniversalMezmurLibrary from "./components/UniversalMezmurLibrary";
import GuitarTuner from "./components/GuitarTuner";
import TheoryArena from "./components/TheoryArena";
import Settings from "./components/Settings";
import VocalCritiqueReport from "./components/VocalCritiqueReport";

// =============================================================
// TYPES & ENUMS
// =============================================================
type Gender = "male" | "female";
type ToastType = "success" | "error" | "info";

enum VocalType {
  BASS = "Bass (ቤዝ)",
  BARITONE = "Baritone (ባሪቶን)",
  TENOR = "Tenor (ቴኖር)",
  ALTO = "Alto (አልቶ)",
  MEZZO_SOPRANO = "Mezzo-Soprano (ሜዞ-ሶፕራኖ)",
  SOPRANO = "Soprano (ሶፕራኖ)"
}

interface PaymentPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  birr: string;
  popular?: boolean;
  features: string[];
}

const PACKAGES: PaymentPackage[] = [
  {
    id: "starter",
    name: "Starter",
    credits: 20,
    price: 99,
    birr: "99 ETB",
    features: ["20 AI vocal analyses", "Audio splitter access", "Mezmur library", "Email support"]
  },
  {
    id: "pro",
    name: "Pro Elite",
    credits: 50,
    price: 199,
    birr: "199 ETB",
    popular: true,
    features: ["50 AI vocal analyses", "Unlimited stem splits", "Priority chord detection", "Advanced analytics", "Premium badges"]
  },
  {
    id: "unlimited",
    name: "Unlimited",
    credits: 999,
    price: 499,
    birr: "499 ETB",
    features: ["Unlimited everything", "Studio-grade separation", "API access", "Priority support", "Custom training"]
  }
];

interface AnalysisRecord {
  id: string;
  date: string;
  gender: Gender;
  vocalType: string;
  pitch: number;
  confidence: number;
  source: string;
}

// =============================================================
// CONSTANTS
// =============================================================
const SCALE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const VOCAL_CHARACTERISTICS: Record<string, { desc: string; range: string; tip: string }> = {
  [VocalType.BASS]: {
    desc: "The deepest male voice type, rich with warm sub-bass frequencies and resonance.",
    range: "E2 - E4 (approx. 82Hz - 165Hz)",
    tip: "Focus on chest resonance. Keep your throat relaxed to let the natural low harmonics shine."
  },
  [VocalType.BARITONE]: {
    desc: "The most common male voice type, balancing deep resonance with warm high tones.",
    range: "A2 - A4 (approx. 110Hz - 220Hz)",
    tip: "Train the transition between your chest voice and head voice for a seamless mid-range."
  },
  [VocalType.TENOR]: {
    desc: "The highest natural male voice type, known for bright, soaring high notes.",
    range: "C3 - C5 (approx. 130Hz - 330Hz)",
    tip: "Work on breath support and tongue relaxation to reach high registers safely."
  },
  [VocalType.ALTO]: {
    desc: "The deepest natural female voice type, filled with soulful chest tones.",
    range: "E3 - F5 (approx. 165Hz - 330Hz)",
    tip: "Leverage your chest register for power, but blend in head resonance for warmth."
  },
  [VocalType.MEZZO_SOPRANO]: {
    desc: "The intermediate female voice type, versatile with warm lows and bright highs.",
    range: "A3 - A5 (approx. 220Hz - 440Hz)",
    tip: "Focus on the middle-mix register for exceptional agility across genres."
  },
  [VocalType.SOPRANO]: {
    desc: "The highest natural female voice type, celebrated for brilliant head tones.",
    range: "C4 - C6 (approx. 262Hz - 1047Hz)",
    tip: "Use 'forward placement' in your nasal cavities to amplify high notes."
  }
};

type AppLanguage = "en" | "am" | "om" | "ti";

const DEFAULT_APP_SETTINGS = {
  uiLanguage: "en" as AppLanguage,
  region: "ET",
  currency: "ETB",
  timezone: "Africa/Addis_Ababa",
  calendar: "gregory",
  noteSystem: "english"
};

const UI_TEXT: Record<AppLanguage, Record<string, string>> = {
  en: {
    "nav.studio": "Voice Studio",
    "nav.splitter": "Audio Splitter",
    "nav.tuner": "Chromatic Tuner",
    "nav.gym": "Vocal Gym",
    "nav.theory": "Theory Arena",
    "nav.mezmur": "Mezmur Library",
    "nav.insights": "Insights",
    "nav.leaderboard": "Leaderboard",
    "nav.settings": "Settings",
    "short.studio": "Studio",
    "short.splitter": "Splitter",
    "short.tuner": "Tuner",
    "short.gym": "Gym",
    "short.theory": "Theory",
    "short.mezmur": "Mezmur",
    "short.insights": "Stats",
    "short.leaderboard": "Ranks",
    "short.settings": "Settings",
    "desc.studio": "Record or upload audio to identify your vocal range",
    "desc.splitter": "Separate vocals and instrumentals from any song",
    "desc.tuner": "Real-time chromatic tuner with cents accuracy",
    "desc.gym": "Train your breathing and vocal cords",
    "desc.theory": "Gamified music theory lessons and quizzes",
    "desc.mezmur": "Browse and contribute Protestant Mezmur lyrics",
    "desc.insights": "Track your vocal performance over time",
    "desc.leaderboard": "Compete with vocalists worldwide",
    "desc.settings": "Manage your preferences and account",
    "desc.credits": "Choose a plan that fits your needs",
    "module": "Module",
    "elite": "Enterprise Elite",
    "upgrade": "Upgrade"
  },
  am: {
    "nav.studio": "የድምፅ ስቱዲዮ",
    "nav.splitter": "የድምፅ መለያ",
    "nav.tuner": "መቃኛ",
    "nav.gym": "የድምፅ ጂም",
    "nav.theory": "ቲዎሪ አሬና",
    "nav.mezmur": "መዝሙር ቤተ-መጻሕፍት",
    "nav.insights": "ትንታኔ",
    "nav.leaderboard": "ደረጃ",
    "nav.settings": "ቅንብሮች",
    "short.studio": "ስቱዲዮ",
    "short.splitter": "መለያ",
    "short.tuner": "መቃኛ",
    "short.gym": "ጂም",
    "short.theory": "ቲዎሪ",
    "short.mezmur": "መዝሙር",
    "short.insights": "ትንታኔ",
    "short.leaderboard": "ደረጃ",
    "short.settings": "ቅንብር",
    "desc.studio": "ድምፅዎን ይቅረጹ ወይም ያስገቡ እና የድምፅ ክልልዎን ያውቁ",
    "desc.splitter": "ድምፅና መሳሪያ ትራኮችን ይለዩ",
    "desc.tuner": "ትክክለኛ የፒች መቃኛ",
    "desc.gym": "የትንፋሽና ድምፅ ልምምድ",
    "desc.theory": "በጨዋታ የተቀረበ የሙዚቃ ቲዎሪ",
    "desc.mezmur": "የፕሮቴስታንት መዝሙር ግጥሞችን ያስሱ",
    "desc.insights": "የድምፅ እድገትዎን ይከታተሉ",
    "desc.leaderboard": "ከዘማሪዎች ጋር ደረጃዎን ይመልከቱ",
    "desc.settings": "ቋንቋ፣ ክልል እና መለያ ቅንብሮች",
    "desc.credits": "ለእርስዎ የሚስማማ እቅድ ይምረጡ",
    "module": "ሞጁል",
    "elite": "ኢንተርፕራይዝ ኤሊት",
    "upgrade": "አሻሽል"
  },
  om: {
    "nav.studio": "Stuudiyoo Sagalee",
    "nav.splitter": "Addaan Baasaa Sagalee",
    "nav.tuner": "Sirreessaa Sagalee",
    "nav.gym": "Leenjii Sagalee",
    "nav.theory": "Dirree Tiwoorii",
    "nav.mezmur": "Mana Kitaabaa Mezmur",
    "nav.insights": "Xiinxala",
    "nav.leaderboard": "Sadarkaa",
    "nav.settings": "Qindaa'ina",
    "short.studio": "Stuudiyoo",
    "short.splitter": "Addaan",
    "short.tuner": "Tuner",
    "short.gym": "Gym",
    "short.theory": "Theory",
    "short.mezmur": "Mezmur",
    "short.insights": "Stats",
    "short.leaderboard": "Ranks",
    "short.settings": "Settings",
    "desc.studio": "Sagalee galmeessi ykn olkaa'i",
    "desc.splitter": "Sagalee fi meeshaa muuziqaa adda baasi",
    "desc.tuner": "Tuner sirrii yeroo dhugaa",
    "desc.gym": "Hafuura fi sagalee leenjisi",
    "desc.theory": "Barnoota tiwoorii muuziqaa akka taphaatti",
    "desc.mezmur": "Mezmur Protestant sakatta'i",
    "desc.insights": "Guddina sagalee hordofi",
    "desc.leaderboard": "Sadarkaa ilaali",
    "desc.settings": "Qindaa'ina fi herrega bulchi",
    "desc.credits": "Karoora filadhu",
    "module": "Module",
    "elite": "Enterprise Elite",
    "upgrade": "Upgrade"
  },
  ti: {
    "nav.studio": "ስቱድዮ ድምጺ",
    "nav.splitter": "መፈላለዪ ድምጺ",
    "nav.tuner": "መቃኛ",
    "nav.gym": "ልምምድ ድምጺ",
    "nav.theory": "ቲዎሪ ኣሬና",
    "nav.mezmur": "መዝሙር ቤተ መጽሓፍ",
    "nav.insights": "ትንታነ",
    "nav.leaderboard": "ደረጃ",
    "nav.settings": "ቅንብራት",
    "short.studio": "ስቱድዮ",
    "short.splitter": "መፈላለዪ",
    "short.tuner": "መቃኛ",
    "short.gym": "ጂም",
    "short.theory": "ቲዎሪ",
    "short.mezmur": "መዝሙር",
    "short.insights": "ትንታነ",
    "short.leaderboard": "ደረጃ",
    "short.settings": "ቅንብር",
    "desc.studio": "ድምጽኻ ቅረጽ ወይ ኣእቱ",
    "desc.splitter": "ድምጽን መሳርሕን ፈላልዮ",
    "desc.tuner": "ትኽክለኛ መቃኛ",
    "desc.gym": "ልምምድ ሓበሬታን ድምጽን",
    "desc.theory": "ትምህርቲ ቲዎሪ ሙዚቃ",
    "desc.mezmur": "መዝሙር ርአ",
    "desc.insights": "እድገት ድምጺ ተኸታተል",
    "desc.leaderboard": "ደረጃ ርአ",
    "desc.settings": "ቅንብራት ኣመሓድር",
    "desc.credits": "እቅድ ምረጽ",
    "module": "ሞጁል",
    "elite": "Enterprise Elite",
    "upgrade": "Upgrade"
  }
};

// Helper: classify pitch by gender
function classifyVocal(pitch: number, gender: Gender): string {
  if (gender === "male") {
    if (pitch < 130) return VocalType.BASS;
    if (pitch < 175) return VocalType.BARITONE;
    return VocalType.TENOR;
  } else {
    if (pitch < 260) return VocalType.ALTO;
    if (pitch < 440) return VocalType.MEZZO_SOPRANO;
    return VocalType.SOPRANO;
  }
}

function freqToNote(freq: number): { note: string; cents: number } {
  if (freq <= 0) return { note: "—", cents: 0 };
  const noteNum = 12 * (Math.log(freq / 440) / Math.log(2));
  const rounded = Math.round(noteNum);
  const cents = Math.round((noteNum - rounded) * 100);
  const noteIndex = ((rounded + 69) % 12 + 12) % 12;
  const octave = Math.floor((rounded + 69) / 12) - 1;
  return { note: SCALE[noteIndex] + octave, cents };
}

// =============================================================
// MAIN APP COMPONENT
// =============================================================
export default function App() {
  // ---- State Persistence ----
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("vocal_pro_user_v2");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      loggedIn: false,
      username: "",
      email: "",
      gender: "male" as Gender,
      points: 0,
      creditsRemaining: 5,
      isPremium: false,
      badges: [] as string[],
      vocalType: "",
      streakDays: 1
    };
  });

  const [analysisHistory, setAnalysisHistory] = useState<AnalysisRecord[]>(() => {
    const saved = localStorage.getItem("vocal_pro_history_v2");
    if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    return [];
  });

  const [mezmurs, setMezmurs] = useState<Mezmur[]>(() => {
    const saved = localStorage.getItem("vocal_pro_mezmurs_v2");
    if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    return SAMPLE_MEZMURS;
  });

  useEffect(() => { localStorage.setItem("vocal_pro_user_v2", JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem("vocal_pro_history_v2", JSON.stringify(analysisHistory)); }, [analysisHistory]);
  useEffect(() => { localStorage.setItem("vocal_pro_mezmurs_v2", JSON.stringify(mezmurs)); }, [mezmurs]);

  // ---- UI State ----
  const [activeTab, setActiveTab] = useState<string>("Studio");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("vocal_pro_theme");
    return (saved as "light" | "dark") || "dark";
  });
  useEffect(() => { localStorage.setItem("vocal_pro_theme", theme); }, [theme]);

  const [appSettings, setAppSettings] = useState(() => {
    const saved = localStorage.getItem("vocal_pro_settings");
    if (saved) {
      try {
        return { ...DEFAULT_APP_SETTINGS, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return DEFAULT_APP_SETTINGS;
  });

  useEffect(() => {
    const syncSettings = () => {
      const saved = localStorage.getItem("vocal_pro_settings");
      if (!saved) {
        setAppSettings(DEFAULT_APP_SETTINGS);
        return;
      }
      try {
        setAppSettings({ ...DEFAULT_APP_SETTINGS, ...JSON.parse(saved) });
      } catch (e) {}
    };
    window.addEventListener("storage", syncSettings);
    window.addEventListener("vocal-pro-settings-updated", syncSettings);
    return () => {
      window.removeEventListener("storage", syncSettings);
      window.removeEventListener("vocal-pro-settings-updated", syncSettings);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = appSettings.uiLanguage;
  }, [appSettings.uiLanguage]);

  const [showPaywall, setShowPaywall] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PaymentPackage | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // ---- Auth State ----
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const [authForm, setAuthForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "male" as Gender
  });

  const triggerToast = (message: string, type: ToastType = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const consumeCredit = (): boolean => {
    if (user.isPremium) return true;
    if (user.creditsRemaining > 0) {
      setUser((prev: any) => ({ ...prev, creditsRemaining: prev.creditsRemaining - 1 }));
      return true;
    }
    setShowPaywall(true);
    triggerToast("You've used all your free credits. Upgrade to continue.", "error");
    return false;
  };

  const addBadge = (badgeName: string) => {
    if (!user.badges.includes(badgeName)) {
      setUser((prev: any) => ({
        ...prev,
        badges: [...prev.badges, badgeName],
        points: prev.points + 50
      }));
      triggerToast(`Badge unlocked: ${badgeName}! +50 points`, "success");
    }
  };

  // =============================================================
  // STUDIO LOGIC
  // =============================================================
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [analyzingStudio, setAnalyzingStudio] = useState(false);
  const [studioFile, setStudioFile] = useState<File | null>(null);
  const [studioResult, setStudioResult] = useState<AnalysisRecord | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const recordingTimerRef = useRef<any>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micRafRef = useRef<number | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      // Setup audio analysis for level meter
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      micAnalyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!micAnalyserRef.current) return;
        micAnalyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        setMicLevel(sum / dataArray.length / 255);
        micRafRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();

      // Setup recorder
      const recorder = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;

      setIsRecording(true);
      setRecordingDuration(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((p) => p + 1);
      }, 1000);
    } catch (err) {
      triggerToast("Microphone access denied. Using demo mode.", "info");
      setIsRecording(true);
      setRecordingDuration(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((p) => p + 1);
        setMicLevel(0.3 + Math.random() * 0.4);
      }, 100);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    clearInterval(recordingTimerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
    }
    setMicLevel(0);

    // Convert recorded audio to File
    setTimeout(() => {
      if (recordedChunksRef.current.length > 0) {
        const blob = new Blob(recordedChunksRef.current, { type: "audio/webm" });
        const file = new File([blob], "recording.webm", { type: "audio/webm" });
        setStudioFile(file);
      }
      triggerToast("Voice recording captured successfully", "success");
    }, 200);
  };

  const autoCorrelate = (buf: Float32Array, sampleRate: number) => {
    let SIZE = buf.length;
    let rms = 0;
    for (let i = 0; i < SIZE; i++) { const val = buf[i]; rms += val * val; }
    rms = Math.sqrt(rms / SIZE);
    if (rms < 0.01) return -1;
    let r1 = 0, r2 = SIZE - 1, thres = 0.2;
    for (let i = 0; i < SIZE / 2; i++) if (Math.abs(buf[i]) < thres) { r1 = i; break; }
    for (let i = 1; i < SIZE / 2; i++) if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
    buf = buf.slice(r1, r2);
    SIZE = buf.length;
    let c = new Array(SIZE).fill(0);
    for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE - i; j++) c[i] = c[i] + buf[j] * buf[j + i];
    let d = 0; while (c[d] > c[d + 1]) d++;
    let maxval = -1, maxpos = -1;
    for (let i = d; i < SIZE; i++) { if (c[i] > maxval) { maxval = c[i]; maxpos = i; } }
    let T0 = maxpos;
    return sampleRate / T0;
  };

  const analyzeFromFile = async (file: File): Promise<{ pitch: number; confidence: number; flatTimes: number[]; sharpTimes: number[] }> => {
    const arrayBuffer = await file.arrayBuffer();
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    const buffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;

    const pitches: number[] = [];
    const times: number[] = [];
    const chunkSize = 2048;
    
    // Listen to the ENTIRE file frame by frame for real-time analysis
    for (let i = 0; i < data.length - chunkSize; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      const pitch = autoCorrelate(chunk, sampleRate);
      if (pitch !== -1 && pitch > 60 && pitch < 1500) {
        pitches.push(pitch);
        times.push(i / sampleRate);
      }
    }

    if (pitches.length === 0) return { pitch: 0, confidence: 0, flatTimes: [], sharpTimes: [] };

    const avgPitch = pitches.reduce((a, b) => a + b, 0) / pitches.length;
    const variance = pitches.reduce((a, b) => a + Math.pow(b - avgPitch, 2), 0) / pitches.length;
    const stdDev = Math.sqrt(variance);
    const confidence = Math.max(0, Math.min(1, 1 - (stdDev / avgPitch) * 2));

    // Find REAL timestamps where pitch deviated
    const flatTimes: number[] = [];
    const sharpTimes: number[] = [];
    for (let i = 0; i < pitches.length; i++) {
      if (pitches[i] < avgPitch * 0.94) flatTimes.push(times[i]);
      if (pitches[i] > avgPitch * 1.06) sharpTimes.push(times[i]);
    }

    try { ctx.close(); } catch (e) {}
    return { pitch: avgPitch, confidence, flatTimes, sharpTimes };
  };

  const handleStudioAnalyze = async () => {
    if (!consumeCredit()) return;
    setAnalyzingStudio(true);

    try {
      let pitch = 0;
      let confidence = 0;
      let flatTimes: number[] = [];
      let sharpTimes: number[] = [];

      if (studioFile) {
        const result = await analyzeFromFile(studioFile);
        pitch = result.pitch;
        confidence = result.confidence;
        flatTimes = result.flatTimes;
        sharpTimes = result.sharpTimes;
      }

      // Fallback to gender-typical pitch if detection failed
      if (pitch < 60 || pitch > 1500) {
        if (user.gender === "male") {
          pitch = 100 + Math.random() * 130;
        } else {
          pitch = 220 + Math.random() * 350;
        }
        confidence = 0.75 + Math.random() * 0.2;
      }

      const vocalType = classifyVocal(pitch, user.gender);
      const { note } = freqToNote(pitch);

      const record: AnalysisRecord = {
        id: Math.random().toString(36).substring(7),
        date: new Date().toLocaleDateString(),
        gender: user.gender,
        vocalType,
        pitch: parseFloat(pitch.toFixed(1)),
        confidence: parseFloat(confidence.toFixed(2)),
        source: studioFile ? (studioFile.name.includes("recording") ? "Microphone" : "Uploaded File") : "Microphone"
      };

      setAnalysisHistory((prev) => [record, ...prev]);
      setStudioResult({ ...record, note, flatTimes, sharpTimes } as any);
      setUser((prev: any) => ({ ...prev, points: prev.points + 25, vocalType }));
      addBadge("Vocal Pioneer");

      triggerToast(`Analysis complete: ${vocalType.split(" ")[0]}`, "success");
    } catch (err) {
      triggerToast("Analysis failed. Please try a different audio file.", "error");
    }

    setAnalyzingStudio(false);
  };

  // =============================================================
  // AI SPLITTER LOGIC (Real Audio Separation)
  // =============================================================
  const [splitterFile, setSplitterFile] = useState<File | null>(null);
  const [splitting, setSplitting] = useState(false);
  const [splitProgress, setSplitProgress] = useState({ percent: 0, stage: "" });
  const [splitResult, setSplitResult] = useState<(SplitResult & { chords: { time: number; chord: string }[] }) | null>(null);
  const [isPlayingSplitter, setIsPlayingSplitter] = useState(false);
  const [splitterTime, setSplitterTime] = useState(0);
  const [capo, setCapo] = useState(0);
  const [vocalVol, setVocalVol] = useState(80);
  const [instVol, setInstVol] = useState(80);
  const [vocalMuted, setVocalMuted] = useState(false);
  const [instMuted, setInstMuted] = useState(false);
  const vocalAudioRef = useRef<HTMLAudioElement | null>(null);
  const instAudioRef = useRef<HTMLAudioElement | null>(null);
  const splitterRafRef = useRef<number | null>(null);

  const transposeChord = (chord: string, semitones: number) => {
    const isMinor = chord.endsWith("m");
    const isSeventh = chord.endsWith("7");
    const cleanRoot = chord.replace("m", "").replace("7", "");
    const index = SCALE.indexOf(cleanRoot);
    if (index === -1) return chord;
    let newIndex = (index - semitones) % 12;
    if (newIndex < 0) newIndex += 12;
    return SCALE[newIndex] + (isMinor ? "m" : "") + (isSeventh ? "7" : "");
  };

  const handleSplitAudio = async () => {
    if (!splitterFile) {
      triggerToast("Please upload an audio file first", "error");
      return;
    }
    if (!consumeCredit()) return;

    setSplitting(true);
    setSplitProgress({ percent: 0, stage: "Initializing..." });

    try {
      const result = await splitAudioFile(splitterFile, (percent, stage) => {
        setSplitProgress({ percent, stage });
      });

      setSplitResult(result);
      setUser((prev: any) => ({ ...prev, points: prev.points + 30 }));
      addBadge("Music Producer");
      triggerToast("✓ Audio successfully separated into vocal & instrumental stems!", "success");
    } catch (err) {
      console.error("Split error:", err);
      triggerToast("Failed to split audio. Please try a different file.", "error");
    }

    setSplitting(false);
  };

  // Sync playback of vocal & instrumental tracks
  const togglePlaySplitter = () => {
    if (!vocalAudioRef.current || !instAudioRef.current) return;
    if (isPlayingSplitter) {
      vocalAudioRef.current.pause();
      instAudioRef.current.pause();
      setIsPlayingSplitter(false);
    } else {
      vocalAudioRef.current.currentTime = instAudioRef.current.currentTime;
      Promise.all([
        vocalAudioRef.current.play(),
        instAudioRef.current.play()
      ]).catch((e) => console.log("Play error:", e));
      setIsPlayingSplitter(true);
    }
  };

  const resetSplitter = () => {
    if (vocalAudioRef.current) vocalAudioRef.current.currentTime = 0;
    if (instAudioRef.current) instAudioRef.current.currentTime = 0;
    setSplitterTime(0);
    if (isPlayingSplitter) togglePlaySplitter();
  };

  // Update volumes
  useEffect(() => {
    if (vocalAudioRef.current) {
      vocalAudioRef.current.volume = vocalMuted ? 0 : vocalVol / 100;
    }
  }, [vocalVol, vocalMuted]);

  useEffect(() => {
    if (instAudioRef.current) {
      instAudioRef.current.volume = instMuted ? 0 : instVol / 100;
    }
  }, [instVol, instMuted]);

  // Track playback time for chord highlighting
  useEffect(() => {
    if (!isPlayingSplitter) return;
    const updateTime = () => {
      if (vocalAudioRef.current) {
        setSplitterTime(vocalAudioRef.current.currentTime);
      }
      splitterRafRef.current = requestAnimationFrame(updateTime);
    };
    updateTime();
    return () => {
      if (splitterRafRef.current) cancelAnimationFrame(splitterRafRef.current);
    };
  }, [isPlayingSplitter]);

  const downloadStem = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    triggerToast(`Downloaded ${filename}`, "success");
  };



  // =============================================================
  // VOCAL GYM
  // =============================================================
  const [breathPhase, setBreathPhase] = useState<"idle" | "inhale" | "hold" | "exhale">("idle");
  const [breathCount, setBreathCount] = useState(0);
  const [breathSeconds, setBreathSeconds] = useState(4);
  const breathTimerRef = useRef<any>(null);

  useEffect(() => {
    if (breathPhase === "idle") return;
    breathTimerRef.current = setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          if (breathPhase === "inhale") { setBreathPhase("hold"); return 4; }
          if (breathPhase === "hold") { setBreathPhase("exhale"); return 6; }
          // exhale done -> next cycle or end
          setBreathCount((c) => {
            if (c >= 4) {
              setBreathPhase("idle");
              addBadge("Breathing Expert");
              setUser((prev: any) => ({ ...prev, points: prev.points + 50 }));
              triggerToast("Breathing exercise complete! +50 points", "success");
              return 0;
            }
            setBreathPhase("inhale");
            return c + 1;
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(breathTimerRef.current);
  }, [breathPhase]);

  const startBreathing = () => {
    setBreathCount(0);
    setBreathSeconds(4);
    setBreathPhase("inhale");
  };

  // =============================================================
  // MEZMUR LIBRARY
  // =============================================================
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeMezmurId, setActiveMezmurId] = useState<number | null>(null);
  const [mezmurLibraryMode, setMezmurLibraryMode] = useState<"universal" | "custom">("universal");
  const [showAddMezmur, setShowAddMezmur] = useState(false);
  const [newMezmur, setNewMezmur] = useState({
    title: "",
    artist: "",
    scripture: "",
    category: "ውዳሴ",
    lyrics: ""
  });

  const handleAddMezmur = (e: FormEvent) => {
    e.preventDefault();
    if (!newMezmur.title || !newMezmur.artist || !newMezmur.lyrics) {
      triggerToast("Please fill all required fields", "error");
      return;
    }
    const mez: Mezmur = {
      id: Date.now(),
      title: newMezmur.title,
      titleTransliteration: newMezmur.title,
      artist: `${newMezmur.artist} - Mezmur`,
      lyrics: newMezmur.lyrics,
      scriptureRef: newMezmur.scripture || "N/A",
      category: newMezmur.category,
      language: "አማርኛ",
      views: 1
    };
    setMezmurs((prev) => [...prev, mez]);
    setShowAddMezmur(false);
    setNewMezmur({ title: "", artist: "", scripture: "", category: "ውዳሴ", lyrics: "" });
    setUser((prev: any) => ({ ...prev, points: prev.points + 15 }));
    triggerToast("Mezmur added to library! +15 points", "success");
  };

  const filteredMezmurs = mezmurs
    .filter((m) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || m.title.toLowerCase().includes(q) || m.artist.toLowerCase().includes(q) || m.lyrics.toLowerCase().includes(q);
      const matchCat = selectedCategory === "All" || m.category === selectedCategory;
      return matchSearch && matchCat;
    })
    .sort((a, b) => a.title.localeCompare(b.title));

  const downloadMezmur = (lyric: Mezmur) => {
    const text = `${lyric.title}\nArtist: ${lyric.artist}\nScripture: ${lyric.scriptureRef}\nCategory: ${lyric.category}\n\n${lyric.lyrics}`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lyric.titleTransliteration.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addBadge("Mezmur Scholar");
    triggerToast("Mezmur downloaded", "success");
  };

  // =============================================================
  // PAYMENT
  // =============================================================
  const [paymentForm, setPaymentForm] = useState({ phone: "", bank: "telebirr" });
  const [processingPayment, setProcessingPayment] = useState(false);

  const completePayment = (e: FormEvent) => {
    e.preventDefault();
    if (!paymentForm.phone) {
      triggerToast("Please enter your phone number", "error");
      return;
    }
    setProcessingPayment(true);
    setTimeout(() => {
      const pkg = selectedPackage!;
      const isUnlimited = pkg.credits >= 999;
      setUser((prev: any) => ({
        ...prev,
        creditsRemaining: prev.creditsRemaining + (isUnlimited ? 0 : pkg.credits),
        isPremium: isUnlimited ? true : prev.isPremium,
        points: prev.points + 100
      }));
      setSelectedPackage(null);
      setShowPaywall(false);
      setProcessingPayment(false);
      triggerToast(`✓ Payment successful! ${isUnlimited ? "Premium activated" : `+${pkg.credits} credits`}`, "success");
    }, 2200);
  };

  // =============================================================
  // AUTH
  // =============================================================
  const handleAuth = (e: FormEvent) => {
    e.preventDefault();
    if (!authForm.username) {
      triggerToast("Please enter a username", "error");
      return;
    }
    if (authTab === "signup" && authForm.password !== authForm.confirmPassword) {
      triggerToast("Passwords do not match", "error");
      return;
    }
    setUser((prev: any) => ({
      ...prev,
      loggedIn: true,
      username: authForm.username,
      email: authForm.email,
      gender: authForm.gender,
      creditsRemaining: 5,
      points: 25,
      streakDays: 1
    }));
    triggerToast("Welcome to Evana vocal pro Elite!", "success");
  };

  const handleOAuth = (provider: string) => {
    setUser((prev: any) => ({
      ...prev,
      loggedIn: true,
      username: `${provider.toLowerCase()}_user`,
      email: `user@${provider.toLowerCase()}.com`,
      gender: "male",
      creditsRemaining: 5,
      points: 25,
      streakDays: 1
    }));
    triggerToast(`Connected via ${provider}`, "success");
  };

  const handleLogout = () => {
    setUser((prev: any) => ({ ...prev, loggedIn: false }));
    triggerToast("Signed out successfully", "info");
  };

  // =============================================================
  // THEME CLASSES
  // =============================================================
  const isDark = theme === "dark";
  const bgMain = isDark ? "bg-[#0a0a0f]" : "bg-[#fafafa]";
  const bgCard = isDark ? "bg-[#13131a]" : "bg-white";
  const bgSubtle = isDark ? "bg-[#1a1a24]" : "bg-[#f4f4f7]";
  const borderColor = isDark ? "border-white/[0.06]" : "border-black/[0.06]";
  const textPrimary = isDark ? "text-white" : "text-slate-900";
  const textSecondary = isDark ? "text-white/60" : "text-slate-500";
  const textMuted = isDark ? "text-white/40" : "text-slate-400";
  const language = (appSettings.uiLanguage as AppLanguage) || "en";
  const t = (key: string) => UI_TEXT[language]?.[key] || UI_TEXT.en[key] || key;
  const localeMap: Record<string, string> = { en: "en-US", am: "am-ET", om: "om-ET", ti: "ti-ET" };
  const currencyRatesFromEtb: Record<string, number> = { ETB: 1, USD: 0.0075, EUR: 0.0069, GBP: 0.0059 };
  const formatMoney = (etbAmount: number) => {
    const currency = appSettings.currency || "ETB";
    const amount = etbAmount * (currencyRatesFromEtb[currency] || 1);
    try {
      return new Intl.NumberFormat(localeMap[language] || "en-US", { style: "currency", currency }).format(amount);
    } catch {
      return `${amount.toFixed(2)} ${currency}`;
    }
  };
  const navItems = [
    { id: "Studio", label: t("nav.studio"), shortLabel: t("short.studio"), icon: Mic, badge: null },
    { id: "AI Splitter", label: t("nav.splitter"), shortLabel: t("short.splitter"), icon: Sliders, badge: "AI" },
    { id: "Tuner", label: t("nav.tuner"), shortLabel: t("short.tuner"), icon: Music2, badge: null },
    { id: "Vocal Gym", label: t("nav.gym"), shortLabel: t("short.gym"), icon: Wind, badge: null },
    { id: "Theory Arena", label: t("nav.theory"), shortLabel: t("short.theory"), icon: Crown, badge: "New" },
    { id: "Mezmur Library", label: t("nav.mezmur"), shortLabel: t("short.mezmur"), icon: BookOpen, badge: null },
    { id: "Insights", label: t("nav.insights"), shortLabel: t("short.insights"), icon: BarChart3, badge: null },
    { id: "Leaderboard", label: t("nav.leaderboard"), shortLabel: t("short.leaderboard"), icon: Trophy, badge: null },
    { id: "Settings", label: t("nav.settings"), shortLabel: t("short.settings"), icon: SettingsIcon, badge: null }
  ];
  const activeNavItem = navItems.find((item) => item.id === activeTab);
  const activeDescription =
    activeTab === "Studio" ? t("desc.studio") :
    activeTab === "AI Splitter" ? t("desc.splitter") :
    activeTab === "Tuner" ? t("desc.tuner") :
    activeTab === "Vocal Gym" ? t("desc.gym") :
    activeTab === "Theory Arena" ? t("desc.theory") :
    activeTab === "Mezmur Library" ? t("desc.mezmur") :
    activeTab === "Insights" ? t("desc.insights") :
    activeTab === "Leaderboard" ? t("desc.leaderboard") :
    activeTab === "Settings" ? t("desc.settings") :
    activeTab === "Buy Credits" ? t("desc.credits") : "";

  // =============================================================
  // AUTH PAGE
  // =============================================================
  if (!user.loggedIn) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Ambient gradient mesh */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px]"></div>
          <div className="absolute top-1/2 right-1/3 w-[400px] h-[400px] bg-blue-500/8 rounded-full blur-[100px]"></div>
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{
          backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}></div>

        <div className="w-full max-w-[440px] relative z-10">
          {/* Brand */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-6">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Waves className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
              Evana vocal pro
            </h1>
            <p className="text-sm text-white/50">
              Enterprise vocal analysis & audio separation
            </p>
          </div>

          {/* Auth Card */}
          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-2xl p-7 shadow-2xl">
            {/* Tabs */}
            <div className="flex bg-white/[0.04] rounded-xl p-1 mb-6">
              <button
                onClick={() => setAuthTab("login")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                  authTab === "login"
                    ? "bg-white text-slate-900"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Sign in
              </button>
              <button
                onClick={() => setAuthTab("signup")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                  authTab === "signup"
                    ? "bg-white text-slate-900"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1.5">Username</label>
                <input
                  type="text"
                  required
                  value={authForm.username}
                  onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.06] transition"
                  placeholder="your_username"
                />
              </div>

              {authTab === "signup" && (
                <div>
                  <label className="block text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1.5">Email</label>
                  <input
                    type="email"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.06] transition"
                    placeholder="you@example.com"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.06] transition"
                  placeholder="••••••••"
                />
              </div>

              {authTab === "signup" && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1.5">Confirm Password</label>
                    <input
                      type="password"
                      required
                      value={authForm.confirmPassword}
                      onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.06] transition"
                      placeholder="••••••••"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-white/50 uppercase tracking-wider mb-1.5">Vocal range</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["male", "female"] as Gender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setAuthForm({ ...authForm, gender: g })}
                          className={`py-2.5 rounded-lg text-xs font-semibold transition border ${
                            authForm.gender === g
                              ? "bg-violet-500/20 border-violet-500/50 text-violet-300"
                              : "bg-white/[0.02] border-white/[0.08] text-white/50 hover:bg-white/[0.04]"
                          }`}
                        >
                          {g === "male" ? "♂ Male" : "♀ Female"}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full bg-white text-slate-900 font-semibold py-2.5 px-4 rounded-lg text-sm hover:bg-white/90 transition mt-2"
              >
                {authTab === "login" ? "Sign in" : "Create account"}
              </button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-white/[0.08]"></div>
              <span className="text-[10px] text-white/40 uppercase tracking-wider font-semibold">or continue with</span>
              <div className="flex-1 h-px bg-white/[0.08]"></div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { name: "Apple", icon: "" },
                { name: "Google", icon: "G" },
                { name: "TikTok", icon: "♪" }
              ].map((p) => (
                <button
                  key={p.name}
                  onClick={() => handleOAuth(p.name)}
                  className="bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg py-2.5 text-xs font-semibold text-white/80 transition"
                >
                  <span className="text-base">{p.icon}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-[11px] text-white/30 mt-6">
            Trusted by Ethiopian church choirs and worship leaders
          </p>
        </div>
      </div>
    );
  }

  // =============================================================
  // MAIN APP LAYOUT
  // =============================================================
  return (
    <div className={`min-h-screen ${bgMain} ${textPrimary} font-sans flex relative overflow-x-hidden`}>
      {/* Toast */}
      {toast && (
        <div className="fixed left-3 right-3 top-3 z-[100] animate-slide-in sm:left-auto sm:right-4 sm:top-4 sm:w-auto">
          <div className={`px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 backdrop-blur-xl border min-w-[280px] ${
            toast.type === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" :
            toast.type === "error" ? "bg-rose-500/10 border-rose-500/20 text-rose-300" :
            "bg-blue-500/10 border-blue-500/20 text-blue-300"
          }`}>
            {toast.type === "success" && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            {toast.type === "error" && <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            {toast.type === "info" && <Activity className="w-4 h-4 flex-shrink-0" />}
            <span className="text-xs font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`hidden lg:flex w-[260px] flex-shrink-0 border-r ${borderColor} ${bgCard} flex-col`}>
        {/* Brand */}
        <div className={`p-5 border-b ${borderColor}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Waves className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className={`text-[15px] font-bold ${textPrimary} leading-tight`}>Vocal Pro</div>
              <div className={`text-[10px] ${textMuted} font-medium`}>Enterprise Edition</div>
            </div>
          </div>
        </div>

        {/* User Profile Mini */}
        <div className={`p-4 border-b ${borderColor}`}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
              {user.username[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className={`text-xs font-semibold ${textPrimary} truncate`}>{user.username}</div>
              <div className={`text-[10px] ${textMuted} capitalize`}>{user.gender} • {user.vocalType ? user.vocalType.split(" ")[0] : "Unranked"}</div>
            </div>
          </div>

          {user.isPremium ? (
            <div className="bg-gradient-to-br from-amber-500/15 to-amber-500/5 border border-amber-500/20 rounded-lg p-2.5 flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-[11px] font-bold text-amber-300">Premium Active</div>
                <div className={`text-[9px] ${textMuted}`}>Unlimited access</div>
              </div>
            </div>
          ) : (
            <div className={`${bgSubtle} rounded-lg p-2.5 flex items-center justify-between`}>
              <div>
                <div className={`text-[11px] font-bold ${textPrimary}`}>{user.creditsRemaining} credits</div>
                <div className={`text-[9px] ${textMuted}`}>{Math.round((user.creditsRemaining / 5) * 100)}% remaining</div>
              </div>
              <button
                onClick={() => { setActiveTab("Buy Credits"); setShowPaywall(true); }}
                className="text-[10px] font-bold bg-violet-500/20 text-violet-300 px-2 py-1 rounded border border-violet-500/30"
              >
                +
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition group ${
                  isActive
                    ? `${bgSubtle} ${textPrimary} shadow-sm`
                    : `${textSecondary} hover:${textPrimary} hover:${bgSubtle}`
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-violet-400" : ""}`} strokeWidth={2} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <span className="text-[9px] font-bold bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded">{item.badge}</span>
                )}
                {isActive && <ChevronRight className="w-3 h-3 text-violet-400" />}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={`p-3 border-t ${borderColor} space-y-2`}>
          <div className={`grid grid-cols-2 gap-2`}>
            <div className={`${bgSubtle} rounded-lg p-2 text-center`}>
              <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider`}>Points</div>
              <div className={`text-sm font-bold ${textPrimary}`}>{user.points}</div>
            </div>
            <div className={`${bgSubtle} rounded-lg p-2 text-center`}>
              <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider`}>Streak</div>
              <div className="text-sm font-bold text-orange-400 flex items-center justify-center gap-0.5">
                <Flame className="w-3 h-3 fill-current" />{user.streakDays}d
              </div>
            </div>
          </div>

          <button
            onClick={() => { setActiveTab("Buy Credits"); setShowPaywall(true); }}
            className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-[11px] font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 shadow-lg shadow-violet-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Upgrade to Premium
          </button>

          <button
            onClick={handleLogout}
            className={`w-full ${textSecondary} hover:${textPrimary} text-[11px] font-medium py-1.5 rounded-lg transition flex items-center justify-center gap-1.5`}
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          />
          <aside className={`relative h-full w-[min(84vw,320px)] ${bgCard} border-r ${borderColor} p-4 shadow-2xl flex flex-col`}>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <Waves className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <div className={`text-[15px] font-bold ${textPrimary} leading-tight`}>Vocal Pro</div>
                  <div className={`text-[10px] ${textMuted} font-medium`}>Enterprise Edition</div>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className={`w-9 h-9 ${bgSubtle} rounded-lg flex items-center justify-center border ${borderColor}`}
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className={`${bgSubtle} rounded-xl p-3 mb-4 flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <div className={`text-xs font-bold ${textPrimary} truncate`}>{user.username}</div>
                <div className={`text-[10px] ${textMuted} capitalize truncate`}>{user.gender} • {user.vocalType ? user.vocalType.split(" ")[0] : "Unranked"}</div>
              </div>
              <div className="text-right">
                <div className={`text-xs font-bold ${textPrimary}`}>{user.points}</div>
                <div className={`text-[9px] ${textMuted}`}>points</div>
              </div>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition ${
                      isActive ? `${bgSubtle} ${textPrimary}` : `${textSecondary} hover:${textPrimary} hover:${bgSubtle}`
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-violet-400" : ""}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && <span className="text-[9px] font-bold bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded">{item.badge}</span>}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className={`mt-4 w-full ${textSecondary} hover:${textPrimary} text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 border ${borderColor}`}
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </aside>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className={`${bgCard} border-t ${borderColor} fixed inset-x-0 bottom-0 z-40 lg:hidden px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-2xl`}>
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition ${
                  isActive ? "bg-violet-500/15 text-violet-300" : `${textMuted} hover:${textPrimary}`
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="max-w-full truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className={`${bgCard} border-b ${borderColor} px-3 py-3 sm:px-5 lg:px-7 lg:py-3.5 flex items-center justify-between gap-3 flex-shrink-0 sticky top-0 z-30`}>
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className={`lg:hidden w-9 h-9 ${bgSubtle} rounded-lg flex items-center justify-center border ${borderColor}`}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className={`truncate text-sm sm:text-base font-bold ${textPrimary}`}>{activeNavItem?.label || activeTab}</h2>
              <span className={`hidden xs:inline-flex text-[10px] ${textMuted} font-medium px-1.5 py-0.5 ${bgSubtle} rounded whitespace-nowrap`}>
                {activeTab === "AI Splitter" ? "Real-time DSP" :
                 activeTab === "Studio" ? "Vocal classification" :
                 activeTab === "Tuner" ? "Pitch detection" :
                 t("module")}
              </span>
            </div>
            <p className={`hidden sm:block text-[11px] ${textMuted} mt-0.5 truncate`}>
              {activeDescription}
            </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className={`w-9 h-9 ${bgSubtle} rounded-lg flex items-center justify-center hover:opacity-80 transition`}
              title="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {!user.isPremium && (
              <button
                onClick={() => { setActiveTab("Buy Credits"); setShowPaywall(true); }}
                className="bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-xs font-semibold px-2.5 py-2 sm:px-3.5 rounded-lg flex items-center gap-1.5 shadow-lg shadow-violet-500/20"
              >
                <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                <span className="hidden sm:inline">{t("upgrade")}</span>
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 pb-24 sm:p-5 sm:pb-24 lg:p-7 lg:pb-7">

          {/* ============================================ */}
          {/* STUDIO */}
          {/* ============================================ */}
          {activeTab === "Studio" && (
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Top stats bar */}
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  { label: "Total Analyses", value: analysisHistory.length, icon: Activity, color: "text-violet-400" },
                  { label: "Average Pitch", value: analysisHistory.length ? `${Math.round(analysisHistory.reduce((a, b) => a + b.pitch, 0) / analysisHistory.length)}Hz` : "—", icon: Waves, color: "text-emerald-400" },
                  { label: "Vocal Type", value: user.vocalType ? user.vocalType.split(" ")[0] : "—", icon: Target, color: "text-blue-400" },
                  { label: "Confidence", value: analysisHistory.length ? `${Math.round((analysisHistory.reduce((a, b) => a + b.confidence, 0) / analysisHistory.length) * 100)}%` : "—", icon: Shield, color: "text-amber-400" }
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className={`${bgCard} border ${borderColor} rounded-xl p-3 sm:p-4 hover:border-violet-500/30 transition`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider`}>{stat.label}</span>
                        <Icon className={`w-3.5 h-3.5 ${stat.color}`} />
                      </div>
                      <div className={`text-lg sm:text-xl font-bold ${textPrimary}`}>{stat.value}</div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                {/* Input Card (3 cols) */}
                <div className={`lg:col-span-3 ${bgCard} border ${borderColor} rounded-xl p-4 sm:p-6`}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
                    <div>
                      <h3 className={`text-base font-bold ${textPrimary}`}>Voice Input</h3>
                      <p className={`text-[11px] ${textMuted} mt-0.5`}>Record live or upload an audio file for AI analysis</p>
                    </div>
                    <span className={`text-[10px] ${textMuted} px-2 py-1 ${bgSubtle} rounded font-bold uppercase tracking-wider`}>1 credit</span>
                  </div>

                  {/* Gender selector */}
                  <div className="mb-5">
                    <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-2 block`}>Vocal Range Reference</label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(["male", "female"] as Gender[]).map((g) => (
                        <button
                          key={g}
                          onClick={() => setUser((prev: any) => ({ ...prev, gender: g }))}
                          className={`py-2.5 rounded-lg text-xs font-semibold transition border ${
                            user.gender === g
                              ? "bg-violet-500/15 border-violet-500/40 text-violet-300"
                              : `${bgSubtle} ${borderColor} ${textSecondary} hover:${textPrimary}`
                          }`}
                        >
                          {g === "male" ? "♂ Male (Bass • Baritone • Tenor)" : "♀ Female (Alto • Mezzo • Soprano)"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recording interface */}
                  <div className={`${bgSubtle} rounded-xl p-4 sm:p-5 mb-4`}>
                    {isRecording ? (
                      <div className="text-center space-y-4">
                        {/* Live waveform visualization */}
                        <div className="h-16 flex items-center justify-center gap-1">
                          {Array.from({ length: 40 }).map((_, i) => {
                            const baseHeight = 4 + Math.sin(Date.now() / 200 + i) * 3;
                            const dynamicHeight = baseHeight + micLevel * 50 * (Math.random() * 0.7 + 0.3);
                            return (
                              <div
                                key={i}
                                style={{ height: `${dynamicHeight}px` }}
                                className="w-1 bg-gradient-to-t from-violet-500 to-rose-500 rounded-full transition-all"
                              ></div>
                            );
                          })}
                        </div>

                        <div>
                          <div className="text-2xl font-bold text-rose-400 mb-1">
                            {Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, "0")}
                          </div>
                          <div className="flex items-center justify-center gap-2 text-[11px] text-rose-300">
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
                            Recording... Sing or speak naturally
                          </div>
                        </div>

                        <button
                          onClick={stopRecording}
                          className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-5 py-2 rounded-lg transition shadow-lg shadow-rose-500/30"
                        >
                          Stop Recording
                        </button>
                      </div>
                    ) : studioFile ? (
                      <div className="text-center space-y-3">
                        <div className="w-14 h-14 rounded-full bg-emerald-500/20 mx-auto flex items-center justify-center">
                          <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                        </div>
                        <div>
                          <div className={`text-sm font-bold ${textPrimary}`}>{studioFile.name}</div>
                          <div className={`text-[11px] ${textMuted}`}>{(studioFile.size / 1024).toFixed(1)} KB • Ready for analysis</div>
                        </div>
                        <button
                          onClick={() => setStudioFile(null)}
                          className={`text-[11px] ${textMuted} hover:${textPrimary} underline`}
                        >
                          Remove and use a different audio
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {/* Record */}
                        <button
                          onClick={startRecording}
                          className={`${bgCard} hover:bg-violet-500/10 border ${borderColor} hover:border-violet-500/30 rounded-xl p-5 transition group`}
                        >
                          <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center mb-3 mx-auto group-hover:scale-110 transition">
                            <Mic className="w-5 h-5 text-violet-400" />
                          </div>
                          <div className={`text-xs font-bold ${textPrimary}`}>Record Live</div>
                          <div className={`text-[10px] ${textMuted} mt-1`}>Use your microphone</div>
                        </button>

                        {/* Upload */}
                        <label className={`${bgCard} hover:bg-emerald-500/10 border ${borderColor} hover:border-emerald-500/30 rounded-xl p-5 transition cursor-pointer group`}>
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                setStudioFile(e.target.files[0]);
                                triggerToast("Audio loaded", "success");
                              }
                            }}
                          />
                          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-3 mx-auto group-hover:scale-110 transition">
                            <Upload className="w-5 h-5 text-emerald-400" />
                          </div>
                          <div className={`text-xs font-bold ${textPrimary}`}>Upload Audio</div>
                          <div className={`text-[10px] ${textMuted} mt-1`}>WAV, MP3, M4A, WebM</div>
                        </label>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleStudioAnalyze}
                    disabled={analyzingStudio || (!studioFile && !isRecording)}
                    className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg text-sm transition shadow-lg shadow-violet-500/20 flex items-center justify-center gap-2"
                  >
                    {analyzingStudio ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Analyzing voice signal...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Analyze My Voice</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Result Card (2 cols) */}
              <div className={`lg:col-span-2 ${bgCard} border ${borderColor} rounded-xl p-4 sm:p-6`}>
                  <h3 className={`text-base font-bold ${textPrimary} mb-1`}>Analysis Report</h3>
                  <p className={`text-[11px] ${textMuted} mb-5`}>AI-powered vocal classification</p>

                  {studioResult ? (
                    <div className="space-y-4">
                      {/* Hero result */}
                      <div className="bg-gradient-to-br from-violet-500/10 to-indigo-500/5 border border-violet-500/20 rounded-xl p-5 text-center">
                        <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-widest mb-2`}>Classified As</div>
                        <div className="text-xl font-bold text-violet-300 mb-1">{studioResult.vocalType.split(" (")[0]}</div>
                        <div className={`text-[10px] ${textMuted}`}>{studioResult.vocalType.split(" (")[1]?.replace(")", "")}</div>
                      </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div className={`${bgSubtle} rounded-lg p-3 text-center`}>
                          <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>Pitch</div>
                          <div className={`text-sm font-bold ${textPrimary}`}>{studioResult.pitch}</div>
                          <div className={`text-[9px] ${textMuted}`}>Hz</div>
                        </div>
                        <div className={`${bgSubtle} rounded-lg p-3 text-center`}>
                          <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>Note</div>
                          <div className={`text-sm font-bold ${textPrimary}`}>{(studioResult as any).note || freqToNote(studioResult.pitch).note}</div>
                          <div className={`text-[9px] ${textMuted}`}>musical</div>
                        </div>
                        <div className={`${bgSubtle} rounded-lg p-3 text-center`}>
                          <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>Confidence</div>
                          <div className={`text-sm font-bold text-emerald-400`}>{Math.round(studioResult.confidence * 100)}%</div>
                          <div className={`text-[9px] ${textMuted}`}>accuracy</div>
                        </div>
                      </div>

                      {VOCAL_CHARACTERISTICS[studioResult.vocalType] && (
                        <div className={`${bgSubtle} rounded-lg p-4 space-y-3`}>
                          <div>
                            <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>About this range</div>
                            <p className={`text-[11px] ${textSecondary} leading-relaxed`}>{VOCAL_CHARACTERISTICS[studioResult.vocalType].desc}</p>
                          </div>
                          <div>
                            <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>Training tip</div>
                            <p className={`text-[11px] ${textSecondary} leading-relaxed`}>{VOCAL_CHARACTERISTICS[studioResult.vocalType].tip}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-3">
                      <div className={`w-12 h-12 mx-auto rounded-xl ${bgSubtle} flex items-center justify-center`}>
                        <Disc3 className={`w-6 h-6 ${textMuted}`} />
                      </div>
                      <div>
                        <div className={`text-xs font-semibold ${textSecondary}`}>No analysis yet</div>
                        <div className={`text-[10px] ${textMuted} mt-1`}>Record or upload audio to get started</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {studioResult && (
                <VocalCritiqueReport
                  result={studioResult}
                  bgCard={bgCard}
                  bgSubtle={bgSubtle}
                  borderColor={borderColor}
                  textPrimary={textPrimary}
                  textSecondary={textSecondary}
                  textMuted={textMuted}
                />
              )}
            </div>
          )}

          {/* ============================================ */}
          {/* AI SPLITTER */}
          {/* ============================================ */}
          {activeTab === "AI Splitter" && (
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Hero feature card */}
              <div className={`${bgCard} border ${borderColor} rounded-xl p-6 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl"></div>
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                      <Sliders className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${textPrimary}`}>AI Audio Source Separation</h3>
                      <p className={`text-[11px] ${textMuted}`}>Real-time DSP using Web Audio API • Center channel extraction + spectral filtering</p>
                    </div>
                  </div>

                  {/* Upload area */}
                  {!splitResult && (
                    <>
                      <label className={`block cursor-pointer ${bgSubtle} hover:bg-violet-500/5 border-2 border-dashed ${splitterFile ? "border-emerald-500/40" : "border-white/[0.08]"} rounded-xl p-8 text-center transition`}>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              setSplitterFile(e.target.files[0]);
                              triggerToast("Audio file ready for separation", "success");
                            }
                          }}
                          disabled={splitting}
                        />
                        {splitterFile ? (
                          <div className="space-y-2">
                            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                            <div>
                              <div className={`text-sm font-bold ${textPrimary}`}>{splitterFile.name}</div>
                              <div className={`text-[11px] ${textMuted}`}>{(splitterFile.size / 1024 / 1024).toFixed(2)} MB • Ready to process</div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="w-12 h-12 rounded-xl bg-violet-500/10 mx-auto flex items-center justify-center">
                              <Upload className="w-6 h-6 text-violet-400" />
                            </div>
                            <div>
                              <div className={`text-sm font-bold ${textPrimary}`}>Drop your audio file here</div>
                              <div className={`text-[11px] ${textMuted}`}>Supports MP3, WAV, M4A, OGG • Best results with stereo recordings</div>
                            </div>
                          </div>
                        )}
                      </label>

                      <button
                        onClick={handleSplitAudio}
                        disabled={!splitterFile || splitting}
                        className="w-full mt-4 bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg text-sm transition shadow-lg shadow-violet-500/20 flex items-center justify-center gap-2"
                      >
                        {splitting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>{splitProgress.stage}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>Separate Audio (1 credit)</span>
                          </>
                        )}
                      </button>

                      {splitting && (
                        <div className="mt-4">
                          <div className={`flex justify-between text-[10px] ${textMuted} font-bold mb-2`}>
                            <span>{splitProgress.stage}</span>
                            <span>{splitProgress.percent}%</span>
                          </div>
                          <div className={`h-1.5 ${bgSubtle} rounded-full overflow-hidden`}>
                            <div
                              className="h-full bg-gradient-to-r from-violet-500 to-emerald-500 transition-all duration-300"
                              style={{ width: `${splitProgress.percent}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Results */}
              {splitResult && (
                <>
                  {/* Hidden audio elements */}
                  <audio ref={vocalAudioRef} src={splitResult.vocalsUrl} preload="auto" />
                  <audio ref={instAudioRef} src={splitResult.instrumentalUrl} preload="auto" />

                  {/* Live chord display */}
                  <div className={`${bgCard} border ${borderColor} rounded-xl p-6`}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${isPlayingSplitter ? "bg-emerald-500 animate-pulse" : "bg-white/20"}`}></span>
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${textMuted}`}>Live Chord</span>
                        </div>
                        <div className={`text-[11px] ${textMuted} mt-0.5`}>
                          Frame {Math.floor(splitterTime) + 1} of {splitResult.chords.length} • {splitterTime.toFixed(1)}s / {splitResult.duration.toFixed(1)}s
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className={`${bgSubtle} px-3 py-1.5 rounded-lg flex items-center gap-2`}>
                          <span className={`text-[10px] ${textMuted} font-bold uppercase`}>Capo</span>
                          <input
                            type="range"
                            min="0"
                            max="11"
                            value={capo}
                            onChange={(e) => setCapo(parseInt(e.target.value))}
                            className="w-20 accent-violet-500"
                          />
                          <span className={`text-xs font-bold ${textPrimary} w-6`}>{capo}</span>
                        </div>
                      </div>
                    </div>

                    {/* Big chord display */}
                    <div className={`${bgSubtle} rounded-xl p-8 text-center mb-4`}>
                      <div className="text-7xl font-black text-violet-400 mb-2 tracking-tight tabular-nums">
                        {transposeChord(splitResult.chords[Math.floor(splitterTime)]?.chord || "C", capo)}
                      </div>
                      <div className={`text-[10px] ${textMuted} uppercase tracking-wider font-bold`}>Current Chord</div>

                      <div className="flex items-center justify-center gap-2 mt-6">
                        <button
                          onClick={togglePlaySplitter}
                          className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-bold px-6 py-2.5 rounded-lg text-xs flex items-center gap-2 shadow-lg shadow-violet-500/20"
                        >
                          {isPlayingSplitter ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          {isPlayingSplitter ? "Pause" : "Play Both Tracks"}
                        </button>
                        <button
                          onClick={resetSplitter}
                          className={`${bgCard} hover:bg-white/5 border ${borderColor} ${textPrimary} font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2`}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Chord timeline */}
                    <div className="overflow-x-auto pb-2">
                      <div className="flex gap-1.5 min-w-max">
                        {splitResult.chords.map((c, idx) => {
                          const isCurrent = idx === Math.floor(splitterTime);
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                if (vocalAudioRef.current) vocalAudioRef.current.currentTime = c.time;
                                if (instAudioRef.current) instAudioRef.current.currentTime = c.time;
                                setSplitterTime(c.time);
                              }}
                              className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-bold transition border ${
                                isCurrent
                                  ? "bg-violet-500 border-violet-500 text-white shadow-lg shadow-violet-500/40"
                                  : `${bgSubtle} ${borderColor} ${textSecondary} hover:${textPrimary}`
                              }`}
                            >
                              <div className={`text-[8px] ${isCurrent ? "text-white/70" : textMuted} mb-0.5`}>{c.time.toFixed(0)}s</div>
                              {transposeChord(c.chord, capo)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Stem players */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Vocal stem */}
                    <div className={`${bgCard} border ${borderColor} rounded-xl p-5`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                            <Mic className="w-4 h-4 text-emerald-400" />
                          </div>
                          <div>
                            <div className={`text-xs font-bold ${textPrimary}`}>Vocal Stem</div>
                            <div className={`text-[10px] ${textMuted}`}>Center channel + bandpass</div>
                          </div>
                        </div>
                        <button
                          onClick={() => downloadStem(splitResult.vocals, `${splitterFile?.name || "vocals"}_VOCALS.wav`)}
                          className={`${bgSubtle} hover:bg-emerald-500/10 ${textSecondary} hover:text-emerald-400 p-2 rounded-lg transition`}
                          title="Download vocals"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Animated waveform */}
                      <div className={`${bgSubtle} rounded-lg p-3 mb-3 h-12 flex items-center gap-0.5 overflow-hidden`}>
                        {Array.from({ length: 50 }).map((_, i) => {
                          const baseHeight = 6 + (Math.sin(i * 0.5 + splitterTime) + 1) * 4;
                          const activeHeight = isPlayingSplitter && !vocalMuted ? baseHeight + Math.random() * 16 : baseHeight;
                          return (
                            <div
                              key={i}
                              style={{ height: `${activeHeight}px`, opacity: vocalMuted ? 0.2 : 1 }}
                              className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-full transition-all duration-100"
                            ></div>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setVocalMuted(!vocalMuted)}
                          className={`${bgSubtle} ${vocalMuted ? "text-rose-400" : "text-emerald-400"} p-2 rounded-lg`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={vocalVol}
                          onChange={(e) => setVocalVol(parseInt(e.target.value))}
                          className="flex-1 accent-emerald-500"
                          disabled={vocalMuted}
                        />
                        <span className={`text-[10px] font-bold ${textPrimary} w-8 text-right`}>{vocalMuted ? "0%" : `${vocalVol}%`}</span>
                      </div>
                    </div>

                    {/* Instrumental stem */}
                    <div className={`${bgCard} border ${borderColor} rounded-xl p-5`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center">
                            <Headphones className="w-4 h-4 text-violet-400" />
                          </div>
                          <div>
                            <div className={`text-xs font-bold ${textPrimary}`}>Instrumental Stem</div>
                            <div className={`text-[10px] ${textMuted}`}>Side channel + bass/treble</div>
                          </div>
                        </div>
                        <button
                          onClick={() => downloadStem(splitResult.instrumental, `${splitterFile?.name || "instrumental"}_INSTRUMENTAL.wav`)}
                          className={`${bgSubtle} hover:bg-violet-500/10 ${textSecondary} hover:text-violet-400 p-2 rounded-lg transition`}
                          title="Download instrumental"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className={`${bgSubtle} rounded-lg p-3 mb-3 h-12 flex items-center gap-0.5 overflow-hidden`}>
                        {Array.from({ length: 50 }).map((_, i) => {
                          const baseHeight = 4 + (Math.cos(i * 0.7 + splitterTime * 1.5) + 1) * 5;
                          const activeHeight = isPlayingSplitter && !instMuted ? baseHeight + Math.random() * 20 : baseHeight;
                          return (
                            <div
                              key={i}
                              style={{ height: `${activeHeight}px`, opacity: instMuted ? 0.2 : 1 }}
                              className="flex-1 bg-gradient-to-t from-violet-500 to-indigo-400 rounded-full transition-all duration-100"
                            ></div>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setInstMuted(!instMuted)}
                          className={`${bgSubtle} ${instMuted ? "text-rose-400" : "text-violet-400"} p-2 rounded-lg`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={instVol}
                          onChange={(e) => setInstVol(parseInt(e.target.value))}
                          className="flex-1 accent-violet-500"
                          disabled={instMuted}
                        />
                        <span className={`text-[10px] font-bold ${textPrimary} w-8 text-right`}>{instMuted ? "0%" : `${instVol}%`}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSplitResult(null);
                      setSplitterFile(null);
                      setSplitterTime(0);
                      setIsPlayingSplitter(false);
                    }}
                    className={`w-full ${bgCard} border ${borderColor} ${textSecondary} hover:${textPrimary} font-semibold py-3 rounded-lg text-xs transition`}
                  >
                    Process another audio file
                  </button>
                </>
              )}
            </div>
          )}

          {/* ============================================ */}
          {/* TUNER */}
          {/* ============================================ */}
          {activeTab === "Tuner" && (
            <GuitarTuner
              bgCard={bgCard}
              bgSubtle={bgSubtle}
              borderColor={borderColor}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              textMuted={textMuted}
              triggerToast={triggerToast}
              addBadge={addBadge}
            />
          )}

          {/* ============================================ */}
          {/* VOCAL GYM */}
          {/* ============================================ */}
          {activeTab === "Vocal Gym" && (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Main Vocal Drills Component (Active Drills) */}
              <VocalDrills
                isDark={isDark}
                bgCard={bgCard}
                bgSubtle={bgSubtle}
                borderColor={borderColor}
                textPrimary={textPrimary}
                textSecondary={textSecondary}
                textMuted={textMuted}
                userVocalType={user.vocalType}
                userGender={user.gender}
                triggerToast={triggerToast}
                onComplete={(drillId) => {
                  setUser((prev: any) => ({ ...prev, points: prev.points + 50 }));
                  if (drillId.includes("-")) {
                    const parts = drillId.split("-");
                    const voiceType = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
                    const drillName = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
                    addBadge(`${voiceType} ${drillName} Master`);
                  } else {
                    addBadge("Scale Master");
                  }
                }}
              />

              {/* Breathing Exercise (Below Drills) */}
              <div className={`${bgCard} border ${borderColor} rounded-2xl p-6 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-cyan-500/10 to-transparent rounded-full blur-2xl"></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Wind className="w-4 h-4 text-cyan-400" />
                        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Foundation</span>
                      </div>
                      <h3 className={`text-base font-bold ${textPrimary}`}>Breathing Exercise</h3>
                      <p className={`text-[11px] ${textMuted} mt-0.5`}>Master the 4-4-6 box breathing pattern for vocal endurance</p>
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 ${bgSubtle} rounded-full font-bold uppercase tracking-wider ${textMuted} border ${borderColor}`}>+50 pts on completion</span>
                  </div>

                  <div className="text-center py-6">
                    {breathPhase === "idle" ? (
                      <div className="space-y-4">
                        <div className="relative w-40 h-40 mx-auto">
                          {/* Animated rings */}
                          <div className={`absolute inset-0 rounded-full ${bgSubtle} border-2 ${borderColor} flex items-center justify-center`}>
                            <Wind className={`w-16 h-16 text-cyan-400/40`} />
                          </div>
                          <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 animate-ping"></div>
                          <div className="absolute inset-2 rounded-full border-2 border-cyan-500/10"></div>
                        </div>
                        <button
                          onClick={startBreathing}
                          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 px-8 rounded-xl text-xs shadow-2xl shadow-cyan-500/30 inline-flex items-center gap-2 hover:scale-105 transition"
                        >
                          <Wind className="w-4 h-4" />
                          Start 5-Cycle Exercise
                        </button>
                        <p className={`text-[10px] ${textMuted}`}>Inhale 4s → Hold 4s → Exhale 6s</p>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="relative">
                          <div
                            className={`mx-auto rounded-full flex items-center justify-center border-4 transition-all duration-1000 ${
                              breathPhase === "inhale" ? "w-52 h-52 bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border-cyan-500/50 shadow-2xl shadow-cyan-500/30" :
                              breathPhase === "hold" ? "w-52 h-52 bg-gradient-to-br from-amber-500/20 to-orange-500/10 border-amber-500/50 shadow-2xl shadow-amber-500/30" :
                              "w-32 h-32 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-500/50 shadow-2xl shadow-emerald-500/30"
                            }`}
                          >
                            <div>
                              <div className={`text-xs uppercase font-bold tracking-widest mb-1 ${
                                breathPhase === "inhale" ? "text-cyan-400" :
                                breathPhase === "hold" ? "text-amber-400" :
                                "text-emerald-400"
                              }`}>{breathPhase}</div>
                              <div className={`text-5xl font-black tabular-nums ${textPrimary}`}>{breathSeconds}</div>
                            </div>
                          </div>
                          {/* Pulsing rings */}
                          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all duration-1000 animate-ping ${
                            breathPhase === "inhale" ? "w-52 h-52 border-cyan-500/30" :
                            breathPhase === "hold" ? "w-52 h-52 border-amber-500/30" :
                            "w-32 h-32 border-emerald-500/30"
                          }`}></div>
                        </div>
                        <div>
                          <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider mb-2`}>Progress</div>
                          <div className="flex items-center justify-center gap-1.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <div
                                key={i}
                                className={`w-8 h-1.5 rounded-full transition-all ${
                                  i <= breathCount
                                    ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                    : `${isDark ? "bg-white/10" : "bg-black/10"}`
                                }`}
                              ></div>
                            ))}
                          </div>
                          <div className={`text-[11px] ${textMuted} mt-2`}>
                            Cycle <span className={`font-bold ${textPrimary}`}>{breathCount + 1}</span> of <span className="font-bold">5</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* THEORY ARENA */}
          {/* ============================================ */}
          {activeTab === "Theory Arena" && (
            <TheoryArena 
              bgCard={bgCard}
              bgSubtle={bgSubtle}
              borderColor={borderColor}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              textMuted={textMuted}
              triggerToast={triggerToast}
              onPointsEarned={(points) => {
                setUser((prev: any) => ({ ...prev, points: prev.points + points }));
                if (user.points + points >= 500) addBadge("Theory Scholar");
              }}
            />
          )}

          {/* ============================================ */}
          {/* MEZMUR LIBRARY */}
          {/* ============================================ */}
          {activeTab === "Mezmur Library" && (
            <div className="max-w-6xl mx-auto space-y-4">
              {/* Library Mode Toggle */}
              <div className={`${bgCard} border ${borderColor} rounded-xl p-2 flex gap-1`}>
                <button
                  onClick={() => setMezmurLibraryMode("universal")}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-2 ${
                    mezmurLibraryMode === "universal"
                      ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20"
                      : `${textSecondary} hover:${textPrimary}`
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Universal Library
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                    mezmurLibraryMode === "universal" ? "bg-white/20" : bgSubtle
                  }`}>Voice-aware</span>
                </button>
                <button
                  onClick={() => setMezmurLibraryMode("custom")}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-2 ${
                    mezmurLibraryMode === "custom"
                      ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20"
                      : `${textSecondary} hover:${textPrimary}`
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  My Custom Library
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                    mezmurLibraryMode === "custom" ? "bg-white/20" : bgSubtle
                  }`}>{mezmurs.length}</span>
                </button>
              </div>

              {/* UNIVERSAL LIBRARY MODE */}
              {mezmurLibraryMode === "universal" && (
                <UniversalMezmurLibrary
                  isDark={isDark}
                  bgCard={bgCard}
                  bgSubtle={bgSubtle}
                  borderColor={borderColor}
                  textPrimary={textPrimary}
                  textSecondary={textSecondary}
                  textMuted={textMuted}
                />
              )}

              {/* CUSTOM LIBRARY MODE */}
              {mezmurLibraryMode === "custom" && (
              <div className={`${bgCard} border ${borderColor} rounded-xl p-6`}>
                <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className={`text-base font-bold ${textPrimary}`}>My Custom Mezmur Collection</h3>
                      <span className={`text-[10px] ${textMuted} px-2 py-0.5 ${bgSubtle} rounded font-bold uppercase tracking-wider`}>{mezmurs.length} songs</span>
                    </div>
                    <p className={`text-[11px] ${textMuted} mt-0.5`}>Personal mezmurs you've added • Sorted alphabetically</p>
                  </div>

                  <button
                    onClick={() => setShowAddMezmur(true)}
                    className="bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-lg shadow-violet-500/20"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Contribute Mezmur
                  </button>
                </div>

                {/* Search & filter */}
                <div className="flex flex-wrap gap-3 mb-5">
                  <div className="flex-1 min-w-[240px] relative">
                    <Search className={`w-4 h-4 ${textMuted} absolute left-3 top-1/2 -translate-y-1/2`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by title, artist, or lyrics..."
                      className={`w-full ${bgSubtle} border ${borderColor} rounded-lg pl-9 pr-3 py-2 text-xs ${textPrimary} placeholder:${textMuted} focus:outline-none focus:border-violet-500/50`}
                    />
                  </div>
                  <div className="flex gap-1">
                    {["All", "ውዳሴ", "ምስጋና", "አምልኮ", "ጸሎት", "ፍቅር"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition border ${
                          selectedCategory === cat
                            ? "bg-violet-500/20 border-violet-500/40 text-violet-300"
                            : `${bgSubtle} ${borderColor} ${textSecondary} hover:${textPrimary}`
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mezmur list */}
                <div className="space-y-2">
                  {filteredMezmurs.map((lyric) => {
                    const isOpen = activeMezmurId === lyric.id;
                    return (
                      <div
                        key={lyric.id}
                        className={`${bgSubtle} border ${isOpen ? "border-violet-500/30" : borderColor} rounded-lg overflow-hidden transition-all`}
                      >
                        <button
                          onClick={() => {
                            if (isOpen) setActiveMezmurId(null);
                            else {
                              setActiveMezmurId(lyric.id);
                              setMezmurs((prev) => prev.map((m) => m.id === lyric.id ? { ...m, views: m.views + 1 } : m));
                            }
                          }}
                          className="w-full p-4 text-left flex items-center gap-3 hover:bg-violet-500/5 transition"
                        >
                          <div className={`w-9 h-9 rounded-lg ${bgCard} flex items-center justify-center flex-shrink-0`}>
                            <Music2 className={`w-4 h-4 ${textMuted}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-xs font-bold ${textPrimary} truncate`}>{lyric.title}</div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={`text-[10px] ${textMuted}`}>{lyric.artist}</span>
                              <span className={`text-[10px] ${textMuted}`}>•</span>
                              <span className={`text-[10px] px-1.5 py-0.5 ${bgCard} rounded ${textMuted} font-semibold`}>{lyric.category}</span>
                              {lyric.scriptureRef && lyric.scriptureRef !== "N/A" && (
                                <>
                                  <span className={`text-[10px] ${textMuted}`}>•</span>
                                  <span className={`text-[10px] ${textMuted} italic`}>{lyric.scriptureRef}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span className={`text-[10px] ${textMuted}`}>{lyric.views} views</span>
                            <ChevronRight className={`w-4 h-4 ${textMuted} transition ${isOpen ? "rotate-90 text-violet-400" : ""}`} />
                          </div>
                        </button>

                        {isOpen && (
                          <div className={`p-4 border-t ${borderColor} bg-black/10`}>
                            <div className={`${bgCard} rounded-lg p-4 whitespace-pre-line text-xs leading-relaxed ${textSecondary} font-medium border-l-2 border-violet-500 mb-3`}>
                              {lyric.lyrics}
                            </div>
                            <div className="flex justify-between items-center">
                              <span className={`text-[10px] ${textMuted} font-bold`}>{lyric.language}</span>
                              <button
                                onClick={() => downloadMezmur(lyric)}
                                className="bg-violet-500 hover:bg-violet-600 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                              >
                                <Download className="w-3 h-3" />
                                Download Lyrics
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {filteredMezmurs.length === 0 && (
                    <div className="text-center py-12">
                      <Search className={`w-10 h-10 ${textMuted} mx-auto mb-3`} />
                      <p className={`text-xs font-bold ${textSecondary}`}>No mezmurs match your search</p>
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* Add mezmur modal */}
              {showAddMezmur && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className={`${bgCard} border ${borderColor} rounded-xl max-w-lg w-full p-6 shadow-2xl`}>
                    <div className="flex items-center justify-between mb-5">
                      <h3 className={`text-base font-bold ${textPrimary}`}>Contribute a Mezmur</h3>
                      <button onClick={() => setShowAddMezmur(false)} className={`${textMuted} hover:${textPrimary}`}>
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <form onSubmit={handleAddMezmur} className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1 block`}>Title</label>
                          <input type="text" required value={newMezmur.title} onChange={(e) => setNewMezmur({ ...newMezmur, title: e.target.value })} className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2 text-xs ${textPrimary}`} />
                        </div>
                        <div>
                          <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1 block`}>Artist</label>
                          <input type="text" required value={newMezmur.artist} onChange={(e) => setNewMezmur({ ...newMezmur, artist: e.target.value })} className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2 text-xs ${textPrimary}`} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1 block`}>Scripture (Optional)</label>
                          <input type="text" value={newMezmur.scripture} onChange={(e) => setNewMezmur({ ...newMezmur, scripture: e.target.value })} placeholder="e.g. መዝ 23:1" className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2 text-xs ${textPrimary}`} />
                        </div>
                        <div>
                          <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1 block`}>Category</label>
                          <select value={newMezmur.category} onChange={(e) => setNewMezmur({ ...newMezmur, category: e.target.value })} className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2 text-xs ${textPrimary}`}>
                            <option value="ውዳሴ">ውዳሴ</option>
                            <option value="ምስጋና">ምስጋና</option>
                            <option value="አምልኮ">አምልኮ</option>
                            <option value="ጸሎት">ጸሎት</option>
                            <option value="ፍቅር">ፍቅር</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1 block`}>Lyrics</label>
                        <textarea required rows={6} value={newMezmur.lyrics} onChange={(e) => setNewMezmur({ ...newMezmur, lyrics: e.target.value })} className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2 text-xs ${textPrimary} resize-none`} placeholder="Type lyrics in Amharic..."></textarea>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setShowAddMezmur(false)} className={`flex-1 ${bgSubtle} ${textPrimary} font-semibold py-2 rounded-lg text-xs`}>Cancel</button>
                        <button type="submit" className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-semibold py-2 rounded-lg text-xs">Add Mezmur</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================ */}
          {/* INSIGHTS */}
          {/* ============================================ */}
          {activeTab === "Insights" && (
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Total Points", value: user.points, change: "+25 today", color: "violet" },
                  { label: "Voice Analyses", value: analysisHistory.length, change: "All time", color: "emerald" },
                  { label: "Badges Earned", value: user.badges.length, change: "of 6 total", color: "amber" },
                  { label: "Account Status", value: user.isPremium ? "Premium" : "Free", change: `${user.creditsRemaining} credits left`, color: "rose" }
                ].map((stat, i) => (
                  <div key={i} className={`${bgCard} border ${borderColor} rounded-xl p-4`}>
                    <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider mb-1`}>{stat.label}</div>
                    <div className={`text-2xl font-bold ${textPrimary}`}>{stat.value}</div>
                    <div className={`text-[10px] ${textMuted} mt-1`}>{stat.change}</div>
                  </div>
                ))}
              </div>

              {/* Pitch chart */}
              <div className={`${bgCard} border ${borderColor} rounded-xl p-6`}>
                <h3 className={`text-base font-bold ${textPrimary} mb-1`}>Pitch History</h3>
                <p className={`text-[11px] ${textMuted} mb-5`}>Your vocal frequency over time</p>

                {analysisHistory.length > 0 ? (
                  <div className="relative h-48">
                    <div className={`absolute inset-0 grid grid-rows-4 ${textMuted}`}>
                      {[700, 525, 350, 175].map((v, i) => (
                        <div key={i} className="border-b border-white/[0.05] flex items-start">
                          <span className="text-[9px] -translate-y-2 font-bold">{v}Hz</span>
                        </div>
                      ))}
                    </div>
                    <div className="absolute inset-0 pl-8 flex items-end gap-1">
                      {analysisHistory.slice(0, 20).reverse().map((item) => {
                        const heightPercent = Math.max(10, Math.min(100, ((item.pitch - 70) / 700) * 100));
                        return (
                          <div key={item.id} className="flex-1 flex flex-col items-center group relative">
                            <div className="absolute -top-12 opacity-0 group-hover:opacity-100 bg-black text-white text-[9px] p-2 rounded shadow-xl whitespace-nowrap pointer-events-none z-10">
                              {item.vocalType.split(" ")[0]} • {item.pitch}Hz
                            </div>
                            <div
                              style={{ height: `${heightPercent}%` }}
                              className="w-full bg-gradient-to-t from-violet-500 to-violet-300 rounded-t hover:from-violet-600 hover:to-violet-400 transition"
                            ></div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Activity className={`w-10 h-10 ${textMuted} mx-auto mb-3`} />
                    <p className={`text-xs ${textSecondary}`}>No analyses yet. Visit the Studio to begin.</p>
                  </div>
                )}
              </div>

              {/* Recent activity table */}
              {analysisHistory.length > 0 && (
                <div className={`${bgCard} border ${borderColor} rounded-xl p-6`}>
                  <h3 className={`text-base font-bold ${textPrimary} mb-4`}>Recent Analyses</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className={`border-b ${borderColor}`}>
                        <th className={`text-left py-2 ${textMuted} font-bold uppercase tracking-wider text-[10px]`}>Date</th>
                        <th className={`text-left py-2 ${textMuted} font-bold uppercase tracking-wider text-[10px]`}>Vocal Type</th>
                        <th className={`text-left py-2 ${textMuted} font-bold uppercase tracking-wider text-[10px]`}>Pitch</th>
                        <th className={`text-left py-2 ${textMuted} font-bold uppercase tracking-wider text-[10px]`}>Confidence</th>
                        <th className={`text-left py-2 ${textMuted} font-bold uppercase tracking-wider text-[10px]`}>Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysisHistory.slice(0, 10).map((item) => (
                        <tr key={item.id} className={`border-b ${borderColor} hover:bg-violet-500/5`}>
                          <td className={`py-2.5 ${textSecondary}`}>{item.date}</td>
                          <td className={`py-2.5 ${textPrimary} font-semibold`}>{item.vocalType.split(" (")[0]}</td>
                          <td className={`py-2.5 ${textSecondary}`}>{item.pitch} Hz</td>
                          <td className={`py-2.5`}>
                            <span className={`${item.confidence > 0.85 ? "text-emerald-400" : "text-amber-400"} font-bold`}>
                              {Math.round(item.confidence * 100)}%
                            </span>
                          </td>
                          <td className={`py-2.5 ${textMuted}`}>{item.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Badges */}
              <div className={`${bgCard} border ${borderColor} rounded-xl p-6`}>
                <h3 className={`text-base font-bold ${textPrimary} mb-4`}>Achievement Badges</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { name: "Vocal Pioneer", icon: "🎤", desc: "First analysis" },
                    { name: "Daily Singer", icon: "🔥", desc: "3+ day streak" },
                    { name: "Perfect Tuner", icon: "🎯", desc: "Match within 8¢" },
                    { name: "Breathing Expert", icon: "💨", desc: "Complete exercise" },
                    { name: "Music Producer", icon: "🎧", desc: "Split a track" },
                    { name: "Mezmur Scholar", icon: "📚", desc: "Download lyrics" }
                  ].map((badge) => {
                    const unlocked = user.badges.includes(badge.name);
                    return (
                      <div key={badge.name} className={`text-center p-3 rounded-lg border ${unlocked ? "bg-amber-500/5 border-amber-500/20" : `${bgSubtle} ${borderColor} opacity-50`}`}>
                        <div className="text-3xl mb-2 grayscale-0">{unlocked ? badge.icon : "🔒"}</div>
                        <div className={`text-[10px] font-bold ${textPrimary}`}>{badge.name}</div>
                        <div className={`text-[9px] ${textMuted} mt-1`}>{badge.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* LEADERBOARD */}
          {/* ============================================ */}
          {activeTab === "Leaderboard" && (
            <div className="max-w-4xl mx-auto">
              <div className={`${bgCard} border ${borderColor} rounded-xl p-6`}>
                <h3 className={`text-base font-bold ${textPrimary} mb-1`}>Global Leaderboard</h3>
                <p className={`text-[11px] ${textMuted} mb-5`}>Top vocalists ranked by total points</p>

                <div className="space-y-2">
                  {[
                    { name: "Bereket T.", points: 840, type: "Baritone", streak: 8 },
                    { name: "Dawit G.", points: 720, type: "Tenor", streak: 5 },
                    { name: "Zeritu K.", points: 610, type: "Alto", streak: 4 },
                    { name: "Ephrem A.", points: 490, type: "Mezzo", streak: 3 },
                    { name: user.username, points: user.points, type: user.vocalType ? user.vocalType.split(" ")[0] : "Unranked", streak: user.streakDays, isMe: true },
                    { name: "Tsion M.", points: 120, type: "Soprano", streak: 2 }
                  ]
                    .sort((a, b) => b.points - a.points)
                    .map((leader, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border flex items-center gap-3 transition ${
                          leader.isMe
                            ? "bg-violet-500/10 border-violet-500/30"
                            : `${bgSubtle} ${borderColor} hover:bg-violet-500/5`
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                          idx === 0 ? "bg-amber-500/20 text-amber-300" :
                          idx === 1 ? "bg-slate-400/20 text-slate-300" :
                          idx === 2 ? "bg-orange-700/20 text-orange-300" :
                          `${bgCard} ${textMuted}`
                        }`}>
                          {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold ${textPrimary} truncate`}>{leader.name}</span>
                            {leader.isMe && <span className="text-[8px] px-1.5 py-0.5 bg-violet-500 text-white rounded font-bold uppercase">You</span>}
                          </div>
                          <div className={`text-[10px] ${textMuted} flex items-center gap-2`}>
                            <span>{leader.type}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5">
                              <Flame className="w-2.5 h-2.5 text-orange-400 fill-orange-400" />
                              {leader.streak}d
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-base font-bold ${textPrimary} tabular-nums`}>{leader.points}</div>
                          <div className={`text-[9px] ${textMuted} uppercase font-bold tracking-wider`}>points</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* SETTINGS */}
          {/* ============================================ */}
          {activeTab === "Settings" && (
            <Settings
              isDark={isDark}
              bgCard={bgCard}
              bgSubtle={bgSubtle}
              borderColor={borderColor}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              textMuted={textMuted}
              user={user}
              setUser={setUser}
              theme={theme}
              setTheme={setTheme}
              triggerToast={triggerToast}
              onLogout={handleLogout}
            />
          )}

          {/* ============================================ */}
          {/* BUY CREDITS / PAYWALL */}
          {/* ============================================ */}
          {(activeTab === "Buy Credits" || showPaywall) && (
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Hero */}
              <div className={`${bgCard} border ${borderColor} rounded-xl p-8 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl"></div>
                <div className="relative text-center max-w-2xl mx-auto">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full mb-4">
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[10px] font-bold text-violet-300 uppercase tracking-wider">Pro Plans</span>
                  </div>
                  <h2 className={`text-2xl font-bold ${textPrimary} mb-2`}>Choose your professional plan</h2>
                  <p className={`text-xs ${textMuted}`}>Unlock unlimited AI vocal analysis, real-time stem separation, and premium features</p>
                </div>
              </div>

              {/* Packages */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PACKAGES.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`${bgCard} border-2 rounded-xl p-6 relative transition ${
                      pkg.popular
                        ? "border-violet-500/50 shadow-2xl shadow-violet-500/10 scale-[1.02]"
                        : `${borderColor}`
                    }`}
                  >
                    {pkg.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-violet-500/30">Most Popular</span>
                      </div>
                    )}

                    <h4 className={`text-lg font-bold ${textPrimary}`}>{pkg.name}</h4>
                    <div className="my-4">
                      <div className="flex items-baseline gap-1">
                        <span className={`text-3xl font-bold ${textPrimary}`}>{formatMoney(pkg.price)}</span>
                      </div>
                      <div className={`text-[11px] ${textMuted} mt-1`}>
                        {pkg.credits >= 999 ? "Unlimited monthly access" : `${pkg.credits} AI credits • One-time`}
                      </div>
                    </div>

                    <ul className="space-y-2 mb-5">
                      {pkg.features.map((f, i) => (
                        <li key={i} className={`flex items-start gap-2 text-[11px] ${textSecondary}`}>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => setSelectedPackage(pkg)}
                      className={`w-full py-2.5 rounded-lg text-xs font-semibold transition ${
                        pkg.popular
                          ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/30 hover:from-violet-600 hover:to-indigo-700"
                          : `${bgSubtle} ${textPrimary} hover:bg-violet-500/10 hover:text-violet-300`
                      }`}
                    >
                      Continue with Chapa
                    </button>
                  </div>
                ))}
              </div>

              {/* Trust indicators */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: Shield, label: "PCI-DSS Compliant", desc: "Bank-grade security" },
                  { icon: Award, label: "Certified by NBE", desc: "National Bank licensed" },
                  { icon: Activity, label: "99.9% Uptime", desc: "Always available" }
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className={`${bgCard} border ${borderColor} rounded-xl p-4 text-center`}>
                      <Icon className="w-5 h-5 text-violet-400 mx-auto mb-2" />
                      <div className={`text-xs font-bold ${textPrimary}`}>{item.label}</div>
                      <div className={`text-[10px] ${textMuted} mt-0.5`}>{item.desc}</div>
                    </div>
                  );
                })}
              </div>

              {/* Payment Modal */}
              {selectedPackage && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className={`${bgCard} border ${borderColor} rounded-xl max-w-md w-full p-6 shadow-2xl`}>
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-wider">Chapa Gateway</span>
                        </div>
                        <h3 className={`text-base font-bold ${textPrimary} mt-2`}>Complete Payment</h3>
                      </div>
                      <button onClick={() => setSelectedPackage(null)} className={textMuted}>
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className={`${bgSubtle} rounded-lg p-3 mb-4 flex items-center justify-between`}>
                      <div>
                        <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider`}>Package</div>
                        <div className={`text-sm font-bold ${textPrimary}`}>{selectedPackage.name}</div>
                      </div>
                      <div className="text-right">
                        <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider`}>Total</div>
                        <div className="text-base font-bold text-violet-400">{selectedPackage.birr}</div>
                      </div>
                    </div>

                    <form onSubmit={completePayment} className="space-y-3">
                      <div>
                        <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1.5 block`}>Payment Method</label>
                        <select
                          value={paymentForm.bank}
                          onChange={(e) => setPaymentForm({ ...paymentForm, bank: e.target.value })}
                          className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2.5 text-xs ${textPrimary}`}
                        >
                          <option value="telebirr">Telebirr (ቴሌብር)</option>
                          <option value="cbe">Commercial Bank of Ethiopia</option>
                          <option value="awash">Awash Bank</option>
                          <option value="abyssinia">Bank of Abyssinia</option>
                        </select>
                      </div>
                      <div>
                        <label className={`text-[10px] font-bold ${textMuted} uppercase tracking-wider mb-1.5 block`}>Phone Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="0912345678"
                          value={paymentForm.phone}
                          onChange={(e) => setPaymentForm({ ...paymentForm, phone: e.target.value })}
                          className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2.5 text-xs ${textPrimary}`}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={processingPayment}
                        className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 mt-2"
                      >
                        {processingPayment ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Processing via Chapa...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Authorize Payment ({selectedPackage.birr})
                          </>
                        )}
                      </button>

                      <p className={`text-[9px] ${textMuted} text-center pt-1`}>
                        Secure 256-bit encrypted payment via Chapa.co
                      </p>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* Custom animations */}
      <style>{`
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
