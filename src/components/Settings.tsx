import { useState, useEffect } from "react";
import {
  User,
  Bell,
  Volume2,
  Mic,
  Globe,
  Shield,
  Database,
  Palette,
  Music,
  CreditCard,
  HelpCircle,
  ChevronRight,
  Check,
  Download,
  Trash2,
  LogOut,
  Smartphone,
  Moon,
  Sun,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  Crown,
  Zap,
  Heart,
  Wand2,
  AlertTriangle,
  Info
} from "lucide-react";

interface SettingsProps {
  isDark: boolean;
  bgCard: string;
  bgSubtle: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  user: any;
  setUser: (fn: (prev: any) => any) => void;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  triggerToast: (message: string, type?: "success" | "error" | "info") => void;
  onLogout: () => void;
}

type SettingsTab = "profile" | "audio" | "display" | "training" | "notifications" | "language" | "privacy" | "data" | "subscription" | "about";

const SETTINGS_NAV: { id: SettingsTab; label: string; icon: any; color: string }[] = [
  { id: "profile",      label: "Profile & Account",    icon: User,        color: "text-violet-400" },
  { id: "audio",        label: "Audio & Microphone",   icon: Volume2,     color: "text-emerald-400" },
  { id: "display",      label: "Display & Theme",      icon: Palette,     color: "text-amber-400" },
  { id: "training",     label: "Vocal Training",       icon: Music,       color: "text-rose-400" },
  { id: "notifications",label: "Notifications",        icon: Bell,        color: "text-sky-400" },
  { id: "language",     label: "Language & Region",    icon: Globe,       color: "text-pink-400" },
  { id: "privacy",      label: "Privacy & Security",   icon: Shield,      color: "text-blue-400" },
  { id: "data",         label: "Data Management",      icon: Database,    color: "text-orange-400" },
  { id: "subscription", label: "Subscription",         icon: CreditCard,  color: "text-yellow-400" },
  { id: "about",        label: "About & Help",         icon: HelpCircle,  color: "text-teal-400" }
];

type UiLanguage = "en" | "am" | "om" | "ti";

