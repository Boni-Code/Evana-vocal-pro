import { Clock, Dumbbell, FileText, Heart, Mic2, Target, Waves } from "lucide-react";

interface VocalCritiqueReportProps {
  result: {
    gender: "male" | "female";
    vocalType: string;
    pitch: number;
    confidence: number;
    source: string;
    note?: string;
    flatTimes?: number[];
    sharpTimes?: number[];
  };
  bgCard: string;
  bgSubtle: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

function getAmharicVoiceType(vocalType: string, pitch: number): string {
  if (vocalType.includes("Baritone") && pitch > 165) return "ባሪቴኖር";
  if (vocalType.includes("Baritone")) return "ባሪቶን";
  if (vocalType.includes("Tenor")) return "ቴኖር";
  if (vocalType.includes("Bass")) return "ቤዝ";
  if (vocalType.includes("Mezzo")) return "ሜዞ-ሶፕራኖ";
  if (vocalType.includes("Soprano")) return "ሶፕራኖ";
  if (vocalType.includes("Alto")) return "አልቶ";
  return pitch > 300 ? "ብሩህ ከፍተኛ ድምፅ" : "ሞቅ ያለ መካከለኛ ድምፅ";
}

function getMilestone(confidence: number): { label: string; description: string; color: string } {
  if (confidence >= 0.9) {
    return {
      label: "ባለቅኔ ድምፅ",
      description: "ድምፅህ በጣም የተቆጣጠረ፣ ስሜት የሞላበት እና ልብ የሚነካ ነው። አሁን የሚፈልገው ትንሽ ዝርዝር ማጥራት ብቻ ነው።",
      color: "from-emerald-400 to-teal-500",
    };
  }
  if (confidence >= 0.78) {
    return {
      label: "ልባም ዘማሪ",
      description: "የድምፅህ መሠረት ሞቅ ያለ እና የሚነካ ነው። ትንሽ የፒች መቆሚያ እና የትንፋሽ መልቀቂያ ሲጠናከር በጣም ይደምቃል።",
      color: "from-violet-500 to-indigo-500",
    };
  }
  return {
    label: "ብርቱ ጀማሪ",
    description: "በድምፅህ ውስጥ ፍላጎት፣ ስሜት እና እድገት የሚያሳይ መሠረት አለ። በትክክለኛ ልምምድ ድምፅህ በጣም ይበራል።",
    color: "from-amber-400 to-orange-500",
  };
}

export default function VocalCritiqueReport({
  result,
  bgCard,
  bgSubtle,
  borderColor,
  textPrimary,
  textSecondary,
  textMuted,
}: VocalCritiqueReportProps) {
  const voiceType = getAmharicVoiceType(result.vocalType, result.pitch);
  const milestone = getMilestone(result.confidence);
  const isHighPitch = result.pitch > 300;
  const flatTimes = result.flatTimes || [];
  const sharpTimes = result.sharpTimes || [];
  const needsPitchWork = flatTimes.length > 0 || sharpTimes.length > 0;

  const flatTimeStr = flatTimes.slice(0, 3).map(formatTime).join(" እና ");
  const sharpTimeStr = sharpTimes.slice(0, 3).map(formatTime).join(" እና ");

  return (
    <div className={`${bgCard} border ${borderColor} rounded-2xl p-5 sm:p-6 space-y-6`}>
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-rose-300">
            <Heart className="h-3.5 w-3.5" /> በፍቅር የተዘጋጀ የድምፅ መመሪያ
          </div>
          <h3 className={`mt-1 text-xl font-black ${textPrimary}`}>የድምፅህ ልዩ ትንታኔ</h3>
          <p className={`mt-1 text-xs ${textMuted}`}>እውነቱን በደግነት መናገር፣ ለእድገትህ የሚረዳ መንገድ</p>
        </div>
        
        {/* Vocal Milestone Badge */}
        <div className={`${bgSubtle} border ${borderColor} rounded-2xl p-4 min-w-[200px]`}>
          <div className={`text-[10px] ${textMuted} uppercase font-bold tracking-wider mb-2`}>የአሁን የዕድገት ደረጃ</div>
          <div className={`rounded-xl bg-gradient-to-r ${milestone.color} px-4 py-3 text-center font-black text-white shadow-lg shadow-violet-500/20`}>
            {milestone.label}
          </div>
          <p className={`mt-2 text-[10px] leading-relaxed ${textSecondary} text-center`}>{milestone.description}</p>
        </div>
      </div>

      {/* Sections 1-4 Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Section 1 */}
        <section className={`${bgSubtle} border ${borderColor} rounded-2xl p-4`}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`${bgCard} border ${borderColor} rounded-xl w-9 h-9 flex items-center justify-center`}>
              <Mic2 className="h-4 w-4 text-violet-300" />
            </div>
            <h4 className={`text-sm font-black ${textPrimary}`}>1. የድምፅ ምደባ እና ልዩ ማንነት</h4>
          </div>
          <ul className={`space-y-2 text-xs leading-relaxed ${textSecondary}`}>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>የተሰማው የድምፅ ምደባ፦ <strong className={textPrimary}>{voiceType}</strong>።</span>
            </li>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>ድምፅህ በተፈጥሮው ሞቅ ያለ እና ልዩ ቀለም አለው። ይህ የአዘማመርህ ውበት ልብ የሚነካ ነው።</span>
            </li>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>ስሜትን የመግለፅ ተፈጥሯዊ ችሎታህ በዚህ ቀረጻ ላይ በግልጽ ይታያል።</span>
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className={`${bgSubtle} border ${borderColor} rounded-2xl p-4`}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`${bgCard} border ${borderColor} rounded-xl w-9 h-9 flex items-center justify-center`}>
              <Waves className="h-4 w-4 text-violet-300" />
            </div>
            <h4 className={`text-sm font-black ${textPrimary}`}>2. የደረት ድምፅ እና ያማሩ የአዘማመር እውነታዎች</h4>
          </div>
          <ul className={`space-y-2 text-xs leading-relaxed ${textSecondary}`}>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>የደረት ድምፅህ በጣም ያምራል፣ በተለይ መጀመሪያ ላይ ያለው ሙቀት እና መረጋጋት ልዩ ነው።</span>
            </li>
            {needsPitchWork ? (
              <li className="flex gap-2">
                <Clock className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-400" />
                <span>
                  {flatTimeStr && `እዚህ ቦታ ላይ በትንሹ ዝቅ ብሏል (${flatTimeStr})። `}
                  {sharpTimeStr && `እዚህ ቦታ ላይ በትንሹ ከፍ ብሏል (${sharpTimeStr})። `}
                  ይህን በትንፋሽ መደገፍ በቀላሉ ማስተካከል ይቻላል።
                </span>
              </li>
            ) : (
              <li className="flex gap-2">
                <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
                <span>ፒችህ በአብዛኛው በጣም ትክክል እና የተረጋጋ ነው። ይህ እጅግ የሚያስደስት ነው።</span>
              </li>
            )}
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>ድምፅህ ወደ ፊት ሲወጣ በጣም ያምራል፤ ጉሮሮን ከመጠቀም ይልቅ ይህንን ቦታ ቀጥልበት።</span>
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className={`${bgSubtle} border ${borderColor} rounded-2xl p-4`}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`${bgCard} border ${borderColor} rounded-xl w-9 h-9 flex items-center justify-center`}>
              <Target className="h-4 w-4 text-violet-300" />
            </div>
            <h4 className={`text-sm font-black ${textPrimary}`}>3. የከፍተኛ ኖታዎች ጥበብ እና ውበት</h4>
          </div>
          <ul className={`space-y-2 text-xs leading-relaxed ${textSecondary}`}>
            {isHighPitch ? (
              <li className="flex gap-2">
                <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
                <span>በላይኛው ክልል ብሩህ ቀለም አለህ፤ ይህ በጣም የሚያስደስት ችሎታ ነው።</span>
              </li>
            ) : (
              <li className="flex gap-2">
                <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
                <span>ወደ ከፍተኛ ኖታዎች ስትሄድ ድምፅህን በፍቅር መላክህ ያምራል።</span>
              </li>
            )}
            <li className="flex gap-2">
              <Clock className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-400" />
              <span>ከፍተኛ ቦታዎችን ስትዘምር ፊትህን ዘና፣ መንጋጋህን ተፈትቶ፣ ኖታውን ወደ አፍንጫ እና ወደ ፊት መላክ ይረዳል።</span>
            </li>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>ጉሮሮህ ሲጠነክር ድምፅህ ትንሽ ይንቀጠቀጣል። ይህ የሚታረም ነገር ነው፤ ጥፋት አይደለም።</span>
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className={`${bgSubtle} border ${borderColor} rounded-2xl p-4`}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`${bgCard} border ${borderColor} rounded-xl w-9 h-9 flex items-center justify-center`}>
              <FileText className="h-4 w-4 text-violet-300" />
            </div>
            <h4 className={`text-sm font-black ${textPrimary}`}>4. የቃላት ውበት እና የትንፋሽ እቅፍ</h4>
          </div>
          <ul className={`space-y-2 text-xs leading-relaxed ${textSecondary}`}>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>ቃላትን የምትለፍፍበት መንገድ ግልጽነት አለው፤ መልእክትህ በግልጽ ይደርሳል።</span>
            </li>
            <li className="flex gap-2">
              <Clock className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-400" />
              <span>የሐረግ መጨረሻ ቦታዎች አንዳንድ ጊዜ በድንገት ይቆረጣሉ። ኖታው እንዲንሳፈፍ ትንፋሽህን እስከ መጨረሻ በቀስታ ያዘው።</span>
            </li>
            <li className="flex gap-2">
              <Heart className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-400" />
              <span>ትንፋሽ ከወገብ እና ከጎን ሲሰፋ ድምፅህ ይረጋል፣ ቃላትህም ይከፈታሉ።</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Section 5: Milestone & Drills */}
      <section className={`${bgSubtle} border ${borderColor} rounded-2xl p-5`}>
        <div className="flex items-center gap-2 mb-4">
          <Dumbbell className="h-5 w-5 text-amber-300" />
          <h4 className={`text-base font-black ${textPrimary}`}>5. የአሁን የዕድገት ደረጃ እና በፍቅር የተሞላ መመሪያ</h4>
        </div>
        
        <div className="space-y-4 text-sm leading-relaxed">
          <div className={`${bgCard} border ${borderColor} rounded-xl p-4 ${textSecondary}`}>
            የድምፅህ መሠረት የሚያበቃ ነው። በፍቅር እና በደግነት እውነቱን ስናገር፣ ለሚቀጥለው ደረጃ በጣም የሚያስፈልጉህ ሁለት ነገሮች የፒች መቆሚያ እና የትንፋሽ መጨረሻ መቆጣጠር ናቸው።
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`${bgCard} border border-emerald-500/20 rounded-xl p-4`}>
              <div className="font-black text-emerald-300 mb-2 flex items-center gap-2">
                <Dumbbell className="h-4 w-4" /> ልምምድ 1፦ የፒች መቆሚያ ልምምድ
              </div>
              <p className={`text-xs ${textSecondary}`}>
                ነገ ጠዋት መስታወት ፊት ቁም። አንድ ቀላል ኖታ ተጫውተህ በ"አ" ድምፅ ቀስ ብለህ ያዘው። ፊትህ እና አንገትህ እንዳይጨነቁ ይመልከት። ኖታው ሲወድቅ አትግፋ፤ በትንፋሽህ ብቻ ደግፈህ አቁመው።
              </p>
            </div>

            <div className={`${bgCard} border border-amber-500/20 rounded-xl p-4`}>
              <div className="font-black text-amber-300 mb-2 flex items-center gap-2">
                <Dumbbell className="h-4 w-4" /> ልምምድ 2፦ የመጨረሻ ኖታ መልቀቂያ
              </div>
              <p className={`text-xs ${textSecondary}`}>
                አንድ አጭር ሐረግ ዘምር። መጨረሻውን በድንገት አትቁረጥ። ኖታው እንደ ብርሃን ቀስ ብሎ እንዲጠፋ ትንፋሽህን በቀስታ ቀንስ። ይህን በመስታወት ፊትህ ደግመህ ያድርግ።
              </p>
            </div>
          </div>

          <p className="text-center font-black text-emerald-300 text-sm mt-4 pt-4 border-t border-white/5">
            ድምፅህ የተሰጠህ ልዩ ስጦታ ነው፤ በፍቅር፣ በትዕግሥት እና በትክክለኛ ልምምድ ይበልጥ ይበራል!
          </p>
        </div>
      </section>
    </div>
  );
}
