import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Home,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  getSubtopicTotals,
  level1Staff,
  level2KitchenHotspots,
  level3StorageItems,
  TOTAL_GAME_ITEMS,
} from '../data/syllabusContent';
import { useGameStore } from '../store/useGameStore';
import type { SubtopicCode } from '../types/game';
import { calculateGrade, calculateSubtopicMastery } from '../utils/scoring';
import { playClickSound, playVictoryFanfare } from '../utils/sound';
import { RetryMistakesModal } from './RetryMistakesModal';
import { GlossaryText } from './ui/GlossaryText';
import { MascotBanner } from './ui/MascotBanner';

export function InspectionReport() {
  const answers = useGameStore((s) => s.answers);
  const retriedSolvedIds = useGameStore((s) => s.retriedSolvedIds);
  const mistakes = useGameStore((s) => s.mistakes);
  const score = useGameStore((s) => s.score);
  const bestStreak = useGameStore((s) => s.bestStreak);

  const setStage = useGameStore((s) => s.setStage);
  const setActiveOverlay = useGameStore((s) => s.setActiveOverlay);
  const resetMission = useGameStore((s) => s.resetMission);

  const [retryModalOpen, setRetryModalOpen] = useState(false);

  const allAnswers = Object.values(answers);
  const correctTotal = allAnswers.filter((a) => a.isCorrect).length;
  const gradeInfo = calculateGrade(correctTotal, TOTAL_GAME_ITEMS);
  const subtopicTotals = getSubtopicTotals();
  const subtopicMastery = calculateSubtopicMastery(answers, subtopicTotals);

  useEffect(() => {
    if (allAnswers.length === 0) return;
    if (gradeInfo.grade === 'A' || gradeInfo.grade === 'B') {
      playVictoryFanfare();
      try {
        confetti({
          particleCount: gradeInfo.grade === 'A' ? 90 : 45,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Ignore confetti failures in non-canvas environments
      }
    }
  }, [gradeInfo.grade, allAnswers.length]);

  // Build visual per-item status boxes matching PPTX Slide 77 ("Mastery by subtopic")
  const allItemsBySubtopic: Record<SubtopicCode, { id: string; title: string }[]> = {
    '2.1': [],
    '2.2': [],
    '2.3': [],
  };
  for (const s of level1Staff) {
    allItemsBySubtopic[s.subtopic].push({ id: s.id, title: s.name });
  }
  for (const h of level2KitchenHotspots) {
    allItemsBySubtopic[h.subtopic].push({ id: h.id, title: h.title });
  }
  for (const i of level3StorageItems) {
    allItemsBySubtopic[i.subtopic].push({ id: i.id, title: i.name });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-6 sm:px-5 animate-fade-in-up">
      {/* Top Report Banner (PPTX Slide 77) */}
      <div className="overflow-hidden rounded-3xl border border-pptx-surface-border bg-white shadow-sm">
        <div className="bg-pptx-navy px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-kkm-teal-mint">
                Inspection Complete
              </div>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Your Inspection Report
              </h1>
              <p className="mt-1 text-sm text-blue-100">
                First-try answers calculated automatically:{' '}
                <strong className="font-mono-tech text-white">
                  {correctTotal} / {TOTAL_GAME_ITEMS} ({gradeInfo.accuracyPercent}%)
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setStage('hub');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <Home className="h-4 w-4" />
                Menu
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setStage('certificate');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-kkm-teal px-5 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-kkm-teal-light hover:text-pptx-navy transition"
              >
                <Award className="h-4 w-4" />
                View Certificate
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {/* Mascot Celebration / Guidance */}
          <MascotBanner
            mood={gradeInfo.grade === 'C' ? 'oops' : 'happy'}
            tone={
              gradeInfo.grade === 'A'
                ? 'green'
                : gradeInfo.grade === 'B'
                  ? 'amber'
                  : 'red'
            }
            clipId={`report-${gradeInfo.grade.toLowerCase()}`}
            autoSpeak
            message={
              gradeInfo.grade === 'A'
                ? `Outstanding! You earned Grade A with ${correctTotal} out of ${TOTAL_GAME_ITEMS} first-try answers correct. Your Young Inspector Certificate is ready!`
                : gradeInfo.grade === 'B'
                  ? `Good job! You passed with Grade B (${correctTotal} out of ${TOTAL_GAME_ITEMS}). Try the Retry Mistakes button below to master the rules you missed!`
                  : `You scored ${correctTotal} out of ${TOTAL_GAME_ITEMS} (Grade C). Review the Handbook and use Retry Mistakes Only to strengthen your KKM sanitation knowledge!`
            }
          />

          {/* Official Grade Scale Cards (PPTX Slide 77 with active highlight) */}
          <div className="grid gap-3 md:grid-cols-3">
            {(
              [
                {
                  grade: 'A' as const,
                  range: '17–20 correct (≥ 85%)',
                  title: 'Excellent Inspector',
                  desc: '5-star premises · meets KKM sanitation standards',
                  activeStyle: 'border-kkm-green bg-kkm-green-soft ring-2 ring-kkm-green/40',
                  badgeStyle: 'bg-kkm-green text-white',
                },
                {
                  grade: 'B' as const,
                  range: '12–16 correct (60–84%)',
                  title: 'Pass with Conditions',
                  desc: 'Improvement warning · review some standards',
                  activeStyle: 'border-kkm-amber bg-kkm-amber-soft ring-2 ring-kkm-amber/40',
                  badgeStyle: 'bg-kkm-amber text-white',
                },
                {
                  grade: 'C' as const,
                  range: '0–11 correct (< 60%)',
                  title: 'Failed Inspection',
                  desc: 'Premises closure notice (Section 11, Food Act 1983)',
                  activeStyle: 'border-kkm-red bg-kkm-red-soft ring-2 ring-kkm-red/40',
                  badgeStyle: 'bg-kkm-red text-white',
                },
              ] as const
            ).map((card) => {
              const isEarned = gradeInfo.grade === card.grade;
              return (
                <div
                  key={card.grade}
                  className={`rounded-2xl border-2 p-4 transition ${
                    isEarned
                      ? card.activeStyle
                      : 'border-pptx-surface-border bg-pptx-surface/50 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono-tech text-lg font-black ${card.badgeStyle}`}
                    >
                      {card.grade}
                    </span>
                    {isEarned && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-pptx-navy shadow-sm">
                        YOUR GRADE
                      </span>
                    )}
                  </div>
                  <div className="mt-3 text-sm font-extrabold text-pptx-navy">
                    {card.title}
                  </div>
                  <div className="font-mono-tech text-xs font-bold text-pptx-ink-muted">
                    {card.range}
                  </div>
                  <p className="mt-1 text-xs text-pptx-ink-muted">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Arcade Metrics Strip */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-pptx-ink-muted">
                First-Try Accuracy
              </div>
              <div className="mt-0.5 font-mono-tech text-xl font-extrabold text-pptx-navy">
                {correctTotal} / {TOTAL_GAME_ITEMS} ({gradeInfo.accuracyPercent}%)
              </div>
            </div>
            <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-pptx-ink-muted">
                Arcade Score
              </div>
              <div className="mt-0.5 font-mono-tech text-xl font-extrabold text-kkm-teal-dark">
                {score} pts
              </div>
            </div>
            <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-pptx-ink-muted">
                Best Streak
              </div>
              <div className="mt-0.5 font-mono-tech text-xl font-extrabold text-kkm-amber-dark">
                {bestStreak} in a row
              </div>
            </div>
          </div>

          {/* Mastery by Subtopic — Auto-filled PPTX Visual Box Grid */}
          <div className="rounded-2xl border border-pptx-surface-border bg-pptx-surface/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-pptx-navy">
                Mastery by Subtopic (Auto-Tracked)
              </h2>
              <span className="text-xs text-pptx-ink-muted">
                2.2 includes Level 1 plus Kitchen Checkpoints #2 &amp; #6
              </span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {subtopicMastery.map((sub) => {
                const items = allItemsBySubtopic[sub.code];
                return (
                  <div
                    key={sub.code}
                    className="rounded-xl border border-pptx-surface-border bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-pptx-navy px-2 py-0.5 font-mono-tech text-xs font-extrabold text-white">
                        {sub.code}
                      </span>
                      <span className="font-mono-tech text-xs font-extrabold text-pptx-navy">
                        {sub.correct} / {sub.total} ({sub.percentage}%)
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-extrabold text-pptx-ink">
                      {sub.title}
                    </div>

                    {/* Visual per-item status boxes (Upgrading PPTX tap-to-count boxes) */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {items.map((item, idx) => {
                        const rec = answers[item.id];
                        return (
                          <span
                            key={item.id}
                            title={`${item.title}: ${
                              !rec
                                ? 'Not answered'
                                : rec.isCorrect
                                  ? 'Correct (1st try)'
                                  : 'Missed (1st try)'
                            }`}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono-tech text-[11px] font-extrabold ${
                              !rec
                                ? 'border border-dashed border-slate-300 bg-slate-50 text-slate-400'
                                : rec.isCorrect
                                  ? 'bg-kkm-green text-white'
                                  : 'bg-kkm-red text-white'
                            }`}
                          >
                            {idx + 1}
                          </span>
                        );
                      })}
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-pptx-surface-muted">
                      <div
                        className={`h-full rounded-full ${
                          sub.percentage >= 85
                            ? 'bg-kkm-green'
                            : sub.percentage >= 60
                              ? 'bg-kkm-amber'
                              : 'bg-kkm-red'
                        }`}
                        style={{ width: `${sub.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mistake Revision Checklist + Retry Mistakes Only Button */}
          <div className="rounded-2xl border border-pptx-surface-border bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-pptx-navy">
                  Mistake Revision Checklist
                </h2>
                <p className="text-xs text-pptx-ink-muted">
                  {mistakes.length === 0
                    ? 'Zero mistakes — flawless inspection!'
                    : `Review all ${mistakes.length} missed rule(s) or re-attempt them right now.`}
                </p>
              </div>

              {mistakes.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setRetryModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-kkm-amber px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-kkm-amber-dark"
                >
                  <RotateCcw className="h-4 w-4" />
                  Retry Mistakes Only ({mistakes.length})
                </button>
              )}
            </div>

            {mistakes.length === 0 ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-green-200 bg-kkm-green-soft p-4 text-sm font-bold text-kkm-green-dark">
                <Sparkles className="h-5 w-5 shrink-0" />
                Every single KKM sanitation checkpoint was answered accurately on
                your first try!
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {mistakes.map((m) => {
                  const masteredOnRetry = Boolean(retriedSolvedIds[m.id]);
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-pptx-surface-border bg-pptx-surface/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {masteredOnRetry ? (
                            <CheckCircle2 className="h-4 w-4 text-kkm-teal" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-kkm-red" />
                          )}
                          <span className="text-sm font-extrabold text-pptx-navy">
                            Level {m.level} · {m.itemTitle}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-white px-2 py-0.5 font-mono-tech text-[10px] font-bold text-pptx-ink-muted ring-1 ring-pptx-surface-border">
                            Subtopic {m.subtopic}
                          </span>
                          {masteredOnRetry && (
                            <span className="rounded-md bg-kkm-teal-soft px-2 py-0.5 text-[10px] font-extrabold text-kkm-teal-dark">
                              Mastered on Retry ✓
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                        <div className="flex items-start gap-1.5 text-kkm-red-dark">
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>
                            <strong>1st try:</strong> {m.userChoice}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 text-kkm-green-dark">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>
                            <strong>Correct rule:</strong> {m.correctChoice}
                          </span>
                        </div>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-pptx-ink">
                        <GlossaryText text={m.explanation} />
                      </p>
                      <div className="mt-1 text-[11px] font-semibold text-pptx-ink-muted">
                        {m.kssmReference}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pptx-surface-border pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setActiveOverlay('handbook');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-4 py-2.5 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
              >
                <BookOpen className="h-4 w-4 text-kkm-teal" />
                Revise with Handbook
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setActiveOverlay('credits');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-4 py-2.5 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
              >
                <GraduationCap className="h-4 w-4 text-kkm-teal" />
                Credits &amp; References
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  resetMission('hub');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-kkm-red-soft px-4 py-2.5 text-xs font-bold text-kkm-red-dark hover:bg-red-100"
              >
                <RotateCcw className="h-4 w-4" />
                Start New Mission
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setStage('certificate');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-pptx-navy px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-pptx-navy-mid"
            >
              <Award className="h-4 w-4 text-amber-300" />
              Open Young Inspector Certificate
            </button>
          </div>
        </div>
      </div>

      {retryModalOpen && (
        <RetryMistakesModal
          mistakes={mistakes}
          onClose={() => setRetryModalOpen(false)}
        />
      )}
    </div>
  );
}
