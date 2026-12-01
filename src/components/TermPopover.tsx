import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

export type GlossaryTermKey = 'state' | 'transition' | 'final state' | 'stack' | 'ε';

const GLOSSARY: Record<GlossaryTermKey, { title: string; kidMeaning: string; formalNote: string }> = {
  state: {
    title: 'State (Town)',
    kidMeaning: 'A town on the map where the car can stop and remember what has happened so far.',
    formalNote: 'Element q ∈ Q representing a configuration summary.',
  },
  transition: {
    title: 'Transition (Road)',
    kidMeaning: 'A one-way road between towns. The car can only drive on it if the next fuel letter matches its sign.',
    formalNote: 'Transition rule in δ mapping (state, symbol) to next state(s).',
  },
  'final state': {
    title: 'Final State (Flag Town)',
    kidMeaning: 'A victory town marked with a double ring and a flag. Finish your fuel here to get Accepted!',
    formalNote: 'Accepting state q ∈ F.',
  },
  stack: {
    title: 'Stack (Roof Boxes)',
    kidMeaning: 'A pile of boxes on the car’s roof. You can only add or remove the top box (Last-In, First-Out).',
    formalNote: 'Pushdown store over Γ starting with bottom symbol Z.',
  },
  ε: {
    title: 'Epsilon ε / λ (Secret Tunnel)',
    kidMeaning: 'A free dotted tunnel that lets the car slip to the next town without burning any fuel letter.',
    formalNote: 'Empty string transition (consumes 0 input symbols).',
  },
};

interface TermPopoverProps {
  term: GlossaryTermKey;
  label?: string;
}

export const TermPopover: React.FC<TermPopoverProps> = ({ term, label }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const entry = GLOSSARY[term];

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 underline decoration-dotted decoration-[#E8A33D] underline-offset-4 font-semibold text-[#12414A] hover:text-[#1C6E7D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D] rounded px-0.5"
      >
        <span>{label ?? term}</span>
        <HelpCircle className="w-3.5 h-3.5 text-[#1C6E7D] inline" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={entry.title}
          className="absolute z-50 left-0 bottom-full mb-2 w-72 sm:w-80 rounded-xl bg-[#13262B] text-white p-4 shadow-xl border border-white/15 text-left"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <p className="font-display font-semibold text-base text-[#E8A33D]">{entry.title}</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close definition"
              className="text-white/70 hover:text-white p-0.5 rounded focus-visible:outline-2 focus-visible:outline-[#E8A33D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-white/95 leading-snug mb-2">{entry.kidMeaning}</p>
          <p className="text-xs font-mono text-[#9FD6DF]">{entry.formalNote}</p>
        </div>
      )}
    </span>
  );
};

export const KidGlossaryBar: React.FC<{ terms: GlossaryTermKey[] }> = ({ terms }) => (
  <div
    className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#13262B]/85"
    onClick={(e) => e.stopPropagation()}
  >
    <span className="font-semibold text-[#13262B]">Tap for meaning:</span>
    {terms.map((t) => (
      <TermPopover key={t} term={t} />
    ))}
  </div>
);
