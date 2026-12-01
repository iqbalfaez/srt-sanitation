import { useGameStore } from '../store/useGameStore';

let audioCtx: AudioContext | null = null;
const wavCache: Partial<Record<string, HTMLAudioElement>> = {};

function isMuted(): boolean {
  return useGameStore.getState().isMuted;
}

function playWavAsset(path: string, fallback: () => void): void {
  if (typeof window === 'undefined' || isMuted()) return;

  try {
    if (typeof Audio === 'undefined') {
      fallback();
      return;
    }
    let audio = wavCache[path];
    if (!audio) {
      audio = new Audio(path);
      audio.preload = 'auto';
      wavCache[path] = audio;
    }
    audio.currentTime = 0;
    audio.volume = 0.65;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        fallback();
      });
    }
  } catch {
    fallback();
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || isMuted()) return null;

  try {
    if (!audioCtx) {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) return null;
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.14
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/** PPTX intro chime on Cover / Start Mission */
export function playIntroSound(): void {
  playWavAsset('./assets/audio/snd_intro.wav', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone(ctx, 440, now, 0.14, 'triangle', 0.14);
    playTone(ctx, 554.37, now + 0.09, 0.16, 'triangle', 0.14);
    playTone(ctx, 659.25, now + 0.18, 0.24, 'triangle', 0.16);
  });
}

/** PPTX correct chime with Web Audio fallback */
export function playCorrectSound(): void {
  playWavAsset('./assets/audio/snd_correct.wav', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone(ctx, 587.33, now, 0.14, 'triangle', 0.16);
    playTone(ctx, 880.0, now + 0.09, 0.24, 'triangle', 0.18);
  });
}

/** PPTX wrong cue with Web Audio fallback */
export function playWrongSound(): void {
  playWavAsset('./assets/audio/snd_wrong.wav', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone(ctx, 210, now, 0.18, 'sawtooth', 0.11);
    playTone(ctx, 165, now + 0.12, 0.24, 'sawtooth', 0.11);
  });
}

/** PPTX level complete & certificate fanfare with Web Audio fallback */
export function playVictoryFanfare(): void {
  playWavAsset('./assets/audio/snd_fanfare.wav', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone(ctx, freq, now + idx * 0.1, idx === 3 ? 0.42 : 0.16, 'triangle', 0.16);
    });
  });
}

/** Crisp tactile rubber-stamp thud for Level 1 & Level 3 verdicts */
export function playStampSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);

  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

/** Subtle UI click */
export function playClickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 640, now, 0.045, 'sine', 0.06);
}
