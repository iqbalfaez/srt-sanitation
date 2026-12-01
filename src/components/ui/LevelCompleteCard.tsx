import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, Home, Sparkles } from 'lucide-react';
import { LEVEL_COMPLETE_RULES } from '../../data/glossaryAndRules';
import type { LevelSummary } from '../../types/game';
import { playClickSound, playVictoryFanfare } from '../../utils/sound';
import { MascotBanner } from './MascotBanner';

interface LevelCompleteCardProps {
  summary: LevelSummary;
  onMenu: () => void;
  onContinue: () => void;
}

const LEVEL_HEADINGS: Record<1 | 2 | 3, { eyebrow: string; nextLabel: string }> =
  {
    1: {
      eyebrow: 'FOOD HANDLER CHECKPOINT',
      nextLabel: 'Go to Level 2',
    },
    2: {
      eyebrow: 'COMMERCIAL KITCHEN AUDIT',
      nextLabel: 'Go to Level 3',
    },
    3: {
      eyebrow: 'COLD CHAIN AND STORAGE AUDIT',
      nextLabel: 'See my report',
    },
  };

export function LevelCompleteCard({
  summary,
  onMenu,
  onContinue,
}: LevelCompleteCardProps) {
  useEffect(() => {
    playVictoryFanfare();
  }, []);

  const meta = LEVEL_HEADINGS[summary.level];
  const rules = LEVEL_COMPLETE_RULES[summary.level];
  const accuracy =
    summary.totalCount > 0
      ? Math.round((summary.correctCount / summary.totalCount) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-4xl px-3 py-6 sm:px-5 animate-fade-in-up">
      <div className="overflow-hidden rounded-3xl border border-pptx-surface-border bg-white shadow-lg">
        {/* Navy Header matching PPTX Slides 28, 55, 76 */}
        <div className="bg-pptx-navy px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-kkm-teal-mint">
                {meta.eyebrow}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Level {summary.level} complete!
              </h1>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-pptx-navy-mid px-4 py-2.5 ring-1 ring-white/15">
              <Sparkles className="h-5 w-5 text-amber-300" />
              <div className="text-right">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  First-Try Accuracy
                </div>
                <div className="font-mono-tech text-lg font-extrabold text-white">
                  {summary.correctCount} / {summary.totalCount} ({accuracy}%)
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <MascotBanner
            mood="happy"
            tone="green"
            clipId={`l${summary.level}-complete`}
            autoSpeak
            message={`Awesome inspection work! You scored ${summary.correctCount} out of ${summary.totalCount} on your first try — recorded automatically toward your official grade.`}
          />

          <div className="grid gap-4 md:grid-cols-3">
            {/* Remember these rules (exact PPTX feature) */}
            <div className="rounded-2xl border border-pptx-surface-border bg-pptx-surface p-5 md:col-span-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-teal-dark">
                Remember these rules
              </div>
              <ul className="mt-3 space-y-2.5 text-sm text-pptx-ink">
                {rules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-kkm-green" />
                    <span className="leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Automatic Score Check box (Upgrading PPTX manual blank line) */}
            <div className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-pptx-navy-soft/70 p-5">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
                  Score Check (Auto-Saved)
                </div>
                <div className="mt-2 font-mono-tech text-3xl font-extrabold text-pptx-navy">
                  {summary.correctCount} / {summary.totalCount}
                </div>
                <p className="mt-1 text-xs text-pptx-ink-muted">
                  First-try answers are already logged for your final Inspection
                  Report and Grade.
                </p>
              </div>
              {summary.timeBonus > 0 && (
                <div className="mt-3 rounded-xl bg-white px-3 py-2 text-xs font-bold text-kkm-teal-dark ring-1 ring-kkm-teal/20">
                  Timed Speed Bonus: +{summary.timeBonus} pts
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pptx-surface-border pt-4">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onMenu();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-pptx-surface-border bg-white px-4 py-2.5 text-sm font-bold text-pptx-ink hover:bg-pptx-surface"
            >
              <Home className="h-4 w-4" />
              Menu
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                onContinue();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-kkm-teal px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-kkm-teal-dark"
            >
              {meta.nextLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
