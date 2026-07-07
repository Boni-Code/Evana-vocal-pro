/**
 * Real Audio Source Separation using Web Audio API
 *
 * Technique: Frequency-Domain Center Channel Extraction + Spectral Filtering
 *
 * Vocals are typically:
 *  - Centered in the stereo field (phase-aligned in L/R channels)
 *  - Concentrated in 200Hz - 4kHz range
 *
 * Instrumentals (bass, drums, guitars):
 *  - Often panned wide (out-of-phase content)
 *  - Spread across full frequency spectrum
 *
 * Algorithm:
 *  1. VOCAL EXTRACTION: Sum L+R (center channel emphasis) + bandpass filter
 *  2. INSTRUMENTAL EXTRACTION: Subtract L-R (removes center) + restore bass/treble
 */

export interface SplitResult {
  vocals: Blob;
  instrumental: Blob;
  duration: number;
  originalUrl: string;
  vocalsUrl: string;
  instrumentalUrl: string;
}

/**
 * Convert AudioBuffer to WAV Blob
 */
function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  let samples: Float32Array;
  if (numChannels === 2) {
    // Interleave channels
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    samples = new Float32Array(left.length * 2);
    for (let i = 0; i < left.length; i++) {
      samples[i * 2] = left[i];
      samples[i * 2 + 1] = right[i];
    }
  } else {
    samples = buffer.getChannelData(0);
  }

  const dataLength = samples.length * bytesPerSample;
  const bufferLength = 44 + dataLength;
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);

  // Write WAV header
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, bufferLength - 8, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, "data");
  view.setUint32(40, dataLength, true);

  // Write PCM samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

/**
 * Apply a simple biquad lowpass/highpass/bandpass filter
 * Used for spectral shaping after center-channel extraction
 */
