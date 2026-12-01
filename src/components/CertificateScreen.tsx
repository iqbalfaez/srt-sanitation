import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Home,
  Printer,
  ShieldCheck,
  User,
} from 'lucide-react';
import { getSubtopicTotals, TOTAL_GAME_ITEMS } from '../data/syllabusContent';
import { useGameStore } from '../store/useGameStore';
import {
  generateCertificateCode,
  getInspectionDateLabel,
} from '../utils/dates';
import { calculateGrade, calculateSubtopicMastery } from '../utils/scoring';
import { playClickSound } from '../utils/sound';

export function CertificateScreen() {
  const playerName = useGameStore((s) => s.playerName);
  const playerClass = useGameStore((s) => s.playerClass);
  const answers = useGameStore((s) => s.answers);
  const setStage = useGameStore((s) => s.setStage);
  const updateProfileAndSettings = useGameStore(
    (s) => s.updateProfileAndSettings
  );

  const [nameDraft, setNameDraft] = useState(playerName);
  const [classDraft, setClassDraft] = useState(playerClass);

  const displayName = nameDraft.trim() || 'Young Health Inspector';
  const displayClass = classDraft.trim() || 'Form 5 SRT';

  const correctTotal = Object.values(answers).filter((a) => a.isCorrect).length;
  const gradeInfo = calculateGrade(correctTotal, TOTAL_GAME_ITEMS);
  const mastery = calculateSubtopicMastery(answers, getSubtopicTotals());
  const inspectionDate = getInspectionDateLabel();
  const certCode = generateCertificateCode(displayName);

  const handlePrint = () => {
    playClickSound();
    updateProfileAndSettings({
      playerName: nameDraft.trim(),
      playerClass: displayClass,
    });
    window.print();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3 py-6 sm:px-5 animate-fade-in-up">
      {/* Screen-only Controls + Quick Name Personalizer */}
      <div className="no-print rounded-2xl border border-pptx-surface-border bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setStage('report');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-pptx-surface px-3.5 py-2 text-xs font-bold text-pptx-navy hover:bg-pptx-surface-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Report
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setStage('hub');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pptx-surface-border bg-white px-3.5 py-2 text-xs font-bold text-pptx-ink hover:bg-pptx-surface"
            >
              <Home className="h-3.5 w-3.5" />
              Menu
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-pptx-navy px-5 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-pptx-navy-mid"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF (A4 Landscape)
          </button>
        </div>

        {/* Inline Name / Class Personalization */}
        <div className="mt-4 grid gap-3 border-t border-pptx-surface-border pt-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cert-name"
              className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-pptx-ink-muted"
            >
              <User className="h-3.5 w-3.5 text-kkm-teal" />
              Personalize Certificate Name
            </label>
            <input
              id="cert-name"
              type="text"
              value={nameDraft}
              onChange={(e) => {
                setNameDraft(e.target.value);
                updateProfileAndSettings({ playerName: e.target.value });
              }}
              placeholder="Enter student full name..."
              className="mt-1 w-full rounded-xl border border-pptx-surface-border bg-pptx-surface px-3 py-2 text-sm font-bold text-pptx-navy focus:border-kkm-teal focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="cert-class"
              className="block text-[11px] font-extrabold uppercase tracking-wider text-pptx-ink-muted"
            >
              Class / Course
            </label>
            <input
              id="cert-class"
              type="text"
              value={classDraft}
              onChange={(e) => {
                setClassDraft(e.target.value);
                updateProfileAndSettings({ playerClass: e.target.value });
              }}
              placeholder="e.g. Form 5 SRT"
              className="mt-1 w-full rounded-xl border border-pptx-surface-border bg-pptx-surface px-3 py-2 text-sm font-bold text-pptx-navy focus:border-kkm-teal focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Printable Certificate Canvas (Matching PPTX Slide 78 Framed Aesthetic) */}
      <div className="print-only-certificate rounded-3xl border-[6px] border-double border-pptx-navy bg-white p-6 shadow-xl sm:p-10">
        <div className="rounded-2xl border-2 border-kkm-teal/40 bg-gradient-to-b from-pptx-surface/40 to-white p-6 sm:p-10">
          {/* Top Emblem Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-pptx-surface-border pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pptx-navy p-2.5 shadow-sm">
                <img
                  src="./assets/icons/brand-shield.png"
                  alt="Health Inspector Emblem"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-kkm-teal-dark">
                  KSSM Home Science (SRT) Form 5 · Chapter 2
                </div>
                <div className="text-sm font-extrabold text-pptx-navy">
                  Kitchen Inspector: SRT Sanitation Mission
                </div>
              </div>
            </div>

            <div className="text-right font-mono-tech text-xs text-pptx-ink-muted">
              <div className="font-bold text-pptx-navy">Cert ID: {certCode}</div>
              <div>Issued: {inspectionDate}</div>
            </div>
          </div>

          {/* Center Title & Recipient */}
          <div className="py-7 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-pptx-navy-soft px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-pptx-navy">
              <Award className="h-3.5 w-3.5 text-kkm-teal" />
              Certificate of Completion
            </div>

            <h1 className="mt-3 text-3xl font-black tracking-tight text-pptx-navy sm:text-4xl">
              Young Inspector Certificate
            </h1>

            <p className="mt-4 text-sm font-semibold text-pptx-ink-muted">
              This certifies that
            </p>

            <div className="mx-auto mt-2 max-w-xl border-b-2 border-pptx-navy/30 pb-2 text-2xl font-extrabold text-kkm-teal-dark sm:text-3xl">
              {displayName}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-pptx-ink-muted">
              {displayClass}
            </div>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-pptx-ink">
              has successfully completed the{' '}
              <strong>Kitchen Inspector: SRT Sanitation Mission</strong>{' '}
              (Chapter 2: Sanitation in Food Preparation and Storage) with
            </p>

            {/* Official Grade Badge */}
            <div className="mt-5 inline-flex items-center gap-4 rounded-2xl border-2 border-pptx-navy/15 bg-pptx-surface px-6 py-3">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl font-mono-tech text-2xl font-black ${
                  gradeInfo.grade === 'A'
                    ? 'bg-kkm-green text-white'
                    : gradeInfo.grade === 'B'
                      ? 'bg-kkm-amber text-white'
                      : 'bg-kkm-red text-white'
                }`}
              >
                {gradeInfo.grade}
              </span>
              <div className="text-left">
                <div className="text-base font-extrabold text-pptx-navy">
                  {gradeInfo.title}
                </div>
                <div className="font-mono-tech text-xs font-bold text-pptx-ink-muted">
                  First-Try Accuracy: {correctTotal} / {TOTAL_GAME_ITEMS} (
                  {gradeInfo.accuracyPercent}%)
                </div>
              </div>
            </div>
          </div>

          {/* Subtopic Mastery Strip */}
          <div className="grid gap-3 border-y border-pptx-surface-border py-4 sm:grid-cols-3">
            {mastery.map((sub) => (
              <div
                key={sub.code}
                className="rounded-xl bg-pptx-surface/80 px-4 py-2.5 text-center"
              >
                <div className="font-mono-tech text-xs font-extrabold text-kkm-teal-dark">
                  Subtopic {sub.code} · {sub.percentage}%
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-pptx-ink-muted">
                  {sub.title} ({sub.correct}/{sub.total})
                </div>
              </div>
            ))}
          </div>

          {/* Footer Verification & Seal */}
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="w-44 border-b border-pptx-ink-muted/50 pb-1 text-center font-mono-tech text-xs font-bold text-pptx-navy">
                {inspectionDate}
              </div>
              <div className="mt-1 text-center text-[11px] font-bold uppercase tracking-wider text-pptx-ink-muted">
                Inspection Date
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border-2 border-kkm-teal bg-kkm-teal-soft px-4 py-2 text-kkm-teal-dark">
              <ShieldCheck className="h-5 w-5" />
              <span className="font-mono-tech text-xs font-black uppercase tracking-widest">
                YOUNG INSPECTOR
              </span>
            </div>

            <div>
              <div className="w-48 border-b border-pptx-ink-muted/50 pb-1 text-center text-xs font-bold italic text-pptx-navy">
                SRT Sanitation Mission System
              </div>
              <div className="mt-1 text-center text-[11px] font-bold uppercase tracking-wider text-pptx-ink-muted">
                Verified Assessment
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] font-medium text-pptx-ink-muted">
            Educational simulation for MBC10103 (UTHM) aligned with KSSM Home
            Science (SRT) Form 5, Chapter 2. Not officially affiliated with the
            Ministry of Health Malaysia (KKM).
          </p>
        </div>
      </div>
    </div>
  );
}
