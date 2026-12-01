import { useEffect } from 'react';
import {
  BookOpen,
  Clock,
  Flame,
  HelpCircle,
  Home,
  Languages,
  LogOut,
  SlidersHorizontal,
  Trophy,
  Volume2,
  VolumeX,
  AudioLines,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import type { ActiveOverlay, GameStage } from '../../types/game';
import { playClickSound } from '../../utils/sound';
import { isSpeechSupported, stopSpeaking } from '../../utils/speech';

const STAGE_CHIPS: Record<GameStage, string> = {
  cover: 'SRT Sanitation Mission',
  hub: 'Mission Briefing',
  level1: 'Level 1 · Staff Checkpoint',
  level2: 'Level 2 · Kitchen Audit',
  level3: 'Level 3 · Cold Chain & Storage',
  report: 'Inspection Report',
  certificate: 'Young Inspector Certificate',
};

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TopNavBar() {
  const currentStage = useGameStore((s) => s.currentStage);
  const activeOverlay = useGameStore((s) => s.activeOverlay);
  const gameMode = useGameStore((s) => s.gameMode);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const isTimerActive = useGameStore((s) => s.isTimerActive);
  const isMuted = useGameStore((s) => s.isMuted);
  const narrationEnabled = useGameStore((s) => s.narrationEnabled);

  const setStage = useGameStore((s) => s.setStage);
  const setActiveOverlay = useGameStore((s) => s.setActiveOverlay);
  const tickTimer = useGameStore((s) => s.tickTimer);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleNarration = useGameStore((s) => s.toggleNarration);

  const isPlayableLevel =
    currentStage === 'level1' ||
    currentStage === 'level2' ||
    currentStage === 'level3';

  useEffect(() => {
    if (!isPlayableLevel || gameMode === 'practice' || !isTimerActive) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      tickTimer();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlayableLevel, gameMode, isTimerActive, tickTimer]);

  if (currentStage === 'cover') {
    return null;
  }

  const openOverlay = (overlay: ActiveOverlay) => {
    playClickSound();
    setActiveOverlay(activeOverlay === overlay ? null : overlay);
  };

  const goMenu = () => {
    playClickSound();
    stopSpeaking();
    setStage('hub');
  };

  const isLowTime = gameMode === 'timed' && isPlayableLevel && timeLeft <= 20;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-pptx-navy-mid bg-pptx-navy text-white shadow-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        {/* Brand + Stage Chip (matches PPTX top-left) */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={goMenu}
            className="flex items-center gap-2 rounded-lg text-left transition hover:opacity-90"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pptx-navy-mid p-1.5 ring-1 ring-white/15">
              <img
                src="./assets/icons/brand-shield.png"
                alt="Kitchen Inspector shield"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-sm font-extrabold tracking-tight text-white sm:text-base">
              Kitchen Inspector
            </span>
          </button>

          <span className="hidden h-4 w-px bg-white/20 sm:inline-block" />

          <span className="truncate rounded-full bg-pptx-navy-mid px-2.5 py-1 text-[11px] font-bold text-kkm-teal-mint ring-1 ring-kkm-teal-mint/30 sm:text-xs">
            {STAGE_CHIPS[currentStage]}
          </span>
        </div>

        {/* Live Telemetry during gameplay */}
        {isPlayableLevel && (
          <div className="order-3 flex w-full items-center justify-between gap-2 border-t border-white/10 pt-2 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0">
            <div className="flex items-center gap-1.5 rounded-lg bg-pptx-navy-mid px-2.5 py-1 font-mono-tech text-xs font-bold">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>{score} pts</span>
            </div>

            {streak >= 2 && (
              <div className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 font-mono-tech text-xs font-bold text-amber-200 ring-1 ring-amber-400/40">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                <span>x{streak}</span>
              </div>
            )}

            <div
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold ${
                gameMode === 'practice'
                  ? 'bg-kkm-teal/40 text-kkm-teal-mint'
                  : isLowTime
                    ? 'animate-pulse bg-kkm-red text-white'
                    : 'bg-pptx-navy-mid text-blue-100'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>
                {gameMode === 'practice' ? 'Practice' : formatClock(timeLeft)}
              </span>
            </div>
          </div>
        )}

        {/* Persistent PPTX Nav Controls: Menu | Handbook | Glossary | Help | Exit + Audio */}
        <nav
          aria-label="Inspection navigation"
          className="order-2 flex items-center gap-1 sm:order-3 sm:gap-1.5"
        >
          <button
            type="button"
            onClick={goMenu}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition ${
              currentStage === 'hub' && activeOverlay === null
                ? 'bg-white text-pptx-navy'
                : 'bg-pptx-navy-mid/80 text-blue-100 hover:bg-pptx-navy-mid hover:text-white'
            }`}
            title="Mission Briefing Hub"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => openOverlay('handbook')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition ${
              activeOverlay === 'handbook'
                ? 'bg-kkm-teal text-white'
                : 'bg-pptx-navy-mid/80 text-blue-100 hover:bg-pptx-navy-mid hover:text-white'
            }`}
            title="Inspector's Handbook"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Handbook</span>
          </button>

          <button
            type="button"
            onClick={() => openOverlay('glossary')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition ${
              activeOverlay === 'glossary'
                ? 'bg-kkm-teal text-white'
                : 'bg-pptx-navy-mid/80 text-blue-100 hover:bg-pptx-navy-mid hover:text-white'
            }`}
            title="English–BM Glossary"
          >
            <Languages className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Glossary</span>
          </button>

          <button
            type="button"
            onClick={() => openOverlay('help')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition ${
              activeOverlay === 'help' ||
              activeOverlay === 'design' ||
              activeOverlay === 'credits'
                ? 'bg-kkm-teal text-white'
                : 'bg-pptx-navy-mid/80 text-blue-100 hover:bg-pptx-navy-mid hover:text-white'
            }`}
            title="How to Play & About"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Help</span>
          </button>

          {isSpeechSupported() && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                if (narrationEnabled) stopSpeaking();
                toggleNarration();
              }}
              className={`inline-flex items-center justify-center rounded-lg p-1.5 text-xs font-bold transition ${
                narrationEnabled
                  ? 'bg-kkm-teal text-white ring-1 ring-kkm-teal-mint/60'
                  : 'bg-pptx-navy-mid/80 text-blue-200 hover:text-white'
              }`}
              title={
                narrationEnabled
                  ? 'Auto voice narration ON (click to turn off)'
                  : 'Auto voice narration OFF (click to enable)'
              }
              aria-label="Toggle voice narration"
            >
              <AudioLines className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              toggleMute();
              if (!isMuted) stopSpeaking();
            }}
            className="inline-flex items-center justify-center rounded-lg bg-pptx-navy-mid/80 p-1.5 text-blue-200 transition hover:bg-pptx-navy-mid hover:text-white"
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-red-300" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openOverlay('settings')}
            className={`inline-flex items-center justify-center rounded-lg p-1.5 transition ${
              activeOverlay === 'settings'
                ? 'bg-kkm-teal text-white'
                : 'bg-pptx-navy-mid/80 text-blue-200 hover:bg-pptx-navy-mid hover:text-white'
            }`}
            title="Mission Setup & Settings"
            aria-label="Mission Setup & Settings"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => openOverlay('exit')}
            className="inline-flex items-center gap-1 rounded-lg bg-kkm-red/90 px-2 py-1.5 text-xs font-bold text-white transition hover:bg-kkm-red"
            title="Exit Inspection"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
