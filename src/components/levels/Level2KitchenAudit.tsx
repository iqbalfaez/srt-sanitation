import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Home,
  Map,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { level2KitchenHotspots } from '../../data/syllabusContent';
import { useGameStore } from '../../store/useGameStore';
import type { KitchenHotspot, LevelSummary } from '../../types/game';
import {
  playClickSound,
  playCorrectSound,
  playWrongSound,
} from '../../utils/sound';
import { GlossaryText } from '../ui/GlossaryText';
import { LevelCompleteCard } from '../ui/LevelCompleteCard';
import { MascotBanner } from '../ui/MascotBanner';

interface CheckpointFeedback {
  selectedIndex: number;
  isCorrect: boolean;
  wasFirstAttempt: boolean;
  pointsAwarded: number;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

export function Level2KitchenAudit() {
  const answers = useGameStore((s) => s.answers);
  const retriedSolvedIds = useGameStore((s) => s.retriedSolvedIds);
  const skippedIds = useGameStore((s) => s.skippedIds);
  const gameMode = useGameStore((s) => s.gameMode);

  const processAnswer = useGameStore((s) => s.processAnswer);
  const markItemSkipped = useGameStore((s) => s.markItemSkipped);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const goToNextLevel = useGameStore((s) => s.goToNextLevel);
  const setStage = useGameStore((s) => s.setStage);
  const setTimerActive = useGameStore((s) => s.setTimerActive);

  const [view, setView] = useState<'intro' | 'map' | 'checkpoint' | 'complete'>(
    'intro'
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState<CheckpointFeedback | null>(null);
  const [skipGuardOpen, setSkipGuardOpen] = useState(false);
  const [levelSummary, setLevelSummary] = useState<LevelSummary | null>(null);

  const activeHotspot: KitchenHotspot = level2KitchenHotspots[activeIndex];
  const inspectedCount = level2KitchenHotspots.filter((h) =>
    Boolean(answers[h.id])
  ).length;
  const unansweredList = level2KitchenHotspots.filter((h) => !answers[h.id]);

  // Timer runs during map & active checkpoint question; pauses on intro, feedback, guard, or complete
  useEffect(() => {
    if (gameMode === 'practice') {
      setTimerActive(false);
      return;
    }
    const shouldTick =
      (view === 'map' || (view === 'checkpoint' && feedback === null)) &&
      !skipGuardOpen;
    setTimerActive(shouldTick);
    return () => setTimerActive(false);
  }, [view, feedback, skipGuardOpen, gameMode, setTimerActive]);

  // Keyboard shortcuts (1/2/3 on checkpoint screen)
  useEffect(() => {
    if (view !== 'checkpoint' || feedback !== null) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (idx < activeHotspot.options.length) {
          handleSelectOption(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openCheckpoint = (index: number) => {
    playClickSound();
    setActiveIndex(index);
    setFeedback(null);
    setView('checkpoint');
  };

  const handleSelectOption = (optionIdx: number) => {
    const isCorrect = optionIdx === activeHotspot.correctOptionIndex;
    const result = processAnswer({
      itemId: activeHotspot.id,
      level: 2,
      subtopic: activeHotspot.subtopic,
      isCorrect,
      itemTitle: activeHotspot.title,
      userChoice: activeHotspot.options[optionIdx],
      correctChoice: activeHotspot.options[activeHotspot.correctOptionIndex],
      explanation: activeHotspot.explanation,
      kssmReference: activeHotspot.textbookReference,
    });

    if (isCorrect) playCorrectSound();
    else playWrongSound();

    setFeedback({
      selectedIndex: optionIdx,
      isCorrect,
      wasFirstAttempt: result.wasFirstAttempt,
      pointsAwarded: result.pointsAwarded,
    });
  };

  const tryFinishAudit = (force = false) => {
    const latestAnswers = useGameStore.getState().answers;
    const remaining = level2KitchenHotspots.filter((h) => !latestAnswers[h.id]);
    if (remaining.length > 0 && !force) {
      setSkipGuardOpen(true);
      return;
    }
    setSkipGuardOpen(false);
    const summary = completeLevel(2, level2KitchenHotspots.length);
    setLevelSummary(summary);
    setView('complete');
  };

  const handleNextCheckpoint = () => {
    playClickSound();
    setFeedback(null);
    if (activeIndex < level2KitchenHotspots.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      setView('map');
    }
  };

  const handleSkipCheckpoint = () => {
    playClickSound();
    markItemSkipped(activeHotspot.id);
    setFeedback(null);
    if (activeIndex < level2KitchenHotspots.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      setView('map');
    }
  };

  /* ========================================================================
   * INTRO BRIEFING (PPTX Slide 29)
   * ====================================================================== */
  if (view === 'intro') {
    const zones = [
      {
        name: '1. Washing Zone',
        detail: 'Grease trap and dedicated handwash sink',
        style: 'border-blue-200 bg-pptx-navy-soft/60 text-pptx-navy',
      },
      {
        name: '2. Preparation Zone',
        detail: 'Raw vs cooked food & colour-coded chopping boards',
        style: 'border-teal-200 bg-kkm-teal-soft text-kkm-teal-dark',
      },
      {
        name: '3. Cooking Zone',
        detail: 'Exhaust hood, tasting method & elevated equipment rack',
        style: 'border-amber-200 bg-kkm-amber-soft text-kkm-amber-dark',
      },
      {
        name: '4. Waste Zone',
        detail: 'Covered foot-pedal bins and pest control',
        style: 'border-slate-200 bg-slate-100 text-slate-700',
      },
    ];

    return (
      <div className="mx-auto max-w-4xl px-3 py-6 sm:px-5 animate-fade-in-up">
        <div className="overflow-hidden rounded-3xl border border-pptx-surface-border bg-white shadow-sm">
          <div className="bg-pptx-navy px-6 py-6 text-white sm:px-8">
            <div className="text-xs font-extrabold uppercase tracking-widest text-kkm-teal-mint">
              Level 2 · Subtopics 2.1 &amp; 2.2
            </div>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Commercial Kitchen Audit
            </h1>
            <p className="mt-1.5 text-sm text-blue-100">
              There are 8 checkpoints across 4 kitchen zones. Some are
              violations, and some follow KKM rules. Click each numbered pin to
              inspect it!
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <MascotBanner
              mood="thinking"
              tone="teal"
              clipId="l2-intro"
              autoSpeak
              message="Stay sharp in the commercial kitchen! Not every pin is a violation — two stations follow KKM standards properly. Inspect all 8 checkpoints!"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              {zones.map((z) => (
                <div
                  key={z.name}
                  className={`rounded-2xl border p-4 ${z.style}`}
                >
                  <div className="text-sm font-extrabold">{z.name}</div>
                  <p className="mt-1 text-xs font-medium opacity-90">
                    {z.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pptx-surface-border pt-4">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setStage('hub');
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-pptx-surface-border px-4 py-2.5 text-sm font-bold text-pptx-ink hover:bg-pptx-surface"
              >
                <Home className="h-4 w-4" />
                Back to Menu
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setView('map');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-kkm-teal px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-kkm-teal-dark"
              >
                Start Level 2
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
   * LEVEL 2 COMPLETE SCREEN (PPTX Slide 55)
   * ====================================================================== */
  if (view === 'complete' && levelSummary) {
    return (
      <LevelCompleteCard
        summary={levelSummary}
        onMenu={() => setStage('hub')}
        onContinue={() => goToNextLevel(2)}
      />
    );
  }

  /* ========================================================================
   * DEDICATED SINGLE-SCREEN CHECKPOINT VIEW (PPTX Slides 31–54)
   * ====================================================================== */
  if (view === 'checkpoint') {
    const existingRec = answers[activeHotspot.id];

    return (
      <div className="mx-auto max-w-4xl space-y-4 px-3 py-5 sm:px-5 animate-fade-in-up">
        {/* Top Checkpoint Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm">
          <div>
            <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-kkm-teal-dark">
              Checkpoint {activeHotspot.pinNumber} of{' '}
              {level2KitchenHotspots.length} · {activeHotspot.zoneLabel} ·
              Subtopic {activeHotspot.subtopic}
            </div>
            <h1 className="mt-0.5 text-xl font-extrabold text-pptx-navy sm:text-2xl">
              {activeHotspot.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setFeedback(null);
                setView('map');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3 py-2 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
            >
              <Map className="h-3.5 w-3.5" />
              Map
            </button>

            <button
              type="button"
              onClick={handleSkipCheckpoint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-kkm-amber-soft px-3 py-2 text-xs font-bold text-kkm-amber-dark hover:bg-amber-200/70"
            >
              Skip
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* WHAT YOU SEE Evidence Card (Exact PPTX Pattern) */}
        <div className="rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm">
          <div className="inline-flex items-center gap-1.5 rounded-md bg-pptx-navy-soft px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-pptx-navy">
            <Eye className="h-3.5 w-3.5" />
            What you see
          </div>
          <p className="mt-3 text-sm leading-relaxed text-pptx-ink sm:text-base">
            <GlossaryText text={activeHotspot.description} />
          </p>

          {existingRec && !feedback && (
            <div
              className={`mt-3 rounded-xl px-3.5 py-2 text-xs font-bold ${
                existingRec.isCorrect
                  ? 'bg-kkm-green-soft text-kkm-green-dark'
                  : 'bg-kkm-red-soft text-kkm-red-dark'
              }`}
            >
              First-try recorded:{' '}
              {existingRec.isCorrect
                ? 'Correct ✓'
                : 'Missed on first try (you can practise again below)'}
            </div>
          )}
        </div>

        {/* Question Options OR Mascot Feedback */}
        {!feedback ? (
          <div className="rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-pptx-navy">
                <GlossaryText text={activeHotspot.question} />
              </h2>
              <span className="font-mono-tech text-[11px] font-bold text-pptx-ink-muted">
                Keys 1 / 2 / 3
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {activeHotspot.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="flex w-full items-start gap-3 rounded-xl border border-pptx-surface-border bg-pptx-surface/60 p-4 text-left text-sm font-semibold text-pptx-ink transition hover:border-kkm-teal hover:bg-kkm-teal-soft/60"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-pptx-navy font-mono-tech text-xs font-extrabold text-white">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1 leading-relaxed">
                    <GlossaryText text={opt} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`rounded-2xl border-2 bg-white p-5 shadow-md animate-fade-in-up ${
              feedback.isCorrect ? 'border-kkm-green' : 'border-kkm-red'
            }`}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-kkm-green" />
                ) : (
                  <XCircle className="h-5 w-5 text-kkm-red" />
                )}
                <h3
                  className={`text-base font-extrabold ${
                    feedback.isCorrect
                      ? 'text-kkm-green-dark'
                      : 'text-kkm-red-dark'
                  }`}
                >
                  {feedback.isCorrect
                    ? feedback.wasFirstAttempt
                      ? 'Spot on, Inspector!'
                      : 'Got it right on retry!'
                    : 'Not quite — review the sanitation rule'}
                </h3>
              </div>

              {feedback.wasFirstAttempt ? (
                <span
                  className={`rounded-full px-3 py-1 font-mono-tech text-xs font-extrabold ${
                    feedback.pointsAwarded >= 0
                      ? 'bg-kkm-green-soft text-kkm-green-dark'
                      : 'bg-kkm-red-soft text-kkm-red-dark'
                  }`}
                >
                  {feedback.pointsAwarded >= 0
                    ? `+${feedback.pointsAwarded} pts`
                    : `${feedback.pointsAwarded} pts`}
                </span>
              ) : (
                <span className="rounded-full bg-pptx-surface px-3 py-1 text-[11px] font-bold text-pptx-ink-muted">
                  Practice retry · First-try grade preserved
                </span>
              )}
            </div>

            <div className="mt-3">
              <MascotBanner
                mood={feedback.isCorrect ? 'happy' : 'oops'}
                tone={feedback.isCorrect ? 'green' : 'red'}
                clipId={activeHotspot.id}
                compact
                autoSpeak
                message={activeHotspot.explanation}
              />
            </div>

            {!feedback.isCorrect && (
              <div className="mt-3 rounded-xl bg-pptx-surface px-3.5 py-2.5 text-xs text-pptx-ink">
                <span className="font-bold text-kkm-green-dark">
                  Correct answer ({OPTION_LETTERS[activeHotspot.correctOptionIndex]}):{' '}
                </span>
                {activeHotspot.options[activeHotspot.correctOptionIndex]}
              </div>
            )}

            <div className="mt-3 text-[11px] font-bold text-pptx-ink-muted">
              Reference: <GlossaryText text={activeHotspot.textbookReference} />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-pptx-surface-border pt-3.5">
              <div className="flex items-center gap-2">
                {!feedback.isCorrect && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setFeedback(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-kkm-amber bg-kkm-amber-soft px-4 py-2 text-xs font-extrabold text-kkm-amber-dark hover:bg-amber-200/70"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setFeedback(null);
                    setView('map');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border px-4 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
                >
                  <Map className="h-3.5 w-3.5" />
                  Back to map
                </button>
              </div>

              <button
                type="button"
                onClick={handleNextCheckpoint}
                className="inline-flex items-center gap-2 rounded-xl bg-pptx-navy px-5 py-2.5 text-sm font-extrabold text-white hover:bg-pptx-navy-mid"
              >
                {activeIndex < level2KitchenHotspots.length - 1
                  ? 'Next checkpoint'
                  : 'Return to Floor Plan'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ========================================================================
   * KITCHEN FLOOR PLAN VIEW (PPTX Slide 30 + Live Color-Coded Pins)
   * ====================================================================== */
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-5 sm:px-5 animate-fade-in-up">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm sm:px-5">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-kkm-teal-dark">
            Level 2 · Kitchen Floor Plan
          </div>
          <h1 className="text-xl font-extrabold text-pptx-navy">
            Find the 8 Checkpoints — Click a Numbered Pin
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-pptx-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-kkm-blue" />
              Unvisited
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-kkm-amber" />
              Skipped
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-kkm-green" />
              Correct
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-kkm-red" />
              Wrong
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2 text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-pptx-ink-muted">
              Progress
            </div>
            <div className="font-mono-tech text-sm font-extrabold text-pptx-navy">
              {inspectedCount} / {level2KitchenHotspots.length} audited
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setView('intro');
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-pptx-surface-border bg-white px-3 py-2.5 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              tryFinishAudit(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition ${
              inspectedCount === level2KitchenHotspots.length
                ? 'bg-kkm-green hover:bg-kkm-green-dark'
                : 'bg-pptx-navy hover:bg-pptx-navy-mid'
            }`}
          >
            Finish audit
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* PPTX Split Layout: 2/3 Floor Plan Map + 1/3 Checkpoints List */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Interactive 4-Zone Kitchen SVG Canvas */}
        <div className="lg:col-span-8">
          <div className="relative overflow-hidden rounded-2xl border-2 border-pptx-surface-border bg-white shadow-sm">
            <div className="relative aspect-[16/9] w-full min-h-[260px]">
              <svg
                viewBox="0 0 1000 562"
                className="h-full w-full select-none"
                role="img"
                aria-label="Commercial kitchen floor plan with 4 sanitation zones"
              >
                <defs>
                  <pattern
                    id="kitchenTileGrid"
                    width="32"
                    height="32"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 32 0 L 0 0 0 32"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="1000" height="390" fill="#f8fafc" />
                <rect width="1000" height="390" fill="url(#kitchenTileGrid)" />
                <rect y="390" width="1000" height="172" fill="#eaf0f8" />
                <line
                  x1="0"
                  y1="390"
                  x2="1000"
                  y2="390"
                  stroke="#94a3b8"
                  strokeWidth="3"
                />

                {/* Zone Dividers */}
                <line x1="305" y1="20" x2="305" y2="545" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="8 6" />
                <line x1="565" y1="20" x2="565" y2="545" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="8 6" />
                <line x1="825" y1="20" x2="825" y2="545" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="8 6" />

                {/* Zone Headers matching PPTX colors */}
                <g fontWeight="700" fontSize="13">
                  <rect x="20" y="16" width="145" height="28" rx="8" fill="#172554" />
                  <text x="92" y="35" textAnchor="middle" fill="#ffffff">WASHING</text>

                  <rect x="325" y="16" width="145" height="28" rx="8" fill="#0f766e" />
                  <text x="397" y="35" textAnchor="middle" fill="#ffffff">PREPARATION</text>

                  <rect x="585" y="16" width="145" height="28" rx="8" fill="#d97706" />
                  <text x="657" y="35" textAnchor="middle" fill="#ffffff">COOKING</text>

                  <rect x="845" y="16" width="130" height="28" rx="8" fill="#475569" />
                  <text x="910" y="35" textAnchor="middle" fill="#ffffff">WASTE</text>
                </g>

                {/* ZONE 1: WASHING */}
                <g>
                  <rect x="195" y="130" width="90" height="90" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
                  <rect x="208" y="142" width="24" height="30" rx="4" fill="#0ea5e9" />
                  <text x="220" y="161" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">SOAP</text>
                  <rect x="242" y="142" width="32" height="26" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="249" y="168" width="18" height="8" fill="#f1f5f9" />
                  <path d="M206 196 h68 v14 a12 12 0 0 1 -12 12 h-44 a12 12 0 0 1 -12 -12 z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
                  <text x="240" y="236" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700">HANDWASH SINK</text>

                  <rect x="30" y="255" width="235" height="36" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
                  <rect x="44" y="255" width="95" height="24" fill="#94a3b8" />
                  <path d="M90 255 v-26 q0 -14 14 -14 h12" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                  <rect x="38" y="291" width="10" height="125" fill="#64748b" />
                  <rect x="248" y="291" width="10" height="125" fill="#64748b" />
                  <rect x="86" y="291" width="14" height="50" fill="#475569" />
                  <rect x="64" y="340" width="155" height="72" rx="8" fill="#78350f" stroke="#451a03" strokeWidth="3" />
                  <rect x="74" y="352" width="135" height="26" rx="4" fill="#b45309" opacity="0.85" />
                  <ellipse cx="142" cy="365" rx="48" ry="8" fill="#fde047" opacity="0.5" />
                  <text x="142" y="398" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="700">GREASE TRAP</text>
                </g>

                {/* ZONE 2: PREPARATION */}
                <g>
                  <rect x="325" y="280" width="220" height="26" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
                  <rect x="335" y="306" width="10" height="118" fill="#64748b" />
                  <rect x="525" y="306" width="10" height="118" fill="#64748b" />
                  <rect x="335" y="378" width="200" height="10" fill="#94a3b8" />
                  <rect x="342" y="252" width="68" height="28" rx="4" fill="#fecaca" stroke="#dc2626" strokeWidth="2" />
                  <ellipse cx="376" cy="264" rx="22" ry="9" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.5" />
                  <text x="376" y="245" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700">RAW CHICKEN</text>
                  <rect x="418" y="252" width="68" height="28" rx="4" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
                  <ellipse cx="452" cy="262" rx="22" ry="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="452" y="245" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700">COOKED RICE</text>
                  <path d="M405 266 h16" stroke="#dc2626" strokeWidth="3" strokeDasharray="3 2" />
                  <g transform="translate(465, 344)">
                    <rect x="0" y="0" width="76" height="32" rx="5" fill="#d97706" stroke="#78350f" strokeWidth="2" />
                    <path d="M18 4 L28 18 L24 30 M48 2 L42 15 L54 28" stroke="#1c1917" strokeWidth="2.4" fill="none" />
                    <circle cx="34" cy="22" r="4" fill="#365314" opacity="0.8" />
                  </g>
                  <text x="503" y="405" textAnchor="middle" fill="#78350f" fontSize="9.5" fontWeight="700">CRACKED BOARD</text>
                </g>

                {/* ZONE 3: COOKING */}
                <g>
                  <path d="M600 95 L775 95 L805 162 L575 162 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
                  <rect x="655" y="48" width="65" height="48" fill="#64748b" />
                  <rect x="590" y="150" width="198" height="12" fill="#451a03" opacity="0.85" />
                  <text x="688" y="136" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">EXHAUST HOOD</text>
                  <rect x="645" y="295" width="160" height="125" rx="6" fill="#475569" stroke="#1e293b" strokeWidth="2" />
                  <rect x="658" y="310" width="134" height="18" rx="4" fill="#1e293b" />
                  <rect x="702" y="250" width="76" height="46" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
                  <ellipse cx="740" cy="252" rx="34" ry="8" fill="#ea580c" />
                  <line x1="744" y1="252" x2="778" y2="215" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
                  <circle cx="779" cy="214" r="6" fill="#fb923c" />
                  <text x="740" y="365" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">STOVE</text>

                  <rect x="576" y="350" width="60" height="72" fill="none" stroke="#0f766e" strokeWidth="2.5" />
                  <line x1="576" y1="382" x2="636" y2="382" stroke="#0f766e" strokeWidth="2.5" />
                  <path d="M584 382 v-18 h20 v18" fill="#e2e8f0" stroke="#0f766e" strokeWidth="1.5" />
                  <path d="M610 382 v-14 h18 v14" fill="#e2e8f0" stroke="#0f766e" strokeWidth="1.5" />
                  <text x="606" y="438" textAnchor="middle" fill="#0f766e" fontSize="9.5" fontWeight="700">RACK ≥15 cm</text>
                </g>

                {/* ZONE 4: WASTE */}
                <g>
                  <path d="M862 320 L934 320 L924 426 L872 426 Z" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
                  <ellipse cx="898" cy="316" rx="34" ry="14" fill="#84cc16" opacity="0.8" />
                  <circle cx="884" cy="308" r="9" fill="#ca8a04" />
                  <circle cx="910" cy="306" r="10" fill="#a16207" />
                  <text x="898" y="446" textAnchor="middle" fill="#b91c1c" fontSize="10.5" fontWeight="700">BIN, NO LID</text>
                </g>
              </svg>

              {/* Dynamic Color-Coded Pins 1–8 */}
              {level2KitchenHotspots.map((hs, idx) => {
                const rec = answers[hs.id];
                const isSkipped = Boolean(skippedIds[hs.id]) && !rec;
                const retried = Boolean(retriedSolvedIds[hs.id]);

                const pinColor = !rec
                  ? isSkipped
                    ? 'bg-kkm-amber'
                    : 'bg-kkm-blue'
                  : rec.isCorrect
                    ? 'bg-kkm-green'
                    : retried
                      ? 'bg-kkm-teal'
                      : 'bg-kkm-red';

                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => openCheckpoint(idx)}
                    style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    aria-label={`Checkpoint ${hs.pinNumber}: ${hs.title}`}
                  >
                    {!rec && (
                      <span
                        className={`pointer-events-none absolute inset-0 -m-1 rounded-full animate-radar-ping ${
                          isSkipped ? 'bg-amber-400' : 'bg-blue-400'
                        }`}
                      />
                    )}
                    <span
                      className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white font-mono-tech text-xs font-extrabold text-white shadow-lg transition group-hover:scale-110 sm:h-9 sm:w-9 ${pinColor}`}
                    >
                      {!rec ? (
                        hs.pinNumber
                      ) : rec.isCorrect ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <AlertTriangle className="h-4 w-4" />
                      )}
                    </span>
                    <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-pptx-navy px-2.5 py-1 text-[11px] font-bold text-white shadow-lg group-hover:block">
                      #{hs.pinNumber} {hs.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: PPTX Checkpoints 1–8 List */}
        <div className="rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
              Checkpoints
            </h2>
            <span className="text-[11px] font-bold text-pptx-ink-muted">
              Tap any item to audit
            </span>
          </div>

          <div className="space-y-2">
            {level2KitchenHotspots.map((hs, idx) => {
              const rec = answers[hs.id];
              const isSkipped = Boolean(skippedIds[hs.id]) && !rec;

              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => openCheckpoint(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    !rec
                      ? isSkipped
                        ? 'border-amber-300 bg-kkm-amber-soft/60 hover:bg-kkm-amber-soft'
                        : 'border-pptx-surface-border bg-pptx-surface/60 hover:border-kkm-teal hover:bg-kkm-teal-soft/50'
                      : rec.isCorrect
                        ? 'border-green-200 bg-kkm-green-soft/60'
                        : 'border-red-200 bg-kkm-red-soft/60'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-tech text-xs font-extrabold text-white ${
                      !rec
                        ? isSkipped
                          ? 'bg-kkm-amber'
                          : 'bg-pptx-navy'
                        : rec.isCorrect
                          ? 'bg-kkm-green'
                          : 'bg-kkm-red'
                    }`}
                  >
                    {hs.pinNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-pptx-ink">
                      {hs.title}
                    </div>
                    <div className="text-[10px] font-semibold text-pptx-ink-muted">
                      {hs.zoneLabel} ·{' '}
                      {!rec
                        ? isSkipped
                          ? 'Skipped'
                          : 'Tap to inspect'
                        : rec.isCorrect
                          ? 'Audited ✓'
                          : 'Missed (tap to retry)'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Skip / Unanswered Guard Modal */}
      {skipGuardOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-pptx-navy/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-pptx-surface-border bg-white p-6 shadow-2xl animate-fade-in-up">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-kkm-amber-soft text-kkm-amber-dark">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-pptx-navy">
                  Uninspected checkpoints remaining
                </h3>
                <p className="text-xs text-pptx-ink-muted">
                  {unansweredList.length} checkpoint(s) haven&apos;t been
                  answered yet.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {unansweredList.map((h) => (
                <span
                  key={h.id}
                  className="rounded-lg bg-kkm-amber-soft px-2.5 py-1 text-xs font-bold text-kkm-amber-dark"
                >
                  #{h.pinNumber} {h.title}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setSkipGuardOpen(false);
                  const idx = level2KitchenHotspots.findIndex(
                    (h) => h.id === unansweredList[0].id
                  );
                  if (idx >= 0) openCheckpoint(idx);
                }}
                className="rounded-xl bg-kkm-teal px-4 py-2 text-xs font-extrabold text-white hover:bg-kkm-teal-dark"
              >
                Inspect Next Unanswered
              </button>
              <button
                type="button"
                onClick={() => tryFinishAudit(true)}
                className="rounded-xl border border-pptx-surface-border px-4 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
              >
                Finish Level Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
