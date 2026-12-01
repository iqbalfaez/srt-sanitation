import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { MascotMood } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';
import { isSpeechSupported, speakText, stopSpeaking } from '../../utils/speech';

const MASCOT_SRC: Record<MascotMood, string> = {
  welcome: './assets/mascot/welcome.png',
  thinking: './assets/mascot/thinking.png',
  happy: './assets/mascot/happy.png',
  oops: './assets/mascot/oops.png',
};

const MASCOT_ALT: Record<MascotMood, string> = {
  welcome: 'Young Health Inspector mascot smiling warmly',
  thinking: 'Young Health Inspector mascot thinking carefully',
  happy: 'Young Health Inspector mascot celebrating',
  oops: 'Young Health Inspector mascot looking surprised',
};

interface MascotBannerProps {
  mood: MascotMood;
  message: string;
  /** Optional clip ID matching public/assets/voice/<profile>/<clipId>.mp3 */
  clipId?: string;
  /** Optional plain-text script for Browser TTS fallback */
  speechScript?: string;
  autoSpeak?: boolean;
  tone?: 'navy' | 'teal' | 'green' | 'red' | 'amber';
  compact?: boolean;
}

export function MascotBanner({
  mood,
  message,
  clipId,
  speechScript,
  autoSpeak = false,
  tone = 'navy',
  compact = false,
}: MascotBannerProps) {
  const narrationEnabled = useGameStore((s) => s.narrationEnabled);
  const isMuted = useGameStore((s) => s.isMuted);
  const voiceProfile = useGameStore((s) => s.voiceProfile);
  const [speaking, setSpeaking] = useState(false);

  const scriptToRead = speechScript ?? message;
  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    if (!autoSpeak || !narrationEnabled || isMuted) return;
    speakText(scriptToRead, {
      clipId,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    return () => {
      stopSpeaking();
      setSpeaking(false);
    };
  }, [autoSpeak, narrationEnabled, isMuted, scriptToRead, clipId, voiceProfile]);

  const handleManualSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakText(scriptToRead, {
      clipId,
      force: true,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const bubbleStyles: Record<typeof tone, string> = {
    navy: 'border-pptx-navy/20 bg-pptx-navy-soft/80 text-pptx-navy',
    teal: 'border-kkm-teal/25 bg-kkm-teal-soft text-kkm-teal-dark',
    green: 'border-kkm-green/30 bg-kkm-green-soft text-kkm-green-dark',
    red: 'border-kkm-red/30 bg-kkm-red-soft text-kkm-red-dark',
    amber: 'border-kkm-amber/30 bg-kkm-amber-soft text-kkm-amber-dark',
  };

  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 animate-mascot-pop ${
        compact ? 'py-1' : 'py-2'
      }`}
    >
      <div
        className={`shrink-0 overflow-hidden rounded-2xl border border-pptx-surface-border bg-white shadow-sm ${
          compact ? 'h-14 w-14 p-1' : 'h-20 w-20 p-1.5 sm:h-24 sm:w-24'
        }`}
      >
        <img
          src={MASCOT_SRC[mood]}
          alt={MASCOT_ALT[mood]}
          className="h-full w-full object-contain"
        />
      </div>

      <div
        className={`relative flex-1 rounded-2xl border px-4 py-3 shadow-sm ${bubbleStyles[tone]}`}
      >
        <div className="flex items-start justify-between gap-2">
          <p
            className={`leading-relaxed font-semibold ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            {message}
          </p>

          {speechAvailable && (
            <button
              type="button"
              onClick={handleManualSpeak}
              title={speaking ? 'Stop narration' : 'Listen with expressive AI voice'}
              aria-label={speaking ? 'Stop narration' : 'Listen'}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                speaking
                  ? 'border-kkm-teal bg-kkm-teal text-white shadow-sm'
                  : 'border-current/20 bg-white/80 text-current hover:bg-white'
              }`}
            >
              {speaking ? (
                <>
                  <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                    <span className="w-0.5 h-2 bg-white rounded-full animate-bounce" />
                    <span className="w-0.5 h-3 bg-white rounded-full animate-pulse" />
                    <span className="w-0.5 h-1.5 bg-white rounded-full animate-bounce" />
                  </span>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Listen</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
