import {
  ArrowRight,
  BookOpen,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { playClickSound, playIntroSound } from '../utils/sound';

export function CoverScreen() {
  const answersCount = Object.keys(useGameStore((s) => s.answers)).length;
  const setStage = useGameStore((s) => s.setStage);
  const setActiveOverlay = useGameStore((s) => s.setActiveOverlay);

  const handleStart = () => {
    playIntroSound();
    setStage('hub');
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-pptx-navy text-white">
      {/* Subtle PPTX geometric accents */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-kkm-teal/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl" />

      {/* Top Tag Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6">
        <div className="inline-flex items-center gap-2.5 rounded-full bg-pptx-navy-mid px-4 py-1.5 text-xs font-bold text-kkm-teal-mint ring-1 ring-white/15">
          <img
            src="./assets/icons/brand-shield.png"
            alt="Health Inspector Shield"
            className="h-4 w-4 object-contain"
          />
          <span>Home Science (SRT) Form 5 · Chapter 2</span>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            setActiveOverlay('credits');
          }}
          className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-blue-100 transition hover:bg-white/20"
        >
          About · MBC10103
        </button>
      </div>

      {/* Main Cover Hero (Matching PPTX Slide 1) */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-kkm-teal/25 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-kkm-teal-mint ring-1 ring-kkm-teal-mint/30">
            <Sparkles className="h-3.5 w-3.5" />
            SRT Sanitation Mission
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Kitchen <span className="text-kkm-teal-mint">Inspector</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
            Play as a <strong className="text-white">Young Health Inspector</strong>{' '}
            and audit a commercial kitchen against KKM food hygiene standards —
            across staff checkpoints, 4 kitchen sanitation zones, and cold-chain
            storage.
          </p>

          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200/90">
            Chapter 2: Sanitation in Food Preparation and Storage · Subtopics
            2.1, 2.2 &amp; 2.3
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-kkm-teal px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-black/25 transition hover:bg-kkm-teal-light hover:text-pptx-navy"
            >
              {answersCount > 0 ? 'Continue Mission' : 'Start Mission'}
              <ArrowRight className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setActiveOverlay('settings');
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-4 text-sm font-bold text-white transition hover:bg-white/20"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Mission Setup
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setActiveOverlay('handbook');
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-pptx-navy-mid/70 px-5 py-4 text-sm font-bold text-blue-100 transition hover:bg-pptx-navy-mid"
            >
              <BookOpen className="h-4 w-4" />
              Handbook
            </button>
          </div>
        </div>

        {/* Mascot Showcase Card */}
        <div className="flex justify-center lg:col-span-5">
          <div className="relative w-full max-w-sm rounded-3xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-sm shadow-2xl">
            <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-3xl bg-white p-4 shadow-inner">
              <img
                src="./assets/mascot/welcome.png"
                alt="Young Health Inspector Mascot"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-pptx-navy/70 px-2 py-2.5 ring-1 ring-white/10">
                <div className="font-mono-tech text-lg font-extrabold text-kkm-teal-mint">
                  3
                </div>
                <div className="text-[11px] font-semibold text-blue-100">
                  Levels
                </div>
              </div>
              <div className="rounded-xl bg-pptx-navy/70 px-2 py-2.5 ring-1 ring-white/10">
                <div className="font-mono-tech text-lg font-extrabold text-kkm-teal-mint">
                  20
                </div>
                <div className="text-[11px] font-semibold text-blue-100">
                  Checks
                </div>
              </div>
              <div className="rounded-xl bg-pptx-navy/70 px-2 py-2.5 ring-1 ring-white/10">
                <div className="font-mono-tech text-lg font-extrabold text-amber-300">
                  A–C
                </div>
                <div className="text-[11px] font-semibold text-blue-100">
                  Certificate
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="relative z-10 border-t border-white/10 bg-pptx-navy-mid/40 px-5 py-3.5 text-center text-xs text-blue-200/80">
        Interactive Web Edition · MBC10103 Information Technology &amp; Multimedia
        Application (UTHM) · Student project not affiliated with KKM
      </div>
    </div>
  );
}
