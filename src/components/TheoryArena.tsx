import { useState, useRef } from "react";
import { CheckCircle2, AlertTriangle, Play, RotateCcw, Lock, Star, Award, BookOpen, Music, Volume2, Zap, ChevronLeft, Sparkles, Mic2 } from "lucide-react";

// =================================================================
// DATA: Theory Modules (Core Music Theory)
// =================================================================
const theoryModules = [
  { id: 1, topic: "Notes (ኖታዎች)", lessonText: "ኖታዎች የሙዚቃ ፊደላት ናቸው። በሙዚቃ ዓለም ውስጥ 7 መሰረታዊ ኖታዎች አሉ። እነሱም A, B, C, D, E, F, G (ወይም ዶ፣ ሬ፣ ሚ፣ ፋ፣ ሶል፣ ላ፣ ቲ) ይባላሉ።", question: "በሙዚቃ ውስጥ ስንት መሰረታዊ ኖታዎች አሉ?", correctAnswer: "7", options: ["5", "7", "12"] },
  { id: 2, topic: "Intervals (የድምፅ ርቀት)", lessonText: "ኢንተርቫል ማለት በሁለት ኖታዎች መካከል ያለው የርቀት ልኬት ነው። ከአንድ ኖታ ወደ ሌላ ኖታ ያለውን ከፍታ ወይም ዝቅታ በ 'Interval' እንለካለን።", question: "በሁለት ኖታዎች መካከል ያለው የርቀት ልኬት ምን ይባላል?", correctAnswer: "ኢንተርቫል (Interval)", options: ["ቴምፖ (Tempo)", "ኮርድ (Chord)", "ኢንተርቫል (Interval)"] },
  { id: 3, topic: "Scales (የድምፅ እርከን)", lessonText: "ስኬል ማለት የተመረጡ ኖታዎች በቅደም ተከተል የተሰደሩበት እርከን ነው። ሜጀር ስኬል (Major Scale) የደስታ ስሜት ሲሰጥ፣ ማይነር ስኬል (Minor Scale) ደግሞ ጥልቅ ስሜት ይሰጣል።", question: "የደስታ ስሜት የሚሰጠው የቱ ስኬል ነው?", correctAnswer: "ሜጀር ስኬል (Major)", options: ["ሜጀር ስኬል (Major)", "ማይነር ስኬል (Minor)", "ክሮማቲክ (Chromatic)"] },
  { id: 4, topic: "Chords (የድምፅ ስብስብ)", lessonText: "ኮርድ ማለት ሶስት ወይም ከዚያ በላይ ኖታዎች በአንድ ጊዜ ሲጫወቱ የሚፈጠር ጥምረት ነው። ኮርድ ለዜማው ውበት እና ድጋፍ ይሰጣል።", question: "ሶስት ወይም ከዚያ በላይ ኖታዎች በአንድ ላይ ሲጫወቱ ምን ይባላል?", correctAnswer: "ኮርድ (Chord)", options: ["ስኬል (Scale)", "ኮርድ (Chord)", "ሪትም (Rhythm)"] },
  { id: 5, topic: "Rhythm & Tempo (ሪትም)", lessonText: "ሪትም የድምጾች ሰዓት አከፋፈል ሲሆን፣ ቴምፖ ደግሞ የሙዚቃው ፍጥነት ነው። ቴምፖ የሙዚቃው የልብ ትርታ ነው።", question: "የሙዚቃን ፍጥነት የሚወስነው የትኛው ነው?", correctAnswer: "ቴምፖ (Tempo)", options: ["ቴምፖ (Tempo)", "ሪትም (Rhythm)", "ፒች (Pitch)"] },
  { id: 6, topic: "Dynamics (የድምፅ መጠን)", lessonText: "ዳይናሚክስ የሙዚቃን የድምፅ መጠን ይገልጻል። ፒያኖ (p) ለስላሳ ሲሆን፣ ፎርቴ (f) ጮክ ያለ ድምፅ ነው።", question: "ጮክ ያለ ድምፅ በዳይናሚክስ ምን ይባላል?", correctAnswer: "ፎርቴ (Forte)", options: ["ፒያኖ (Piano)", "ፎርቴ (Forte)", "ክሪሼንዶ (Crescendo)"] },
  { id: 7, topic: "Melody & Harmony (ዜማ)", lessonText: "ሜሎዲ የምንዘምረው ዋናው ዜማ ሲሆን፣ ሃርሞኒ ያንን ዜማ ለማስዋብ የሚጨመሩ ድጋፎች ናቸው።", question: "ዋና የዜማ መስመር ምን ይባላል?", correctAnswer: "ሜሎዲ (Melody)", options: ["ሃርሞኒ (Harmony)", "ሜሎዲ (Melody)", "ቤዝ (Bass)"] },
  { id: 8, topic: "Time Signatures (ቢት)", lessonText: "ታይም ሲግኔቸር የቢት አቆጣጠርን ያሳያል። 4/4 ማለት በአንድ ባር 4 ቢቶች አሉ ማለት ነው።", question: "4/4 በአንድ ባር ስንት ቢት አለው?", correctAnswer: "4", options: ["3", "4", "6"] },
  { id: 9, topic: "Vocal Registers (ሬጂስተር)", lessonText: "ቼስት ቮይስ ለወፍራም ድምፅ፣ ሄድ ቮይስ ለቀጭን ከፍተኛ ድምፅ ይጠቅማል።", question: "ለወፍራም ድምፅ የትኛው ይጠቅማል?", correctAnswer: "ቼስት ቮይስ (Chest)", options: ["ሄድ ቮይስ (Head)", "ሚክስ (Mix)", "ቼስት ቮይስ (Chest)"] },
  { id: 10, topic: "Solfege (ሶልፌጅ)", lessonText: "ሶልፌጅ ድምፆችን በስም የመለየት ዘዴ ነው። ዶ፣ ሬ፣ ሚ፣ ፋ፣ ሶል፣ ላ፣ ቲ፣ ዶ።", question: "የሶልፌጅ መጀመሪያ ኖታ?", correctAnswer: "ዶ (Do)", options: ["ፋ (Fa)", "ሶል (Sol)", "ዶ (Do)"] },
];

// =================================================================
// DATA: Ornaments & Embellishments
// =================================================================
interface OrnamentData {
  id: string;
  title: string;
  amTitle: string;
  subtitle: string;
  emoji: string;
  xp: number;
  color: string;
  borderColor: string;
  category: "classical" | "vocal" | "modern";
  lessonText: string;
  question: string;
  correctAnswer: string;
  options: string[];
  soundPattern: number[]; // semitones
  soundSpeed: number; // ms per note
}