const SETTINGS_TEXT: Record<UiLanguage, Record<string, string>> = {
  en: {
    settings: "Settings",
    subtitle: "Manage your preferences",
    profile: "Profile & Account",
    audio: "Audio & Microphone",
    display: "Display & Theme",
    training: "Vocal Training",
    notifications: "Notifications",
    language: "Language & Region",
    privacy: "Privacy & Security",
    data: "Data Management",
    subscription: "Subscription",
    about: "About & Help",
    interfaceLanguage: "Interface Language",
    interfaceLanguageDesc: "Display language for menus and UI",
    region: "Region",
    regionDesc: "Changes currency, timezone, date and regional defaults",
    currency: "Currency",
    currencyDesc: "Used in pricing and payment screens",
    timezone: "Timezone",
    timezoneDesc: "Used for reminders and activity timestamps",
    lyricsLanguage: "Lyrics Language",
    lyricsLanguageDesc: "Default language for Mezmur library",
    noteNaming: "Note Naming System",
    noteNamingDesc: "How musical notes are displayed",
    preview: "Live Region Preview",
    date: "Date",
    price: "Price",
    applied: "Language is active across navigation and pricing"
  },
  am: {
    settings: "ቅንብሮች",
    subtitle: "ምርጫዎችዎን ያስተዳድሩ",
    profile: "መገለጫ እና መለያ",
    audio: "ድምፅ እና ማይክሮፎን",
    display: "ማሳያ እና ገጽታ",
    training: "የድምፅ ልምምድ",
    notifications: "ማሳወቂያዎች",
    language: "ቋንቋ እና ክልል",
    privacy: "ግላዊነት እና ደህንነት",
    data: "የውሂብ አስተዳደር",
    subscription: "ክፍያ እና እቅድ",
    about: "ስለ መተግበሪያው እና እገዛ",
    interfaceLanguage: "የመተግበሪያ ቋንቋ",
    interfaceLanguageDesc: "ምናሌዎችና ገጽታዎች በዚህ ቋንቋ ይታያሉ",
    region: "ክልል",
    regionDesc: "ገንዘብ፣ ሰዓት ክልል እና ቀን አቀራረብ ይቀየራሉ",
    currency: "ገንዘብ",
    currencyDesc: "በዋጋ እና ክፍያ ገጾች ላይ ይጠቀማል",
    timezone: "የሰዓት ክልል",
    timezoneDesc: "ለማስታወሻዎች እና የእንቅስቃሴ ጊዜ ይጠቀማል",
    lyricsLanguage: "የመዝሙር ግጥም ቋንቋ",
    lyricsLanguageDesc: "በመዝሙር ቤተ-መጻሕፍት ውስጥ ነባሪ ቋንቋ",
    noteNaming: "የኖታ ስም ስርዓት",
    noteNamingDesc: "ኖታዎች እንዴት እንደሚታዩ",
    preview: "የክልል ቀጥታ ቅድመ-እይታ",
    date: "ቀን",
    price: "ዋጋ",
    applied: "ቋንቋው በምናሌ እና በዋጋ ላይ ተግብሯል"
  },
  om: {
    settings: "Qindaa'ina",
    subtitle: "Filannoo kee bulchi",
    profile: "Piroofaayilii fi Herrega",
    audio: "Sagalee fi Mikrofoonii",
    display: "Agarsiisa fi Bifa",
    training: "Leenjii Sagalee",
    notifications: "Beeksisota",
    language: "Afaan fi Naannoo",
    privacy: "Dhuunfaa fi Nageenya",
    data: "Bulchiinsa Daataa",
    subscription: "Maallaqa fi Pilaanii",
    about: "Waa'ee fi Gargaarsa",
    interfaceLanguage: "Afaan Interfeeysii",
    interfaceLanguageDesc: "Maalima fi UI afaan kanaan agarsiisa",
    region: "Naannoo",
    regionDesc: "Maallaqa, sa'aatii fi bifa guyyaa jijjiira",
    currency: "Maallaqa",
    currencyDesc: "Gatii fi kaffaltii keessatti fayyada",
    timezone: "Naannoo Sa'aatii",
    timezoneDesc: "Yaadachiisa fi yeroo sochii keessatti fayyada",
    lyricsLanguage: "Afaan Jecha Mezmur",
    lyricsLanguageDesc: "Afaan durtii mana kitaabaa Mezmur",
    noteNaming: "Maqaa Nootii",
    noteNamingDesc: "Nootiin akkamitti akka mul'atu",
    preview: "Mul'ata Naannoo Kallatti",
    date: "Guyyaa",
    price: "Gatii",
    applied: "Afaan kun menu fi gatii irratti hojiirra ooleera"
  },
  ti: {
    settings: "ቅንብራት",
    subtitle: "ምርጫታትካ ኣመሓድር",
    profile: "መገለጺን ኣካውንትን",
    audio: "ድምጺን ማይክሮፎንን",
    display: "ማሳያን ቅርጽን",
    training: "ልምምድ ድምጺ",
    notifications: "ምልክታታት",
    language: "ቋንቋን ክልልን",
    privacy: "ውልቃውነትን ድሕነትን",
    data: "ምምሕዳር ዳታ",
    subscription: "ክፍሊትን እቅድን",
    about: "ብዛዕባን ሓገዝን",
    interfaceLanguage: "ቋንቋ መተግበሪ",
    interfaceLanguageDesc: "ምናሌን UIን በዚ ቋንቋ ይርአ",
    region: "ክልል",
    regionDesc: "ገንዘብ፣ ዞባ ሰዓትን ቀንን ይቕይር",
    currency: "ገንዘብ",
    currencyDesc: "ኣብ ዋጋን ክፍሊትን ይጥቀም",
    timezone: "ዞባ ሰዓት",
    timezoneDesc: "ንመዘኻኸርን ግዜ ንጥፈትን ይጥቀም",
    lyricsLanguage: "ቋንቋ ግጥሚ መዝሙር",
    lyricsLanguageDesc: "ነባሪ ቋንቋ መዝሙር",
    noteNaming: "ስም ኖታ",
    noteNamingDesc: "ኖታታት ከመይ ከምዝርአዩ",
    preview: "ቀጥታ ቅድመ-ርእይቶ ክልል",
    date: "ቀን",
    price: "ዋጋ",
    applied: "ቋንቋ ኣብ ምናሌን ዋጋን ተግቢሩ ኣሎ"
  }
};

