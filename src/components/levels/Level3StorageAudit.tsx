import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Home,
  LayoutGrid,
  PackageCheck,
  PackageX,
  RotateCcw,
  SkipForward,
  Snowflake,
  Thermometer,
  Warehouse,
  XCircle,
} from 'lucide-react';
import {
  level3Compartments,
  level3StorageItems,
} from '../../data/syllabusContent';
import { useGameStore } from '../../store/useGameStore';
import type {
  LevelSummary,
  PlacementShelf,
  StorageCompartmentId,
  StorageItem,
} from '../../types/game';
import {
  formatRelativeMalayDate,
  getInspectionDateLabel,
} from '../../utils/dates';
import {
  playClickSound,
  playCorrectSound,
  playStampSound,
  playWrongSound,
} from '../../utils/sound';
import { GlossaryText } from '../ui/GlossaryText';
import { LevelCompleteCard } from '../ui/LevelCompleteCard';
import { MascotBanner } from '../ui/MascotBanner';

interface StorageFeedback {
  isCorrect: boolean;
  wasFirstAttempt: boolean;
  pointsAwarded: number;
  userDecision: 'safe' | 'seize';
  userChoiceLabel: string;
  correctChoiceLabel: string;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

const SHELF_LABELS: Record<PlacementShelf, string> = {
  top: 'Top Shelf',
  middle: 'Middle Shelf',
  bottom: 'Bottom Shelf',
  floor: 'Directly on Floor (0 cm)',
};

const COMPARTMENT_ICONS: Record<StorageCompartmentId, typeof Thermometer> = {
  chiller: Thermometer,
  freezer: Snowflake,
  dry_store: Warehouse,
};

export function Level3StorageAudit() {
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

  const [view, setView] = useState<'intro' | 'overview' | 'item' | 'complete'>(
    'intro'
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSeizePicker, setShowSeizePicker] = useState(false);
  const [feedback, setFeedback] = useState<StorageFeedback | null>(null);
  const [skipGuardOpen, setSkipGuardOpen] = useState(false);
  const [levelSummary, setLevelSummary] = useState<LevelSummary | null>(null);

  const activeItem: StorageItem = level3StorageItems[activeIndex];
  const activeCompartment = level3Compartments.find(
    (c) => c.id === activeItem.compartment
  )!;
  const resolvedCount = level3StorageItems.filter((i) =>
    Boolean(answers[i.id])
  ).length;
  const unansweredItems = level3StorageItems.filter((i) => !answers[i.id]);

  // Timer management
  useEffect(() => {
    if (gameMode === 'practice') {
      setTimerActive(false);
      return;
    }
    const shouldTick =
      (view === 'overview' || (view === 'item' && feedback === null)) &&
      !skipGuardOpen;
    setTimerActive(shouldTick);
    return () => setTimerActive(false);
  }, [view, feedback, skipGuardOpen, gameMode, setTimerActive]);

  // Keyboard shortcuts when seize violation picker is open
  useEffect(() => {
    if (view !== 'item' || !showSeizePicker || feedback !== null)
      return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSeizePicker(false);
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (idx < activeItem.violationOptions.length) {
          handleConfirmSeize(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openItem = (index: number) => {
    playClickSound();
    setActiveIndex(index);
    setShowSeizePicker(false);
    setFeedback(null);
    setView('item');
  };

  const handleSafe = () => {
    playStampSound();
    setShowSeizePicker(false);

    const isCorrect = activeItem.isSafe;
    const correctChoiceLabel = activeItem.isSafe
      ? 'SAFE TO STORE (Compliant)'
      : `SEIZE / DISCARD — ${activeItem.violationOptions[activeItem.correctViolationIndex]}`;

    const result = processAnswer({
      itemId: activeItem.id,
      level: 3,
      subtopic: activeItem.subtopic,
      isCorrect,
      itemTitle: activeItem.name,
      userChoice: 'SAFE TO STORE',
      correctChoice: correctChoiceLabel,
      explanation: activeItem.defectReason,
      kssmReference: activeItem.kssmReference,
    });

    if (isCorrect) playCorrectSound();
    else playWrongSound();

    setFeedback({
      isCorrect,
      wasFirstAttempt: result.wasFirstAttempt,
      pointsAwarded: result.pointsAwarded,
      userDecision: 'safe',
      userChoiceLabel: 'SAFE TO STORE',
      correctChoiceLabel,
    });
  };

  const handleConfirmSeize = (optionIdx: number) => {
    playStampSound();
    setShowSeizePicker(false);

    const reasonText = activeItem.violationOptions[optionIdx];
    const isCorrect =
      !activeItem.isSafe && optionIdx === activeItem.correctViolationIndex;

    const correctChoiceLabel = activeItem.isSafe
      ? 'SAFE TO STORE (Compliant)'
      : `SEIZE / DISCARD — ${activeItem.violationOptions[activeItem.correctViolationIndex]}`;

    const result = processAnswer({
      itemId: activeItem.id,
      level: 3,
      subtopic: activeItem.subtopic,
      isCorrect,
      itemTitle: activeItem.name,
      userChoice: `SEIZE / DISCARD — ${reasonText}`,
      correctChoice: correctChoiceLabel,
      explanation: activeItem.defectReason,
      kssmReference: activeItem.kssmReference,
    });

    if (isCorrect) playCorrectSound();
    else playWrongSound();

    setFeedback({
      isCorrect,
      wasFirstAttempt: result.wasFirstAttempt,
      pointsAwarded: result.pointsAwarded,
      userDecision: 'seize',
      userChoiceLabel: `SEIZE / DISCARD — ${reasonText}`,
      correctChoiceLabel,
    });
  };

  const tryFinishLevel = (force = false) => {
    const latestAnswers = useGameStore.getState().answers;
    const remaining = level3StorageItems.filter((i) => !latestAnswers[i.id]);
    if (remaining.length > 0 && !force) {
      setSkipGuardOpen(true);
      return;
    }
    setSkipGuardOpen(false);
    const summary = completeLevel(3, level3StorageItems.length);
    setLevelSummary(summary);
    setView('complete');
  };

  const handleNextItem = () => {
    playClickSound();
    setFeedback(null);
    setShowSeizePicker(false);
    if (activeIndex < level3StorageItems.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      setView('overview');
    }
  };

  const handleSkipItem = () => {
    playClickSound();
    markItemSkipped(activeItem.id);
    setFeedback(null);
    setShowSeizePicker(false);
    if (activeIndex < level3StorageItems.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      setView('overview');
    }
  };

  /* ========================================================================
   * INTRO BRIEFING (PPTX Slide 56)
   * ====================================================================== */
  if (view === 'intro') {
    return (
      <div className="mx-auto max-w-4xl px-3 py-6 sm:px-5 animate-fade-in-up">
        <div className="overflow-hidden rounded-3xl border border-pptx-surface-border bg-white shadow-sm">
          <div className="bg-pptx-navy px-6 py-6 text-white sm:px-8">
            <div className="text-xs font-extrabold uppercase tracking-widest text-kkm-teal-mint">
              Level 3 · Subtopic 2.3
            </div>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Cold Chain &amp; Storage Audit
            </h1>
            <p className="mt-1.5 text-sm text-blue-100">
              Inspect 6 food items across the Chiller, Deep Freezer, and Dry
              Store. Keep what is safe and seize anything unsafe!
            </p>
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            <MascotBanner
              mood="thinking"
              tone="amber"
              clipId="l3-intro"
              autoSpeak
              message="Watch out for the Temperature Danger Zone between 5 and 60 degrees Celsius, raw meat above cooked food, dented cans on the floor, and broken FIFO order!"
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-center">
                <div className="text-xs font-extrabold uppercase text-pptx-navy">
                  Chiller
                </div>
                <div className="mt-1 font-mono-tech text-xl font-extrabold text-kkm-blue">
                  0°C to 4°C
                </div>
              </div>
              <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-center">
                <div className="text-xs font-extrabold uppercase text-cyan-900">
                  Deep Freezer
                </div>
                <div className="mt-1 font-mono-tech text-xl font-extrabold text-cyan-800">
                  −18°C or colder
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-kkm-amber-soft p-4 text-center">
                <div className="text-xs font-extrabold uppercase text-kkm-amber-dark">
                  Dry Store
                </div>
                <div className="mt-1 font-mono-tech text-xl font-extrabold text-kkm-amber-dark">
                  10°C to 21°C
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-kkm-red/30 bg-kkm-red-soft px-4 py-3 text-sm font-bold text-kkm-red-dark">
              Danger Zone: 5°C to 60°C — Bacteria multiply very fast in this
              range!
            </div>

            <div className="grid gap-2.5 text-xs font-semibold text-pptx-ink sm:grid-cols-2">
              <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5">
                • Cooked food on the <strong>top shelf</strong>; covered raw
                meat on the <strong>bottom shelf</strong>.
              </div>
              <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5">
                • Dry food at least <strong>15 cm off the floor</strong> ·
                rotate stock using <strong>FIFO</strong>.
              </div>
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
                  setView('overview');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-kkm-teal px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-kkm-teal-dark"
              >
                Start Level 3
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
   * LEVEL 3 COMPLETE SCREEN (PPTX Slide 76)
   * ====================================================================== */
  if (view === 'complete' && levelSummary) {
    return (
      <LevelCompleteCard
        summary={levelSummary}
        onMenu={() => setStage('hub')}
        onContinue={() => goToNextLevel(3)}
      />
    );
  }

  /* ========================================================================
   * DEDICATED SINGLE-SCREEN STORAGE ITEM AUDIT (PPTX Slides 58–75 + Cutaway & Gauge)
   * ====================================================================== */
  if (view === 'item') {
    const existingRec = answers[activeItem.id];
    const receivedDate = formatRelativeMalayDate(
      activeItem.dateReceivedOffsetDays
    );
    const expiryDate = formatRelativeMalayDate(activeItem.expiryOffsetDays);
    const isExpired = activeItem.expiryOffsetDays < 0;
    const tempOutOfRange =
      activeItem.currentTemp < activeItem.idealTempMin ||
      activeItem.currentTemp > activeItem.idealTempMax;

    return (
      <div className="mx-auto max-w-5xl space-y-4 px-3 py-5 sm:px-5 animate-fade-in-up">
        {/* Top Item Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm">
          <div>
            <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-kkm-teal-dark">
              Item {activeIndex + 1} of {level3StorageItems.length} ·{' '}
              {activeCompartment.name} ({activeItem.categoryLabel})
            </div>
            <h1 className="mt-0.5 text-xl font-extrabold text-pptx-navy sm:text-2xl">
              {activeItem.name}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setFeedback(null);
                setShowSeizePicker(false);
                setView('overview');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3 py-2 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Storage
            </button>

            <button
              type="button"
              onClick={handleSkipItem}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-kkm-amber-soft px-3 py-2 text-xs font-bold text-kkm-amber-dark hover:bg-amber-200/70"
            >
              Skip
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout: Visual Cutaway + Gauge (Left) & Evidence + Decision (Right) */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Column: Visual Shelf Cutaway + Temperature Danger Zone Gauge */}
          <div className="space-y-4 lg:col-span-5">
            <ShelfCutawayCard item={activeItem} />
            <TemperatureDangerGauge
              currentTemp={activeItem.currentTemp}
              idealMin={activeItem.idealTempMin}
              idealMax={activeItem.idealTempMax}
              idealLabel={activeCompartment.idealRangeLabel}
            />
          </div>

          {/* Right Column: Evidence Card + Decision / Feedback */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
                  Storage Inspection Tag
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md bg-pptx-surface px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-pptx-ink-muted">
                  <CalendarClock className="h-3 w-3" />
                  Inspection Date: {getInspectionDateLabel()}
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <TagCell
                  label="Core Temperature"
                  value={`${activeItem.currentTemp > 0 ? `+${activeItem.currentTemp}` : activeItem.currentTemp}°C (Ideal: ${activeCompartment.idealRangeLabel})`}
                  alert={tempOutOfRange}
                />
                <TagCell
                  label="Shelf / Placement"
                  value={SHELF_LABELS[activeItem.placementShelf]}
                  alert={
                    activeItem.placementShelf === 'floor' ||
                    (activeItem.compartment === 'chiller' &&
                      activeItem.placementShelf === 'top' &&
                      !activeItem.isSafe)
                  }
                />
                <TagCell
                  label="Received Date"
                  value={receivedDate}
                />
                <TagCell
                  label="Expiry Date"
                  value={
                    isExpired
                      ? `EXPIRED (${expiryDate})`
                      : `Valid until ${expiryDate}`
                  }
                  alert={isExpired}
                />
              </div>

              <div className="mt-3 space-y-2 text-xs leading-relaxed text-pptx-ink">
                <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface/70 px-3.5 py-2.5">
                  <strong className="text-pptx-navy">Packaging: </strong>
                  <GlossaryText text={activeItem.packagingLabel} />
                </div>
                <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface/70 px-3.5 py-2.5">
                  <strong className="text-pptx-navy">Placement note: </strong>
                  <GlossaryText text={activeItem.placementNote} />
                </div>
                <div
                  className={`rounded-xl border px-3.5 py-2.5 ${
                    !activeItem.isFIFOCompliant
                      ? 'border-red-200 bg-kkm-red-soft/70 text-kkm-red-dark'
                      : 'border-pptx-surface-border bg-pptx-surface/70 text-pptx-ink'
                  }`}
                >
                  <strong>FIFO / Batch note: </strong>
                  <GlossaryText text={activeItem.fifoComparisonNote} />
                </div>
              </div>

              {existingRec && !feedback && (
                <div
                  className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
                    existingRec.isCorrect
                      ? 'bg-kkm-green-soft text-kkm-green-dark'
                      : 'bg-kkm-red-soft text-kkm-red-dark'
                  }`}
                >
                  First-try recorded:{' '}
                  {existingRec.isCorrect
                    ? 'Correct ✓'
                    : 'Missed (you can practise again below)'}
                </div>
              )}
            </div>

            {/* Decision OR Feedback */}
            {!feedback ? (
              <div className="rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm">
                <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
                  Your Decision
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleSafe}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-kkm-green px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-kkm-green-dark"
                  >
                    <PackageCheck className="h-5 w-5" />
                    SAFE TO STORE
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setShowSeizePicker((v) => !v);
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition ${
                      showSeizePicker
                        ? 'bg-kkm-red-dark ring-2 ring-red-300'
                        : 'bg-kkm-red hover:bg-kkm-red-dark'
                    }`}
                  >
                    <PackageX className="h-5 w-5" />
                    SEIZE / DISCARD
                  </button>
                </div>

                {showSeizePicker && (
                  <div className="mt-4 rounded-2xl border-2 border-kkm-red/30 bg-kkm-red-soft/70 p-4 animate-fade-in-up">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-red-dark">
                        Step 2 · Pick the main reason for seizing (keys 1 / 2 / 3)
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setShowSeizePicker(false);
                        }}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-pptx-ink-muted ring-1 ring-pptx-surface-border hover:text-pptx-navy"
                      >
                        Cancel (Esc)
                      </button>
                    </div>

                    <div className="mt-3 space-y-2">
                      {activeItem.violationOptions.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleConfirmSeize(idx)}
                          className="flex w-full items-center gap-3 rounded-xl border border-red-200 bg-white px-3.5 py-3 text-left text-sm font-bold text-pptx-ink transition hover:border-kkm-red hover:bg-red-50"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-kkm-red font-mono-tech text-xs font-extrabold text-white">
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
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
                          ? 'Correct storage call!'
                          : 'Got it right on retry!'
                        : 'Not quite — check the storage standard'}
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
                    clipId={activeItem.id}
                    compact
                    autoSpeak
                    message={activeItem.defectReason}
                  />
                </div>

                {!feedback.isCorrect && (
                  <div className="mt-3 rounded-xl bg-pptx-surface px-3.5 py-2.5 text-xs text-pptx-ink">
                    <div>
                      <span className="font-bold text-kkm-red-dark">
                        Your decision:{' '}
                      </span>
                      {feedback.userChoiceLabel}
                    </div>
                    <div className="mt-1">
                      <span className="font-bold text-kkm-green-dark">
                        Expected:{' '}
                      </span>
                      {feedback.correctChoiceLabel}
                    </div>
                  </div>
                )}

                <div className="mt-3 text-[11px] font-bold text-pptx-ink-muted">
                  Reference: <GlossaryText text={activeItem.kssmReference} />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-pptx-surface-border pt-3.5">
                  <div className="flex items-center gap-2">
                    {!feedback.isCorrect && (
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setFeedback(null);
                          setShowSeizePicker(false);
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
                        setView('overview');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border px-4 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      Back to storage
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextItem}
                    className="inline-flex items-center gap-2 rounded-xl bg-pptx-navy px-5 py-2.5 text-sm font-extrabold text-white hover:bg-pptx-navy-mid"
                  >
                    {activeIndex < level3StorageItems.length - 1
                      ? 'Next item'
                      : 'Return to Storage'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
   * STORAGE OVERVIEW SCREEN (PPTX Slide 57)
   * ====================================================================== */
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:px-5 animate-fade-in-up">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm sm:px-5">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-kkm-teal-dark">
            Level 3 · Storage Overview
          </div>
          <h1 className="text-xl font-extrabold text-pptx-navy">
            Today&apos;s Storage Check — Click an Item to Inspect It
          </h1>
          <p className="text-xs text-pptx-ink-muted">
            Inspection Date: <strong>{getInspectionDateLabel()}</strong> ·
            Compare compartment thermometers with each item&apos;s core
            temperature, shelf placement, and FIFO label.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2 text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-pptx-ink-muted">
              Audited
            </div>
            <div className="font-mono-tech text-sm font-extrabold text-pptx-navy">
              {resolvedCount} / {level3StorageItems.length} items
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
              tryFinishLevel(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition ${
              resolvedCount === level3StorageItems.length
                ? 'bg-kkm-green hover:bg-kkm-green-dark'
                : 'bg-pptx-navy hover:bg-pptx-navy-mid'
            }`}
          >
            Finish audit
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 3 Compartment Thermometer Cards (Exact PPTX Slide 57) */}
      <div className="grid gap-4 md:grid-cols-3">
        {level3Compartments.map((comp) => {
          const Icon = COMPARTMENT_ICONS[comp.id];
          const tempLabel =
            comp.ambientTemp > 0
              ? `+${comp.ambientTemp}°C`
              : `${comp.ambientTemp}°C`;
          return (
            <div
              key={comp.id}
              className="rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pptx-navy-soft text-pptx-navy">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-pptx-navy">
                      {comp.name}
                    </div>
                    <div className="text-[11px] font-semibold text-pptx-ink-muted">
                      Ideal: {comp.idealRangeLabel}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-kkm-green-soft px-3 py-1.5 font-mono-tech text-base font-extrabold text-kkm-green-dark">
                  {tempLabel}
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-pptx-ink-muted">
                {comp.ambientNote}
              </p>
            </div>
          );
        })}
      </div>

      {/* 6 Food Item Cards (Exact PPTX Slide 57 Grid) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {level3StorageItems.map((item, idx) => {
          const rec = answers[item.id];
          const isSkipped = Boolean(skippedIds[item.id]) && !rec;
          const retried = Boolean(retriedSolvedIds[item.id]);
          const comp = level3Compartments.find(
            (c) => c.id === item.compartment
          )!;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openItem(idx)}
              className={`group flex flex-col justify-between rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                !rec
                  ? isSkipped
                    ? 'border-amber-300 bg-kkm-amber-soft/50'
                    : 'border-pptx-surface-border bg-white hover:border-kkm-teal'
                  : rec.isCorrect
                    ? 'border-green-300 bg-kkm-green-soft/50'
                    : retried
                      ? 'border-teal-300 bg-kkm-teal-soft/50'
                      : 'border-red-300 bg-kkm-red-soft/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-pptx-navy-soft px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-pptx-navy">
                    {comp.name} · {item.categoryLabel}
                  </span>
                  <span className="font-mono-tech text-xs font-extrabold text-pptx-ink-muted">
                    #{idx + 1}
                  </span>
                </div>

                <h3 className="mt-2.5 text-sm font-extrabold text-pptx-navy group-hover:text-kkm-teal-dark">
                  {item.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-pptx-ink-muted">
                  {item.packagingLabel}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-pptx-surface-border/80 pt-2.5 text-xs font-bold">
                <span className="font-mono-tech text-pptx-ink-muted">
                  Core: {item.currentTemp > 0 ? `+${item.currentTemp}` : item.currentTemp}°C
                </span>
                <span
                  className={
                    !rec
                      ? isSkipped
                        ? 'text-kkm-amber-dark'
                        : 'text-kkm-teal-dark'
                      : rec.isCorrect
                        ? 'text-kkm-green-dark'
                        : 'text-kkm-red-dark'
                  }
                >
                  {!rec
                    ? isSkipped
                      ? 'Skipped · Review →'
                      : 'Inspect item →'
                    : rec.isCorrect
                      ? 'Correct ✓'
                      : retried
                        ? 'Mastered on retry ✓'
                        : 'Missed · Retry →'}
                </span>
              </div>
            </button>
          );
        })}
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
                  Uninspected storage items remaining
                </h3>
                <p className="text-xs text-pptx-ink-muted">
                  You still have {unansweredItems.length} item(s) not yet
                  audited.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {unansweredItems.map((i) => (
                <span
                  key={i.id}
                  className="rounded-lg bg-kkm-amber-soft px-2.5 py-1 text-xs font-bold text-kkm-amber-dark"
                >
                  {i.name}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setSkipGuardOpen(false);
                  const idx = level3StorageItems.findIndex(
                    (i) => i.id === unansweredItems[0].id
                  );
                  if (idx >= 0) openItem(idx);
                }}
                className="rounded-xl bg-kkm-teal px-4 py-2 text-xs font-extrabold text-white hover:bg-kkm-teal-dark"
              >
                Inspect Next Item
              </button>
              <button
                type="button"
                onClick={() => tryFinishLevel(true)}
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

/* ============================================================================
 * VISUAL UPGRADE 1: Shelf & Floor Clearance Cutaway (Spatial Contiguity)
 * ========================================================================== */
function ShelfCutawayCard({ item }: { item: StorageItem }) {
  const isRawDripRisk =
    item.compartment === 'chiller' &&
    item.placementShelf === 'top' &&
    !item.isSafe;
  const isFloorViolation = item.placementShelf === 'floor';

  const shelves: { id: PlacementShelf; label: string }[] = [
    { id: 'top', label: 'TOP SHELF (Cooked / Ready-to-Eat)' },
    { id: 'middle', label: 'MIDDLE SHELF (Dairy / Packaged)' },
    { id: 'bottom', label: 'BOTTOM SHELF (Sealed Raw Meat)' },
  ];

  return (
    <div className="rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
          Visual Shelf Cutaway
        </div>
        <span className="rounded-md bg-pptx-surface px-2 py-0.5 font-mono-tech text-[10px] font-bold text-pptx-ink-muted">
          {SHELF_LABELS[item.placementShelf]}
        </span>
      </div>

      <div className="mt-3 rounded-xl border-2 border-slate-300 bg-slate-50 p-3">
        <div className="space-y-2">
          {shelves.map((shelf) => {
            const isHere = item.placementShelf === shelf.id;
            return (
              <div
                key={shelf.id}
                className={`relative rounded-lg border-2 px-3 py-2.5 transition ${
                  isHere
                    ? !item.isSafe && (isRawDripRisk || !item.isFIFOCompliant)
                      ? 'border-kkm-red bg-kkm-red-soft'
                      : 'border-kkm-teal bg-kkm-teal-soft'
                    : 'border-dashed border-slate-300 bg-white/80'
                }`}
              >
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  {shelf.label}
                </div>
                {isHere ? (
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-pptx-navy">
                      {item.name}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        item.packagingCondition === 'intact'
                          ? 'bg-kkm-green text-white'
                          : 'bg-kkm-red text-white'
                      }`}
                    >
                      {item.packagingCondition.toUpperCase()}
                    </span>
                  </div>
                ) : shelf.id === 'middle' && isRawDripRisk ? (
                  <div className="mt-1 text-[11px] font-bold text-kkm-red-dark">
                    ↓ Raw juices dripping onto cooked soup &amp; rice below!
                  </div>
                ) : (
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Other stored stock
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 15 cm Floor Clearance Strip */}
        <div
          className={`mt-2.5 flex items-center justify-between rounded-lg border-2 px-3 py-2 text-xs font-extrabold ${
            isFloorViolation
              ? 'border-kkm-red bg-kkm-red text-white'
              : 'border-green-300 bg-kkm-green-soft text-kkm-green-dark'
          }`}
        >
          <span>
            {isFloorViolation
              ? `FLOOR CONTACT (0 cm): ${item.name}`
              : 'FLOOR CLEARANCE: ≥ 15 cm raised pallet'}
          </span>
          <span className="font-mono-tech text-[10px]">
            {isFloorViolation ? 'VIOLATION' : '≥15 cm OK'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * VISUAL UPGRADE 2: Temperature Danger Zone (5°C–60°C) Thermometer Gauge
 * ========================================================================== */
function TemperatureDangerGauge({
  currentTemp,
  idealMin,
  idealMax,
  idealLabel,
}: {
  currentTemp: number;
  idealMin: number;
  idealMax: number;
  idealLabel: string;
}) {
  // Map -25°C .. 65°C to 0..100%
  const clampPct = (temp: number) =>
    Math.max(2, Math.min(98, ((temp + 25) / 90) * 100));

  const pointerPct = clampPct(currentTemp);
  const dangerLeft = clampPct(5);
  const dangerWidth = clampPct(60) - dangerLeft;
  const inIdeal = currentTemp >= idealMin && currentTemp <= idealMax;

  return (
    <div className="rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
          Temperature Gauge
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono-tech text-xs font-extrabold ${
            inIdeal
              ? 'bg-kkm-green-soft text-kkm-green-dark'
              : 'bg-kkm-red-soft text-kkm-red-dark'
          }`}
        >
          Core: {currentTemp > 0 ? `+${currentTemp}` : currentTemp}°C
        </span>
      </div>

      {/* Horizontal Scale Bar */}
      <div className="relative mt-4 mb-2 h-5 rounded-full bg-gradient-to-r from-cyan-500 via-blue-400 to-slate-200 overflow-hidden ring-1 ring-slate-300">
        {/* Danger Zone 5°C–60°C overlay */}
        <div
          className="absolute inset-y-0 bg-kkm-red/75"
          style={{ left: `${dangerLeft}%`, width: `${dangerWidth}%` }}
          title="Temperature Danger Zone: 5°C to 60°C"
        />
        {/* Current Temp Marker */}
        <div
          className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-pptx-navy ring-2 ring-white"
          style={{ left: `${pointerPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between font-mono-tech text-[10px] font-bold text-pptx-ink-muted">
        <span>−25°C</span>
        <span className="text-cyan-800">−18°C</span>
        <span className="text-kkm-red-dark">Danger Zone 5–60°C</span>
        <span>+65°C</span>
      </div>

      <div className="mt-2 text-[11px] font-semibold text-pptx-ink-muted">
        Target for this compartment:{' '}
        <strong className="text-pptx-navy">{idealLabel}</strong>
      </div>
    </div>
  );
}

function TagCell({
  label,
  value,
  alert,
}: {
  label: string;
  value: string;
  alert?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs ${
        alert
          ? 'border-red-200 bg-kkm-red-soft/60 text-kkm-red-dark'
          : 'border-pptx-surface-border bg-pptx-surface/60 text-pptx-ink'
      }`}
    >
      <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">
        {label}
      </div>
      <div className="mt-0.5 font-bold">{value}</div>
    </div>
  );
}