const ornaments: OrnamentData[] = [
  { id: "trill", title: "Trill (ትሪል)", amTitle: "ትሪል", subtitle: "Trill", emoji: "⚡", xp: 80, color: "from-amber-500/20 to-amber-600/10", borderColor: "border-amber-500/30", category: "classical",
    lessonText: "🎵 ትሪል ምንድን ነው?\n\nትሪል (Trill) ማለት አንድ ኖታ እና ከእርሱ ጋር ቅርብ ያለው ኖታ (ብዙ ጊዜ አንድ ደረጃ ላይ) እጅግ በፍጥነት ሁኔታ ፈራርቀው ድምፅ ሲፈጥሩ ነው።\n\n💡 ምሳሌ:\n• C ኖታ ላይ ትሪል ሲሆን → C-D-C-D-C-D... በፍጥነት\n\n🏷️ ምልክት:\n• tr~~~ ተብሎ ይጻፋል\n• ረጅም ኖታዎች ላይ ብዙ ጊዜ ይገኛል",
    question: "ሁለት ኖታዎችን በፍጥነት ማፈራረቅ?", correctAnswer: "ትሪል (Trill)", options: ["ቪብራቶ (Vibrato)", "ትሪል (Trill)", "ስታካቶ (Staccato)"], soundPattern: [0, 2, 0, 2, 0, 2, 0, 2], soundSpeed: 100 },

  { id: "mordent", title: "Mordent (ሞርደንት)", amTitle: "ሞርደንት", subtitle: "Mordent", emoji: "⚡", xp: 80, color: "from-rose-500/20 to-pink-600/10", borderColor: "border-rose-500/30", category: "classical",
    lessonText: "⚡ ሞርደንት — አጭር ፈጣን ጌጥ\n\nሞርደንት ሦስት ኖታዎችን የሚጠቀም ፈጣን ጌጥ ነው:\n• ዋናው ኖታ → አንድ ደረጃ ወደ ታች → ዋናው ኖታ\n\n🔤 ዓይነቶች:\n• Upper Mordent (Pralltriller) — ወደ ላይ\n• Lower Mordent — ወደ ታች\n\n📐 ምልክት:\n• ጠማማ ወይም ፍሬ-ቅርፅ ባለው ትንሽ ምልክት",
    question: "ሞርደንት ስንት ኖታ ጌጣጌጥ ነው?", correctAnswer: "ሶስት (3 ኖታ)", options: ["ሁለት (2)", "ሶስት (3 ኖታ)", "አራት (4)"], soundPattern: [0, -1, 0], soundSpeed: 120 },

  { id: "turn", title: "Turn (ተርን)", amTitle: "ተርን", subtitle: "Turn / Gruppetto", emoji: "🌀", xp: 90, color: "from-sky-500/20 to-blue-600/10", borderColor: "border-sky-500/30", category: "classical",
    lessonText: "🌀 ተርን — የሚሽከረከር ጌጥ\n\nተርን አራት ኖታዎችን የሚጠቀም ሲሆን ዋናው ኖታ ዙሪያ ይሽከረከራል:\n• ከፍ ያለ → ዋናው → ዝቅ ያለ → ዋናው\n• D → C → B → C\n\n💡 ምሳሌ:\n• C ኖታ ላይ ተርን ሲሆን: D-C-B-C\n\n📐 ምልክት:\n• S-ቅርፅ ያለው ትንሽ ምልክት",
    question: "ተርን ስንት ኖታ ጌጣጌጥ ነው?", correctAnswer: "አራት (4)", options: ["ሁለት (2)", "ሶስት (3)", "አራት (4)"], soundPattern: [2, 0, -1, 0], soundSpeed: 150 },

  { id: "appoggiatura", title: "Appoggiatura (አፖጃቶራ)", amTitle: "አፖጃቶራ", subtitle: "Appoggiatura", emoji: "🎯", xp: 85, color: "from-emerald-500/20 to-teal-600/10", borderColor: "border-emerald-500/30", category: "classical",
    lessonText: "🎯 አፖጃቶራ — ጠንካራ ጸጸት-ድምፅ\n\nአፖጃቶራ ትርጉሙ ጣልያንኛ \"ለማረፍ\" ማለት ነው።\nዋናው ኖታ ከመመጣቱ በፊት ቅርብ ኖታ ጥቂት ሰዓት ይቆያል።\n\n📌 ቁልፍ ባህሪ:\n• ድምፁ ጠንካራ ነው (beat ጊዜ ይጀምራሉ)\n• ዋናው ኖታ ቀለሜ (weaker) ሆኖ ይቀጥላሉ\n• ትንሽ ኖታ ሆኖ ይጻፋሉ (grace note ቅርፅ)",
    question: "ዋናው ኖታ ላይ ጠንካራ ደጋፊ ኖታ?", correctAnswer: "አፖጃቶራ", options: ["አፖጃቶራ", "ሞርደንት", "ግሊሳንዶ"], soundPattern: [2, 0], soundSpeed: 400 },

  { id: "acciaccatura", title: "Acciaccatura (አቺያካቱራ)", amTitle: "አቺያካቱራ", subtitle: "Grace Note", emoji: "✨", xp: 80, color: "from-violet-500/20 to-purple-600/10", borderColor: "border-violet-500/30", category: "classical",
    lessonText: "✨ አቺያካቱራ — ፈጣን ንክኪ\n\nአቺያካቱራ (Grace Note) ማለት ከዋናው ኖታ በፊት በጣም ፈጣን ትንሽ ኖታ ነው።\n\n📌 ከአፖጃቶራ ልዩነት:\n• አፖጃቶራ = ረጅም (beat ይይዛል)\n• አቺያካቱራ = በጣም ፈጣን (ንክኪ ብቻ)\n\n📐 ምልክት:\n• ትንሽ ኖታ + ቀጭን መስመር (slash)",
    question: "ፈጣን ደጋፊ ኖታ ምን ይባላል?", correctAnswer: "አቺያካቱራ (Grace Note)", options: ["ትሪል (Trill)", "አቺያካቱራ (Grace Note)", "ተርን (Turn)"], soundPattern: [-1, 0], soundSpeed: 80 },

  { id: "glissando", title: "Glissando (ግሊሳንዶ)", amTitle: "ግሊሳንዶ", subtitle: "Glissando / Slide", emoji: "🌈", xp: 85, color: "from-pink-500/20 to-fuchsia-600/10", borderColor: "border-pink-500/30", category: "classical",
    lessonText: "🌈 ግሊሳንዶ — ተንሸራታች ድምፅ\n\nግሊሳንዶ ከአንድ ኖታ ወደ ሌላ ኖታ ሁሉንም የመካከል ኖታዎች በማለፍ ተንሸራቶ መሄድ ነው።\n\n💡 ምሳሌ:\n• በፒያኖ: ጣቶችን ከታች ወደ ላይ ማንሸራተት\n• በድምፅ: ከዝቅ ወደ ከፍ ተንሸራቶ መዘመር\n\n📐 ምልክት:\n• ቀጥ ያለ ሰረዝ (gliss.) ተብሎ ይጻፋል",
    question: "ከኖታ ወደ ኖታ ተንሸራቶ መሄድ?", correctAnswer: "ግሊሳንዶ (Glissando)", options: ["ግሊሳንዶ (Glissando)", "ትሪል (Trill)", "ሞርደንት (Mordent)"], soundPattern: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], soundSpeed: 50 },

  { id: "vibrato", title: "Vibrato (ቪብራቶ)", amTitle: "ቪብራቶ", subtitle: "Vibrato", emoji: "〰️", xp: 85, color: "from-amber-500/20 to-yellow-600/10", borderColor: "border-amber-500/30", category: "vocal",
    lessonText: "〰️ ቪብራቶ — የድምፅ ሞገድ\n\nቪብራቶ ረጅም ኖታ ሲዘመር ድምፁ ትንሽ ከፍ-ዝቅ ሲል የሚሰማ ደስ የሚል ሞገድ ነው።\n\n🎤 በመዝሙር ውስጥ:\n• ረጅም ኖታዎች ላይ ድምፅ እንዳይደርቅ ያደርጋል\n• ሙቀት፣ ስሜት እና ውበት ይሰጣል\n\n⚠️ ማስተዋል:\n• ተፈጥሮአዊ ቪብራቶ = ጤናማ\n• የተገደደ ቪብራቶ = ጎጂ ሊሆን ይችላል",
    question: "የድምፅ መርገብገብ ምን ይባላል?", correctAnswer: "ቪብራቶ (Vibrato)", options: ["ትሪል (Trill)", "ቪብራቶ (Vibrato)", "ስታካቶ (Staccato)"], soundPattern: [0, 0.3, 0, -0.3, 0, 0.3, 0, -0.3], soundSpeed: 100 },

  { id: "melisma", title: "Melisma (ሜሊስማ)", amTitle: "ሜሊስማ / ረንስ", subtitle: "Runs & Riffs", emoji: "🎵", xp: 90, color: "from-indigo-500/20 to-blue-600/10", borderColor: "border-indigo-500/30", category: "vocal",
    lessonText: "🎵 ሜሊስማ / ረንስ — የድምፅ ቅልጥፍና\n\nሜሊስማ (Melisma) በአንድ አናባቢ ፊደል (vowel) ላይ ብዙ ኖታዎችን በፍጥነት መዘመር ነው።\n\n💡 ምሳሌ:\n• \"ሃ\" ብሎ ሲዘምር: C-D-E-G-E-D-C-B-C\n• በአንድ ትንፋሽ ብዙ ኖታዎች!\n\n🎤 በዘመናዊ መዝሙር:\n• የድምፅ ችሎታን ለማሳየት ይጠቅማል\n• ስሜትን በከፍተኛ ሁኔታ ይገልፃል",
    question: "በአንድ አናባቢ ብዙ ኖታዎች?", correctAnswer: "ሜሊስማ (Melisma)", options: ["ሜሊስማ (Melisma)", "ቮካል ፍራይ", "ቪብራቶ"], soundPattern: [0, 2, 4, 7, 4, 2, 0, -1, 0], soundSpeed: 100 },

  { id: "vocalfry", title: "Vocal Fry (ቮካል ፍራይ)", amTitle: "ቮካል ፍራይ", subtitle: "Vocal Fry", emoji: "🔥", xp: 75, color: "from-orange-500/20 to-red-600/10", borderColor: "border-orange-500/30", category: "modern",
    lessonText: "🔥 ቮካል ፍራይ — ሻካራ ድምፅ\n\nቮካል ፍራይ ዝቅተኛ እና ሻካራ (scratchy/raspy) የድምፅ ሪጂስተር ነው።\n\n🎤 መቼ ይጠቅማል:\n• ሀረግ ሲጀምሩ ጥልቅ ስሜት ለማሳየት\n• የመሰበር/ትህትና ስሜት ለመግለፅ\n\n⚠️ ማስጠንቀቂያ:\n• ብዙ ከተጠቀሙ ድምፅን ሊጎዳ ይችላል\n• በጥንቃቄ ይጠቀሙ",
    question: "ዝቅተኛ ሻካራ ድምፅ?", correctAnswer: "ቮካል ፍራይ", options: ["ትሪል", "ቮካል ፍራይ", "ፋልሴቶ"], soundPattern: [0, 0, 0, 0], soundSpeed: 80 },

  { id: "falsetto", title: "Falsetto Flip (ፋልሴቶ)", amTitle: "ፋልሴቶ ፍሊፕ", subtitle: "Falsetto Flip / Yodel", emoji: "🎭", xp: 85, color: "from-cyan-500/20 to-teal-600/10", borderColor: "border-cyan-500/30", category: "modern",
    lessonText: "🎭 ፋልሴቶ ፍሊፕ — ድንገተኛ ስብራት\n\nፋልሴቶ ፍሊፕ ከደረት ድምፅ (Chest Voice) ወደ ራስ ድምፅ (Head Voice) ድንገት ሆን ተብሎ የሚደረግ ስብራት ነው።\n\n🎤 ባህሪዎች:\n• ደረት: ወፍራም፣ ጠንካራ ድምፅ\n• ፋልሴቶ: ቀጭን፣ አየራማ ድምፅ\n• ስብራቱ ላይ ስሜት ይፈጠራል\n\n💡 ይህ ዘመናዊ Yodel ይመስላል",
    question: "ከደረት ወደ ራስ ድምፅ ስብራት?", correctAnswer: "ፋልሴቶ ፍሊፕ", options: ["ፋልሴቶ ፍሊፕ", "ቪብራቶ", "ኮርድ"], soundPattern: [0, 0, 0, 12], soundSpeed: 300 },

  { id: "portamento", title: "Portamento (ፖርታሜንቶ)", amTitle: "ፖርታሜንቶ", subtitle: "Portamento / Slide", emoji: "🎢", xp: 80, color: "from-lime-500/20 to-green-600/10", borderColor: "border-lime-500/30", category: "vocal",
    lessonText: "🎢 ፖርታሜንቶ — ለስላሳ ማሸጋገር\n\nፖርታሜንቶ ከአንድ ኖታ ወደ ሌላ ኖታ ለስላሳ ተንሸራቶ መሄድ ነው።\n\n📌 ከግሊሳንዶ ልዩነት:\n• ግሊሳንዶ = ሁሉም ኖታ ይሰማል\n• ፖርታሜንቶ = ለስላሳ ያልተቋረጠ ሽግግር\n\n🎤 በመዝሙር:\n• ስሜታዊ ሽግግር ለመፍጠር\n• ዝግ ያለ መዝሙር ላይ ተፈላጊ",
    question: "ለስላሳ ተንሸራቶ መሄድ?", correctAnswer: "ፖርታሜንቶ", options: ["ግሊሳንዶ", "ፖርታሜንቶ", "ትሪል"], soundPattern: [0, 1, 2, 3, 4, 5, 7], soundSpeed: 120 },

  { id: "belting", title: "Belting (ቤልቲንግ)", amTitle: "ቤልቲንግ", subtitle: "Belt / Power Mix", emoji: "💥", xp: 90, color: "from-red-500/20 to-rose-600/10", borderColor: "border-red-500/30", category: "modern",
    lessonText: "💥 ቤልቲንግ — የኃይል ድምፅ\n\nቤልቲንግ ከፍተኛ ኖታዎችን በደረት ድምፅ ጥንካሬ መዘመር ነው።\n\n🎤 ባህሪዎች:\n• ኃይለኛ፣ ደማቅ፣ ተደራሽ ድምፅ\n• ሄድ ቮይስ + ቼስት ቮይስ ድብልቅ (mix)\n• በዘመናዊ መዝሙር ውስጥ በጣም ተወዳጅ\n\n⚠️ ማስጠንቀቂያ:\n• ትክክለኛ ቴክኒክ ያስፈልጋል\n• ያለ ልምምድ ድምፅን ሊጎዳ ይችላል",
    question: "ከፍ ያለ ኖታ በደረት ጥንካሬ?", correctAnswer: "ቤልቲንግ", options: ["ፋልሴቶ", "ቤልቲንግ", "ቪብራቶ"], soundPattern: [0, 4, 7, 12], soundSpeed: 500 },
];

