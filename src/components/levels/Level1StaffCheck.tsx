import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { level1Staff } from '../../data/syllabusContent';
import { useGameStore } from '../../store/useGameStore';
import type { LevelSummary, StaffProfile } from '../../types/game';
import { formatRelativeMalayDate } from '../../utils/dates';
import {
  playClickSound,
  playCorrectSound,
  playStampSound,
  playWrongSound,
} from '../../utils/sound';
import { GlossaryText } from '../ui/GlossaryText';
import { LevelCompleteCard } from '../ui/LevelCompleteCard';
import { MascotBanner } from '../ui/MascotBanner';

interface StaffFeedback {
  isCorrect: boolean;
  wasFirstAttempt: boolean;
  pointsAwarded: number;
  userDecision: 'pass' | 'reject';
  userChoiceLabel: string;
  correctChoiceLabel: string;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

export function Level1StaffCheck() {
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

  const [view, setView] = useState<'intro' | 'play' | 'complete'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showRejectPicker, setShowRejectPicker] = useState(false);
  const [feedback, setFeedback] = useState<StaffFeedback | null>(null);
  const [skipGuardOpen, setSkipGuardOpen] = useState(false);
  const [levelSummary, setLevelSummary] = useState<LevelSummary | null>(null);

  const currentStaff: StaffProfile = level1Staff[currentIndex];
  const existingRecord = answers[currentStaff.id];

  // Manage timed mode timer (runs only during active question, pauses on intro/feedback/complete)
  useEffect(() => {
    if (gameMode === 'practice') {
      setTimerActive(false);
      return;
    }
    setTimerActive(view === 'play' && feedback === null && !skipGuardOpen);
    return () => setTimerActive(false);
  }, [view, feedback, skipGuardOpen, gameMode, setTimerActive]);

