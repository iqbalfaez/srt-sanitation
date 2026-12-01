import { useState } from 'react';
import {
  INLINE_GLOSSARY_TERMS,
  type InlineGlossaryTerm,
} from '../../data/glossaryAndRules';

interface GlossaryTextProps {
  text: string;
  className?: string;
}

interface TextSegment {
  text: string;
  term?: InlineGlossaryTerm;
}

function splitTextWithTerms(input: string): TextSegment[] {
  const escaped = INLINE_GLOSSARY_TERMS.map((t) =>
    t.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = input.split(regex);
  const seen = new Set<string>();

  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const match = INLINE_GLOSSARY_TERMS.find((t) => t.pattern === part);
      if (match && !seen.has(match.term)) {
        seen.add(match.term);
        return { text: part, term: match };
      }
      return { text: part };
    });
}

function InlineTermChip({
  displayText,
  entry,
}: {
  displayText: string;
  entry: InlineGlossaryTerm;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline cursor-help border-b-2 border-dotted border-kkm-teal font-semibold text-kkm-teal-dark transition hover:bg-kkm-teal-soft rounded-sm px-0.5"
        aria-label={`${entry.term}: ${entry.meaning}`}
      >
        {displayText}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-40 mb-2 w-64 -translate-x-1/2 rounded-xl border border-pptx-navy/20 bg-pptx-navy px-3 py-2.5 text-left text-xs font-normal text-white shadow-xl"
        >
          <span className="block font-bold text-kkm-teal-mint">{entry.term}</span>
          <span className="mt-0.5 block text-[11px] italic text-blue-200">
            BM: {entry.malay}
          </span>
          <span className="mt-1 block leading-relaxed text-slate-100">
            {entry.meaning}
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * Renders prose while automatically turning key SRT/KKM glossary terms into
 * hover/tap bilingual tooltip definitions (UDL language support).
 */
export function GlossaryText({ text, className }: GlossaryTextProps) {
  const segments = splitTextWithTerms(text);

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.term ? (
          <InlineTermChip key={idx} displayText={seg.text} entry={seg.term} />
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </span>
  );
}
