import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  level1Staff,
  level2KitchenHotspots,
  level3StorageItems,
} from '../data/syllabusContent';
import { useGameStore } from '../store/useGameStore';
import type { MistakeRecord } from '../types/game';
import {
  playClickSound,
  playCorrectSound,
  playWrongSound,
} from '../utils/sound';
import { GlossaryText } from './ui/GlossaryText';
import { MascotBanner } from './ui/MascotBanner';

interface RetryMistakesModalProps {
  mistakes: MistakeRecord[];
  onClose: () => void;
}

interface RetryQuestion {
  id: string;
  level: 1 | 2 | 3;
  title: string;
  context: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
}

function buildRetryQuestion(mistake: MistakeRecord): RetryQuestion | null {
  if (mistake.level === 1) {
    const staff = level1Staff.find((s) => s.id === mistake.id);
    if (!staff) return null;
    const options =
      staff.correctDecision === 'pass'
        ? ['APPROVE: Enter Kitchen (Fully Compliant)', ...staff.violationOptions]
        : ['APPROVE: Enter Kitchen (Compliant)', ...staff.violationOptions.map((v) => `REJECT — ${v}`)];
    const correctIndex =
      staff.correctDecision === 'pass' ? 0 : staff.correctViolationIndex + 1;
    return {
      id: staff.id,
      level: 1,
      title: `${staff.name} (${staff.role})`,
      context: staff.healthNotes,
      prompt: 'What is the correct KKM checkpoint decision for this food handler?',
      options,
      correctIndex,
      explanation: staff.explanation,
      reference: staff.kssmReference,
    };
  }

  if (mistake.level === 2) {
    const hs = level2KitchenHotspots.find((h) => h.id === mistake.id);
    if (!hs) return null;
    return {
      id: hs.id,
      level: 2,
      title: `#${hs.pinNumber} ${hs.title} (${hs.zoneLabel})`,
      context: hs.description,
      prompt: hs.question,
      options: hs.options,
      correctIndex: hs.correctOptionIndex,
      explanation: hs.explanation,
      reference: hs.textbookReference,
    };
  }

  const item = level3StorageItems.find((i) => i.id === mistake.id);
  if (!item) return null;
  const options =
    item.isSafe
      ? ['SAFE TO STORE (Compliant)', ...item.violationOptions]
      : ['SAFE TO STORE (Compliant)', ...item.violationOptions.map((v) => `SEIZE — ${v}`)];
  const correctIndex = item.isSafe ? 0 : item.correctViolationIndex + 1;
  return {
    id: item.id,
    level: 3,
    title: `${item.name} (${item.categoryLabel})`,
    context: `${item.packagingLabel}. ${item.placementNote} ${item.fifoComparisonNote}`,
    prompt: 'What is the correct cold-chain / storage decision for this food item?',
    options,
    correctIndex,
    explanation: item.defectReason,
    reference: item.kssmReference,
  };
}

export function RetryMistakesModal({
  mistakes,
  onClose,
}: RetryMistakesModalProps) {
  const processAnswer = useGameStore((s) => s.processAnswer);
  const questions = mistakes
    .map(buildRetryQuestion)
    .filter((q): q is RetryQuestion => q !== null);

  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [masteredCount, setMasteredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) return null;
  const current = questions[index];
  const isCorrect = selectedIdx === current.correctIndex;

  const handleChoose = (optIdx: number) => {
    setSelectedIdx(optIdx);
    const right = optIdx === current.correctIndex;
    if (right) {
      playCorrectSound();
      setMasteredCount((c) => c + 1);
      // Mark as retried & mastered in store without altering official first-try grade
      processAnswer({
        itemId: current.id,
        level: current.level,
        subtopic: mistakes[index].subtopic,
        isCorrect: true,
        itemTitle: current.title,
        userChoice: current.options[optIdx],
        correctChoice: current.options[current.correctIndex],
        explanation: current.explanation,
        kssmReference: current.reference,
      });
    } else {
      playWrongSound();
    }
  };

  const handleNext = () => {
    playClickSound();
    setSelectedIdx(null);
    if (index < questions.length - 1) {
      setIndex(index + 1);
    } else {
      setFinished(true);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-pptx-navy/65 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-pptx-surface-border bg-white shadow-2xl animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="h-5 w-5 text-kkm-teal-mint" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
                Targeted Revision Mode
              </div>
              <h2 className="text-base font-extrabold sm:text-lg">
                Retry Mistakes Only ({index + 1} of {questions.length})
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close Retry Mistakes"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {finished ? (
            <div className="space-y-5 text-center py-4">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-kkm-green-soft p-2">
                <img
                  src="./assets/mascot/happy.png"
                  alt="Celebrating Inspector Mascot"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-kkm-green-soft px-3 py-1 text-xs font-extrabold text-kkm-green-dark">
                  <Sparkles className="h-3.5 w-3.5" />
                  Revision Complete
                </div>
                <h3 className="mt-2 text-2xl font-extrabold text-pptx-navy">
                  You mastered {masteredCount} of {questions.length} missed
                  rules!
                </h3>
                <p className="mt-1 text-sm text-pptx-ink-muted">
                  Your official first-try Grade stays honest on your certificate,
                  and every retried rule is now marked mastered on your revision
                  checklist.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-pptx-navy px-6 py-3 text-sm font-extrabold text-white hover:bg-pptx-navy-mid"
              >
                Back to Inspection Report
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4">
                <div className="font-mono-tech text-[11px] font-bold uppercase text-kkm-teal-dark">
                  Level {current.level} · Mistake Review
                </div>
                <h3 className="mt-0.5 text-lg font-extrabold text-pptx-navy">
                  {current.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-pptx-ink">
                  <GlossaryText text={current.context} />
                </p>
              </div>

              <div className="text-sm font-extrabold text-pptx-navy">
                {current.prompt}
              </div>

              {selectedIdx === null ? (
                <div className="space-y-2">
                  {current.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChoose(idx)}
                      className="flex w-full items-start gap-3 rounded-xl border border-pptx-surface-border bg-white p-3.5 text-left text-sm font-semibold text-pptx-ink transition hover:border-kkm-teal hover:bg-kkm-teal-soft/50"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-pptx-navy font-mono-tech text-xs font-extrabold text-white">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  className={`rounded-2xl border-2 p-4 ${
                    isCorrect ? 'border-kkm-green' : 'border-kkm-red'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-kkm-green" />
                    ) : (
                      <XCircle className="h-5 w-5 text-kkm-red" />
                    )}
                    <span
                      className={`text-sm font-extrabold ${
                        isCorrect ? 'text-kkm-green-dark' : 'text-kkm-red-dark'
                      }`}
                    >
                      {isCorrect
                        ? 'Rule mastered!'
                        : 'Still missed — try again or read the rule'}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <MascotBanner
                      mood={isCorrect ? 'happy' : 'oops'}
                      tone={isCorrect ? 'green' : 'red'}
                      clipId={current.id}
                      compact
                      message={current.explanation}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    {!isCorrect ? (
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setSelectedIdx(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-kkm-amber bg-kkm-amber-soft px-4 py-2 text-xs font-extrabold text-kkm-amber-dark"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Try again
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-pptx-navy px-5 py-2.5 text-xs font-extrabold text-white hover:bg-pptx-navy-mid"
                    >
                      {index < questions.length - 1
                        ? 'Next Mistake'
                        : 'Finish Revision'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
