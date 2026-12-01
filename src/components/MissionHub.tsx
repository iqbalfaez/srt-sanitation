import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  Play,
  ScanSearch,
  SlidersHorizontal,
  ThermometerSnowflake,
  UserCheck,
} from 'lucide-react';
import {
  level1Staff,
  level2KitchenHotspots,
  level3StorageItems,
  TOTAL_GAME_ITEMS,
} from '../data/syllabusContent';
import { useGameStore } from '../store/useGameStore';
import { playClickSound } from '../utils/sound';
import { MascotBanner } from './ui/MascotBanner';

export function MissionHub() {
  const playerName = useGameStore((s) => s.playerName);
  const gameMode = useGameStore((s) => s.gameMode);
  const answers = useGameStore((s) => s.answers);
  const setStage = useGameStore((s) => s.setStage);
  const setActiveOverlay = useGameStore((s) => s.setActiveOverlay);

  const l1Done = level1Staff.filter((s) => Boolean(answers[s.id])).length;
  const l2Done = level2KitchenHotspots.filter((h) => Boolean(answers[h.id])).length;
  const l3Done = level3StorageItems.filter((i) => Boolean(answers[i.id])).length;
  const totalDone = l1Done + l2Done + l3Done;

  const nextRecommendedStage =
    l1Done < level1Staff.length
      ? 'level1'
      : l2Done < level2KitchenHotspots.length
        ? 'level2'
        : l3Done < level3StorageItems.length
          ? 'level3'
          : 'report';

  const welcomeMessage =
    totalDone === 0
      ? `Welcome${playerName ? `, Inspector ${playerName}` : ', Inspector'}! Ready for your first commercial kitchen audit?`
      : totalDone < TOTAL_GAME_ITEMS
        ? `Welcome back${playerName ? `, Inspector ${playerName}` : ''}! You have completed ${totalDone} of ${TOTAL_GAME_ITEMS} checks. Pick any level or continue where you left off.`
        : `All ${TOTAL_GAME_ITEMS} checkpoints audited! Open your Inspection Report to see your official Grade and print your Certificate.`;

  const levelCards = [
    {
      stage: 'level1' as const,
      levelNum: 1,
      subtopic: '2.2',
      title: 'Level 1: Staff Checkpoint',
      desc: 'Check attire, hygiene, SLPM and typhoid cards of 6 food handlers.',
      done: l1Done,
      total: level1Staff.length,
      icon: UserCheck,
      accent: 'bg-pptx-navy text-white',
    },
    {
      stage: 'level2' as const,
      levelNum: 2,
      subtopic: '2.1',
      title: 'Level 2: Kitchen Audit',
      desc: 'Scan 8 checkpoints across 4 commercial kitchen sanitation zones.',
      done: l2Done,
      total: level2KitchenHotspots.length,
      icon: ScanSearch,
      accent: 'bg-kkm-teal text-white',
    },
    {
      stage: 'level3' as const,
      levelNum: 3,
      subtopic: '2.3',
      title: 'Level 3: Cold Chain',
      desc: 'Audit the chiller, deep freezer, dry store, shelf order and FIFO.',
      done: l3Done,
      total: level3StorageItems.length,
      icon: ThermometerSnowflake,
      accent: 'bg-kkm-amber text-white',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-6 sm:px-5 animate-fade-in-up">
      {/* Main Mission Briefing Hero Card (Matching PPTX Slide 2) */}
      <div className="rounded-3xl border border-pptx-surface-border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-extrabold uppercase tracking-widest text-kkm-teal-dark">
              Chapter 2: Sanitation in Food Preparation and Storage
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold text-pptx-navy sm:text-3xl">
              Inspect a food premises to KKM standards
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-pptx-ink-muted sm:text-base">
              You are a <strong className="text-pptx-navy">Young Health Inspector</strong>.
              Audit a commercial kitchen in 3 inspection levels: spot hygiene
              violations, verify the cold chain, and earn your{' '}
              <strong className="text-kkm-teal-dark">Young Inspector Certificate</strong>!
            </p>
          </div>

          {/* Active Mode & Progress Pill */}
          <div className="flex flex-col items-end gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pptx-surface-border bg-pptx-surface px-3.5 py-1.5 text-xs font-bold text-pptx-navy">
              Mode:{' '}
              <span className="text-kkm-teal-dark">
                {gameMode === 'timed' ? 'Timed Mission (120s)' : 'Practice (Untimed)'}
              </span>
            </span>
            <span className="font-mono-tech text-xs font-bold text-pptx-ink-muted">
              Overall Progress: {totalDone} / {TOTAL_GAME_ITEMS} checks
            </span>
          </div>
        </div>

        {/* Mascot Welcome Speech Bubble */}
        <div className="mt-5">
          <MascotBanner
            mood="welcome"
            tone="teal"
            clipId="hub-welcome"
            autoSpeak
            message={welcomeMessage}
          />
        </div>

        {/* Grade Scale Strip (Exact PPTX Slide 2 pills) */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-green-200 bg-kkm-green-soft px-4 py-3">
            <div className="font-mono-tech text-xs font-extrabold text-kkm-green-dark">
              GRADE A · ≥ 85%
            </div>
            <div className="mt-0.5 text-xs font-semibold text-pptx-ink">
              Excellent inspector, 5-star premises
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-kkm-amber-soft px-4 py-3">
            <div className="font-mono-tech text-xs font-extrabold text-kkm-amber-dark">
              GRADE B · 60–84%
            </div>
            <div className="mt-0.5 text-xs font-semibold text-pptx-ink">
              Pass with improvement warning
            </div>
          </div>
          <div className="rounded-xl border border-red-200 bg-kkm-red-soft px-4 py-3">
            <div className="font-mono-tech text-xs font-extrabold text-kkm-red-dark">
              GRADE C · &lt; 60%
            </div>
            <div className="mt-0.5 text-xs font-semibold text-pptx-ink">
              Fail: premises closed (Section 11)
            </div>
          </div>
        </div>
      </div>

      {/* 3 Level Cards (Exact PPTX Slide 2 Structure) */}
      <div className="grid gap-4 md:grid-cols-3">
        {levelCards.map((card) => {
          const Icon = card.icon;
          const isComplete = card.done === card.total;
          return (
            <button
              key={card.stage}
              type="button"
              onClick={() => {
                playClickSound();
                setStage(card.stage);
              }}
              className="group flex flex-col justify-between rounded-2xl border border-pptx-surface-border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-kkm-teal hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-pptx-surface px-2 py-0.5 font-mono-tech text-xs font-extrabold text-pptx-navy ring-1 ring-pptx-surface-border">
                      Subtopic {card.subtopic}
                    </span>
                    {isComplete && (
                      <CheckCircle2 className="h-5 w-5 text-kkm-green" />
                    )}
                  </div>
                </div>

                <h2 className="mt-4 text-base font-extrabold text-pptx-navy group-hover:text-kkm-teal-dark">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-pptx-ink-muted">
                  {card.desc}
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-pptx-surface-border pt-3.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-pptx-ink-muted">
                    {isComplete
                      ? 'Completed'
                      : card.done > 0
                        ? 'In progress'
                        : 'Not started'}
                  </span>
                  <span className="font-mono-tech text-pptx-navy">
                    {card.done} / {card.total}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-pptx-surface-muted">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isComplete ? 'bg-kkm-green' : 'bg-kkm-teal'
                    }`}
                    style={{
                      width: `${Math.round((card.done / card.total) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Primary & Quick Action Bar (Matches PPTX Slide 2 buttons) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setStage(nextRecommendedStage);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-kkm-teal px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-kkm-teal-dark"
          >
            <Play className="h-4 w-4 fill-current" />
            {totalDone === 0
              ? 'Start Mission'
              : totalDone < TOTAL_GAME_ITEMS
                ? 'Resume Mission'
                : 'View Inspection Report'}
            <ArrowRight className="h-4 w-4" />
          </button>

          {totalDone > 0 && nextRecommendedStage !== 'report' && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setStage('report');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-navy/20 bg-pptx-navy-soft px-4 py-3 text-xs font-extrabold text-pptx-navy hover:bg-pptx-navy hover:text-white transition"
            >
              <ClipboardCheck className="h-4 w-4" />
              Inspection Report
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setActiveOverlay('handbook');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
          >
            <BookOpen className="h-4 w-4 text-kkm-teal" />
            Inspector&apos;s Handbook
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setActiveOverlay('help');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
          >
            <HelpCircle className="h-4 w-4 text-kkm-teal" />
            How to Play
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setActiveOverlay('settings');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
          >
            <SlidersHorizontal className="h-4 w-4 text-kkm-teal" />
            Mission Setup
          </button>

          {totalDone === TOTAL_GAME_ITEMS && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setStage('certificate');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-kkm-amber px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-kkm-amber-dark"
            >
              <Award className="h-4 w-4" />
              Certificate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