const CATEGORY_TABS = [
  { id: "all", label: "ሁሉም", amLabel: "ሁሉም" },
  { id: "classical", label: "ክላሲካል", amLabel: "ክላሲካል" },
  { id: "vocal", label: "ድምፃዊ", amLabel: "ድምፃዊ" },
  { id: "modern", label: "ዘመናዊ", amLabel: "ዘመናዊ" },
];

// =================================================================
// COMPONENT
// =================================================================
interface TheoryArenaProps {
  bgCard: string; bgSubtle: string; borderColor: string;
  textPrimary: string; textSecondary: string; textMuted: string;
  triggerToast: (msg: string, type: "success" | "error" | "info") => void;
  onPointsEarned: (points: number) => void;
}

export default function TheoryArena({ bgCard, bgSubtle, borderColor, textPrimary, textSecondary, textMuted, triggerToast, onPointsEarned }: TheoryArenaProps) {
  type View = "home" | "theory_list" | "ornament_list" | "lesson" | "ornament_lesson";
  const [view, setView] = useState<View>("home");
  const [xp, setXp] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(0);
  const [mode, setMode] = useState<"lesson" | "quiz">("lesson");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{type: "success" | "danger", text: string} | null>(null);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showLevelClear, setShowLevelClear] = useState(false);
  const [ornamentCat, setOrnamentCat] = useState("all");
  const [activeOrnament, setActiveOrnament] = useState<OrnamentData | null>(null);
  const [animFrame, setAnimFrame] = useState(0);
  const animTimerRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const startAnimLoop = (orn: OrnamentData) => {
    clearInterval(animTimerRef.current);
    let frame = 0;
    animTimerRef.current = setInterval(() => {
      frame++;
      setAnimFrame(frame);
      if (frame >= orn.soundPattern.length * 3) { // loop 3 times
        clearInterval(animTimerRef.current);
      }
    }, orn.soundSpeed);
  };

  const level = theoryModules[currentLevel];

  const playOrnamentSound = (orn: OrnamentData) => {
    try {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        try { audioCtxRef.current.close(); } catch(e) {}
      }
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AC();
      audioCtxRef.current = ctx;
      const baseFreq = 523.25; // C5

      // Master compressor to prevent clipping
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -24;
      compressor.knee.value = 30;
      compressor.ratio.value = 12;
      compressor.connect(ctx.destination);

      // Reverb via convolution simulation (short delay feedback)
      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.15;
      const reverbDelay = ctx.createDelay();
      reverbDelay.delayTime.value = 0.08;
      const reverbFeedback = ctx.createGain();
      reverbFeedback.gain.value = 0.3;
      reverbDelay.connect(reverbFeedback);
      reverbFeedback.connect(reverbDelay);
      reverbDelay.connect(reverbGain);
      reverbGain.connect(compressor);

      orn.soundPattern.forEach((semi, i) => {
        const start = ctx.currentTime + (i * orn.soundSpeed) / 1000;
        const dur = (orn.soundSpeed / 1000) * 0.88;
        const freq = baseFreq * Math.pow(2, semi / 12);

        if (orn.id === "vocalfry") {
          // Vocal fry: very low sawtooth with irregular amplitude
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(55 + Math.random() * 10, start);
          g.gain.setValueAtTime(0, start);
          g.gain.linearRampToValueAtTime(0.2 + Math.random() * 0.1, start + 0.005);
          g.gain.setValueAtTime(0.15, start + dur * 0.3);
          g.gain.exponentialRampToValueAtTime(0.001, start + dur);
          osc.connect(g).connect(compressor);
          osc.start(start);
          osc.stop(start + dur + 0.05);
          return;
        }

        if (orn.id === "vibrato") {
          // Vibrato: sustained tone with LFO pitch modulation
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(baseFreq, start);
          // LFO for vibrato wobble
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.type = "sine";
          lfo.frequency.value = 5.5; // 5.5 Hz vibrato rate
          lfoGain.gain.value = baseFreq * 0.012; // ±1.2% pitch
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          lfo.start(start);
          lfo.stop(start + dur + 0.05);
          g.gain.setValueAtTime(0, start);
          g.gain.linearRampToValueAtTime(0.2, start + 0.03);
          g.gain.setValueAtTime(0.18, start + dur * 0.7);
          g.gain.exponentialRampToValueAtTime(0.001, start + dur);
          // Add 2nd harmonic for warmth
          const osc2 = ctx.createOscillator();
          const g2 = ctx.createGain();
          osc2.type = "sine";
          osc2.frequency.setValueAtTime(baseFreq * 2, start);
          lfoGain.connect(osc2.frequency);
          g2.gain.value = 0.08;
          osc2.connect(g2).connect(compressor);
          osc2.start(start);
          osc2.stop(start + dur + 0.05);
          osc.connect(g).connect(compressor);
          g.connect(reverbDelay); // send to reverb
          osc.start(start);
          osc.stop(start + dur + 0.05);
          return;
        }

        if (orn.id === "falsetto") {
          // Falsetto flip: chest tone then sudden jump to breathy high
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          const isFlip = semi >= 12;
          osc.type = isFlip ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, start);
          const vol = isFlip ? 0.1 : 0.22;
          g.gain.setValueAtTime(0, start);
          g.gain.linearRampToValueAtTime(vol, start + 0.01);
          g.gain.setValueAtTime(vol * 0.9, start + dur * 0.6);
          g.gain.exponentialRampToValueAtTime(0.001, start + dur);
          // Add harmonics for chest, remove for falsetto
          if (!isFlip) {
            const h2 = ctx.createOscillator();
            const hg = ctx.createGain();
            h2.type = "sine";
            h2.frequency.value = freq * 2;
            hg.gain.value = 0.12;
            h2.connect(hg).connect(compressor);
            h2.start(start);
            h2.stop(start + dur + 0.05);
            const h3 = ctx.createOscillator();
            const hg3 = ctx.createGain();
            h3.type = "sine";
            h3.frequency.value = freq * 3;
            hg3.gain.value = 0.06;
            h3.connect(hg3).connect(compressor);
            h3.start(start);
            h3.stop(start + dur + 0.05);
          }
          osc.connect(g).connect(compressor);
          g.connect(reverbDelay);
          osc.start(start);
          osc.stop(start + dur + 0.05);
          return;
        }

        if (orn.id === "belting") {
          // Belting: powerful, rich harmonics with chest weight
          const harmonics = [
            { mult: 1, amp: 1.0, type: "sawtooth" as OscillatorType },
            { mult: 2, amp: 0.5, type: "sine" as OscillatorType },
            { mult: 3, amp: 0.3, type: "sine" as OscillatorType },
            { mult: 4, amp: 0.15, type: "sine" as OscillatorType },
          ];
          const noteGain = ctx.createGain();
          noteGain.gain.setValueAtTime(0, start);
          noteGain.gain.linearRampToValueAtTime(0.22, start + 0.02);
          noteGain.gain.setValueAtTime(0.2, start + dur * 0.7);
          noteGain.gain.exponentialRampToValueAtTime(0.001, start + dur);
          noteGain.connect(compressor);
          noteGain.connect(reverbDelay);
          harmonics.forEach(h => {
            const o = ctx.createOscillator();
            const hg = ctx.createGain();
            o.type = h.type;
            o.frequency.setValueAtTime(freq * h.mult, start);
            hg.gain.value = h.amp * 0.12;
            o.connect(hg).connect(noteGain);
            o.start(start);
            o.stop(start + dur + 0.05);
          });
          return;
        }

        // Default: piano-like tone with harmonics + ADSR
        const noteGain = ctx.createGain();
        const attack = Math.min(0.02, dur * 0.1);
        const release = Math.min(0.08, dur * 0.3);

        noteGain.gain.setValueAtTime(0, start);
        noteGain.gain.linearRampToValueAtTime(0.2, start + attack);
        noteGain.gain.setValueAtTime(0.16, start + attack + 0.01);
        noteGain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        noteGain.connect(compressor);
        noteGain.connect(reverbDelay);

        // Fundamental
        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(freq, start);
        const g1 = ctx.createGain();
        g1.gain.value = 1.0;
        osc1.connect(g1).connect(noteGain);
        osc1.start(start);
        osc1.stop(start + dur + release);

        // 2nd harmonic (warmth)
        const osc2 = ctx.createOscillator();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 2, start);
        const g2 = ctx.createGain();
        g2.gain.value = 0.4;
        osc2.connect(g2).connect(noteGain);
        osc2.start(start);
        osc2.stop(start + dur + release);

        // 3rd harmonic (brightness)
        const osc3 = ctx.createOscillator();
        osc3.type = "sine";
        osc3.frequency.setValueAtTime(freq * 3, start);
        const g3 = ctx.createGain();
        g3.gain.value = 0.15;
        osc3.connect(g3).connect(noteGain);
        osc3.start(start);
        osc3.stop(start + dur + release);

        // Subtle detune for natural feel
        const osc4 = ctx.createOscillator();
        osc4.type = "sine";
        osc4.frequency.setValueAtTime(freq * 1.002, start); // +3.5 cents
        const g4 = ctx.createGain();
        g4.gain.value = 0.12;
        osc4.connect(g4).connect(noteGain);
        osc4.start(start);
        osc4.stop(start + dur + release);
      });

      const totalDuration = orn.soundPattern.length * orn.soundSpeed + 800;
      setTimeout(() => { try { ctx.close(); } catch(e){} }, totalDuration);
    } catch(e) { console.error(e); }
  };

  const startTheoryAnimation = (moduleId: number) => {
    clearInterval(animTimerRef.current);
    setAnimFrame(0);
    let frame = 0;
    const speed = moduleId === 5 || moduleId === 8 ? 420 : 650;
    animTimerRef.current = setInterval(() => {
      frame++;
      setAnimFrame(frame);
      if (frame >= 24) clearInterval(animTimerRef.current);
    }, speed);
  };

  const playTheorySound = (moduleId: number) => {
    try {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        try { audioCtxRef.current.close(); } catch(e) {}
      }
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AC();
      audioCtxRef.current = ctx;

      const note = (freq: number, start: number, dur = 0.45, vol = 0.14, type: OscillatorType = "sine") => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(vol, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.05);
      };

      const now = ctx.currentTime;
      const C = 261.63, D = 293.66, E = 329.63, F = 349.23, G = 392.0, A = 440.0, B = 493.88, C2 = 523.25;
      switch (moduleId) {
        case 1: [C, D, E, F, G, A, B].forEach((f, i) => note(f, now + i * 0.25, 0.22)); break;
        case 2: note(C, now, 0.5); note(E, now + 0.65, 0.5); break;
        case 3: [C, D, E, F, G, A, B, C2].forEach((f, i) => note(f, now + i * 0.18, 0.16)); break;
        case 4: [C, E, G].forEach((f) => note(f, now, 1.1, 0.1)); break;
        case 5: [0, 1, 2, 3, 4, 5, 6, 7].forEach((_, i) => note(i % 4 === 0 ? 160 : 120, now + i * 0.28, 0.07, i % 4 === 0 ? 0.25 : 0.12, "square")); break;
        case 6: note(E, now, 0.5, 0.04); note(E, now + 0.8, 0.7, 0.22); break;
        case 7: note(C, now, 1.1, 0.1); note(E, now, 1.1, 0.08); note(G, now, 1.1, 0.08); note(C2, now + 0.25, 0.7, 0.11); break;
        case 8: [0, 1, 2, 3, 4, 5, 6, 7].forEach((_, i) => note(i % 4 === 0 ? 190 : 120, now + i * 0.35, 0.08, i % 4 === 0 ? 0.24 : 0.1, "triangle")); break;
        case 9: [C, E, G, C2, G, E, C].forEach((f, i) => note(f, now + i * 0.22, 0.2)); break;
        case 10: [C, D, E, F, G, A, B, C2].forEach((f, i) => note(f, now + i * 0.2, 0.18)); break;
        default: note(C, now, 0.5);
      }
      startTheoryAnimation(moduleId);
      setTimeout(() => { try { ctx.close(); } catch(e){} }, 4000);
    } catch(e) { console.error(e); }
  };

  const renderTheoryAnimation = (moduleId: number) => {
    const active = animFrame;
    const scale = ["C", "D", "E", "F", "G", "A", "B", "C"];
    if (moduleId === 1) {
      return <div className="flex h-full items-center justify-center gap-3">{["A","B","C","D","E","F","G"].map((n,i)=><div key={n} className={`h-12 w-12 rounded-2xl border flex items-center justify-center text-xl font-black transition-all ${active % 7===i ? "bg-emerald-400 text-black scale-110 shadow-[0_0_22px_rgba(52,211,153,.7)]" : "border-white/10 text-white/45 bg-white/5"}`}>{n}</div>)}</div>;
    }
    if (moduleId === 2) {
      return <div className="relative h-full flex items-center justify-center"><div className="w-24 h-1 bg-emerald-400/30"></div><div className={`absolute left-[35%] w-10 h-10 rounded-full bg-emerald-400 flex items-center justify-center font-black text-black transition-all ${active%2===0?'scale-125':'scale-100'}`}>C</div><div className={`absolute right-[35%] w-10 h-10 rounded-full bg-violet-400 flex items-center justify-center font-black text-black transition-all ${active%2===1?'scale-125':'scale-100'}`}>E</div></div>;
    }
    if (moduleId === 3 || moduleId === 10) {
      return <div className="flex h-full items-end justify-center gap-2 p-6">{scale.map((n,i)=><div key={`${n}-${i}`} className="flex flex-col items-center gap-1"><div className={`w-8 rounded-t-xl transition-all ${active%8===i?'bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,.7)]':'bg-emerald-900/40'}`} style={{height:`${28+i*12}px`}}></div><span className={`text-[10px] font-bold ${active%8===i?'text-emerald-300':'text-white/40'}`}>{n}</span></div>)}</div>;
    }
    if (moduleId === 4 || moduleId === 7) {
      return <div className="relative h-full flex items-center justify-center">{[{n:'C',x:-54,y:20},{n:'E',x:0,y:-28},{n:'G',x:54,y:20}].map((p,i)=><div key={p.n} className={`absolute w-14 h-14 rounded-2xl border flex items-center justify-center font-black transition-all ${active%3===i?'bg-amber-300 text-black scale-110 shadow-[0_0_22px_rgba(251,191,36,.7)]':'bg-white/5 border-white/10 text-white/45'}`} style={{transform:`translate(${p.x}px,${p.y}px)`}}>{p.n}</div>)}</div>;
    }
    if (moduleId === 5 || moduleId === 8) {
      return <div className="flex h-full items-center justify-center gap-3">{[1,2,3,4].map((b,i)=><div key={b} className={`w-7 rounded-full transition-all ${active%4===i?'h-28 bg-rose-400 shadow-[0_0_20px_rgba(251,113,133,.7)]':'h-14 bg-white/10'}`}></div>)}</div>;
    }
    if (moduleId === 6) {
      return <div className="flex h-full items-center justify-center gap-10"><div className={`rounded-full bg-sky-400 transition-all ${active%2===0?'w-14 h-14 opacity-60':'w-8 h-8 opacity-30'}`}></div><div className={`rounded-full bg-amber-400 transition-all ${active%2===1?'w-28 h-28 shadow-[0_0_26px_rgba(251,191,36,.7)]':'w-16 h-16 opacity-50'}`}></div></div>;
    }
    if (moduleId === 9) {
      return <div className="relative h-full flex items-center justify-center"><Mic2 className="w-16 h-16 text-white/25"/><div className={`absolute rounded-full bg-emerald-400 blur-xl transition-all ${active%3===0?'-translate-y-14 w-10 h-10':active%3===1?'translate-y-0 w-12 h-12':'translate-y-14 w-14 h-14'}`}></div></div>;
    }
    return <div className="h-full flex items-center justify-center"><Music className="w-20 h-20 text-emerald-400"/></div>;
  };

  const handleAnswer = (optIdx: number, q: {options: string[], correctAnswer: string}) => {
    if (selectedIndex !== null) return;
    setSelectedIndex(optIdx);
    const correct = q.options[optIdx] === q.correctAnswer;
    if (correct) {
      const pts = activeOrnament ? activeOrnament.xp : 50;
      setXp(p => p + pts);
      onPointsEarned(pts);
      setFeedback({ type: "success", text: `+${pts} XP ትክክል ነው!` });
      triggerToast(`Correct! +${pts} XP`, "success");
      setTimeout(() => {
        if (activeOrnament) { setActiveOrnament(null); setView("ornament_list"); }
        else {
          setUnlockedLevel(p => Math.max(p, Math.min(currentLevel + 1, theoryModules.length - 1)));
          setShowLevelClear(true);
        }
        setSelectedIndex(null); setFeedback(null); setMode("lesson");
      }, 1200);
    } else {
      setLives(l => l - 1);
      setFeedback({ type: "danger", text: "ስህተት! ❤️ -1" });
      setTimeout(() => {
        setSelectedIndex(null); setFeedback(null);
        if (lives <= 1) setShowGameOver(true);
      }, 1000);
    }
  };

  const filteredOrnaments = ornamentCat === "all" ? ornaments : ornaments.filter(o => o.category === ornamentCat);

  // =================================================================
  // RENDER: HOME (Landing page like the screenshot)
  // =================================================================
  if (view === "home") {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-[28px] border border-white/5 bg-gradient-to-br from-[#18181d] via-[#121218] to-[#0d0d12] px-6 py-10 text-center shadow-2xl">
          <div className="absolute -left-10 top-6 h-28 w-28 rounded-full bg-rose-500/10 blur-3xl"></div>
          <div className="absolute -right-10 top-10 h-32 w-32 rounded-full bg-violet-500/10 blur-3xl"></div>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"></div>
          <div className="relative">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Theory Mode
            </div>
            <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-black ${textPrimary} tracking-tight drop-shadow-[0_0_24px_rgba(255,224,160,0.18)]`}>
              Theory Arena
            </h1>
            <p className={`text-sm ${textMuted} mt-3`}>ሙዚቃ ቲዎሪ ተማር • XP ሰብስብ • ዕድገት ውሰድ</p>
          </div>
        </div>

        {/* Top summary chips like screenshot */}
        <div className="flex flex-wrap items-center gap-3">
          <div className={`${bgCard} border ${borderColor} rounded-full px-4 py-2 text-xs font-bold ${textPrimary} flex items-center gap-2`}>
            <BookOpen className="w-3.5 h-3.5 text-violet-400" />
            ክፍለ ትምህርት {theoryModules.length}
            <span className="text-[10px] text-violet-300 bg-violet-500/10 px-2 py-0.5 rounded-full">Core</span>
          </div>
          <div className={`${bgCard} border ${borderColor} rounded-full px-4 py-2 text-xs font-bold ${textPrimary} flex items-center gap-2`}>
            <Music className="w-3.5 h-3.5 text-amber-400" />
            ጌጣጌጦች {ornaments.length}
            <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full">Animated</span>
          </div>
          <div className={`${bgCard} border ${borderColor} rounded-full px-4 py-2 text-xs font-bold ${textPrimary} flex items-center gap-2`}>
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            XP {theoryModules.length * 50 + ornaments.reduce((a,b)=>a+b.xp,0)}
          </div>
        </div>

        {/* Two category cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setView("theory_list")}
            className={`${bgCard} border ${borderColor} rounded-[26px] p-6 text-left transition-all group relative overflow-hidden hover:scale-[1.01] hover:border-violet-500/30`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-violet-400 to-fuchsia-400"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/8 to-transparent opacity-0 group-hover:opacity-100 transition"></div>
            <div className="relative">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500/20 to-violet-500/20 border border-sky-400/20 flex items-center justify-center text-3xl shadow-lg">🎼</div>
                <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">Up to {theoryModules.length * 50} XP</span>
              </div>
              <h3 className={`text-2xl font-black ${textPrimary} mb-2`}>{theoryModules.length} Theory Modules</h3>
              <p className={`text-sm ${textMuted} leading-relaxed mb-5`}>
                Notes • Scales • Harmony<br />
                Modes • Rhythm • Chords
              </p>
              <div className="flex flex-wrap gap-2">
                <span className={`text-[10px] font-bold ${textMuted} px-2.5 py-1 ${bgSubtle} rounded-full border ${borderColor}`}>5 Tiers</span>
                <span className="text-[10px] font-bold text-violet-300 px-2.5 py-1 bg-violet-500/10 rounded-full border border-violet-500/20">Structured</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setView("ornament_list")}
            className={`${bgCard} border-2 border-amber-500/30 rounded-[26px] p-6 text-left transition-all group relative overflow-hidden hover:scale-[1.01] hover:border-amber-400/50`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-rose-400 to-fuchsia-400"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/6 to-transparent opacity-0 group-hover:opacity-100 transition"></div>
            <div className="absolute right-4 top-4 text-white/5 text-5xl font-black rotate-12 select-none">VFX</div>
            <div className="relative">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-400/20 flex items-center justify-center text-3xl shadow-lg">🎨</div>
                <span className="text-[10px] font-black text-rose-300 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">Animated</span>
              </div>
              <h3 className={`text-2xl font-black ${textPrimary} mb-1`}>ሙዚቃ ጌጦች</h3>
              <p className={`text-xs ${textMuted} mb-1`}>Ornaments & Embellishments</p>
              <p className={`text-sm ${textMuted} leading-relaxed mb-5`}>
                Trill • Mordent • Turn • Vibrato • Melisma • Fry
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-bold text-amber-300 px-2.5 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">{ornaments.length} Ornaments</span>
                <span className="text-[10px] font-bold text-fuchsia-300 px-2.5 py-1 bg-fuchsia-500/10 rounded-full border border-fuchsia-500/20">Modern & Vocal</span>
              </div>
            </div>
          </button>
        </div>

        {/* Stats bar */}
        <div className={`${bgCard} border ${borderColor} rounded-2xl p-4 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs`}>
          <span className={`flex items-center gap-1.5 font-bold ${textMuted}`}>
            <Music className="w-3.5 h-3.5" />
            {theoryModules.length + ornaments.length} TOTAL LESSONS
          </span>
          <span className={textMuted}>•</span>
          <span className={`flex items-center gap-1.5 font-bold ${textMuted}`}>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            {theoryModules.length * 50 + ornaments.reduce((a,b)=>a+b.xp,0)} MAX XP
          </span>
          <span className={textMuted}>•</span>
          <span className={`flex items-center gap-1.5 font-bold ${textMuted}`}>
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            FULL AMHARIC
          </span>
        </div>
      </div>
    );
  }

  // =================================================================
  // RENDER: ORNAMENT LIST (Card grid like second screenshot)
  // =================================================================
  if (view === "ornament_list") {
    return (
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => setView("home")} className={`w-9 h-9 ${bgSubtle} rounded-lg flex items-center justify-center border ${borderColor}`}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className={`text-xl font-black ${textPrimary}`}>ሙዚቃ ጌጦች — Ornaments</h2>
            <p className={`text-[11px] ${textMuted}`}>ኦርናሜንቶችን ተማር • ድምፅ ስማ • XP ሰብስብ</p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORY_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setOrnamentCat(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition border whitespace-nowrap ${
                ornamentCat === tab.id
                  ? "bg-violet-600 text-white border-violet-600"
                  : `${bgSubtle} ${borderColor} ${textSecondary} hover:${textPrimary}`
              }`}
            >
              {tab.amLabel}
              <span className={`ml-1.5 text-[10px] ${ornamentCat === tab.id ? "text-white/70" : textMuted}`}>
                {tab.id === "all" ? ornaments.length : ornaments.filter(o=>o.category===tab.id).length}
              </span>
            </button>
          ))}
        </div>

        {/* Ornament Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredOrnaments.map(orn => (
            <button
              key={orn.id}
              onClick={() => { setActiveOrnament(orn); setView("ornament_lesson"); setMode("lesson"); setSelectedIndex(null); setFeedback(null); }}
              className={`${bgCard} border ${orn.borderColor} rounded-2xl p-5 text-left hover:scale-[1.02] transition-all group relative overflow-hidden`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${orn.color} opacity-50`}></div>
              <div className="relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{orn.emoji}</span>
                    <div>
                      <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 uppercase">ሁሉም</span>
                      <h3 className={`text-base font-black ${textPrimary} mt-1`}>{orn.title}</h3>
                      <p className={`text-[11px] ${textMuted}`}>{orn.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 flex items-center gap-1">
                    <Zap className="w-3 h-3" />+{orn.xp} XP
                  </span>
                </div>
                <p className={`text-xs ${textSecondary} line-clamp-2 leading-relaxed`}>{orn.lessonText.slice(0, 80)}...</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // =================================================================
  // RENDER: ORNAMENT LESSON & QUIZ
  // =================================================================
  if (view === "ornament_lesson" && activeOrnament) {
    const orn = activeOrnament;
    const noteNames = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    const getN = (semi: number) => noteNames[((Math.round(semi) % 12) + 12) % 12];

    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button onClick={() => { setView("ornament_list"); setActiveOrnament(null); setAnimFrame(0); }} className={`w-9 h-9 ${bgSubtle} rounded-lg flex items-center justify-center border ${borderColor}`}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-3">
            <span className="text-sm">{"❤️".repeat(lives)}</span>
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full flex items-center gap-1"><Zap className="w-3 h-3" />{xp}</span>
          </div>
        </div>

        {/* Header card */}
        <div className={`${bgCard} border ${orn.borderColor} rounded-2xl p-5 relative overflow-hidden`}>
          <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${orn.color.replace('/20','').replace('/10','')}`}></div>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${orn.color} border ${orn.borderColor} flex items-center justify-center text-3xl`}>{orn.emoji}</div>
            <div className="flex-1 min-w-0">
              <h2 className={`text-xl sm:text-2xl font-black ${textPrimary}`}>{orn.title}</h2>
              <p className={`text-xs ${textMuted}`}>{orn.subtitle}</p>
            </div>
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 flex items-center gap-1">
              <Zap className="w-3 h-3" />+{orn.xp} XP
            </span>
          </div>
        </div>

        {/* LIVE ANIMATED VISUALIZATION with synced sound */}
        <div className={`${bgCard} border ${orn.borderColor} rounded-2xl overflow-hidden`}>
          <div className="relative h-56 sm:h-64 bg-[#0a0a10] flex flex-col items-center justify-center gap-3">
            {/* Staff lines */}
            <div className="absolute inset-x-8 flex flex-col justify-center gap-2 opacity-20 pointer-events-none" style={{top:'15%',bottom:'35%'}}>
              {[0,1,2,3,4].map(i=><div key={i} className="h-px bg-white/40"></div>)}
            </div>

            {/* Note circles */}
            <div className="relative flex items-end justify-center gap-2 sm:gap-3 z-10" style={{minHeight:'120px'}}>
              {orn.soundPattern.map((semi, i) => {
                const isActive = animFrame % orn.soundPattern.length === i;
                const name = getN(semi);
                const heightOffset = 50 - (semi * 4);
                return (
                  <div key={i} className="flex flex-col items-center gap-1" style={{transform:`translateY(${heightOffset}px)`}}>
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center text-[10px] sm:text-xs font-black transition-all duration-150 ${
                      isActive
                        ? `bg-amber-400 border-amber-300 text-black scale-125 shadow-[0_0_20px_rgba(251,191,36,0.6)]`
                        : `bg-transparent border-white/20 ${textMuted}`
                    }`}>
                      {name}
                    </div>
                    {isActive && <div className="w-0.5 h-6 bg-amber-400 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.5)]"></div>}
                  </div>
                );
              })}
            </div>

            {/* Play/Replay button overlay */}
            <button
              onClick={() => { setAnimFrame(0); playOrnamentSound(orn); startAnimLoop(orn); }}
              className="absolute bottom-3 right-3 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-400 px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition z-20"
            >
              <Volume2 className="w-3.5 h-3.5" /> Play Sound
            </button>
          </div>
        </div>

        {mode === "lesson" ? (
          <>
            {/* Rich Amharic lesson content */}
            <div className={`${bgCard} border ${borderColor} rounded-2xl p-5 sm:p-6`}>
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider">ትምህርት — LESSON</span>
              </div>
              <div className={`text-sm sm:text-base leading-[1.9] ${textSecondary} whitespace-pre-line font-medium`}>
                {orn.lessonText}
              </div>
            </div>

            <button onClick={() => setMode("quiz")}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-4 rounded-xl text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition">
              <Play className="w-5 h-5 fill-current" /> Start Quiz
            </button>
          </>
        ) : (
          <div className={`${bgCard} border ${borderColor} rounded-2xl p-5 sm:p-6`}>
            <h3 className={`text-lg sm:text-xl font-bold ${textPrimary} mb-5`}>{orn.question}</h3>
            <div className="space-y-3">
              {orn.options.map((opt, i) => {
                const isSel = selectedIndex === i;
                const isCorr = opt === orn.correctAnswer;
                const reveal = selectedIndex !== null;
                let cls = `${bgSubtle} ${borderColor} ${textSecondary}`;
                if (reveal && isCorr) cls = "bg-emerald-500/10 border-emerald-500 text-emerald-400";
                if (reveal && isSel && !isCorr) cls = "bg-rose-500/10 border-rose-500 text-rose-400";
                return (
                  <button key={opt} onClick={() => handleAnswer(i, orn)} disabled={selectedIndex!==null}
                    className={`w-full text-left px-5 py-4 rounded-xl border-2 font-bold text-base transition-all flex items-center justify-between ${cls}`}>
                    <span>{opt}</span>
                    {reveal && isCorr && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                    {reveal && isSel && !isCorr && <AlertTriangle className="w-5 h-5 text-rose-500" />}
                  </button>
                );
              })}
            </div>
            {feedback && (
              <div className={`mt-5 p-3 rounded-xl text-center font-bold text-sm border ${feedback.type === "success" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-rose-500/10 border-rose-500/30 text-rose-400"}`}>
                {feedback.text}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =================================================================
  // RENDER: THEORY LIST (Existing gamified flow)
  // =================================================================
  if (view === "theory_list") {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setView("home")} className={`w-9 h-9 ${bgSubtle} rounded-lg flex items-center justify-center border ${borderColor}`}>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className={`text-xl font-black ${textPrimary}`}>Theory Modules</h2>
              <p className={`text-[11px] ${textMuted}`}>Level {currentLevel + 1} of {theoryModules.length}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1"><Award className="w-3 h-3" />{xp} XP</span>
            <span className="text-sm">{"❤️".repeat(lives)}</span>
          </div>
        </div>

        {/* Level pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {theoryModules.map((item, index) => {
            const locked = index > unlockedLevel;
            const active = index === currentLevel;
            return (
              <button key={item.id} disabled={locked} onClick={() => { setCurrentLevel(index); setMode("lesson"); setSelectedIndex(null); setFeedback(null); }}
                className={`flex-shrink-0 px-4 py-2.5 rounded-xl border-2 transition flex items-center gap-2 ${
                  active ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" :
                  locked ? `${bgSubtle} border-transparent ${textMuted} opacity-50 cursor-not-allowed` :
                  `${bgCard} ${borderColor} ${textSecondary} hover:border-emerald-500/30`
                }`}>
                {locked ? <Lock className="w-3.5 h-3.5" /> : <Star className={`w-3.5 h-3.5 ${active ? "fill-emerald-400" : ""}`} />}
                <span className="font-bold whitespace-nowrap text-xs">L{item.id}</span>
              </button>
            );
          })}
        </div>

        {/* Main card */}
        <div className={`${bgCard} border ${borderColor} rounded-3xl p-6 sm:p-8`}>
          <h2 className={`text-2xl font-black ${textPrimary} mb-1`}>{level.topic}</h2>
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Module {level.id}</span>

          {mode === "lesson" ? (
            <div className="mt-5">
              <div className={`${bgSubtle} border ${borderColor} rounded-2xl overflow-hidden mb-5`}>
                <div className="relative h-52 bg-[#0a0a10]">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#34d399 1px, transparent 1px), linear-gradient(90deg, #34d399 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                  <div className="absolute inset-0">
                    {renderTheoryAnimation(level.id)}
                  </div>
                  <button
                    onClick={() => playTheorySound(level.id)}
                    className="absolute bottom-3 right-3 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Play Theory Sound
                  </button>
                </div>
              </div>
              <div className={`${bgSubtle} border-l-4 border-emerald-500 rounded-r-2xl p-5 mb-6`}>
                <p className={`text-base leading-relaxed ${textSecondary} font-medium`}>{level.lessonText}</p>
              </div>
              <button onClick={() => { setMode("quiz"); setSelectedIndex(null); setFeedback(null); }}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-xl text-base flex items-center justify-center gap-2">
                <Play className="w-5 h-5 fill-current" /> Start Quiz
              </button>
            </div>
          ) : (
            <div className="mt-5">
              <h3 className={`text-xl font-bold ${textPrimary} mb-5`}>{level.question}</h3>
              <div className="space-y-3">
                {level.options.map((opt, i) => {
                  const isSel = selectedIndex === i;
                  const isCorr = opt === level.correctAnswer;
                  const reveal = selectedIndex !== null;
                  let cls = `${bgSubtle} ${borderColor} ${textSecondary}`;
                  if (reveal && isCorr) cls = "bg-emerald-500/10 border-emerald-500 text-emerald-400";
                  if (reveal && isSel && !isCorr) cls = "bg-rose-500/10 border-rose-500 text-rose-400";
                  return (
                    <button key={opt} onClick={() => handleAnswer(i, level)} disabled={selectedIndex!==null}
                      className={`w-full text-left px-5 py-4 rounded-xl border-2 font-bold text-base transition-all flex items-center justify-between ${cls}`}>
                      <span>{opt}</span>
                      {reveal && isCorr && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                      {reveal && isSel && !isCorr && <AlertTriangle className="w-5 h-5 text-rose-500" />}
                    </button>
                  );
                })}
              </div>
              {feedback && (
                <div className={`mt-5 p-3 rounded-xl text-center font-bold text-sm border ${feedback.type === "success" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-rose-500/10 border-rose-500/30 text-rose-400"}`}>
                  {feedback.text}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modals */}
        {showGameOver && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className={`${bgCard} border border-rose-500/30 rounded-3xl max-w-sm w-full p-8 text-center`}>
              <div className="text-5xl mb-4">💔</div>
              <h2 className="text-2xl font-black text-rose-400 mb-3">Game Over</h2>
              <p className={`text-sm ${textSecondary} mb-6`}>ሕይወቶች አልቀዋል</p>
              <button onClick={() => { setLives(3); setShowGameOver(false); setMode("lesson"); setSelectedIndex(null); setFeedback(null); }}
                className="w-full bg-rose-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2">
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
            </div>
          </div>
        )}
        {showLevelClear && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className={`${bgCard} border border-emerald-500/30 rounded-3xl max-w-sm w-full p-8 text-center`}>
              <div className="text-5xl mb-4">🏆</div>
              <h2 className="text-2xl font-black text-emerald-400 mb-3">Level Cleared!</h2>
              <p className={`text-sm ${textSecondary} mb-6`}>በጣም ጥሩ!</p>
              <button onClick={() => {
                setShowLevelClear(false);
                if (currentLevel + 1 < theoryModules.length) { setCurrentLevel(p => p + 1); setMode("lesson"); setSelectedIndex(null); setFeedback(null); }
              }} className="w-full bg-emerald-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2">
                <Play className="w-4 h-4 fill-current" /> Next Level
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
