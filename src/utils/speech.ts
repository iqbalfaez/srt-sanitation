import { useGameStore } from '../store/useGameStore';

/**
 * Browser Web Speech API voice narration helper —
 * genuinely delivers Mayer's Modality Principle & UDL Representation.
 */
export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation edge cases
  }
}

export function speakText(
  text: string,
  options?: { force?: boolean; onStart?: () => void; onEnd?: () => void }
): void {
  if (!isSpeechSupported()) return;
  const state = useGameStore.getState();

  if (!options?.force && (!state.narrationEnabled || state.isMuted)) {
    return;
  }

  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'en-GB';
    utterance.rate = state.narrationRate;
    utterance.pitch = 1.02;

    if (options?.onStart) utterance.onstart = options.onStart;
    if (options?.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onEnd?.();
  }
}
