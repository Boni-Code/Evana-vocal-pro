import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Music2,
  Target,
  Info,
  Waves,
  Disc,
  Play
} from "lucide-react";

// =============================================================
// TYPES & CONSTANTS
// =============================================================
interface GuitarString {
  number: number;
  note: string;
  freq: number;
  label: string; // e.g. "Low E"
  color: string;
  gauge: number; // thickness factor for visual rendering
}

const GUITAR_STRINGS: GuitarString[] = [
  { number: 6, note: "E2", freq: 82.41, label: "Low E", color: "from-amber-600 to-orange-700", gauge: 4 },
  { number: 5, note: "A2", freq: 110.00, label: "A", color: "from-orange-500 to-red-600", gauge: 3.2 },
  { number: 4, note: "D3", freq: 146.83, label: "D", color: "from-yellow-500 to-amber-600", gauge: 2.6 },
  { number: 3, note: "G3", freq: 196.00, label: "G", color: "from-emerald-500 to-teal-600", gauge: 2.0 },
  { number: 2, note: "B3", freq: 246.94, label: "B", color: "from-sky-500 to-cyan-600", gauge: 1.5 },
  { number: 1, note: "E4", freq: 329.63, label: "High E", color: "from-violet-500 to-fuchsia-600", gauge: 1.0 }
];

interface GuitarTunerProps {
  bgCard: string;
  bgSubtle: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  triggerToast: (msg: string, type?: "success" | "error" | "info") => void;
  addBadge: (name: string) => void;
}