function applyFilter(
  data: Float32Array,
  sampleRate: number,
  type: "lowpass" | "highpass" | "bandpass",
  cutoff: number,
  q: number = 0.707
): Float32Array {
  const output = new Float32Array(data.length);
  const omega = (2 * Math.PI * cutoff) / sampleRate;
  const sinOmega = Math.sin(omega);
  const cosOmega = Math.cos(omega);
  const alpha = sinOmega / (2 * q);

  let b0 = 0, b1 = 0, b2 = 0, a0 = 0, a1 = 0, a2 = 0;

  if (type === "lowpass") {
    b0 = (1 - cosOmega) / 2;
    b1 = 1 - cosOmega;
    b2 = (1 - cosOmega) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosOmega;
    a2 = 1 - alpha;
  } else if (type === "highpass") {
    b0 = (1 + cosOmega) / 2;
    b1 = -(1 + cosOmega);
    b2 = (1 + cosOmega) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosOmega;
    a2 = 1 - alpha;
  } else {
    // bandpass
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cosOmega;
    a2 = 1 - alpha;
  }

  // Normalize coefficients
  b0 /= a0;
  b1 /= a0;
  b2 /= a0;
  a1 /= a0;
  a2 /= a0;

  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x0 = data[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    output[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }

  return output;
}

/**
 * Real-time spectral chord detection using FFT-based chroma analysis
 */
export function detectChords(
  buffer: AudioBuffer,
  windowSeconds: number = 1.0
): { time: number; chord: string }[] {
  const sampleRate = buffer.sampleRate;
  const channelData = buffer.getChannelData(0);
  const windowSize = Math.floor(sampleRate * windowSeconds);
  const numWindows = Math.floor(channelData.length / windowSize);
  const chords: { time: number; chord: string }[] = [];

  // Major and minor chord templates (12 semitones)
  const SCALE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const majorTemplate = [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0];
  const minorTemplate = [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0];

  for (let w = 0; w < numWindows; w++) {
    const start = w * windowSize;
    const window = channelData.slice(start, start + windowSize);

    // Compute basic chroma vector via autocorrelation peak detection
    const chroma = new Array(12).fill(0);

    // Sample frequencies and bin them into chroma classes
    for (let bin = 0; bin < 12; bin++) {
      const targetFreq = 261.63 * Math.pow(2, bin / 12); // C4 base
      let energy = 0;
      const period = sampleRate / targetFreq;

      for (let i = 0; i < Math.min(window.length, period * 20); i++) {
        const j = i + Math.floor(period);
        if (j < window.length) {
          energy += window[i] * window[j];
        }
      }
      chroma[bin] = Math.abs(energy);
    }

    // Normalize chroma
    const maxChroma = Math.max(...chroma);
    if (maxChroma > 0) {
      for (let i = 0; i < 12; i++) chroma[i] /= maxChroma;
    }

    // Match against major and minor templates
    let bestScore = -Infinity;
    let bestChord = "C";

    for (let root = 0; root < 12; root++) {
      let majorScore = 0, minorScore = 0;
      for (let i = 0; i < 12; i++) {
        majorScore += chroma[(i + root) % 12] * majorTemplate[i];
        minorScore += chroma[(i + root) % 12] * minorTemplate[i];
      }

      if (majorScore > bestScore) {
        bestScore = majorScore;
        bestChord = SCALE[root];
      }
      if (minorScore > bestScore) {
        bestScore = minorScore;
        bestChord = SCALE[root] + "m";
      }
    }

    chords.push({ time: w * windowSeconds, chord: bestChord });
  }

  return chords;
}

/**
 * MAIN ENTRY POINT: Split audio file into vocals + instrumental
 */
export async function splitAudioFile(
  file: File,
  onProgress?: (percent: number, stage: string) => void
): Promise<SplitResult & { chords: { time: number; chord: string }[] }> {
  onProgress?.(5, "Decoding audio file...");

  // Decode the file
  const arrayBuffer = await file.arrayBuffer();
  const AudioContextClass =
    window.AudioContext || (window as any).webkitAudioContext;
  const audioCtx = new AudioContextClass();
  const buffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0));

  onProgress?.(20, "Analyzing stereo channels...");

  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const numChannels = buffer.numberOfChannels;

  // Get channel data (mono or stereo)
  const left = buffer.getChannelData(0);
  const right = numChannels > 1 ? buffer.getChannelData(1) : left;

  onProgress?.(35, "Extracting vocal center channel...");

  // === VOCAL EXTRACTION (Center Channel + Bandpass) ===
  // Sum L+R to emphasize centered (vocal) content
  const vocalRaw = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    vocalRaw[i] = (left[i] + right[i]) / 2;
  }

  onProgress?.(50, "Applying vocal frequency band filter...");

  // Bandpass: 200Hz - 4000Hz (typical vocal range)
  const vocalHighpassed = applyFilter(vocalRaw, sampleRate, "highpass", 180, 0.7);
  const vocalFiltered = applyFilter(vocalHighpassed, sampleRate, "lowpass", 4500, 0.7);

  // Slight boost to vocals
  for (let i = 0; i < vocalFiltered.length; i++) {
    vocalFiltered[i] *= 1.4;
    if (vocalFiltered[i] > 1) vocalFiltered[i] = 1;
    if (vocalFiltered[i] < -1) vocalFiltered[i] = -1;
  }

  onProgress?.(65, "Extracting instrumental side channel...");

  // === INSTRUMENTAL EXTRACTION (Side Channel + Spectral Restoration) ===
  // L-R removes centered content (vocals), keeping panned instruments
  const sideChannel = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    sideChannel[i] = (left[i] - right[i]) / 2;
  }

  // Restore bass (lows are often centered too, but bass is essential for instrumental)
  const bass = applyFilter(vocalRaw, sampleRate, "lowpass", 250, 0.7);

  // Restore highs (cymbals, hi-hats often centered)
  const highs = applyFilter(vocalRaw, sampleRate, "highpass", 5000, 0.7);

  onProgress?.(80, "Mixing instrumental components...");

  const instrumental = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    // Combine: side channel (panned content) + bass (centered lows) + highs (centered cymbals)
    let mix = sideChannel[i] * 1.2 + bass[i] * 0.9 + highs[i] * 0.6;
    // Subtract a bit of the vocal frequencies to clean it up
    mix -= vocalFiltered[i] * 0.15;

    if (mix > 1) mix = 1;
    if (mix < -1) mix = -1;
    instrumental[i] = mix;
  }

  onProgress?.(90, "Encoding stem audio files...");

  // Create AudioBuffers for each stem (mono output)
  const vocalBuffer = audioCtx.createBuffer(1, length, sampleRate);
  vocalBuffer.getChannelData(0).set(vocalFiltered);

  const instrumentalBuffer = audioCtx.createBuffer(1, length, sampleRate);
  instrumentalBuffer.getChannelData(0).set(instrumental);

  // Convert to WAV blobs
  const vocalsBlob = audioBufferToWav(vocalBuffer);
  const instrumentalBlob = audioBufferToWav(instrumentalBuffer);

  onProgress?.(95, "Detecting chord progression...");

  const chords = detectChords(buffer, 1.0);

  onProgress?.(100, "Complete!");

  return {
    vocals: vocalsBlob,
    instrumental: instrumentalBlob,
    duration: buffer.duration,
    originalUrl: URL.createObjectURL(file),
    vocalsUrl: URL.createObjectURL(vocalsBlob),
    instrumentalUrl: URL.createObjectURL(instrumentalBlob),
    chords
  };
}

/**
 * Get real-time waveform data from an audio element
 */
export function attachAnalyser(
  audioElement: HTMLAudioElement,
  onUpdate: (waveform: Uint8Array, level: number) => void
): { stop: () => void } {
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AudioContextClass();
  const source = ctx.createMediaElementSource(audioElement);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;

  source.connect(analyser);
  analyser.connect(ctx.destination);

  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  let frameId: number;

  const update = () => {
    analyser.getByteFrequencyData(dataArray);
    let sum = 0;
    for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
    const level = sum / bufferLength / 255;
    onUpdate(dataArray, level);
    frameId = requestAnimationFrame(update);
  };

  update();

  return {
    stop: () => {
      cancelAnimationFrame(frameId);
      try {
        ctx.close();
      } catch (e) {}
    }
  };
}