  // Keyboard shortcuts (1/2/3 when violation picker open, Escape to cancel picker)
  useEffect(() => {
    if (view !== 'play' || !showRejectPicker || feedback !== null) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowRejectPicker(false);
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (idx < currentStaff.violationOptions.length) {
          handleConfirmReject(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleApprove = () => {
    playStampSound();
    setShowRejectPicker(false);

    const isCorrect = currentStaff.correctDecision === 'pass';
    const correctChoiceLabel =
      currentStaff.correctDecision === 'pass'
        ? 'APPROVE: Enter Kitchen (Compliant)'
        : `REJECT — ${currentStaff.violationOptions[currentStaff.correctViolationIndex]}`;

    const result = processAnswer({
      itemId: currentStaff.id,
      level: 1,
      subtopic: currentStaff.subtopic,
      isCorrect,
      itemTitle: currentStaff.name,
      userChoice: 'APPROVE: Enter Kitchen',
      correctChoice: correctChoiceLabel,
      explanation: currentStaff.explanation,
      kssmReference: currentStaff.kssmReference,
    });

    if (isCorrect) playCorrectSound();
    else playWrongSound();

    setFeedback({
      isCorrect,
      wasFirstAttempt: result.wasFirstAttempt,
      pointsAwarded: result.pointsAwarded,
      userDecision: 'pass',
      userChoiceLabel: 'APPROVE: Enter Kitchen',
      correctChoiceLabel,
    });
  };

  const handleConfirmReject = (optionIdx: number) => {
    playStampSound();
    setShowRejectPicker(false);

    const selectedReason = currentStaff.violationOptions[optionIdx];
    const isCorrect =
      currentStaff.correctDecision === 'reject' &&
      optionIdx === currentStaff.correctViolationIndex;

    const correctChoiceLabel =
      currentStaff.correctDecision === 'pass'
        ? 'APPROVE: Enter Kitchen (Fully Compliant)'
        : `REJECT — ${currentStaff.violationOptions[currentStaff.correctViolationIndex]}`;

    const result = processAnswer({
      itemId: currentStaff.id,
      level: 1,
      subtopic: currentStaff.subtopic,
      isCorrect,
      itemTitle: currentStaff.name,
      userChoice: `REJECT — ${selectedReason}`,
      correctChoice: correctChoiceLabel,
      explanation: currentStaff.explanation,
      kssmReference: currentStaff.kssmReference,
    });

    if (isCorrect) playCorrectSound();
    else playWrongSound();

    setFeedback({
      isCorrect,
      wasFirstAttempt: result.wasFirstAttempt,
      pointsAwarded: result.pointsAwarded,
      userDecision: 'reject',
      userChoiceLabel: `REJECT — ${selectedReason}`,
      correctChoiceLabel,
    });
  };

  const tryFinishLevel = (force = false) => {
    const latestAnswers = useGameStore.getState().answers;
    const unanswered = level1Staff.filter((s) => !latestAnswers[s.id]);
    if (unanswered.length > 0 && !force) {
      setSkipGuardOpen(true);
      return;
    }
    setSkipGuardOpen(false);
    const summary = completeLevel(1, level1Staff.length);
    setLevelSummary(summary);
    setView('complete');
  };

  const moveToNext = () => {
    playClickSound();
    setFeedback(null);
    setShowRejectPicker(false);

    if (currentIndex < level1Staff.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      tryFinishLevel(false);
    }
  };

  const handleSkip = () => {
    playClickSound();
    markItemSkipped(currentStaff.id);
    setFeedback(null);
    setShowRejectPicker(false);

    if (currentIndex < level1Staff.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      tryFinishLevel(false);
    }
  };

  const handleBack = () => {
    playClickSound();
    setFeedback(null);
    setShowRejectPicker(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setView('intro');
    }
  };

  /* ========================================================================
   * INTRO SCREEN (PPTX Slide 9)
   * ====================================================================== */
  if (view === 'intro') {
    const checklist = [
      'Clean, light-coloured apron',
      'Head cover (hairnet)',
      'No jewellery',
      'Clean disposable gloves',
      'Closed, non-slip shoes',
      'Valid typhoid vaccine',
      'SLPM training certificate',
      'Wounds covered (waterproof)',
    ];

    return (
      <div className="mx-auto max-w-4xl px-3 py-6 sm:px-5 animate-fade-in-up">
        <div className="overflow-hidden rounded-3xl border border-pptx-surface-border bg-white shadow-sm">
          <div className="bg-pptx-navy px-6 py-6 text-white sm:px-8">
            <div className="text-xs font-extrabold uppercase tracking-widest text-kkm-teal-mint">
              Level 1 · Subtopic 2.2
            </div>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Food Handler Checkpoint
            </h1>
            <p className="mt-1.5 text-sm text-blue-100">
              6 staff are waiting at the kitchen entrance. Approve those who meet
              KKM standards and reject anyone who breaks a rule.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <MascotBanner
              mood="thinking"
              tone="navy"
              clipId="l1-intro"
              autoSpeak
              message="Check every Food Handler Card carefully before stamping Approve or Reject. Look closely at attire, jewellery, wounds, SLPM, and typhoid dates!"
            />

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-ink-muted">
                Check Every Food Handler Card For:
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                {checklist.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3 py-2.5 text-xs font-bold text-pptx-navy"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-kkm-teal" />
                    <span>{item}</span>
                  </div>
                ))}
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
                Menu
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  // Jump to first unanswered staff if resuming
                  const firstOpen = level1Staff.findIndex((s) => !answers[s.id]);
                  setCurrentIndex(firstOpen >= 0 ? firstOpen : 0);
                  setView('play');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-kkm-teal px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-kkm-teal-dark"
              >
                Start Level 1
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
   * LEVEL 1 COMPLETE SCREEN (PPTX Slide 28)
   * ====================================================================== */
  if (view === 'complete' && levelSummary) {
    return (
      <LevelCompleteCard
        summary={levelSummary}
        onMenu={() => setStage('hub')}
        onContinue={() => goToNextLevel(1)}
      />
    );
  }

  /* ========================================================================
   * ACTIVE STAFF CHECKPOINT SCREEN (PPTX Slides 10–27)
   * ====================================================================== */
  const unansweredStaff = level1Staff.filter((s) => !answers[s.id]);
  const typhoidDateLabel = formatRelativeMalayDate(
    currentStaff.typhoidExpiryOffsetDays
  );

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-5 sm:px-5 animate-fade-in-up">
      {/* Top Staff Header + Progress Pills + Back/Skip */}
      <div className="rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-kkm-teal-dark">
              Staff {currentIndex + 1} of {level1Staff.length} ·{' '}
              {currentStaff.role}
            </div>
            <h1 className="text-xl font-extrabold text-pptx-navy sm:text-2xl">
              {currentStaff.name}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3 py-2 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-kkm-amber-soft px-3 py-2 text-xs font-bold text-kkm-amber-dark hover:bg-amber-200/70"
            >
              Skip
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Staff Progress Strip */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {level1Staff.map((s, idx) => {
            const rec = answers[s.id];
            const isSkipped = Boolean(skippedIds[s.id]) && !rec;
            const isActive = idx === currentIndex;
            const retried = Boolean(retriedSolvedIds[s.id]);

            let style =
              'border-pptx-surface-border bg-pptx-surface text-pptx-ink-muted';
            if (rec?.isCorrect) {
              style = 'border-green-300 bg-kkm-green-soft text-kkm-green-dark';
            } else if (rec && !rec.isCorrect) {
              style = retried
                ? 'border-teal-300 bg-kkm-teal-soft text-kkm-teal-dark'
                : 'border-red-300 bg-kkm-red-soft text-kkm-red-dark';
            } else if (isSkipped) {
              style = 'border-amber-300 bg-kkm-amber-soft text-kkm-amber-dark';
            }

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setFeedback(null);
                  setShowRejectPicker(false);
                  setCurrentIndex(idx);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${style} ${
                  isActive ? 'ring-2 ring-pptx-navy ring-offset-1' : ''
                }`}
              >
                <span className="font-mono-tech">#{idx + 1}</span>
                <span className="hidden sm:inline">
                  {s.name.split(' ')[0]}
                </span>
                {isSkipped && <span className="text-[10px]">(Skipped)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Card (Matches PPTX Slide 10 layout) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Extracted PPTX Flat-Vector Staff Portrait */}
        <div className="relative flex flex-col items-center justify-between rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm lg:col-span-4">
          <div className="w-full text-center">
            <span className="inline-block rounded-full bg-pptx-navy-soft px-3 py-1 font-mono-tech text-xs font-extrabold text-pptx-navy">
              FOOD HANDLER · {currentStaff.staffCode}
            </span>
          </div>

          <div className="relative my-4 flex h-72 w-full items-center justify-center rounded-2xl bg-pptx-surface/80 p-3">
            <img
              src={currentStaff.imagePath}
              alt={`${currentStaff.name} — ${currentStaff.role}`}
              className="h-full max-h-64 w-auto object-contain"
            />

            {feedback && (
              <div
                className={`animate-stamp-slam pointer-events-none absolute rounded-xl border-4 px-4 py-1.5 font-mono-tech text-lg font-black uppercase tracking-widest shadow-lg ${
                  feedback.userDecision === 'pass'
                    ? 'border-kkm-green bg-white/95 text-kkm-green'
                    : 'border-kkm-red bg-white/95 text-kkm-red'
                }`}
              >
                {feedback.userDecision === 'pass' ? 'APPROVED' : 'REJECTED'}
              </div>
            )}
          </div>

          {existingRecord && !feedback && (
            <div
              className={`w-full rounded-xl px-3 py-2 text-center text-xs font-bold ${
                existingRecord.isCorrect
                  ? 'bg-kkm-green-soft text-kkm-green-dark'
                  : 'bg-kkm-red-soft text-kkm-red-dark'
              }`}
            >
              First-try recorded:{' '}
              {existingRecord.isCorrect ? 'Correct ✓' : 'Missed (you can still practise below)'}
            </div>
          )}
        </div>

        {/* Right: Food Handler Card Evidence + Decision / Feedback */}
        <div className="space-y-4 lg:col-span-8">
          {/* Evidence Grid */}
          <div className="rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
                Food Handler Card · {currentStaff.staffCode}
              </h2>
              <span className="rounded-md bg-pptx-surface px-2 py-0.5 font-mono-tech text-[11px] font-bold text-pptx-ink-muted">
                Subtopic {currentStaff.subtopic}
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <EvidenceRow
                label="Apron"
                value={
                  !currentStaff.apron
                    ? 'Not worn'
                    : currentStaff.apronClean
                      ? 'Clean, light-coloured'
                      : 'Stained & grease-soiled'
                }
                alert={!currentStaff.apron || !currentStaff.apronClean}
              />
              <EvidenceRow
                label="Head cover"
                value={
                  currentStaff.hairnet
                    ? 'Head cover / hairnet worn neatly'
                    : 'No head cover (hair exposed)'
                }
                alert={!currentStaff.hairnet}
              />
              <EvidenceRow
                label="Jewellery"
                value={currentStaff.jewelryDetail}
                alert={currentStaff.jewelry}
              />
              <EvidenceRow
                label="Gloves"
                value={
                  currentStaff.gloveStatus === 'clean'
                    ? 'Disposable, clean'
                    : currentStaff.gloveStatus === 'dirty'
                      ? 'Soiled / unchanged disposable gloves'
                      : 'None worn'
                }
                alert={currentStaff.gloveStatus === 'dirty'}
              />
              <EvidenceRow
                label="Footwear"
                value={
                  currentStaff.footwear === 'closed_shoes'
                    ? 'Closed, non-slip shoes'
                    : 'Open outdoor rubber slippers'
                }
                alert={currentStaff.footwear === 'slippers'}
              />
              <EvidenceRow
                label="Typhoid"
                value={
                  currentStaff.typhoidVaccineValid
                    ? `Valid (expires ${typhoidDateLabel})`
                    : `EXPIRED (${typhoidDateLabel})`
                }
                alert={!currentStaff.typhoidVaccineValid}
              />
              <EvidenceRow
                label="SLPM"
                value={
                  currentStaff.slpmCertValid
                    ? 'Valid (course attended)'
                    : 'Missing SLPM certificate'
                }
                alert={!currentStaff.slpmCertValid}
              />
              <EvidenceRow
                label="Wounds"
                value={
                  !currentStaff.hasOpenWound
                    ? 'No wounds on hands'
                    : currentStaff.cutsCovered
                      ? 'Minor cut sealed with blue waterproof plaster & glove'
                      : 'Uncovered open cut on finger'
                }
                alert={currentStaff.hasOpenWound && !currentStaff.cutsCovered}
              />
            </div>

            <div className="mt-3 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5 text-xs leading-relaxed text-pptx-ink">
              <strong className="text-pptx-navy">Health notes: </strong>
              <GlossaryText text={currentStaff.healthNotes} />
            </div>
          </div>

          {/* Decision Panel OR Mascot Feedback Panel */}
          {!feedback ? (
            <div className="rounded-2xl border border-pptx-surface-border bg-white p-5 shadow-sm">
              <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
                Your Decision
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-kkm-green px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-kkm-green-dark"
                >
                  <ShieldCheck className="h-5 w-5" />
                  APPROVE: Enter Kitchen
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setShowRejectPicker((v) => !v);
                  }}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition ${
                    showRejectPicker
                      ? 'bg-kkm-red-dark ring-2 ring-red-300'
                      : 'bg-kkm-red hover:bg-kkm-red-dark'
                  }`}
                >
                  <ShieldAlert className="h-5 w-5" />
                  REJECT / Quarantine
                </button>
              </div>

              {/* Focused Step 2: Violation Picker with Cancel & Keyboard Shortcuts */}
              {showRejectPicker && (
                <div className="mt-4 rounded-2xl border-2 border-kkm-red/30 bg-kkm-red-soft/70 p-4 animate-fade-in-up">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-red-dark">
                      Step 2 · Pick the main violation (keys 1 / 2 / 3)
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setShowRejectPicker(false);
                      }}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-pptx-ink-muted hover:text-pptx-navy ring-1 ring-pptx-surface-border"
                    >
                      Cancel (Esc)
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {currentStaff.violationOptions.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleConfirmReject(idx)}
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
            /* Mascot Feedback Card (PPTX Slides 11–12 + Try Again Recovery) */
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
                        ? 'Correct decision!'
                        : 'Got it right on retry!'
                      : 'Not quite — check the KKM rule'}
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
                  clipId={currentStaff.id}
                  compact
                  autoSpeak
                  message={currentStaff.explanation}
                />
              </div>

              {!feedback.isCorrect && (
                <div className="mt-3 rounded-xl bg-pptx-surface px-3.5 py-2.5 text-xs text-pptx-ink">
                  <div>
                    <span className="font-bold text-kkm-red-dark">
                      Your answer:{' '}
                    </span>
                    {feedback.userChoiceLabel}
                  </div>
                  <div className="mt-1">
                    <span className="font-bold text-kkm-green-dark">
                      Expected decision:{' '}
                    </span>
                    {feedback.correctChoiceLabel}
                  </div>
                </div>
              )}

              <div className="mt-3 text-[11px] font-bold text-pptx-ink-muted">
                Reference: <GlossaryText text={currentStaff.kssmReference} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-pptx-surface-border pt-3.5">
                {!feedback.isCorrect ? (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setFeedback(null);
                      setShowRejectPicker(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-kkm-amber bg-kkm-amber-soft px-4 py-2.5 text-xs font-extrabold text-kkm-amber-dark hover:bg-amber-200/70"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Try again
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={moveToNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-pptx-navy px-5 py-2.5 text-sm font-extrabold text-white hover:bg-pptx-navy-mid"
                >
                  {currentIndex < level1Staff.length - 1
                    ? 'Next staff'
                    : 'Finish Level 1'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Skip Safety Guard Modal */}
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
                  Unanswered staff remaining
                </h3>
                <p className="text-xs text-pptx-ink-muted">
                  You still have {unansweredStaff.length} skipped/unanswered
                  staff member(s).
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {unansweredStaff.map((s) => (
                <span
                  key={s.id}
                  className="rounded-lg bg-kkm-amber-soft px-2.5 py-1 text-xs font-bold text-kkm-amber-dark"
                >
                  {s.name}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setSkipGuardOpen(false);
                  const idx = level1Staff.findIndex(
                    (s) => s.id === unansweredStaff[0].id
                  );
                  if (idx >= 0) setCurrentIndex(idx);
                }}
                className="rounded-xl bg-kkm-teal px-4 py-2 text-xs font-extrabold text-white hover:bg-kkm-teal-dark"
              >
                Review Skipped Staff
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

function EvidenceRow({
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
          ? 'border-amber-200 bg-kkm-amber-soft/50'
          : 'border-pptx-surface-border bg-pptx-surface/60'
      }`}
    >
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-pptx-ink-muted">
        {label}
      </div>
      <div className="mt-0.5 font-bold text-pptx-ink">
        <GlossaryText text={value} />
      </div>
    </div>
  );
}
