export interface MajorScaleExercise {
  id: string;
  title: string;
  purpose: string;
  classification: string;
  biomechanicalFocus: string;
  performanceMetrics: string[];
  tips: string[];
  notes: string;
  ascending_pattern: string[];
  descending_pattern: string[];
  // Transferred representation of notes as numerical semitone steps from base root
  pattern: number[]; 
  tempoTargets: {
    beginner: number;
    advanced: number;
  };
  emoji: string;
  color: string;
  glowColor: string;
  bgGradient: string;
}

export const MAJOR_SCALE_EXERCISES: MajorScaleExercise[] = [
  {
    id: "ex_01",
    title: "Anchor on 1",
    purpose: "Interval Training & Pitch Accuracy",
    classification: "Interval Recognition & Pitch Centering",
    biomechanicalFocus: "Develop flexible vocal fold elongation. Ensure consistent diaphragmatic breath pressure when springing from the root note (1) up to each scale degree.",
    performanceMetrics: [
      "Precise pitch center on the root (1) return",
      "Clean, non-slid attacks on distant intervals",
      "Stable laryngeal height across leaps"
    ],
    tips: [
      "Relax your jaw on the wider leaps",
      "Imagine the high notes are 'down' to avoid reaching or straining",
      "Keep throat soft and open"
    ],
    notes: "Bounce back to 1 after each scale degree.",
    ascending_pattern: ["1-2", "1-3", "1-4", "1-5", "1-6", "1-7", "1-8"],
    descending_pattern: ["1-8", "1-7", "1-6", "1-5", "1-4", "1-3", "1-2-1"],
    pattern: [0, 2, 0, 4, 0, 5, 0, 7, 0, 9, 0, 11, 0, 12], // semitones relative to root C (C-D-C-E-C-F-C-G...)
    tempoTargets: { beginner: 75, advanced: 120 },
    emoji: "⚓",
    color: "from-blue-500 to-indigo-600",
    glowColor: "blue-500",
    bgGradient: "from-blue-500/20 via-indigo-500/10 to-transparent"
  },
  {
    id: "ex_02",
    title: "Anchor on 8",
    purpose: "Descending Interval Accuracy & Breath Control",
    classification: "Descending Interval & Support Anchor",
    biomechanicalFocus: "Maintain high thoracic expansion and active abdominal engagement during descending jumps from high 8 to prevent laryngeal drop or sudden breath dumping.",
    performanceMetrics: [
      "Legato connection on descending intervals",
      "Intonation stability on the high octave '8'",
      "Even vocal weight distribution"
    ],
    tips: [
      "Keep ribs expanded even as you descend",
      "Slightly lift soft palate on the starting high 8",
      "Maintain a forward placement mask resonance"
    ],
    notes: "Bounce back to 8 after each scale degree.",
    ascending_pattern: ["8-7", "8-6", "8-5", "8-4", "8-3", "8-2", "8-1-8"],
    descending_pattern: ["8-1", "8-2", "8-3", "8-4", "8-5", "8-6", "8-7-8"],
    pattern: [12, 11, 12, 9, 12, 7, 12, 5, 12, 4, 12, 2, 12, 0, 12],
    tempoTargets: { beginner: 70, advanced: 115 },
    emoji: "⭐",
    color: "from-sky-500 to-cyan-500",
    glowColor: "sky-500",
    bgGradient: "from-sky-500/20 via-cyan-500/10 to-transparent"
  },
  {
    id: "ex_03",
    title: "Stepwise 4-Note Cell Pattern",
    purpose: "Linear Agility & Legato Phrasing",
    classification: "Stepwise Agility & Smooth Legato Phrasing",
    biomechanicalFocus: "Focus on fine cricothyroid muscle coordination. Keep the vowels pure and the tongue tip resting behind lower teeth to avoid tongue root retraction during linear runs.",
    performanceMetrics: [
      "Seamless blending of adjacent notes",
      "Consistent, uninterrupted legato breath stream",
      "Rhythmic division precision"
    ],
    tips: [
      "Perform with a light, bouncy 'h' onset if needed at first",
      "Keep jaw completely loose, separating mouth movement from pitch changes",
      "Maintain stable, relaxed shoulders"
    ],
    notes: "Maintain smooth transitions between cells.",
    ascending_pattern: ["1-2-3-4", "2-3-4-5", "3-4-5-6", "4-5-6-7", "5-6-7-8"],
    descending_pattern: ["8-7-6-5", "7-6-5-4", "6-5-4-3", "5-4-3-2", "4-3-2-1"],
    pattern: [0, 2, 4, 5, 2, 4, 5, 7, 4, 5, 7, 9, 5, 7, 9, 11, 7, 9, 11, 12],
    tempoTargets: { beginner: 85, advanced: 140 },
    emoji: "🔀",
    color: "from-emerald-500 to-teal-500",
    glowColor: "emerald-500",
    bgGradient: "from-emerald-500/20 via-teal-500/10 to-transparent"
  },
  {
    id: "ex_04",
    title: "Diatonic Major Scale in 3rds",
    purpose: "Harmonic Ear Training",
    classification: "Interval Recognition & Cord Closure",
    biomechanicalFocus: "Engage the thyroarytenoid muscles (chest voice) and cricothyroid muscles (head voice) dynamically. Smoothly negotiate the transition between major and minor thirds.",
    performanceMetrics: [
      "Precise intonation of third steps",
      "Smooth coordination of register changes",
      "No cracking or sudden vocal breaks"
    ],
    tips: [
      "Use minor thirds to relax vocal fold tension",
      "Keep the larynx sitting neutrally",
      "Envision a horizontal line to keep tone level"
    ],
    notes: "Focus on locking in the major and minor third intervals.",
    ascending_pattern: ["1-3", "2-4", "3-5", "4-6", "5-7", "6-8", "7-2'-8"],
    descending_pattern: ["8-6", "7-5", "6-4", "5-3", "4-2", "3-1", "2-7'-1"],
    pattern: [0, 4, 2, 5, 4, 7, 5, 9, 7, 11, 9, 12, 11, 14, 12],
    tempoTargets: { beginner: 75, advanced: 120 },
    emoji: "📐",
    color: "from-amber-500 to-orange-600",
    glowColor: "amber-500",
    bgGradient: "from-amber-500/20 via-orange-500/10 to-transparent"
  },
  {
    id: "ex_05",
    title: "Stepwise Cells",
    purpose: "Vocal Agility and Control",
    classification: "Multi-register Agility & Passaggio Navigation",
    biomechanicalFocus: "Gradually thin out the vocal fold margins (vocal cord cord-thinning) as you ascend through each 4-note cell, avoiding early throat constriction or pushing.",
    performanceMetrics: [
      "Controlled dynamics across registers",
      "Uniform vowel resonance across cell transitions",
      "Clarity on step-returns"
    ],
    tips: [
      "Slightly narrow the vowel as you climb higher",
      "Do not push more air — instead, use more forward mask focus",
      "Keep the chest proud and neck relaxed"
    ],
    notes: "Each 4-note cell moves one step higher/lower.",
    ascending_pattern: ["1-2-3-1", "2-3-4-2", "3-4-5-3", "4-5-6-4", "5-6-7-5", "6-7-8-6", "7-8-2'-7-8"],
    descending_pattern: ["8-7-6-8", "7-6-5-7", "6-5-4-6", "5-4-3-5", "4-3-2-4", "3-2-1-3", "2-1-7'-2-1"],
    pattern: [0, 2, 4, 0, 2, 4, 5, 2, 4, 5, 7, 4, 5, 7, 9, 5, 7, 9, 11, 7, 9, 11, 12, 9, 11, 12, 14, 11, 12],
    tempoTargets: { beginner: 80, advanced: 135 },
    emoji: "📶",
    color: "from-violet-500 to-fuchsia-600",
    glowColor: "violet-500",
    bgGradient: "from-violet-500/20 via-fuchsia-500/10 to-transparent"
  },
  {
    id: "ex_06",
    title: "Degree Arpeggio Chain",
    purpose: "Arpeggiated Cord Closure",
    classification: "Arpeggiated Cord Closure & Resonance Matching",
    biomechanicalFocus: "Requires rapid changes in vocal fold length. Ensure a clean glottal closure at the peak octave note to avoid breathy tone, keeping the subglottal pressure balanced.",
    performanceMetrics: [
      "Staccato/legato precision matching",
      "Clean closure on wide 1-5 and 5-8 leaps",
      "Balanced volume level across arpeggio"
    ],
    tips: [
      "Avoid throat squeeze on the peak note",
      "Engage lower abdominal support on the upward leap",
      "Sing with a inner smile to help placement"
    ],
    notes: "Arpeggio up, then down. This forms a full continuous loop.",
    ascending_pattern: ["1-3-5-8"],
    descending_pattern: ["7-5-3-1"],
    pattern: [0, 4, 7, 12, 11, 7, 4, 0],
    tempoTargets: { beginner: 70, advanced: 125 },
    emoji: "🧬",
    color: "from-pink-500 to-rose-600",
    glowColor: "pink-500",
    bgGradient: "from-pink-500/20 via-rose-500/10 to-transparent"
  },
  {
    id: "ex_07",
    title: "1-4-2-5-3-6 Fourths Pattern",
    purpose: "Advanced Interval Jumps",
    classification: "Perfect Fourth Jumps & Laryngeal Control",
    biomechanicalFocus: "A perfect fourth is a challenging leap. Prevent the larynx from pulling upward (high larynx) during the 1-4, 2-5 jumps by keeping the neck muscles completely silent.",
    performanceMetrics: [
      "Exact perfect 4th tuning",
      "Silent vocal tract (no auxiliary muscle engagement)",
      "Uniform, ringing tone"
    ],
    tips: [
      "Keep throat completely neutral",
      "Think of sending the leaps forward, rather than 'up'",
      "Inhale slowly and deep before starting"
    ],
    notes: "Watch for laryngeal tension on the wider jumps.",
    ascending_pattern: ["1-4-2-5-3-6-4-7-5-8"],
    descending_pattern: ["8-5-7-4-6-3-5-2-4-1"],
    pattern: [0, 5, 2, 7, 4, 9, 5, 11, 7, 12],
    tempoTargets: { beginner: 65, advanced: 110 },
    emoji: "🏹",
    color: "from-rose-500 to-red-600",
    glowColor: "rose-500",
    bgGradient: "from-rose-500/20 via-red-500/10 to-transparent"
  },
  {
    id: "ex_08",
    title: "1-2-3-2 Chain Pattern",
    purpose: "Micro-Agility & Pitch Centering",
    classification: "Micro-Agility & Vowel Constancy",
    biomechanicalFocus: "Train the stabilizer muscles of the larynx to hold focus. Keep the jaw completely relaxed and let only the tongue and vocal fold tension shape the pitch changes.",
    performanceMetrics: [
      "Smooth micro-melisma transitions",
      "Perfect vowel constancy on rapid shifts",
      "Centered tone on adjacent scale steps"
    ],
    tips: [
      "Keep jaw relaxed, separating pitch from mouth position",
      "Use pure, unmodified Italian vowels",
      "Engage your solar plexus breath support"
    ],
    notes: "Keep the jaw relaxed and use pure vowels.",
    ascending_pattern: ["1-2-3-2", "2-3-4-3", "3-4-5-4", "4-5-6-5", "5-6-7-6", "6-7-8-7-8"],
    descending_pattern: ["8-7-6-7", "7-6-5-6", "6-5-4-5", "5-4-3-4", "4-3-2-3", "3-2-1-2-1"],
    pattern: [0, 2, 4, 2, 2, 4, 5, 4, 4, 5, 7, 5, 5, 7, 9, 7, 7, 9, 11, 9, 9, 11, 12, 11, 12],
    tempoTargets: { beginner: 90, advanced: 150 },
    emoji: "🧩",
    color: "from-purple-500 to-violet-600",
    glowColor: "purple-500",
    bgGradient: "from-purple-500/20 via-violet-500/10 to-transparent"
  },
  {
    id: "ex_09",
    title: "1-2-4-3 Chain Pattern",
    purpose: "Complex Rhythmic and Pitch Coordination",
    classification: "Rhythmic Coordination & Pitch Agility",
    biomechanicalFocus: "Develop advanced brain-to-voice coordination (cognitive vocal mapping). Keep the subglottal pressure constant during the syncopated leap from step 2 to step 4.",
    performanceMetrics: [
      "Intonation clarity on the syncopated leap",
      "Rhythmic and tempo stability",
      "Balanced vocal resonance"
    ],
    tips: [
      "Practice slowly at first to memorize the leap distance",
      "Avoid throat grab on the sudden 4-note jumps",
      "Envision the notes beforehand"
    ],
    notes: "Pay attention to the specific interval change on the third note of each cell.",
    ascending_pattern: ["1-2-4-3", "2-3-5-4", "3-4-6-5", "4-5-7-6", "5-6-8-7-8"],
    descending_pattern: ["8-7-5-6", "7-6-4-5", "6-5-3-4", "5-4-2-3", "4-3-1-2-1"],
    pattern: [0, 2, 5, 4, 2, 4, 7, 5, 4, 5, 9, 7, 5, 7, 11, 9, 7, 9, 12, 11, 12],
    tempoTargets: { beginner: 80, advanced: 130 },
    emoji: "🎭",
    color: "from-teal-500 to-cyan-600",
    glowColor: "teal-500",
    bgGradient: "from-teal-500/20 via-cyan-500/10 to-transparent"
  },
  {
    id: "ex_10",
    title: "1-3-4-2 Chain Pattern",
    purpose: "Advanced Pattern Recognition",
    classification: "Cognitive Coordination & Advanced Agility",
    biomechanicalFocus: "Advanced coordinate closure pattern. Ensure consistent glottal closure and breath stream consistency as you hop across non-consecutive scale steps (1-3, 4-2).",
    performanceMetrics: [
      "Absolute precision on alternating leaps",
      "Perfect vowel placement under quick movement",
      "Clean onset on every note start"
    ],
    tips: [
      "Keep ribs expanded through the entire exercise",
      "Do not rush the descending phrase",
      "Focus deeply — let the mind guide the vocal folds"
    ],
    notes: "Requires high focus. Good for warming up the cognitive connection to the voice.",
    ascending_pattern: ["1-3-4-2", "2-4-5-3", "3-5-6-4", "4-6-7-5", "5-7-8-6", "6-8-2'-7-8"],
    descending_pattern: ["8-6-5-7", "7-5-4-6", "6-4-3-5", "5-3-2-4", "4-2-1-3", "3-1-7'-2-1"],
    pattern: [0, 4, 5, 2, 2, 5, 7, 4, 4, 7, 9, 5, 5, 9, 11, 7, 7, 11, 12, 9, 9, 12, 14, 11, 12],
    tempoTargets: { beginner: 75, advanced: 125 },
    emoji: "🎓",
    color: "from-indigo-500 to-violet-600",
    glowColor: "indigo-500",
    bgGradient: "from-indigo-500/20 via-violet-500/10 to-transparent"
  },

  // ============================================================
  // ADVANCED VOCAL TECHNIQUE EXERCISES
  // ============================================================
  {
    id: "ex_11",
    title: "Pentatonic Runs",
    purpose: "Runs & Riffs — Melismatic Agility",
    classification: "Melismatic Run Training & Vocal Flexibility",
    biomechanicalFocus: "Train rapid cord-thinning sequences across pentatonic intervals. Keep the tongue tip anchored behind the lower teeth and jaw completely still while the vocal folds handle all pitch changes at speed.",
    performanceMetrics: [
      "Clean separation between rapid adjacent notes",
      "Even volume across the entire run",
      "No throat tension during descending passages"
    ],
    tips: [
      "Start slowly — speed comes from accuracy, not force",
      "Use 'ah' vowel to keep throat open",
      "Breathe from the diaphragm, not the chest",
      "Visualize the notes before singing them"
    ],
    notes: "Pentatonic runs are the foundation of gospel and Mezmur riffs. Master this pattern before attempting chromatic runs.",
    ascending_pattern: ["1-2-3-5-6-8"],
    descending_pattern: ["8-6-5-3-2-1"],
    pattern: [0, 2, 4, 7, 9, 12, 9, 7, 4, 2, 0, 2, 4, 7, 9, 12, 9, 7, 4, 2, 0],
    tempoTargets: { beginner: 70, advanced: 160 },
    emoji: "🎵",
    color: "from-fuchsia-500 to-pink-600",
    glowColor: "fuchsia-500",
    bgGradient: "from-fuchsia-500/20 via-pink-500/10 to-transparent"
  },
  {
    id: "ex_12",
    title: "Chromatic Riff Builder",
    purpose: "Advanced Chromatic Runs & Riffs",
    classification: "Chromatic Melisma & Pitch Precision",
    biomechanicalFocus: "Navigate half-step sequences with absolute pitch precision. Engage the cricothyroid muscle for micro-pitch adjustments while maintaining steady subglottal pressure throughout the chromatic descent.",
    performanceMetrics: [
      "Half-step accuracy without sliding",
      "Consistent tone color through chromatic passages",
      "Rhythmic precision at high speed"
    ],
    tips: [
      "Practice with a drone note to check intonation",
      "Each half-step must be distinctly heard",
      "Keep the soft palate high for resonance",
      "Record yourself and listen back critically"
    ],
    notes: "Chromatic runs add sophistication to vocal performances. Common in modern worship and R&B-influenced Mezmur.",
    ascending_pattern: ["1-♯1-2-♯2-3-4-♯4-5"],
    descending_pattern: ["5-♯4-4-3-♯2-2-♯1-1"],
    pattern: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 6, 7],
    tempoTargets: { beginner: 60, advanced: 140 },
    emoji: "💎",
    color: "from-cyan-500 to-blue-600",
    glowColor: "cyan-500",
    bgGradient: "from-cyan-500/20 via-blue-500/10 to-transparent"
  },
  {
    id: "ex_13",
    title: "Falsetto Transition",
    purpose: "Chest-to-Falsetto Register Flip",
    classification: "Register Break Navigation & Falsetto Control",
    biomechanicalFocus: "Train controlled vocal fold de-coupling at the passaggio. The thyroarytenoid muscle must smoothly disengage while the cricothyroid takes over for the falsetto register without audible cracking.",
    performanceMetrics: [
      "Clean register transition without cracking",
      "Consistent airflow through the flip point",
      "Controlled return from falsetto to chest"
    ],
    tips: [
      "Think of the flip as 'releasing' not 'reaching'",
      "Keep constant breath support through the break",
      "Practice the flip on 'oo' vowel first (easiest)",
      "Gradually reduce the gap between registers"
    ],
    notes: "Essential for worship leaders who need to access their full range. The octave jump trains the exact muscular coordination needed.",
    ascending_pattern: ["1-3-5-8(falsetto)"],
    descending_pattern: ["8(falsetto)-5-3-1"],
    pattern: [0, 0, 0, 4, 4, 7, 7, 12, 12, 12, 7, 7, 4, 4, 0, 0, 0, 4, 7, 12, 12, 7, 4, 0],
    tempoTargets: { beginner: 50, advanced: 90 },
    emoji: "🎭",
    color: "from-violet-500 to-purple-600",
    glowColor: "violet-500",
    bgGradient: "from-violet-500/20 via-purple-500/10 to-transparent"
  },
  {
    id: "ex_14",
    title: "Belt Power Builder",
    purpose: "Belting Technique & Mix Voice Power",
    classification: "High-Intensity Belting & Cord Closure",
    biomechanicalFocus: "Develop powerful thyroarytenoid engagement in the upper register. Maintain thick cord closure while the cricothyroid stretches the folds for higher pitches. The diaphragm must provide maximum steady pressure.",
    performanceMetrics: [
      "Powerful, resonant tone on high notes",
      "No throat constriction or strain",
      "Even transition from chest through mix to belt"
    ],
    tips: [
      "Never push — belt comes from compression, not force",
      "Open the throat as if yawning while belting",
      "Engage your core muscles like bracing for impact",
      "Start at medium volume, add power gradually"
    ],
    notes: "Belting is the signature sound of modern worship music. This exercise builds the muscle memory for safe, powerful high notes.",
    ascending_pattern: ["1-3-5-8-hold"],
    descending_pattern: ["8-5-3-1-hold"],
    pattern: [0, 0, 4, 4, 7, 7, 7, 12, 12, 12, 12, 12, 7, 7, 4, 4, 0, 0],
    tempoTargets: { beginner: 45, advanced: 80 },
    emoji: "💥",
    color: "from-red-500 to-orange-600",
    glowColor: "red-500",
    bgGradient: "from-red-500/20 via-orange-500/10 to-transparent"
  },
  {
    id: "ex_15",
    title: "Vibrato Control",
    purpose: "Natural Vibrato Development",
    classification: "Sustained Tone & Vibrato Oscillation",
    biomechanicalFocus: "Develop natural vibrato through balanced airflow and relaxed laryngeal muscles. The oscillation should come from the natural interplay between the cricothyroid and thyroarytenoid muscles, not from forced jaw or diaphragm movement.",
    performanceMetrics: [
      "Steady, even vibrato oscillation (5-6 Hz)",
      "Vibrato that emerges naturally after onset",
      "Control to start and stop vibrato at will"
    ],
    tips: [
      "Start with a straight tone, let vibrato emerge",
      "Relax the jaw and tongue completely",
      "Maintain steady breath flow — don't pulse",
      "Listen to opera singers for ideal vibrato models"
    ],
    notes: "Natural vibrato is a sign of healthy vocal production. This exercise holds each note long enough for vibrato to naturally develop.",
    ascending_pattern: ["1-hold-3-hold-5-hold-8-hold"],
    descending_pattern: ["8-hold-5-hold-3-hold-1-hold"],
    pattern: [0, 0, 0, 0, 4, 4, 4, 4, 7, 7, 7, 7, 12, 12, 12, 12, 7, 7, 7, 7, 4, 4, 4, 4, 0, 0, 0, 0],
    tempoTargets: { beginner: 40, advanced: 60 },
    emoji: "〰️",
    color: "from-amber-500 to-yellow-600",
    glowColor: "amber-500",
    bgGradient: "from-amber-500/20 via-yellow-500/10 to-transparent"
  },
  {
    id: "ex_16",
    title: "Gospel Lick Pattern",
    purpose: "Signature Gospel & Mezmur Melodic Riff",
    classification: "Stylistic Ornament Pattern & Musical Phrasing",
    biomechanicalFocus: "Combine multiple ornament techniques into a single musical phrase. This exercise chains scale runs, turns, and slides into a gospel-style melodic lick that requires both technical precision and musical feeling.",
    performanceMetrics: [
      "Musical phrasing with dynamic variation",
      "Clean ornament execution within the lick",
      "Emotional expression through melodic contour"
    ],
    tips: [
      "Listen to Ethiopian gospel singers for style reference",
      "Add slight crescendo on ascending phrases",
      "Decrescendo naturally on descending phrases",
      "Feel the emotion — technique serves expression"
    ],
    notes: "This pattern is commonly heard in Ethiopian Protestant Mezmur. It combines a run up, a turn at the top, and a descending slide.",
    ascending_pattern: ["1-2-3-5-6-8-turn-descend"],
    descending_pattern: ["8-7-6-5-3-2-1"],
    pattern: [0, 2, 4, 7, 9, 12, 14, 12, 11, 12, 9, 7, 4, 2, 0, -1, 0],
    tempoTargets: { beginner: 65, advanced: 130 },
    emoji: "🎶",
    color: "from-emerald-500 to-green-600",
    glowColor: "emerald-500",
    bgGradient: "from-emerald-500/20 via-green-500/10 to-transparent"
  },
  {
    id: "ex_17",
    title: "Siren Slide",
    purpose: "Full Range Portamento & Register Blending",
    classification: "Continuous Pitch Glide & Register Unification",
    biomechanicalFocus: "Perform a continuous pitch glide from your lowest comfortable note to your highest, then back down. This trains the smooth coordination between all three vocal registers (chest, mix, head) without any audible breaks.",
    performanceMetrics: [
      "Seamless glide with no register breaks",
      "Even volume throughout the full range",
      "Smooth reversal at the top without stopping"
    ],
    tips: [
      "Use 'oo' or 'ee' vowel for smoothest transition",
      "Imagine your voice as a continuous ribbon of sound",
      "Slow down through your passaggio zone",
      "Keep breath support constant from bottom to top"
    ],
    notes: "The siren is the ultimate vocal warm-up used by professional singers worldwide. It reveals exactly where your register transitions need work.",
    ascending_pattern: ["1-2-3-4-5-6-7-8-9-10"],
    descending_pattern: ["10-9-8-7-6-5-4-3-2-1"],
    pattern: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 16, 14, 12, 11, 9, 7, 5, 4, 2, 0],
    tempoTargets: { beginner: 50, advanced: 100 },
    emoji: "🚨",
    color: "from-sky-500 to-indigo-600",
    glowColor: "sky-500",
    bgGradient: "from-sky-500/20 via-indigo-500/10 to-transparent"
  },
  {
    id: "ex_18",
    title: "Staccato Precision",
    purpose: "Staccato Attack & Breath Control",
    classification: "Glottal Onset Precision & Diaphragmatic Bounce",
    biomechanicalFocus: "Train rapid, clean glottal onsets with immediate release. Each note must be a separate, distinct event with silence between. The diaphragm provides short, controlled bursts of air like a percussion instrument.",
    performanceMetrics: [
      "Clean, popping onset on every note",
      "Complete silence between staccato notes",
      "Consistent volume on each attack"
    ],
    tips: [
      "Think of each note as a tiny 'ha' sound",
      "The diaphragm bounces — don't use throat to stop sound",
      "Keep the throat completely relaxed between notes",
      "Practice at slow tempo before adding speed"
    ],
    notes: "Staccato technique strengthens the diaphragm and improves vocal onset precision. Essential for rhythmic Mezmur styles.",
    ascending_pattern: ["1-rest-2-rest-3-rest-4-rest-5"],
    descending_pattern: ["5-rest-4-rest-3-rest-2-rest-1"],
    pattern: [0, -99, 2, -99, 4, -99, 5, -99, 7, -99, 9, -99, 11, -99, 12, -99, 11, -99, 9, -99, 7, -99, 5, -99, 4, -99, 2, -99, 0],
    tempoTargets: { beginner: 70, advanced: 140 },
    emoji: "⚡",
    color: "from-rose-500 to-pink-600",
    glowColor: "rose-500",
    bgGradient: "from-rose-500/20 via-pink-500/10 to-transparent"
  }
];