export default function GuitarTuner({
  bgCard,
  bgSubtle,
  borderColor,
  textPrimary,
  textSecondary,
  textMuted,
  triggerToast,
  addBadge
}: GuitarTunerProps) {
  // --- TUNER STATE ---
  const [tunerActive, setTunerActive] = useState(false);
  const [tunerFreq, setTunerFreq] = useState(0);
  const [tunerNote, setTunerNote] = useState("—");
  const [tunerCents, setTunerCents] = useState(0);
  const [amplitude, setAmplitude] = useState(0);

  // Mode: manual locked string vs auto-chromatic detection
  const [tuningMode, setTuningMode] = useState<"auto" | "manual">("auto");
  const [activeStringIndex, setActiveStringIndex] = useState<number>(0); // E2 string index

  // Web Audio Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // String vibration physics variables
  const [vibratingStrings, setVibratingStrings] = useState<Record<number, boolean>>({});

  // ===========================================================
  // PITCH DETECTION ALGORITHM (Autocorrelation)
  // ===========================================================
  const autoCorrelate = (buffer: Float32Array, sampleRate: number): number => {
    let SIZE = buffer.length;
    let sumOfSquares = 0;
    for (let i = 0; i < SIZE; i++) sumOfSquares += buffer[i] * buffer[i];
    const rms = Math.sqrt(sumOfSquares / SIZE);
    setAmplitude(rms); // Capture current mic volume level
    if (rms < 0.008) return -1; // Ignore background hum below threshold

    let r1 = 0, r2 = SIZE - 1;
    const threshold = 0.2;
    for (let i = 0; i < SIZE / 2; i++) {
      if (Math.abs(buffer[i]) < threshold) { r1 = i; break; }
    }
    for (let i = SIZE - 1; i >= SIZE / 2; i--) {
      if (Math.abs(buffer[i]) < threshold) { r2 = i; break; }
    }
    const trimmed = buffer.slice(r1, r2);
    SIZE = trimmed.length;

    const c = new Float32Array(SIZE);
    for (let i = 0; i < SIZE; i++) {
      for (let j = 0; j < SIZE - i; j++) {
        c[i] += trimmed[j] * trimmed[j + i];
      }
    }

    let d = 0;
    while (c[d] > c[d + 1]) d++;
    let maxval = -1, maxpos = -1;
    for (let i = d; i < SIZE; i++) {
      if (c[i] > maxval) { maxval = c[i]; maxpos = i; }
    }

    let T0 = maxpos;
    if (T0 > 0 && T0 < SIZE - 1) {
      const x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1];
      const a = (x1 + x3 - 2 * x2) / 2;
      const b = (x3 - x1) / 2;
      if (a) T0 = T0 - b / (2 * a);
    }
    return sampleRate / T0;
  };

  // Maps target frequency to standard musical note & deviation cents
  const getNoteFromFreq = (frequency: number) => {
    const noteNum = 12 * (Math.log(frequency / 440) / Math.log(2));
    const rounded = Math.round(noteNum);
    const cents = Math.round((noteNum - rounded) * 100);
    const scale = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const noteIndex = ((rounded + 69) % 12 + 12) % 12;
    const octave = Math.floor((rounded + 69) / 12) - 1;
    return {
      note: scale[noteIndex] + octave,
      cents: cents,
      rawMidi: rounded + 69
    };
  };

  // Start listening to microphone
  const toggleTunerCapture = async () => {
    if (tunerActive) {
      setTunerActive(false);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (micStreamRef.current) micStreamRef.current.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current) {
        try { await audioCtxRef.current.close(); } catch (e) {}
      }
      setTunerFreq(0);
      setTunerNote("—");
      setTunerCents(0);
      setAmplitude(0);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
        micAnalyserRef.current = analyser;

        const bufferLength = analyser.fftSize;
        const dataArray = new Float32Array(bufferLength);

        // Tuning classification loop
        const update = () => {
          if (!micAnalyserRef.current) return;
          micAnalyserRef.current.getFloatTimeDomainData(dataArray);

          const freq = autoCorrelate(dataArray, ctx.sampleRate);
          if (freq !== -1 && freq > 40 && freq < 1000) {
            setTunerFreq(parseFloat(freq.toFixed(1)));
            const noteObj = getNoteFromFreq(freq);
            setTunerNote(noteObj.note);

            // Calculate deviation relative to selected string or absolute chromatic note
            if (tuningMode === "manual") {
              const targetString = GUITAR_STRINGS[activeStringIndex];
              const centsOff = Math.round(1200 * Math.log2(freq / targetString.freq));
              setTunerCents(centsOff);
              triggerVibration(targetString.number);

              if (Math.abs(centsOff) < 4) {
                addBadge("Perfect Tuner");
              }
            } else {
              // Auto mode: find nearest guitar string automatically
              let closestIdx = 0;
              let minDiff = Infinity;
              GUITAR_STRINGS.forEach((str, idx) => {
                const diff = Math.abs(freq - str.freq);
                if (diff < minDiff) {
                  minDiff = diff;
                  closestIdx = idx;
                }
              });

              const matchedString = GUITAR_STRINGS[closestIdx];
              const matchedCents = Math.round(1200 * Math.log2(freq / matchedString.freq));
              
              // Only align to string if frequency is within comfortable range
              if (Math.abs(matchedCents) < 150) {
                setActiveStringIndex(closestIdx);
                setTunerCents(matchedCents);
                triggerVibration(matchedString.number);
              } else {
                setTunerCents(noteObj.cents);
              }
            }
          }
          animationFrameRef.current = requestAnimationFrame(update);
        };

        update();
        setTunerActive(true);
        triggerToast("🎸 Perfect Guitar Tuner Active! Pluck any string.", "success");
      } catch (err) {
        triggerToast("Please grant microphone permission to tune your guitar.", "error");
      }
    }
  };

  // Handles string plucking animations
  const triggerVibration = (stringNum: number) => {
    setVibratingStrings((prev) => ({ ...prev, [stringNum]: true }));
    setTimeout(() => {
      setVibratingStrings((prev) => ({ ...prev, [stringNum]: false }));
    }, 1200);
  };

  // ===========================================================
  // REALISTIC ACOUSTIC GUITAR SYNTHESIS
  // ===========================================================
  const playGuitarTone = (stringObj: GuitarString) => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const now = ctx.currentTime;

      // Master output Node
      const out = ctx.createGain();
      out.gain.setValueAtTime(0, now);
      out.gain.linearRampToValueAtTime(0.3, now + 0.02); // Sharp attack (pick snap)
      out.gain.exponentialRampToValueAtTime(0.0001, now + 3.0); // Gentle ring decay

      // Guitar Formants: Combines multiple overtones (Additive Synth)
      // Plucked strings contain strong odd-order harmonics and resonance
      const harmonics = [
        { mult: 1, amp: 1.0, type: "sawtooth" as OscillatorType },   // Body fundamental
        { mult: 2, amp: 0.65, type: "sine" as OscillatorType },       // Warm octaves
        { mult: 3, amp: 0.40, type: "triangle" as OscillatorType },   // Bright harmonic
        { mult: 4, amp: 0.20, type: "sine" as OscillatorType },       // Clear presence
        { mult: 5, amp: 0.10, type: "sine" as OscillatorType }        // High crispness
      ];

      harmonics.forEach((h) => {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        
        osc.type = h.type;
        osc.frequency.setValueAtTime(stringObj.freq * h.mult, now);
        
        // Add subtle natural string detune
        osc.detune.setValueAtTime((Math.random() - 0.5) * 4, now);

        amp.gain.value = h.amp;
        osc.connect(amp).connect(out);
        osc.start(now);
        osc.stop(now + 3.1);
      });

      // Simple lowpass filter to sound woody and acoustic
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2000, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 2.0); // Filter sweep mimics string vibration decay

      out.connect(filter).connect(ctx.destination);
      triggerVibration(stringObj.number);
      triggerToast(`🔔 Plucked standard reference note: ${stringObj.note}`, "info");

      // Auto-terminate temp AudioContext to avoid leaking memory
      setTimeout(() => {
        try { ctx.close(); } catch (e) {}
      }, 3500);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (micStreamRef.current) micStreamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const activeString = GUITAR_STRINGS[activeStringIndex];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 max-w-6xl mx-auto">
      
      {/* LEFT PANEL: HEAVY ANIMATED GUITAR HEADSTOCK & TUNING GUIDE */}
      <div className={`lg:col-span-7 ${bgCard} border ${borderColor} rounded-2xl p-4 sm:p-6 relative overflow-hidden flex flex-col justify-between shadow-sm`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/[0.03] rounded-full blur-3xl pointer-events-none"></div>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center">
                <Music2 className="w-4 h-4 text-violet-400" />
              </div>
              <h3 className={`text-base font-bold ${textPrimary}`}>Guitar Tuning Pegs</h3>
            </div>
            {/* Mode selection buttons */}
            <div className="flex w-full sm:w-auto bg-white/[0.04] p-1 rounded-lg border border-white/[0.06]">
              <button
                onClick={() => { setTuningMode("auto"); triggerToast("Auto-Chromatic mode active", "info"); }}
                className={`flex-1 sm:flex-none px-3 py-1 text-[10px] font-bold rounded-md transition ${tuningMode === "auto" ? "bg-violet-600 text-white" : textSecondary}`}
              >
                Auto Detect
              </button>
              <button
                onClick={() => { setTuningMode("manual"); triggerToast("Manual String Lock mode active", "info"); }}
                className={`flex-1 sm:flex-none px-3 py-1 text-[10px] font-bold rounded-md transition ${tuningMode === "manual" ? "bg-violet-600 text-white" : textSecondary}`}
              >
                String Lock
              </button>
            </div>
          </div>
          <p className={`text-[11px] ${textMuted} mb-6`}>
            {tuningMode === "auto" 
              ? "Pluck any string. The tuner will automatically recognize and align with the nearest standard pitch."
              : "Select a specific standard peg below to lock the alignment comparison meter."
            }
          </p>
        </div>

        {/* 6-STRING GUITAR HEADSTOCK CONTAINER */}
        <div className="flex-1 flex justify-center items-center py-4 sm:py-6 min-h-[300px] sm:min-h-[350px] overflow-hidden">
          <div className="relative flex items-center justify-center">
            
            {/* Guitar Neck & Strings */}
            <div className="absolute top-full w-20 sm:w-24 h-40 sm:h-48 bg-gradient-to-b from-yellow-950/80 to-stone-900 rounded-b-xl border-x border-amber-950/50 flex justify-between px-2 sm:px-3 z-0">
              {GUITAR_STRINGS.map((str) => (
                <div key={str.number} className="relative h-full flex flex-col justify-start items-center" style={{ width: `${str.gauge * 3}px` }}>
                  {/* Metal String Core */}
                  <div 
                    className={`w-full h-full rounded-full transition-all duration-100 ${
                      vibratingStrings[str.number]
                        ? "bg-gradient-to-r from-slate-300 via-white to-slate-400 shadow-[0_0_15px_rgba(167,139,250,0.6)] animate-vibrate"
                        : "bg-gradient-to-r from-slate-400 via-stone-300 to-stone-500"
                    }`}
                    style={{ 
                      opacity: tunerActive && activeString.number === str.number ? 1 : 0.65,
                      animationDuration: `${0.04 + (str.number * 0.015)}s` 
                    }}
                  ></div>
                </div>
              ))}
            </div>

            {/* Simulated Wooden Headstock */}
            <div className="w-32 sm:w-36 h-72 sm:h-80 bg-gradient-to-b from-amber-950/90 to-stone-900 rounded-3xl border border-amber-950/60 shadow-2xl flex flex-col justify-between p-3 sm:p-4 relative z-10">
              <div className="w-12 h-1 bg-amber-600/30 mx-auto rounded-full mt-2"></div>
              
              {/* Brand logo insert */}
              <div className="text-center">
                <span className="text-[10px] font-black tracking-widest text-amber-500/80 uppercase">Vocal Pro</span>
                <span className="text-[8px] block font-bold text-stone-500 uppercase tracking-widest">Acoustic</span>
              </div>

              {/* Pegs Layout grid (3 Left, 3 Right) */}
              <div className="absolute inset-x-0 top-12 bottom-12 flex justify-between px-2 items-center pointer-events-none">
                
                {/* Left Side: Strings 6, 5, 4 (E, A, D) */}
                <div className="flex flex-col h-full justify-between py-6">
                  {[GUITAR_STRINGS[0], GUITAR_STRINGS[1], GUITAR_STRINGS[2]].map((str, idx) => {
                    const isSelected = activeString.number === str.number;
                    return (
                      <button
                        key={str.number}
                        onClick={() => { setActiveStringIndex(idx); setTuningMode("manual"); }}
                        className="pointer-events-auto -ml-7 flex items-center group"
                      >
                        {/* Chrome Tuning Peg */}
                        <div className={`w-8 h-5 rounded bg-gradient-to-b from-slate-300 via-stone-400 to-slate-200 border border-stone-500 shadow-md transform group-hover:rotate-12 transition ${
                          isSelected ? "shadow-[0_0_12px_rgba(245,158,11,0.5)] border-amber-400" : ""
                        }`}></div>
                        <div className="w-2 h-1.5 bg-stone-700 border-y border-stone-600"></div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Side: Strings 3, 2, 1 (G, B, E) */}
                <div className="flex flex-col h-full justify-between py-6">
                  {[GUITAR_STRINGS[3], GUITAR_STRINGS[4], GUITAR_STRINGS[5]].map((str, idx) => {
                    const isSelected = activeString.number === str.number;
                    return (
                      <button
                        key={str.number}
                        onClick={() => { setActiveStringIndex(idx + 3); setTuningMode("manual"); }}
                        className="pointer-events-auto -mr-7 flex items-center group"
                      >
                        <div className="w-2 h-1.5 bg-stone-700 border-y border-stone-600"></div>
                        <div className={`w-8 h-5 rounded bg-gradient-to-b from-slate-300 via-stone-400 to-slate-200 border border-stone-500 shadow-md transform group-hover:-rotate-12 transition ${
                          isSelected ? "shadow-[0_0_12px_rgba(245,158,11,0.5)] border-amber-400" : ""
                        }`}></div>
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Centered tuning selectors mapped directly onto the headstock */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-4">
                {GUITAR_STRINGS.map((str, idx) => {
                  const isSelected = activeString.number === str.number;
                  return (
                    <button
                      key={str.number}
                      onClick={() => { setActiveStringIndex(idx); }}
                      className={`relative rounded-xl p-2 text-center transition flex flex-col items-center justify-center ${
                        isSelected 
                          ? "bg-amber-500/10 border border-amber-500/30 text-amber-400" 
                          : `${bgSubtle} border border-stone-800 text-stone-400 hover:text-stone-300`
                      }`}
                    >
                      <span className="text-xs font-black tracking-wide block">{str.note}</span>
                      <span className="text-[8px] font-bold block opacity-60 uppercase">{str.label}</span>
                      {isSelected && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping"></span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="w-10 h-10 rounded-full bg-stone-950/80 mx-auto flex items-center justify-center border border-stone-800">
                <Disc className="w-4 h-4 text-stone-600 animate-spin-slow" />
              </div>
            </div>

          </div>
        </div>

        {/* Peg Quick Trigger Reference Tone play */}
        <div className={`mt-4 pt-4 border-t ${borderColor} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <span className={`text-[10px] ${textMuted} uppercase font-bold block`}>Pluck Reference String</span>
            <span className={`text-[11px] ${textSecondary}`}>Listen & tune by ear</span>
          </div>
          <button
            onClick={() => playGuitarTone(activeString)}
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Hear String {activeString.note}</span>
          </button>
        </div>

      </div>

      {/* RIGHT PANEL: IMMERSIVE ACCURACY DIAL & GAUGE METER */}
      <div className="lg:col-span-5 space-y-4">
        
        {/* Dynamic Pitch Gauge */}
        <div className={`${bgCard} border ${borderColor} rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between min-h-[300px]`}>
          <div>
            <h3 className={`text-base font-bold ${textPrimary} mb-1 flex items-center gap-2`}>
              <Waves className="w-4 h-4 text-violet-400" />
              Tuning Dial
            </h3>
            <p className={`text-[11px] ${textMuted}`}>Aim to align the needle to the absolute center.</p>
          </div>

          {/* Semicircular physical tuner gauge */}
          <div className="relative py-8 flex flex-col items-center justify-center">
            
            {/* Tuning Guidance Arrow Alerts */}
            {tunerFreq > 0 && Math.abs(tunerCents) >= 4 && (
              <div className="absolute top-0 flex flex-col items-center animate-bounce">
                <span className={`text-[10px] font-black uppercase tracking-wider ${tunerCents > 0 ? "text-rose-400" : "text-sky-400"}`}>
                  {tunerCents > 0 ? "Tune Down ▾" : "▾ Tune Up"}
                </span>
              </div>
            )}

            {/* Custom Semicircular Canvas Dial */}
            <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
              
              {/* Outer circular guide */}
              <div className="absolute inset-0 rounded-full border-4 border-dashed border-white/[0.04]"></div>

              {/* Exact center alignment highlight */}
              <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-emerald-500/50 z-0"></div>

              {/* Needle Gauge rotation */}
              <div 
                className="absolute w-1 h-24 bottom-24 origin-bottom transition-all duration-300"
                style={{ 
                  transform: `rotate(${tunerFreq > 0 ? Math.min(60, Math.max(-60, tunerCents * 1.5)) : 0}deg)` 
                }}
              >
                <div className={`w-1 h-24 rounded-full shadow-lg ${
                  tunerFreq === 0 ? "bg-stone-500" :
                  Math.abs(tunerCents) < 4 ? "bg-emerald-400 shadow-emerald-500/50" :
                  Math.abs(tunerCents) < 15 ? "bg-amber-400 shadow-amber-500/50" :
                  "bg-rose-500 shadow-rose-500/50"
                }`}></div>
              </div>

              {/* Center LCD Screen */}
              <div className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center z-10 shadow-2xl relative ${
                tunerFreq === 0 ? `bg-stone-900 border-stone-800` :
                Math.abs(tunerCents) < 4 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" :
                Math.abs(tunerCents) < 15 ? "bg-amber-500/10 border-amber-500/30 text-amber-400" :
                "bg-rose-500/10 border-rose-500/30 text-rose-400"
              }`}>
                {/* Floating frequency wave backings */}
                {tunerFreq > 0 && (
                  <div className="absolute inset-1 rounded-full bg-current opacity-[0.03] animate-ping" style={{ animationDuration: `${2 - (amplitude * 10)}s` }}></div>
                )}

                <span className="text-4xl font-black tracking-tight uppercase tabular-nums">
                  {tunerFreq > 0 ? tunerNote : "—"}
                </span>
                <span className={`text-[10px] font-bold tracking-widest mt-1 opacity-75 tabular-nums`}>
                  {tunerFreq > 0 ? `${tunerFreq.toFixed(1)} Hz` : "SILENT"}
                </span>
              </div>

            </div>

            {/* Precision deviation display */}
            <div className="text-center mt-4">
              <span className={`text-xl font-extrabold block tracking-tight ${
                tunerFreq === 0 ? textMuted :
                Math.abs(tunerCents) < 4 ? "text-emerald-400 animate-pulse" :
                Math.abs(tunerCents) < 15 ? "text-amber-400" : "text-rose-400"
              }`}>
                {tunerFreq === 0 ? "Awaiting Note..." :
                 Math.abs(tunerCents) < 4 ? "✓ Standard In-Tune!" :
                 `${tunerCents > 0 ? "+" : ""}${tunerCents} Cents`
                }
              </span>
              <span className={`text-[10px] ${textMuted} font-semibold uppercase mt-1 tracking-wider block`}>
                {tunerFreq > 0 ? `Selected Peg: String ${activeString.note}` : "Pluck string to start"}
              </span>
            </div>

          </div>

          <button
            onClick={toggleTunerCapture}
            className={`w-full py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg ${
              tunerActive 
                ? "bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20" 
                : "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-violet-500/20"
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{tunerActive ? "🔴 Stop Active Capture" : "🎙️ Start Tuning Mic"}</span>
          </button>
        </div>

        {/* Tuning Standards Details */}
        <div className={`${bgCard} border ${borderColor} rounded-2xl p-5 shadow-sm space-y-3`}>
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-violet-400" />
            <span className={`text-xs font-bold ${textPrimary} uppercase tracking-wider`}>Perfect Tuner Thresholds</span>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Perfect", range: "0 - 4¢", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
              { label: "Good", range: "5 - 15¢", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
              { label: "Out", range: "15¢ +", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" }
            ].map((th) => (
              <div key={th.label} className={`rounded-xl p-2.5 text-center border ${th.color}`}>
                <span className="text-[10px] font-bold block">{th.label}</span>
                <span className="text-[9px] block mt-0.5 opacity-80">{th.range}</span>
              </div>
            ))}
          </div>

          <div className={`p-3 ${bgSubtle} rounded-xl border ${borderColor} flex items-start gap-2 text-[11px]`}>
            <Info className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
            <p className={textSecondary}>
              Standard guitar tuning utilizes <strong>A4 = 440Hz</strong> equal temperament. String peg references: <strong>E2</strong> (6th, 82.4Hz), <strong>A2</strong> (5th, 110Hz), <strong>D3</strong> (4th, 146.8Hz), <strong>G3</strong> (3rd, 196Hz), <strong>B3</strong> (2nd, 246.9Hz), <strong>E4</strong> (1st, 329.6Hz).
            </p>
          </div>
        </div>

      </div>

      {/* CSS String vibration shake animations */}
      <style>{`
        @keyframes vibrate {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(0px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          65% { transform: translate(-3px, 1px) rotate(0deg); }
          80% { transform: translate(1px, 1px) rotate(-1deg); }
          90% { transform: translate(0px, -1px) rotate(1deg); }
          100% { transform: translate(0px, 0px) rotate(0deg); }
        }
        .animate-vibrate {
          animation: vibrate 0.15s infinite;
        }
        .animate-spin-slow {
          animation: spin 6s linear infinite;
        }
      `}</style>

    </div>
  );
}