export default function Settings({
  isDark,
  bgCard,
  bgSubtle,
  borderColor,
  textPrimary,
  textSecondary,
  textMuted,
  user,
  setUser,
  theme,
  setTheme,
  triggerToast,
  onLogout
}: SettingsProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  // ========== Persisted Settings ==========
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("vocal_pro_settings");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      // Profile
      displayName: user?.username || "",
      email: user?.email || "",
      bio: "",
      
      // Audio
      micInputVolume: 75,
      systemVolume: 80,
      audioCalibration: 440,
      micEchoCancellation: true,
      micNoiseSuppression: true,
      autoplaySounds: true,
      
      // Display
      themeMode: "dark",
      reducedMotion: false,
      compactMode: false,
      showHints: true,
      fontSize: "medium",
      
      // Training
      defaultBpm: 80,
      defaultVoiceType: user?.gender === "female" ? "soprano" : "tenor",
      preferredVowel: "Ah",
      autoTranspose: false,
      enableMetronome: true,
      
      // Notifications
      pushNotifications: true,
      dailyReminders: true,
      reminderTime: "19:00",
      streakReminders: true,
      practiceComplete: true,
      newFeatures: true,
      
      // Language
      uiLanguage: "en",
      lyricsLanguage: "amharic",
      noteSystem: "english",
      region: "ET",
      currency: "ETB",
      timezone: "Africa/Addis_Ababa",
      calendar: "gregory",
      
      // Privacy
      analyticsEnabled: true,
      personalizedAds: false,
      microphoneAccess: true,
      profileVisibility: "public",
      
      // Subscription
      autoRenew: true,
    };
  });

  useEffect(() => {
    localStorage.setItem("vocal_pro_settings", JSON.stringify(settings));
  }, [settings]);

  const settingsLanguage = (settings.uiLanguage || "en") as UiLanguage;
  const st = (key: string) => SETTINGS_TEXT[settingsLanguage]?.[key] || SETTINGS_TEXT.en[key] || key;

  const updateSetting = (key: string, value: any) => {
    setSettings((prev: any) => {
      const next = { ...prev, [key]: value };
      localStorage.setItem("vocal_pro_settings", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("vocal-pro-settings-updated", { detail: next }));
      return next;
    });
  };

  // ========== Helper Components ==========
  const SettingRow = ({ icon: Icon, label, description, children }: any) => (
    <div className={`${bgSubtle} border ${borderColor} rounded-xl p-4 flex items-start gap-3`}>
      {Icon && (
        <div className={`w-9 h-9 rounded-lg ${bgCard} border ${borderColor} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-4 h-4 ${textSecondary}`} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className={`text-xs font-bold ${textPrimary}`}>{label}</div>
        {description && <div className={`text-[10px] ${textMuted} mt-0.5 leading-relaxed`}>{description}</div>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors ${value ? "bg-violet-500" : isDark ? "bg-white/10" : "bg-black/15"}`}
    >
      <div
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${value ? "translate-x-5" : "translate-x-0.5"}`}
      ></div>
    </button>
  );

  const Slider = ({ value, min, max, step = 1, onChange, suffix }: any) => (
    <div className="flex items-center gap-2 min-w-[180px]">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-violet-500"
      />
      <span className={`text-xs font-bold ${textPrimary} tabular-nums w-12 text-right`}>{value}{suffix}</span>
    </div>
  );

  const Select = ({ value, options, onChange }: any) => (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${bgCard} border ${borderColor} rounded-lg px-3 py-1.5 text-xs font-bold ${textPrimary} cursor-pointer focus:outline-none focus:border-violet-500/50 min-w-[120px]`}
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );

  // ========== Action Handlers ==========
  const handleSaveProfile = () => {
    setUser((prev: any) => ({
      ...prev,
      username: settings.displayName,
      email: settings.email
    }));
    triggerToast("Profile saved successfully!", "success");
  };

  const handleExportData = () => {
    const data = {
      user,
      settings,
      analysisHistory: JSON.parse(localStorage.getItem("vocal_pro_history_v2") || "[]"),
      mezmurs: JSON.parse(localStorage.getItem("vocal_pro_mezmurs_v2") || "[]"),
      exported_at: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vocal-pro-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast("Data exported successfully!", "success");
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure you want to clear all data? This cannot be undone.")) {
      const keysToRemove = [
        "vocal_pro_user_v2", "vocal_pro_history_v2", "vocal_pro_mezmurs_v2",
        "vocal_pro_settings", "vocal_drills_completed_v3", "vocal_drills_voice",
        "user_voice_type", "vocal_pro_theme"
      ];
      keysToRemove.forEach(k => localStorage.removeItem(k));
      triggerToast("All data cleared. Reloading...", "info");
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  const handleResetSettings = () => {
    if (window.confirm("Reset all settings to defaults? Your account and data won't be affected.")) {
      localStorage.removeItem("vocal_pro_settings");
      triggerToast("Settings reset to defaults. Reloading...", "info");
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  // ========== Tab Content Renderers ==========
  const renderProfile = () => (
    <div className="space-y-4">
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-6`}>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-xl">
            {(settings.displayName || "U")[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-black ${textPrimary}`}>{settings.displayName || "User"}</h3>
            <p className={`text-xs ${textMuted}`}>{settings.email || "No email set"}</p>
            <div className="flex items-center gap-2 mt-1.5">
              {user?.isPremium && (
                <span className="text-[9px] font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <Crown className="w-2.5 h-2.5" />
                  Premium
                </span>
              )}
              <span className="text-[9px] font-bold bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {user?.points || 0} pts
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className={`text-[10px] uppercase font-bold tracking-wider ${textMuted} mb-1.5 block`}>Display Name</label>
            <input
              type="text"
              value={settings.displayName}
              onChange={(e) => updateSetting("displayName", e.target.value)}
              className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2.5 text-sm ${textPrimary} focus:outline-none focus:border-violet-500/50`}
              placeholder="Your name"
            />
          </div>
          <div>
            <label className={`text-[10px] uppercase font-bold tracking-wider ${textMuted} mb-1.5 block`}>Email Address</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => updateSetting("email", e.target.value)}
              className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2.5 text-sm ${textPrimary} focus:outline-none focus:border-violet-500/50`}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className={`text-[10px] uppercase font-bold tracking-wider ${textMuted} mb-1.5 block`}>Bio</label>
            <textarea
              value={settings.bio}
              onChange={(e) => updateSetting("bio", e.target.value)}
              rows={3}
              className={`w-full ${bgSubtle} border ${borderColor} rounded-lg px-3 py-2.5 text-sm ${textPrimary} focus:outline-none focus:border-violet-500/50 resize-none`}
              placeholder="Tell us about your vocal journey..."
            />
          </div>

          <button
            onClick={handleSaveProfile}
            className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-bold py-3 rounded-lg text-sm flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Profile Changes
          </button>
        </div>
      </div>

      <button
        onClick={onLogout}
        className={`w-full ${bgCard} border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition`}
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );

  const renderAudio = () => (
    <div className="space-y-3">
      <SettingRow icon={Mic} label="Microphone Input Volume" description="Sensitivity for voice analysis and tuner">
        <Slider value={settings.micInputVolume} min={0} max={100} onChange={(v: number) => updateSetting("micInputVolume", v)} suffix="%" />
      </SettingRow>
      <SettingRow icon={Volume2} label="System Audio Volume" description="Reference tones, drill playback, and feedback sounds">
        <Slider value={settings.systemVolume} min={0} max={100} onChange={(v: number) => updateSetting("systemVolume", v)} suffix="%" />
      </SettingRow>
      <SettingRow icon={Music} label="Audio Calibration (A4)" description="Standard concert pitch reference frequency">
        <Select
          value={settings.audioCalibration}
          options={[
            { value: 432, label: "432 Hz (Verdi)" },
            { value: 438, label: "438 Hz (Orchestra)" },
            { value: 440, label: "440 Hz (Standard)" },
            { value: 442, label: "442 Hz (European)" },
            { value: 444, label: "444 Hz (Bright)" }
          ]}
          onChange={(v: string) => updateSetting("audioCalibration", parseInt(v))}
        />
      </SettingRow>
      <SettingRow icon={Wand2} label="Echo Cancellation" description="Reduce microphone feedback in pitch detection">
        <Toggle value={settings.micEchoCancellation} onChange={(v) => updateSetting("micEchoCancellation", v)} />
      </SettingRow>
      <SettingRow icon={Wand2} label="Noise Suppression" description="Filter out background noise during recording">
        <Toggle value={settings.micNoiseSuppression} onChange={(v) => updateSetting("micNoiseSuppression", v)} />
      </SettingRow>
      <SettingRow icon={Volume2} label="Auto-play Sounds" description="Play feedback sounds automatically during exercises">
        <Toggle value={settings.autoplaySounds} onChange={(v) => updateSetting("autoplaySounds", v)} />
      </SettingRow>
    </div>
  );

  const renderDisplay = () => (
    <div className="space-y-3">
      <div className={`${bgCard} border ${borderColor} rounded-xl p-4`}>
        <label className={`text-[10px] uppercase font-bold tracking-wider ${textMuted} mb-3 block`}>Theme Mode</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => { setTheme("light"); updateSetting("themeMode", "light"); }}
            className={`p-4 rounded-xl border-2 transition ${
              theme === "light"
                ? "bg-amber-500/10 border-amber-500/40"
                : `${bgSubtle} ${borderColor}`
            }`}
          >
            <Sun className={`w-6 h-6 mx-auto mb-2 ${theme === "light" ? "text-amber-400" : textMuted}`} />
            <div className={`text-xs font-bold ${theme === "light" ? "text-amber-400" : textPrimary}`}>Light</div>
          </button>
          <button
            onClick={() => { setTheme("dark"); updateSetting("themeMode", "dark"); }}
            className={`p-4 rounded-xl border-2 transition ${
              theme === "dark"
                ? "bg-violet-500/10 border-violet-500/40"
                : `${bgSubtle} ${borderColor}`
            }`}
          >
            <Moon className={`w-6 h-6 mx-auto mb-2 ${theme === "dark" ? "text-violet-400" : textMuted}`} />
            <div className={`text-xs font-bold ${theme === "dark" ? "text-violet-400" : textPrimary}`}>Dark</div>
          </button>
        </div>
      </div>

      <SettingRow icon={Eye} label="Reduced Motion" description="Disable animations for better accessibility">
        <Toggle value={settings.reducedMotion} onChange={(v) => updateSetting("reducedMotion", v)} />
      </SettingRow>
      <SettingRow icon={Smartphone} label="Compact Mode" description="Smaller spacing for dense information display">
        <Toggle value={settings.compactMode} onChange={(v) => updateSetting("compactMode", v)} />
      </SettingRow>
      <SettingRow icon={HelpCircle} label="Show Hints & Tips" description="Display helpful tooltips throughout the app">
        <Toggle value={settings.showHints} onChange={(v) => updateSetting("showHints", v)} />
      </SettingRow>
      <SettingRow icon={Eye} label="Font Size" description="Adjust text readability across the app">
        <Select
          value={settings.fontSize}
          options={[
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
            { value: "xlarge", label: "Extra Large" }
          ]}
          onChange={(v: string) => updateSetting("fontSize", v)}
        />
      </SettingRow>
    </div>
  );

  const renderTraining = () => (
    <div className="space-y-3">
      <SettingRow icon={Music} label="Default BPM" description="Tempo for new vocal exercises">
        <Slider value={settings.defaultBpm} min={40} max={180} onChange={(v: number) => updateSetting("defaultBpm", v)} suffix=" BPM" />
      </SettingRow>
      <SettingRow icon={Heart} label="Preferred Voice Type" description="Auto-load this voice profile in Vocal Gym">
        <Select
          value={settings.defaultVoiceType}
          options={[
            { value: "bass", label: "Bass ♂" },
            { value: "baritone", label: "Baritone ♂" },
            { value: "tenor", label: "Tenor ♂" },
            { value: "alto", label: "Alto ♀" },
            { value: "mezzo", label: "Mezzo ♀" },
            { value: "soprano", label: "Soprano ♀" }
          ]}
          onChange={(v: string) => updateSetting("defaultVoiceType", v)}
        />
      </SettingRow>
      <SettingRow icon={Music} label="Default Vowel" description="Italian pure vowel for warmups">
        <Select
          value={settings.preferredVowel}
          options={[
            { value: "Ah", label: "Ah (open)" },
            { value: "Eh", label: "Eh (bright)" },
            { value: "Ee", label: "Ee (forward)" },
            { value: "Oh", label: "Oh (rounded)" },
            { value: "Oo", label: "Oo (closed)" }
          ]}
          onChange={(v: string) => updateSetting("preferredVowel", v)}
        />
      </SettingRow>
      <SettingRow icon={Wand2} label="Auto-Transpose" description="Automatically adjust exercises to your range">
        <Toggle value={settings.autoTranspose} onChange={(v) => updateSetting("autoTranspose", v)} />
      </SettingRow>
      <SettingRow icon={Music} label="Enable Metronome" description="Audible click track during exercises">
        <Toggle value={settings.enableMetronome} onChange={(v) => updateSetting("enableMetronome", v)} />
      </SettingRow>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-3">
      <SettingRow icon={Bell} label="Push Notifications" description="Allow app to send notifications">
        <Toggle value={settings.pushNotifications} onChange={(v) => updateSetting("pushNotifications", v)} />
      </SettingRow>
      <SettingRow icon={Bell} label="Daily Practice Reminders" description="Stay consistent with your vocal training">
        <Toggle value={settings.dailyReminders} onChange={(v) => updateSetting("dailyReminders", v)} />
      </SettingRow>
      <SettingRow icon={Bell} label="Reminder Time" description="When to send your daily practice reminder">
        <input
          type="time"
          value={settings.reminderTime}
          onChange={(e) => updateSetting("reminderTime", e.target.value)}
          className={`${bgCard} border ${borderColor} rounded-lg px-3 py-1.5 text-xs font-bold ${textPrimary} focus:outline-none focus:border-violet-500/50`}
        />
      </SettingRow>
      <SettingRow icon={Heart} label="Streak Reminders" description="Don't lose your daily practice streak">
        <Toggle value={settings.streakReminders} onChange={(v) => updateSetting("streakReminders", v)} />
      </SettingRow>
      <SettingRow icon={Check} label="Practice Completion" description="Get notified when drills complete">
        <Toggle value={settings.practiceComplete} onChange={(v) => updateSetting("practiceComplete", v)} />
      </SettingRow>
      <SettingRow icon={Zap} label="New Features & Updates" description="Be the first to know about new releases">
        <Toggle value={settings.newFeatures} onChange={(v) => updateSetting("newFeatures", v)} />
      </SettingRow>
    </div>
  );

  const localeMap: Record<string, string> = {
    en: "en-US",
    am: "am-ET",
    om: "om-ET",
    ti: "ti-ET"
  };

  const regionMap: Record<string, { label: string; currency: string; timezone: string; locale: string }> = {
    ET: { label: "Ethiopia", currency: "ETB", timezone: "Africa/Addis_Ababa", locale: "am-ET" },
    US: { label: "United States", currency: "USD", timezone: "America/New_York", locale: "en-US" },
    EU: { label: "Europe", currency: "EUR", timezone: "Europe/Berlin", locale: "en-GB" },
    GB: { label: "United Kingdom", currency: "GBP", timezone: "Europe/London", locale: "en-GB" }
  };

  const formatLocale = localeMap[settings.uiLanguage] || regionMap[settings.region]?.locale || "en-US";
  const regionPreview = regionMap[settings.region] || regionMap.ET;
  const sampleDate = new Intl.DateTimeFormat(formatLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: settings.timezone || regionPreview.timezone
  }).format(new Date());
  const sampleMoney = new Intl.NumberFormat(formatLocale, {
    style: "currency",
    currency: settings.currency || regionPreview.currency
  }).format(499);

  const updateRegion = (region: string) => {
    const next = regionMap[region] || regionMap.ET;
    setSettings((prev: any) => {
      const updated = {
        ...prev,
        region,
        currency: next.currency,
        timezone: next.timezone
      };
      localStorage.setItem("vocal_pro_settings", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("vocal-pro-settings-updated", { detail: updated }));
      return updated;
    });
    triggerToast(`Region changed to ${next.label}`, "success");
  };

  const updateUiLanguage = (language: string) => {
    updateSetting("uiLanguage", language);
    const message = language === "am" ? "ቋንቋ ተቀይሯል" : language === "om" ? "Afaan jijjiirame" : language === "ti" ? "ቋንቋ ተቐይሩ" : "Language updated";
    triggerToast(message, "success");
  };

  const renderLanguage = () => (
    <div className="space-y-3">
      <SettingRow icon={Globe} label={st("interfaceLanguage")} description={st("interfaceLanguageDesc")}>
        <Select
          value={settings.uiLanguage}
          options={[
            { value: "en", label: "English" },
            { value: "am", label: "አማርኛ (Amharic)" },
            { value: "om", label: "Afaan Oromoo" },
            { value: "ti", label: "ትግርኛ (Tigrinya)" }
          ]}
          onChange={updateUiLanguage}
        />
      </SettingRow>
      <SettingRow icon={Globe} label={st("region")} description={st("regionDesc")}>
        <Select
          value={settings.region}
          options={[
            { value: "ET", label: "Ethiopia (ETB, Addis Ababa)" },
            { value: "US", label: "United States (USD)" },
            { value: "EU", label: "Europe (EUR)" },
            { value: "GB", label: "United Kingdom (GBP)" }
          ]}
          onChange={updateRegion}
        />
      </SettingRow>
      <SettingRow icon={CreditCard} label={st("currency")} description={st("currencyDesc")}>
        <Select
          value={settings.currency}
          options={[
            { value: "ETB", label: "ETB - Ethiopian Birr" },
            { value: "USD", label: "USD - US Dollar" },
            { value: "EUR", label: "EUR - Euro" },
            { value: "GBP", label: "GBP - British Pound" }
          ]}
          onChange={(v: string) => updateSetting("currency", v)}
        />
      </SettingRow>
      <SettingRow icon={Globe} label={st("timezone")} description={st("timezoneDesc")}>
        <Select
          value={settings.timezone}
          options={[
            { value: "Africa/Addis_Ababa", label: "Africa/Addis Ababa" },
            { value: "America/New_York", label: "America/New York" },
            { value: "Europe/Berlin", label: "Europe/Berlin" },
            { value: "Europe/London", label: "Europe/London" }
          ]}
          onChange={(v: string) => updateSetting("timezone", v)}
        />
      </SettingRow>
      <SettingRow icon={Music} label={st("lyricsLanguage")} description={st("lyricsLanguageDesc")}>
        <Select
          value={settings.lyricsLanguage}
          options={[
            { value: "amharic", label: "አማርኛ (Amharic)" },
            { value: "english", label: "English" },
            { value: "geez", label: "ግዕዝ (Ge'ez)" },
            { value: "all", label: "All Languages" }
          ]}
          onChange={(v: string) => updateSetting("lyricsLanguage", v)}
        />
      </SettingRow>
      <SettingRow icon={Music} label={st("noteNaming")} description={st("noteNamingDesc")}>
        <Select
          value={settings.noteSystem}
          options={[
            { value: "english", label: "C, D, E, F, G..." },
            { value: "solfege", label: "Do, Re, Mi, Fa, Sol..." },
            { value: "german", label: "C, D, E, F, G... (H = B)" },
            { value: "scale_degree", label: "1, 2, 3, 4, 5..." }
          ]}
          onChange={(v: string) => updateSetting("noteSystem", v)}
        />
      </SettingRow>
      <div className={`${bgCard} border ${borderColor} rounded-xl p-4`}>
        <div className="flex items-start gap-3">
          <Info className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className={`text-xs font-bold ${textPrimary}`}>{st("preview")}</div>
            <div className={`text-[10px] ${textMuted} mt-1 leading-relaxed`}>
              {st("date")}: <span className={textSecondary}>{sampleDate}</span>
            </div>
            <div className={`text-[10px] ${textMuted} leading-relaxed`}>
              {st("price")}: <span className={textSecondary}>{sampleMoney}</span>
            </div>
            <div className="mt-2 text-[10px] font-bold text-emerald-400">
              {st("applied")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="space-y-3">
      <SettingRow icon={Shield} label="Analytics & Telemetry" description="Help improve the app by sending anonymous usage data">
        <Toggle value={settings.analyticsEnabled} onChange={(v) => updateSetting("analyticsEnabled", v)} />
      </SettingRow>
      <SettingRow icon={EyeOff} label="Personalized Ads" description="Allow ads tailored to your preferences">
        <Toggle value={settings.personalizedAds} onChange={(v) => updateSetting("personalizedAds", v)} />
      </SettingRow>
      <SettingRow icon={Mic} label="Microphone Access" description="Required for vocal analysis and pitch detection">
        <Toggle value={settings.microphoneAccess} onChange={(v) => updateSetting("microphoneAccess", v)} />
      </SettingRow>
      <SettingRow icon={Eye} label="Profile Visibility" description="Who can see your profile on the leaderboard">
        <Select
          value={settings.profileVisibility}
          options={[
            { value: "public", label: "Public" },
            { value: "friends", label: "Friends Only" },
            { value: "private", label: "Private" }
          ]}
          onChange={(v: string) => updateSetting("profileVisibility", v)}
        />
      </SettingRow>

      <div className={`${bgCard} border border-amber-500/20 rounded-xl p-4 flex items-start gap-3`}>
        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <div className="text-xs font-bold text-amber-400">Your Privacy is Protected</div>
          <div className={`text-[10px] ${textMuted} mt-1 leading-relaxed`}>
            Your voice recordings are never stored on our servers. All audio analysis happens locally in your browser.
          </div>
        </div>
      </div>
    </div>
  );

  const renderData = () => (
    <div className="space-y-3">
      <button
        onClick={handleExportData}
        className={`w-full ${bgCard} border ${borderColor} hover:border-violet-500/30 rounded-xl p-4 flex items-center gap-3 transition group`}
      >
        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
          <Download className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="flex-1 text-left">
          <div className={`text-sm font-bold ${textPrimary}`}>Export My Data</div>
          <div className={`text-[10px] ${textMuted}`}>Download all your settings, history, and mezmurs as JSON</div>
        </div>
        <ChevronRight className={`w-4 h-4 ${textMuted} group-hover:text-violet-400 transition`} />
      </button>

      <button
        onClick={handleResetSettings}
        className={`w-full ${bgCard} border ${borderColor} hover:border-amber-500/30 rounded-xl p-4 flex items-center gap-3 transition group`}
      >
        <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
          <RotateCcw className="w-5 h-5 text-amber-400" />
        </div>
        <div className="flex-1 text-left">
          <div className={`text-sm font-bold ${textPrimary}`}>Reset Settings</div>
          <div className={`text-[10px] ${textMuted}`}>Restore all preferences to factory defaults</div>
        </div>
        <ChevronRight className={`w-4 h-4 ${textMuted} group-hover:text-amber-400 transition`} />
      </button>

      <button
        onClick={handleClearData}
        className={`w-full ${bgCard} border border-rose-500/20 hover:bg-rose-500/5 rounded-xl p-4 flex items-center gap-3 transition group`}
      >
        <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center">
          <Trash2 className="w-5 h-5 text-rose-400" />
        </div>
        <div className="flex-1 text-left">
          <div className={`text-sm font-bold text-rose-400`}>Clear All Data</div>
          <div className={`text-[10px] ${textMuted}`}>Permanently delete account, history, and all stored data</div>
        </div>
        <ChevronRight className="w-4 h-4 text-rose-400" />
      </button>

      <div className={`${bgCard} border ${borderColor} rounded-xl p-4`}>
        <h4 className={`text-xs font-bold ${textPrimary} mb-3`}>Storage Usage</h4>
        <div className="space-y-2">
          {[
            { label: "Profile Data", size: "2 KB" },
            { label: "Analysis History", size: "8 KB" },
            { label: "Mezmur Library", size: "15 KB" },
            { label: "Settings", size: "1 KB" }
          ].map(item => (
            <div key={item.label} className="flex justify-between items-center">
              <span className={`text-[11px] ${textSecondary}`}>{item.label}</span>
              <span className={`text-[11px] font-bold ${textMuted} tabular-nums`}>{item.size}</span>
            </div>
          ))}
          <div className={`pt-2 border-t ${borderColor} flex justify-between items-center`}>
            <span className={`text-xs font-bold ${textPrimary}`}>Total Used</span>
            <span className="text-xs font-bold text-violet-400 tabular-nums">26 KB</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSubscription = () => (
    <div className="space-y-4">
      {user?.isPremium ? (
        <div className="bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-500/30 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Crown className="w-8 h-8 text-amber-400" />
            <div>
              <h3 className="text-lg font-black text-amber-400">Premium Active</h3>
              <p className={`text-xs ${textMuted}`}>Unlimited access to all features</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className={`${bgCard} rounded-lg p-3`}>
              <div className={`text-[10px] ${textMuted} uppercase font-bold`}>Plan</div>
              <div className={`text-sm font-bold ${textPrimary}`}>Premium Annual</div>
            </div>
            <div className={`${bgCard} rounded-lg p-3`}>
              <div className={`text-[10px] ${textMuted} uppercase font-bold`}>Renews</div>
              <div className={`text-sm font-bold ${textPrimary}`}>Mar 31, 2027</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-violet-500/15 to-indigo-500/10 border border-violet-500/30 rounded-2xl p-6 text-center">
          <Crown className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h3 className={`text-xl font-black ${textPrimary} mb-2`}>Upgrade to Premium</h3>
          <p className={`text-xs ${textMuted} mb-4`}>Unlimited credits, advanced features, and priority support</p>
          <button className="bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-bold py-3 px-6 rounded-lg text-sm shadow-lg">
            View Plans
          </button>
        </div>
      )}

      <SettingRow icon={CreditCard} label="Auto-Renewal" description="Automatically renew your subscription">
        <Toggle value={settings.autoRenew} onChange={(v) => updateSetting("autoRenew", v)} />
      </SettingRow>

      <button className={`w-full ${bgCard} border ${borderColor} rounded-xl p-4 text-left flex items-center gap-3`}>
        <CreditCard className={`w-5 h-5 ${textMuted}`} />
        <div className="flex-1">
          <div className={`text-sm font-bold ${textPrimary}`}>Payment Methods</div>
          <div className={`text-[10px] ${textMuted}`}>Manage Telebirr, CBE, and other methods</div>
        </div>
        <ChevronRight className={`w-4 h-4 ${textMuted}`} />
      </button>

      <button className={`w-full ${bgCard} border ${borderColor} rounded-xl p-4 text-left flex items-center gap-3`}>
        <Database className={`w-5 h-5 ${textMuted}`} />
        <div className="flex-1">
          <div className={`text-sm font-bold ${textPrimary}`}>Billing History</div>
          <div className={`text-[10px] ${textMuted}`}>View past invoices and receipts</div>
        </div>
        <ChevronRight className={`w-4 h-4 ${textMuted}`} />
      </button>
    </div>
  );

  const renderAbout = () => (
    <div className="space-y-3">
      <div className={`${bgCard} border ${borderColor} rounded-2xl p-6 text-center`}>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mx-auto mb-3 shadow-xl">
          <Music className="w-8 h-8 text-white" />
        </div>
        <h3 className={`text-xl font-black ${textPrimary}`}>Evana vocal pro</h3>
        <p className={`text-xs ${textMuted} mt-1`}>Enterprise Edition v2.4.0</p>
        <p className={`text-[10px] ${textMuted} mt-3 max-w-sm mx-auto`}>
          Professional vocal training & Mezmur library powered by AI. Built for vocalists, choirs, and worship leaders.
        </p>
      </div>

      {[
        { icon: HelpCircle, label: "Help Center", desc: "FAQs, tutorials, and guides" },
        { icon: Music, label: "Tutorial: Getting Started", desc: "Quick walkthrough of all features" },
        { icon: Heart, label: "Send Feedback", desc: "Tell us how we can improve" },
        { icon: Info, label: "Terms of Service", desc: "Read the legal terms" },
        { icon: Shield, label: "Privacy Policy", desc: "How we handle your data" },
        { icon: Globe, label: "Visit Website", desc: "vocalpro.app" }
      ].map(item => {
        const Icon = item.icon;
        return (
          <button key={item.label} className={`w-full ${bgCard} border ${borderColor} hover:border-violet-500/30 rounded-xl p-3.5 flex items-center gap-3 transition group`}>
            <Icon className={`w-4 h-4 ${textMuted} group-hover:text-violet-400 transition`} />
            <div className="flex-1 text-left">
              <div className={`text-xs font-bold ${textPrimary}`}>{item.label}</div>
              <div className={`text-[10px] ${textMuted}`}>{item.desc}</div>
            </div>
            <ChevronRight className={`w-3.5 h-3.5 ${textMuted}`} />
          </button>
        );
      })}

      <div className={`text-center pt-4 ${textMuted}`}>
        <p className="text-[10px]">© 2026 Evana vocal pro. Made with ❤️ for vocalists worldwide.</p>
      </div>
    </div>
  );

  // ========== Main Render ==========
  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* SIDEBAR NAVIGATION */}
        <div className={`lg:col-span-4 ${bgCard} border ${borderColor} rounded-2xl p-3 lg:sticky lg:top-4 lg:self-start`}>
          <div className="px-3 py-3 mb-2">
            <h2 className={`text-lg font-black ${textPrimary}`}>{st("settings")}</h2>
            <p className={`text-[10px] ${textMuted}`}>{st("subtitle")}</p>
          </div>
          <nav className="space-y-1 max-h-[60vh] lg:max-h-none overflow-y-auto">
            {SETTINGS_NAV.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-3 transition text-left ${
                    isActive ? bgSubtle : `hover:${bgSubtle}`
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? item.color : textMuted}`} />
                  <span className={`text-xs font-semibold flex-1 ${isActive ? textPrimary : textSecondary}`}>{st(item.id) || item.label}</span>
                  {isActive && <div className={`w-1.5 h-1.5 rounded-full ${item.color.replace("text-", "bg-")}`}></div>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* CONTENT AREA */}
        <div className="lg:col-span-8 space-y-3">
          {activeTab === "profile" && renderProfile()}
          {activeTab === "audio" && renderAudio()}
          {activeTab === "display" && renderDisplay()}
          {activeTab === "training" && renderTraining()}
          {activeTab === "notifications" && renderNotifications()}
          {activeTab === "language" && renderLanguage()}
          {activeTab === "privacy" && renderPrivacy()}
          {activeTab === "data" && renderData()}
          {activeTab === "subscription" && renderSubscription()}
          {activeTab === "about" && renderAbout()}
        </div>
      </div>
    </div>
  );
}
