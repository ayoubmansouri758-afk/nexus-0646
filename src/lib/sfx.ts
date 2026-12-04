// Small procedural SFX engine (no audio files). It follows the museum's
// opt-in audio: callers decide whether sound is allowed, this module only
// builds the Web Audio graph after a real user gesture.

type AudioCtor = typeof AudioContext;

let context: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (context) {
    if (context.state === 'suspended') void context.resume();
    return context;
  }
  const ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioCtor }).webkitAudioContext;
  if (!ctor) return null;
  try {
    context = new ctor();
  } catch {
    return null;
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function getNoise(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 2.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buffer;
  return buffer;
}

interface NoiseOptions {
  at?: number;
  duration: number;
  frequency: number;
  volume: number;
  type?: BiquadFilterType;
  q?: number;
}

function noise(ctx: AudioContext, options: NoiseOptions): void {
  const start = ctx.currentTime + (options.at ?? 0);
  const source = ctx.createBufferSource();
  source.buffer = getNoise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = options.type ?? 'highpass';
  filter.frequency.value = options.frequency;
  if (options.q !== undefined) filter.Q.value = options.q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(options.volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + options.duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(start);
  source.stop(start + options.duration + 0.02);
}

interface ToneOptions {
  at?: number;
  duration: number;
  from: number;
  to?: number;
  volume: number;
  type?: OscillatorType;
}

function tone(ctx: AudioContext, options: ToneOptions): void {
  const start = ctx.currentTime + (options.at ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(options.from, start);
  if (options.to !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.to), start + options.duration);
  }
  gain.gain.setValueAtTime(options.volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + options.duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + options.duration + 0.02);
}

/** The hammer lands in the visitor's hand: a low thump and a short metal click. */
export function playHammerArm(): void {
  const ctx = getContext();
  if (!ctx) return;
  tone(ctx, { duration: 0.26, from: 150, to: 46, volume: 0.32 });
  noise(ctx, { duration: 0.05, frequency: 2600, volume: 0.16, type: 'bandpass', q: 3 });
  tone(ctx, { at: 0.02, duration: 0.11, from: 1100, to: 520, volume: 0.09, type: 'triangle' });
  noise(ctx, { duration: 0.16, frequency: 1200, volume: 0.05, type: 'lowpass' });
}

/** The glass gives way: the crash, the tail, the falling grains and the tinks. */
export function playGlassShatter(): void {
  const ctx = getContext();
  if (!ctx) return;
  noise(ctx, { duration: 0.035, frequency: 760, volume: 0.5, type: 'highpass' });
  noise(ctx, { duration: 0.16, frequency: 3600, volume: 0.45, type: 'highpass' });
  tone(ctx, { duration: 0.3, from: 140, to: 38, volume: 0.4 });
  noise(ctx, { at: 0.02, duration: 1.7, frequency: 2600, volume: 0.12, type: 'highpass' });
  for (let i = 0; i < 48; i += 1) {
    const at = Math.pow(Math.random(), 2) * 2.1;
    noise(ctx, {
      at,
      duration: 0.025 + Math.random() * 0.05,
      frequency: 1500 + Math.random() * 7000,
      volume: 0.12 * (1 - at / 2.6),
      type: 'bandpass',
      q: 6,
    });
  }
  for (let i = 0; i < 18; i += 1) {
    const at = Math.pow(Math.random(), 1.6) * 1.9;
    tone(ctx, {
      at,
      duration: 0.18 + Math.random() * 0.14,
      from: 2800 + Math.random() * 5200,
      volume: 0.015 + Math.random() * 0.025,
    });
  }
}

/** A small metallic click for opening the tool bar. */
export function playToolClick(): void {
  const ctx = getContext();
  if (!ctx) return;
  noise(ctx, { duration: 0.04, frequency: 3200, volume: 0.15, type: 'bandpass', q: 5 });
  tone(ctx, { duration: 0.07, from: 880, to: 660, volume: 0.06, type: 'square' });
}

/** The fire weapon lights up: a short low whoosh and a crackle. */
export function playIgnite(): void {
  const ctx = getContext();
  if (!ctx) return;
  noise(ctx, { duration: 0.34, frequency: 900, volume: 0.16, type: 'lowpass' });
  for (let i = 0; i < 8; i += 1) {
    noise(ctx, {
      at: 0.02 + Math.random() * 0.3,
      duration: 0.02 + Math.random() * 0.03,
      frequency: 1800 + Math.random() * 5000,
      volume: 0.06,
      type: 'bandpass',
      q: 4,
    });
  }
}
