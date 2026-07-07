export interface Mezmur {
  id: number;
  title: string;
  titleTransliteration: string;
  artist: string;
  lyrics: string;
  scriptureRef: string;
  category: string;
  language: string;
  views: number;
}

export const SAMPLE_MEZMURS: Mezmur[] = [
  {
    id: 1,
    title: "ሁሌም ይሆንልኛል (Hulem Yihonlignal)",
    titleTransliteration: "Hulem Yihonlignal",
    artist: "Bereket Tesfaye - Mezmur",
    lyrics: "ሁሌም ይሆንልኛል\nያሰብኩት በሙሉ\nጌታ ከእኔ ጋር ነው\nበዘመኔ ሁሉ...\n\n(አዝማች)\nአንተ ካለህማ ምኑ ይከብደኛል\nየታመነው ቃልህ ያፅናናኛል",
    scriptureRef: "መዝ 23:1",
    category: "ውዳሴ",
    language: "አማርኛ",
    views: 142
  },
  {
    id: 2,
    title: "ባንተ አይደለም ወይ (Bante Aydelem Wey)",
    titleTransliteration: "Bante Aydelem Wey",
    artist: "Bereket Tesfaye - Mezmur",
    lyrics: "ባንተ አይደለም ወይ የቆምኩት ዛሬ\nምህረትህ በዝቶልኝ አዳኜ ክብሬ\n\n(አዝማች)\nባንተ ነው ባንተ ነው\nማለፌ ባንተ ነው\nመቆሜ ባንተ ነው",
    scriptureRef: "ዮሐ 15:5",
    category: "ምስጋና",
    language: "አማርኛ",
    views: 95
  },
  {
    id: 3,
    title: "ናፍቆት (Nafkot)",
    titleTransliteration: "Nafkot",
    artist: "Dawit Getachew - Mezmur",
    lyrics: "ናፍቆትህ በዛብኝ እየሱስ ጌታዬ\nመቼ አገኝሃለሁ የነፍሴ ከለላዬ\n\n(አዝማች)\nአንተን አንተን ይለኛል\nልቤ አንተን ይለኛል",
    scriptureRef: "መዝ 42:1",
    category: "አምልኮ",
    language: "አማርኛ",
    views: 210
  },
  {
    id: 4,
    title: "አጥበኝ (Atebign)",
    titleTransliteration: "Atebign",
    artist: "Dawit Getachew - Mezmur",
    lyrics: "አጥበኝ እንደበረዶ ነጭ ልሁን\nከሀጢያቴ ሁሉ ንፁህ ልሁን\n\n(አዝማች)\nበደምህ እጠበኝ\nበቃልህ አንፃኝ",
    scriptureRef: "መዝ 51:7",
    category: "ጸሎት",
    language: "አማርኛ",
    views: 84
  },
  {
    id: 5,
    title: "የሚያስፈራኝ የለም (Yemiasferagn Yelem)",
    titleTransliteration: "Yemiasferagn Yelem",
    artist: "Dawit Getachew - Mezmur",
    lyrics: "የሚያስፈራኝ የለም ከአንተ ጋር ስሆን\nአንተ ጠባቂዬ ጋሻዬ የሆንክ\n\n(አዝማች)\nክብር ላንተ ይሁን ጌታዬ\nየዘለአለም አባቴ",
    scriptureRef: "መዝ 27:1",
    category: "ውዳሴ",
    language: "አማርኛ",
    views: 112
  },
  {
    id: 6,
    title: "ይቅር በለኝ (Yikir Belegn)",
    titleTransliteration: "Yikir Belegn",
    artist: "Zeritu Kebede - Mezmur",
    lyrics: "ይቅር በለኝ አምላኬ\nሀጢያቴን ይቅር በለኝ\nእናንተ ወንድሞቼ\nእህቶቼ ይቅር በሉኝ\n\n(አዝማች)\nይቅር ይቅር በለኝ\nይቅር በለኝ አምላኬ",
    scriptureRef: "1ዮሐ 1:9",
    category: "ጸሎት",
    language: "አማርኛ",
    views: 130
  },
  {
    id: 7,
    title: "ክብር ለእግዚአብሔር (Kibir Le'Egziabher)",
    titleTransliteration: "Kibir Le'Egziabher",
    artist: "Protestant Mezmur",
    lyrics: "ክብር ለእግዚአብሔር በከፍታ\nከመላእክት ጋር እናመስግነው\n\n(አዝማች)\nሃሌሉያ ሃሌሉያ\nክብር ለእግዚአብሔር",
    scriptureRef: "ሉቃ 2:14",
    category: "ውዳሴ",
    language: "አማርኛ",
    views: 178
  },
  {
    id: 8,
    title: "ፍቅርህ (Fekirh)",
    titleTransliteration: "Fekirh",
    artist: "Ephrem Alemu - Mezmur",
    lyrics: "ፍቅርህ የማይለወጥ\nፍቅርህ የማይወገድ\nእየሱስ ፍቅርህ\nዘላለማዊ ነው\n\n(አዝማች)\nፍቅርህ ፍቅርህ\nየማይለወጥ ፍቅርህ",
    scriptureRef: "ሮሜ 8:38-39",
    category: "ፍቅር",
    language: "አማርኛ",
    views: 245
  }
];
