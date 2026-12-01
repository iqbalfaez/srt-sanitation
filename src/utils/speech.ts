import { useGameStore } from '../store/useGameStore';

export type VoiceProfile = 'emma' | 'sonia' | 'ryan' | 'browser';

export interface VoiceOption {
  name: string;
  lang: string;
  qualityTag: string;
}

/** Novelty / robotic macOS & OS voices to hide from the browser picker */
const ROBOTIC_VOICE_BLOCKLIST = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'fred',
  'good news',
  'jester',
  'junior',
  'kathy',
  'organ',
  'ralph',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
  'espeak',
];

let activeAudio: HTMLAudioElement | null = null;
let activeEndCallback: (() => void) | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined';
}

export function isBrowserTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function scoreBrowserVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  if (ROBOTIC_VOICE_BLOCKLIST.some((bad) => name.includes(bad))) {
    return -100;
  }
  let score = 0;
  if (name.includes('natural') || name.includes('neural')) score += 60;
  if (name.includes('online')) score += 35;
  if (name.includes('google')) score += 45;
  if (name.includes('enhanced') || name.includes('premium') || name.includes('siri')) score += 40;
  if (
    name.includes('samantha') ||
    name.includes('karen') ||
    name.includes('serena') ||
    name.includes('moira') ||
    name.includes('tessa') ||
    name.includes('aria') ||
    name.includes('sonia') ||
    name.includes('jenny')
  ) {
    score += 25;
  }
  if (v.lang.toLowerCase().startsWith('en-gb') || v.lang.toLowerCase().startsWith('en-us')) {
    score += 10;
  }
  return score;
}

export function getNaturalBrowserVoices(): VoiceOption[] {
  if (!isBrowserTtsSupported()) return [];
  try {
    const raw = window.speechSynthesis.getVoices();
    const english = raw.filter(
      (v) =>
        v.lang.toLowerCase().startsWith('en') && scoreBrowserVoice(v) > -50
    );
    english.sort((a, b) => scoreBrowserVoice(b) - scoreBrowserVoice(a));

    return english.map((v) => {
      const lower = v.name.toLowerCase();
      let qualityTag = 'Standard';
      if (lower.includes('natural') || lower.includes('neural') || lower.includes('online')) {
        qualityTag = 'Natural';
      } else if (lower.includes('google') || lower.includes('enhanced') || lower.includes('premium')) {
        qualityTag = 'High Quality';
      }
      return {
        name: v.name,
        lang: v.lang,
        qualityTag,
      };
    });
  } catch {
    return [];
  }
}

export function stopSpeaking(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (isBrowserTtsSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (activeEndCallback) {
    const cb = activeEndCallback;
    activeEndCallback = null;
    cb();
  }
}

function speakViaBrowserTts(
  text: string,
  rate: number,
  preferredName: string,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (!isBrowserTtsSupported()) {
    onEnd?.();
    return;
  }
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const allVoices = window.speechSynthesis.getVoices();
    let chosen: SpeechSynthesisVoice | undefined;

    if (preferredName) {
      chosen = allVoices.find((v) => v.name === preferredName);
    }
    if (!chosen) {
      const ranked = allVoices
        .filter((v) => v.lang.toLowerCase().startsWith('en') && scoreBrowserVoice(v) > -50)
        .sort((a, b) => scoreBrowserVoice(b) - scoreBrowserVoice(a));
      chosen = ranked[0];
    }

    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    } else {
      utterance.lang = 'en-US';
    }

    activeEndCallback = onEnd ?? null;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => {
      activeEndCallback = null;
      onEnd?.();
    };
    utterance.onerror = () => {
      activeEndCallback = null;
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function speakText(
  text: string,
  options?: {
    clipId?: string;
    force?: boolean;
    overrideProfile?: VoiceProfile;
    overrideBrowserVoice?: string;
    onStart?: () => void;
    onEnd?: () => void;
  }
): void {
  if (!isSpeechSupported()) return;
  const state = useGameStore.getState();

  if (!options?.force && (!state.narrationEnabled || state.isMuted)) {
    return;
  }

  stopSpeaking();

  const profile = options?.overrideProfile ?? state.voiceProfile;
  const rate = state.narrationRate;
  const browserVoice = options?.overrideBrowserVoice ?? state.browserVoiceName;

  // Use studio-quality expressive Neural AI MP3 clips when Emma, Sonia, or Ryan is selected & clipId exists
  if (
    (profile === 'emma' || profile === 'sonia' || profile === 'ryan') &&
    options?.clipId &&
    typeof Audio !== 'undefined'
  ) {
    const mp3Path = `./assets/voice/${profile}/${options.clipId}.mp3`;
    try {
      const audio = new Audio(mp3Path);
      audio.playbackRate = rate;
      audio.volume = 0.92;
      activeAudio = audio;
      activeEndCallback = options.onEnd ?? null;

      audio.onplay = () => options.onStart?.();
      audio.onended = () => {
        activeAudio = null;
        activeEndCallback = null;
        options.onEnd?.();
      };
      audio.onerror = () => {
        activeAudio = null;
        activeEndCallback = null;
        speakViaBrowserTts(text, rate, browserVoice, options.onStart, options.onEnd);
      };

      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          activeAudio = null;
          activeEndCallback = null;
          speakViaBrowserTts(text, rate, browserVoice, options.onStart, options.onEnd);
        });
      }
      return;
    } catch {
      // Fallback below
    }
  }

  speakViaBrowserTts(text, rate, browserVoice, options?.onStart, options?.onEnd);
}
