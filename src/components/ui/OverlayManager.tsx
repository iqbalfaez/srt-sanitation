import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Info,
  Languages,
  Layers,
  LogOut,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Thermometer,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../../data/glossaryAndRules';
import { useGameStore } from '../../store/useGameStore';
import type { GameMode, SubtopicCode } from '../../types/game';
import { playClickSound } from '../../utils/sound';
import {
  getNaturalBrowserVoices,
  isSpeechSupported,
  speakText,
  stopSpeaking,
  type VoiceOption,
  type VoiceProfile,
} from '../../utils/speech';

export function OverlayManager() {
  const activeOverlay = useGameStore((s) => s.activeOverlay);
  const setActiveOverlay = useGameStore((s) => s.setActiveOverlay);

  useEffect(() => {
    if (!activeOverlay) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveOverlay(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOverlay, setActiveOverlay]);

  if (!activeOverlay) return null;

  const close = () => {
    playClickSound();
    setActiveOverlay(null);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-pptx-navy/60 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={close}
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-pptx-surface-border bg-white shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {activeOverlay === 'handbook' && <HandbookView onClose={close} />}
        {activeOverlay === 'glossary' && <GlossaryView onClose={close} />}
        {activeOverlay === 'help' && (
          <HelpView
            onClose={close}
            onOpenDesign={() => {
              playClickSound();
              setActiveOverlay('design');
            }}
          />
        )}
        {activeOverlay === 'design' && (
          <DesignView
            onBack={() => {
              playClickSound();
              setActiveOverlay('help');
            }}
            onOpenCredits={() => {
              playClickSound();
              setActiveOverlay('credits');
            }}
            onClose={close}
          />
        )}
        {activeOverlay === 'credits' && (
          <CreditsView
            onBack={() => {
              playClickSound();
              setActiveOverlay('design');
            }}
            onClose={close}
          />
        )}
        {activeOverlay === 'settings' && <SettingsView onClose={close} />}
        {activeOverlay === 'exit' && <ExitConfirmView onClose={close} />}
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. TABBED INSPECTOR'S HANDBOOK (PPTX Slide 4)
 * ========================================================================== */
function HandbookView({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<SubtopicCode>('2.2');

  return (
    <div>
      <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kkm-teal">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
              Inspector&apos;s Handbook
            </div>
            <h2 className="text-lg font-extrabold">KKM Sanitation Rules</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          aria-label="Close Handbook"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Subtopic Tabs (Exact PPTX Order: 2.2, 2.1, 2.3) */}
      <div className="flex flex-wrap gap-2 border-b border-pptx-surface-border bg-pptx-surface px-5 py-3">
        {(
          [
            { id: '2.2', label: '2.2 Food handlers', icon: UserCheck },
            { id: '2.1', label: '2.1 Kitchen hygiene', icon: Sparkles },
            { id: '2.3', label: '2.3 Storage & FIFO', icon: Thermometer },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playClickSound();
                setTab(item.id);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                active
                  ? 'bg-pptx-navy text-white shadow-sm'
                  : 'border border-pptx-surface-border bg-white text-pptx-ink hover:bg-pptx-surface-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {tab === '2.2' && (
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-pptx-navy">
              2.2 Food Handler Ethics &amp; Attire (Food Hygiene Regulations 2009)
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4">
                <span className="inline-block rounded-md bg-pptx-navy px-2 py-0.5 font-mono-tech text-[11px] font-bold text-white">
                  Regulations 30 &amp; 31
                </span>
                <p className="mt-2 text-sm leading-relaxed text-pptx-ink">
                  Must attend the <strong>Food Handler Training Course (SLPM)</strong>{' '}
                  and hold a valid <strong>typhoid vaccination</strong> (renewed
                  every 3 years) to prevent <em>Salmonella Typhi</em>.
                </p>
              </div>
              <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4">
                <span className="inline-block rounded-md bg-kkm-teal px-2 py-0.5 font-mono-tech text-[11px] font-bold text-white">
                  Regulation 32 · Attire
                </span>
                <p className="mt-2 text-sm leading-relaxed text-pptx-ink">
                  Wear a <strong>clean, light-coloured apron</strong>, proper{' '}
                  <strong>head cover (hairnet)</strong>, and{' '}
                  <strong>closed, non-slip shoes</strong>. Open slippers are strictly
                  prohibited.
                </p>
              </div>
              <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4">
                <span className="inline-block rounded-md bg-kkm-amber px-2 py-0.5 font-mono-tech text-[11px] font-bold text-white">
                  Regulation 33 · Hygiene
                </span>
                <p className="mt-2 text-sm leading-relaxed text-pptx-ink">
                  Short, unpainted nails; <strong>no jewellery</strong> (rings,
                  bangles, watches); cover small wounds with a{' '}
                  <strong>bright waterproof plaster</strong> and clean glove; taste
                  using the <strong>two-spoon method</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === '2.1' && (
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-pptx-navy">
              2.1 Kitchen Hygiene — 4 Commercial Sanitation Zones
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-blue-200 bg-pptx-navy-soft/50 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
                  1. Washing Zone
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-pptx-ink">
                  Clean the <strong>grease trap</strong> regularly. Keep a{' '}
                  <strong>dedicated handwash sink</strong> separate from the
                  raw-food washing sink, stocked with liquid soap and disposable
                  paper towels.
                </p>
              </div>
              <div className="rounded-xl border border-teal-200 bg-kkm-teal-soft p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-teal-dark">
                  2. Preparation Zone
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-pptx-ink">
                  Keep <strong>raw and ready-to-eat food apart</strong> to stop
                  cross-contamination. Use <strong>colour-coded cutting boards</strong>{' '}
                  and discard cracked or mouldy wooden boards.
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-kkm-amber-soft p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-amber-dark">
                  3. Cooking Zone
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-pptx-ink">
                  Degrease the <strong>exhaust hood</strong> so oil never drips into
                  food. Air-dry clean utensils and store them inverted at least{' '}
                  <strong>15 cm off the floor</strong>.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  4. Waste Zone
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-pptx-ink">
                  Bins must have a <strong>tight-fitting lid</strong> and{' '}
                  <strong>foot pedal</strong>, be lined with a plastic bag, and be
                  emptied before overflowing to prevent flies and rodents.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === '2.3' && (
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-pptx-navy">
              2.3 Food Storage, Cold-Chain Temperatures &amp; FIFO
            </h3>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-center">
                <div className="text-xs font-bold uppercase text-pptx-navy">
                  Chiller
                </div>
                <div className="mt-1 font-mono-tech text-xl font-extrabold text-kkm-blue">
                  0°C to 4°C
                </div>
              </div>
              <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-3.5 text-center">
                <div className="text-xs font-bold uppercase text-cyan-900">
                  Deep Freezer
                </div>
                <div className="mt-1 font-mono-tech text-xl font-extrabold text-cyan-800">
                  ≤ −18°C
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-kkm-amber-soft p-3.5 text-center">
                <div className="text-xs font-bold uppercase text-kkm-amber-dark">
                  Dry Store
                </div>
                <div className="mt-1 font-mono-tech text-xl font-extrabold text-kkm-amber-dark">
                  10°C to 21°C
                </div>
              </div>
            </div>

            <div className="rounded-xl border-2 border-kkm-red/30 bg-kkm-red-soft px-4 py-3 text-sm font-bold text-kkm-red-dark">
              Temperature Danger Zone (5°C to 60°C): Bacteria multiply rapidly in
              this range!
            </div>

            <ul className="space-y-2 text-sm text-pptx-ink">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-kkm-teal" />
                <span>
                  <strong>Fridge Shelf Order:</strong> Cooked &amp; ready-to-eat food
                  on the <strong>top shelf</strong>; tightly covered raw meat &amp;
                  poultry on the <strong>bottom shelf</strong> (prevents dripping).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-kkm-teal" />
                <span>
                  <strong>FIFO (First In, First Out):</strong> Rotate older stock to
                  the front so it is used before newly delivered stock.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-kkm-teal" />
                <span>
                  <strong>Dry Store Rules:</strong> Store cartons at least{' '}
                  <strong>15 cm off the floor</strong>; seize dented, swollen, or
                  rusty cans (<em>Clostridium botulinum</em> risk).
                </span>
              </li>
            </ul>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-pptx-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-pptx-navy-mid"
          >
            Back to Inspection
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. SEARCHABLE & FILTERABLE EN-BM GLOSSARY (PPTX Slide 5 + UDL upgrade)
 * ========================================================================== */
function GlossaryView({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | '2.1' | '2.2' | '2.3' | 'UI'>(
    'ALL'
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (filter !== 'ALL' && entry.category !== filter) return false;
      if (!q) return true;
      return (
        entry.english.toLowerCase().includes(q) ||
        entry.malay.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kkm-teal">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
              English &amp; Bahasa Melayu
            </div>
            <h2 className="text-lg font-extrabold">Glossary: Game &amp; SRT Terms</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          aria-label="Close Glossary"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-pptx-surface-border bg-pptx-surface px-5 py-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pptx-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or Bahasa Melayu term (e.g. FIFO, tifoid, gris)..."
              className="w-full rounded-xl border border-pptx-surface-border bg-white py-2 pl-9 pr-3 text-sm text-pptx-ink focus:border-kkm-teal focus:outline-none focus:ring-2 focus:ring-kkm-teal/20"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['ALL', '2.1', '2.2', '2.3', 'UI'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  playClickSound();
                  setFilter(cat);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  filter === cat
                    ? 'bg-pptx-navy text-white'
                    : 'border border-pptx-surface-border bg-white text-pptx-ink-muted hover:text-pptx-navy'
                }`}
              >
                {cat === 'ALL' ? 'All (20)' : cat === 'UI' ? 'Game UI' : `Subtopic ${cat}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-pptx-surface-border py-10 text-center text-sm text-pptx-ink-muted">
            No glossary terms match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {filtered.map((entry) => (
              <div
                key={entry.english}
                className="rounded-xl border border-pptx-surface-border bg-pptx-surface/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-pptx-navy">
                      {entry.english}
                    </div>
                    <div className="text-xs font-bold text-kkm-teal-dark">
                      BM: {entry.malay}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-white px-2 py-0.5 font-mono-tech text-[10px] font-bold text-pptx-ink-muted ring-1 ring-pptx-surface-border">
                    {entry.category}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-pptx-ink-muted">
                  {entry.definition}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-xs text-pptx-ink-muted">
          <span>
            Tip: Dotted <span className="border-b-2 border-dotted border-kkm-teal font-semibold text-kkm-teal-dark">teal terms</span> inside questions can be hovered or tapped for instant definitions.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-pptx-navy px-4 py-2 text-xs font-bold text-white hover:bg-pptx-navy-mid"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. HELP / HOW TO PLAY (PPTX Slide 3)
 * ========================================================================== */
function HelpView({
  onClose,
  onOpenDesign,
}: {
  onClose: () => void;
  onOpenDesign: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kkm-teal">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
              Need a Hand?
            </div>
            <h2 className="text-lg font-extrabold">How to Play</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          aria-label="Close Help"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              step: '1',
              title: 'Read the evidence',
              body: 'Inspect the Food Handler Card, the commercial kitchen checkpoint, or the cold-chain storage label and shelf cutaway.',
            },
            {
              step: '2',
              title: 'Make a decision',
              body: 'Approve or reject staff, answer kitchen checkpoint scenarios, or keep/seize stored food items.',
            },
            {
              step: '3',
              title: 'Pick the main violation',
              body: 'Rejecting a staff member or seizing unsafe food? Choose the primary KKM rule (A, B, or C) that was broken.',
            },
            {
              step: '4',
              title: 'Learn from feedback',
              body: 'Read the explanation with KKM references. Got it wrong? Click Try again to practise — your first-try accuracy is tracked automatically for your official grade!',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-3 rounded-xl border border-pptx-surface-border bg-pptx-surface p-4"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pptx-navy font-mono-tech text-sm font-extrabold text-white">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-pptx-navy">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-pptx-ink-muted">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-pptx-surface-border bg-white p-3">
            <BookOpen className="h-4 w-4 text-kkm-teal" />
            <div className="mt-1.5 text-xs font-extrabold text-pptx-navy">
              Handbook
            </div>
            <p className="mt-0.5 text-[11px] text-pptx-ink-muted">
              KKM rules for every subtopic, one click away at the top.
            </p>
          </div>
          <div className="rounded-xl border border-pptx-surface-border bg-white p-3">
            <Languages className="h-4 w-4 text-kkm-teal" />
            <div className="mt-1.5 text-xs font-extrabold text-pptx-navy">
              Glossary
            </div>
            <p className="mt-0.5 text-[11px] text-pptx-ink-muted">
              20 English–Bahasa Melayu terms + inline dotted tooltips.
            </p>
          </div>
          <div className="rounded-xl border border-pptx-surface-border bg-white p-3">
            <AudioLines className="h-4 w-4 text-kkm-teal" />
            <div className="mt-1.5 text-xs font-extrabold text-pptx-navy">
              Read Aloud
            </div>
            <p className="mt-0.5 text-[11px] text-pptx-ink-muted">
              Toggle voice narration in the top bar or click Listen on any mascot card.
            </p>
          </div>
          <div className="rounded-xl border border-pptx-surface-border bg-white p-3">
            <Award className="h-4 w-4 text-kkm-teal" />
            <div className="mt-1.5 text-xs font-extrabold text-pptx-navy">
              Auto Grade
            </div>
            <p className="mt-0.5 text-[11px] text-pptx-ink-muted">
              Your 20 first-try answers compute Grade A, B, or C automatically.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pptx-surface-border pt-4">
          <button
            type="button"
            onClick={onOpenDesign}
            className="inline-flex items-center gap-2 rounded-xl border border-kkm-teal/40 bg-kkm-teal-soft px-4 py-2 text-xs font-extrabold text-kkm-teal-dark hover:bg-kkm-teal hover:text-white transition"
          >
            <Info className="h-4 w-4" />
            About the Design (Why It Works)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-pptx-navy px-5 py-2 text-xs font-bold text-white hover:bg-pptx-navy-mid"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ABOUT THE DESIGN — WHY IT WORKS (PPTX Slide 7)
 * ========================================================================== */
function DesignView({
  onBack,
  onOpenCredits,
  onClose,
}: {
  onBack: () => void;
  onOpenCredits: () => void;
  onClose: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kkm-teal">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
              Why It Works
            </div>
            <h2 className="text-lg font-extrabold">Designed for Learning</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-blue-200 bg-pptx-navy-soft/50 p-4">
            <h3 className="text-sm font-extrabold text-pptx-navy">
              Nielsen&apos;s Usability Heuristics
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-pptx-ink">
              <li>
                <strong>Status:</strong> Persistent level chip, live pin states &amp; progress bar.
              </li>
              <li>
                <strong>Control:</strong> Menu, Back, Skip (with review guard) &amp; Save/Resume everywhere.
              </li>
              <li>
                <strong>Consistency:</strong> Uniform decision card layout across all 20 checkpoints.
              </li>
              <li>
                <strong>Error Prevention:</strong> Exit confirmation protects saved progress.
              </li>
              <li>
                <strong>Recovery:</strong> Mascot feedback with Try again &amp; Retry Mistakes mode.
              </li>
              <li>
                <strong>Help:</strong> Handbook, Glossary &amp; Help accessible on every screen.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-kkm-teal-soft p-4">
            <h3 className="text-sm font-extrabold text-kkm-teal-dark">
              Universal Design for Learning (UDL)
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-pptx-ink">
              <li>
                <strong>Representation:</strong> Cards, kitchen map, shelf cutaways, icons &amp; voice narration.
              </li>
              <li>
                <strong>Language:</strong> Searchable English–BM glossary plus inline hover tooltips.
              </li>
              <li>
                <strong>Readable:</strong> Large high-contrast text, keyboard shortcuts (`1/2/3`, `Esc`) &amp; alt text.
              </li>
              <li>
                <strong>Action:</strong> Decide, investigate, verify temperature gauges &amp; review mistakes.
              </li>
              <li>
                <strong>Engagement:</strong> Authentic role-play as a Young Health Inspector.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-kkm-amber-soft p-4">
            <h3 className="text-sm font-extrabold text-kkm-amber-dark">
              Mayer&apos;s Multimedia Principles
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-pptx-ink">
              <li>
                <strong>Segmenting:</strong> One staff member, checkpoint, or storage item per screen.
              </li>
              <li>
                <strong>Signalling:</strong> Key rules, temperatures &amp; violations highlighted visually.
              </li>
              <li>
                <strong>Contiguity:</strong> Pins placed directly on the 4-zone kitchen floor plan; shelf cutaways beside labels.
              </li>
              <li>
                <strong>Modality:</strong> Toggleable Web Speech voice narration explains visuals aloud.
              </li>
              <li>
                <strong>Coherence &amp; Personalisation:</strong> Clean uncluttered layout with a friendly mascot coach.
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-pptx-surface-border pt-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border px-4 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Help
          </button>

          <button
            type="button"
            onClick={onOpenCredits}
            className="inline-flex items-center gap-1.5 rounded-xl bg-pptx-navy px-4 py-2 text-xs font-bold text-white hover:bg-pptx-navy-mid"
          >
            <GraduationCap className="h-4 w-4" />
            Credits &amp; References
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CREDITS & REFERENCES (PPTX Slide 79 — WITHOUT group member placeholders)
 * ========================================================================== */
function CreditsView({
  onBack,
  onClose,
}: {
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kkm-teal">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
              About This Application
            </div>
            <h2 className="text-lg font-extrabold">Credits &amp; References</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          aria-label="Close Credits"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-teal-dark">
              Course
            </div>
            <p className="mt-1.5 text-sm font-extrabold text-pptx-navy">
              MBC10103 Information Technology and Multimedia Application
            </p>
            <p className="mt-1 text-xs text-pptx-ink-muted">
              Faculty of Technical and Vocational Education, Universiti Tun Hussein
              Onn Malaysia (UTHM) · Sem 1 2026/2027
            </p>
          </div>

          <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-kkm-teal-dark">
              Media &amp; Assets
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-pptx-ink-muted">
              <li>
                Mascot expressions, staff illustrations &amp; audio chimes from the
                Kitchen Inspector multimedia prototype.
              </li>
              <li>
                UI Icons: Lucide Icons (ISC) &amp; prototype reference icons.
              </li>
              <li>
                Expressive Neural AI Voice Narration (Emma, Sonia &amp; Ryan with mood-matched SSML prosody) + Web Speech API fallback.
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-pptx-surface-border bg-white p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-pptx-navy">
            Curriculum &amp; Regulatory References
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-pptx-ink">
            <li>
              • <strong>KSSM Home Science (Sains Rumah Tangga) Form 5</strong>,
              Chapter 2: Sanitation in Food Preparation and Storage (Ministry of
              Education Malaysia).
            </li>
            <li>
              • <strong>Food Hygiene Regulations 2009</strong> (Regulations 30, 31,
              32 &amp; 33) &amp; <strong>Food Act 1983</strong> (Section 11),
              Ministry of Health Malaysia.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-amber-200 bg-kkm-amber-soft px-4 py-3 text-xs font-semibold text-kkm-amber-dark">
          Academic Disclaimer: This interactive web game is an educational student
          project for MBC10103 (UTHM) and is not officially affiliated with the
          Ministry of Health Malaysia (KKM).
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border px-4 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Design
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-pptx-navy px-5 py-2 text-xs font-bold text-white hover:bg-pptx-navy-mid"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. MISSION SETUP & SETTINGS (Replaces redundant Slide 6 promo)
 * ========================================================================== */
function SettingsView({ onClose }: { onClose: () => void }) {
  const playerName = useGameStore((s) => s.playerName);
  const playerClass = useGameStore((s) => s.playerClass);
  const gameMode = useGameStore((s) => s.gameMode);
  const isMuted = useGameStore((s) => s.isMuted);
  const narrationEnabled = useGameStore((s) => s.narrationEnabled);
  const narrationRate = useGameStore((s) => s.narrationRate);
  const voiceProfile = useGameStore((s) => s.voiceProfile);
  const browserVoiceName = useGameStore((s) => s.browserVoiceName);

  const updateProfileAndSettings = useGameStore(
    (s) => s.updateProfileAndSettings
  );
  const toggleMute = useGameStore((s) => s.toggleMute);

  const [nameInput, setNameInput] = useState(playerName);
  const [classInput, setClassInput] = useState(playerClass);
  const [modeInput, setModeInput] = useState<GameMode>(gameMode);
  const [browserVoices, setBrowserVoices] = useState<VoiceOption[]>(() =>
    getNaturalBrowserVoices()
  );
  const [isPreviewing, setIsPreviewing] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => setBrowserVoices(getNaturalBrowserVoices());
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    };
  }, []);

  const handlePreviewVoice = (
    overrideProfile?: VoiceProfile,
    overrideBrowserVoice?: string
  ) => {
    if (isPreviewing && !overrideProfile) {
      stopSpeaking();
      setIsPreviewing(false);
      return;
    }
    speakText(
      "Hey there, Inspector! Ready to put on your badge, and audit this commercial kitchen to KKM food hygiene standards? Let's go!",
      {
        clipId: 'preview',
        force: true,
        overrideProfile: overrideProfile ?? voiceProfile,
        overrideBrowserVoice: overrideBrowserVoice ?? browserVoiceName,
        onStart: () => setIsPreviewing(true),
        onEnd: () => setIsPreviewing(false),
      }
    );
  };

  const saveAndClose = () => {
    playClickSound();
    stopSpeaking();
    updateProfileAndSettings({
      playerName: nameInput.trim(),
      playerClass: classInput.trim() || 'Form 5 SRT',
      gameMode: modeInput,
    });
    onClose();
  };

  return (
    <div>
      <div className="flex items-center justify-between border-b border-pptx-surface-border bg-pptx-navy px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kkm-teal">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-kkm-teal-mint">
              Inspector Profile &amp; Accessibility
            </div>
            <h2 className="text-lg font-extrabold">Mission Setup &amp; Settings</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          aria-label="Close Settings"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* Inspector Details for Certificate */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-bold uppercase tracking-wider text-pptx-ink-muted"
            >
              Inspector Name (for Certificate)
            </label>
            <input
              id="settings-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Aisyah binti Rahman"
              className="mt-1.5 w-full rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5 text-sm font-semibold text-pptx-ink focus:border-kkm-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="settings-class"
              className="block text-xs font-bold uppercase tracking-wider text-pptx-ink-muted"
            >
              Class / Group
            </label>
            <input
              id="settings-class"
              type="text"
              value={classInput}
              onChange={(e) => setClassInput(e.target.value)}
              placeholder="e.g. Form 5 SRT"
              className="mt-1.5 w-full rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2.5 text-sm font-semibold text-pptx-ink focus:border-kkm-teal focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Game Mode Selector */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-pptx-ink-muted">
            Inspection Mode
          </div>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setModeInput('practice');
              }}
              className={`rounded-xl border-2 p-3.5 text-left transition ${
                modeInput === 'practice'
                  ? 'border-kkm-teal bg-kkm-teal-soft'
                  : 'border-pptx-surface-border bg-white hover:bg-pptx-surface'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-pptx-navy">
                <BookOpen className="h-4 w-4 text-kkm-teal" />
                Practice Mode (No Timer)
              </div>
              <p className="mt-1 text-xs text-pptx-ink-muted">
                Learn at your own pace with full feedback, ideal for classroom study.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setModeInput('timed');
              }}
              className={`rounded-xl border-2 p-3.5 text-left transition ${
                modeInput === 'timed'
                  ? 'border-pptx-navy bg-pptx-navy-soft/70'
                  : 'border-pptx-surface-border bg-white hover:bg-pptx-surface'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-pptx-navy">
                <Clock className="h-4 w-4 text-pptx-navy" />
                Timed Mission (120s / Level)
              </div>
              <p className="mt-1 text-xs text-pptx-ink-muted">
                Earn +2 pts/sec speed bonus. Timer pauses automatically while reading!
              </p>
            </button>
          </div>
        </div>

        {/* Audio & Voice Narration (Mayer's Modality Principle) */}
        <div className="rounded-xl border border-pptx-surface-border bg-pptx-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-4 w-4 text-pptx-navy" />
              <div>
                <div className="text-sm font-bold text-pptx-navy">
                  Sound Effects
                </div>
                <div className="text-xs text-pptx-ink-muted">
                  Prototype chimes for correct answers, alerts &amp; fanfare.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleMute}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                !isMuted
                  ? 'bg-kkm-green text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {isMuted ? 'Muted' : 'On'}
            </button>
          </div>

          {isSpeechSupported() && (
            <div className="border-t border-pptx-surface-border pt-3 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AudioLines className="h-4 w-4 text-kkm-teal" />
                  <div>
                    <div className="text-sm font-bold text-pptx-navy">
                      Auto Voice Narration (Read Aloud)
                    </div>
                    <div className="text-xs text-pptx-ink-muted">
                      Choose a natural AI voice or switch to your device&apos;s built-in voice.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (narrationEnabled) stopSpeaking();
                    updateProfileAndSettings({
                      narrationEnabled: !narrationEnabled,
                    });
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                    narrationEnabled
                      ? 'bg-kkm-teal text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {narrationEnabled ? 'On' : 'Off'}
                </button>
              </div>

              {/* Natural Voice Selector */}
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-pptx-ink-muted">
                  Narrator Voice (Expressive Intonation &amp; SSML Prosody)
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      {
                        id: 'emma' as const,
                        title: 'Emma (Female)',
                        tag: 'Ultra-Expressive AI',
                      },
                      {
                        id: 'sonia' as const,
                        title: 'Sonia (Female)',
                        tag: 'British Neural AI',
                      },
                      {
                        id: 'ryan' as const,
                        title: 'Ryan (Male)',
                        tag: 'British Neural AI',
                      },
                      {
                        id: 'browser' as const,
                        title: 'Device Voice',
                        tag: 'Browser TTS',
                      },
                    ] as const
                  ).map((v) => {
                    const active = voiceProfile === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          updateProfileAndSettings({ voiceProfile: v.id });
                          handlePreviewVoice(v.id);
                        }}
                        className={`rounded-xl border-2 p-2.5 text-left transition ${
                          active
                            ? 'border-kkm-teal bg-white shadow-sm'
                            : 'border-pptx-surface-border bg-white/60 hover:bg-white'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-pptx-navy">
                          {v.title}
                        </div>
                        <div className="text-[10px] font-bold text-kkm-teal-dark">
                          {v.tag}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {voiceProfile === 'browser' && (
                  <div className="mt-2.5">
                    <label
                      htmlFor="browser-voice-select"
                      className="block text-[11px] font-bold text-pptx-ink-muted"
                    >
                      Select Browser Voice (robotic novelty voices hidden):
                    </label>
                    <select
                      id="browser-voice-select"
                      value={browserVoiceName}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateProfileAndSettings({ browserVoiceName: val });
                        handlePreviewVoice('browser', val);
                      }}
                      className="mt-1 w-full rounded-xl border border-pptx-surface-border bg-white px-3 py-2 text-xs font-bold text-pptx-navy focus:border-kkm-teal focus:outline-none"
                    >
                      <option value="">Auto-pick best natural voice</option>
                      {browserVoices.map((bv) => (
                        <option key={`${bv.name}-${bv.lang}`} value={bv.name}>
                          {bv.name} ({bv.lang}) · {bv.qualityTag}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-pptx-ink-muted">
                    Voice Speed:
                  </span>
                  {[0.9, 1.0, 1.15].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() =>
                        updateProfileAndSettings({ narrationRate: rate })
                      }
                      className={`rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold ${
                        narrationRate === rate
                          ? 'bg-pptx-navy text-white'
                          : 'bg-white text-pptx-ink border border-pptx-surface-border'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handlePreviewVoice()}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                    isPreviewing
                      ? 'bg-kkm-red text-white'
                      : 'bg-pptx-navy text-white hover:bg-pptx-navy-mid'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {isPreviewing ? 'Stop Preview' : 'Preview Voice'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-pptx-surface-border px-4 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveAndClose}
            className="rounded-xl bg-pptx-navy px-5 py-2 text-xs font-bold text-white hover:bg-pptx-navy-mid"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. EXIT CONFIRMATION MODAL (PPTX Slide 8 + Save & Resume upgrade)
 * ========================================================================== */
function ExitConfirmView({ onClose }: { onClose: () => void }) {
  const answersCount = Object.keys(useGameStore((s) => s.answers)).length;
  const setStage = useGameStore((s) => s.setStage);
  const resetMission = useGameStore((s) => s.resetMission);

  return (
    <div className="p-6 text-center sm:p-8">
      <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-3xl border border-kkm-amber/30 bg-kkm-amber-soft p-2 shadow-sm">
        <img
          src="./assets/mascot/oops.png"
          alt="Surprised Inspector Mascot"
          className="h-full w-full object-contain"
        />
      </div>

      <h2 className="mt-4 text-2xl font-extrabold text-pptx-navy">
        Leave the inspection?
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-pptx-ink-muted">
        Good news — your progress ({answersCount}/20 checkpoints answered) is{' '}
        <strong>saved automatically</strong> in this browser. You can return to
        the cover or hub anytime, or reset to start fresh.
      </p>

      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pptx-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-pptx-navy-mid"
        >
          No, stay here
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            stopSpeaking();
            setStage('cover');
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-kkm-teal/40 bg-kkm-teal-soft px-5 py-2.5 text-sm font-bold text-kkm-teal-dark hover:bg-kkm-teal hover:text-white transition"
        >
          <Save className="h-4 w-4" />
          Save &amp; Exit to Cover
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            stopSpeaking();
            resetMission('cover');
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-kkm-red/30 bg-kkm-red-soft px-4 py-2.5 text-sm font-bold text-kkm-red hover:bg-kkm-red hover:text-white transition"
        >
          <RotateCcw className="h-4 w-4" />
          Reset &amp; Start Fresh
        </button>
      </div>

      <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-pptx-ink-muted">
        <ShieldAlert className="h-3.5 w-3.5 text-kkm-amber" />
        Error prevention (Nielsen&apos;s Usability Heuristic #5)
      </div>
    </div>
  );
}

/* Re-export LogOut usage cleanly if needed elsewhere */
export { LogOut };
