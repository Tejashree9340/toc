import React from 'react';
import { BookOpen, Flag, RotateCcw } from 'lucide-react';

interface SceneConclusionProps {
  onRestart: () => void;
}

export const SceneConclusion: React.FC<SceneConclusionProps> = ({ onRestart }) => {
  return (
    <section
      aria-label="Conclusion"
      className="max-w-5xl mx-auto py-4 sm:py-8 space-y-6"
    >
      {/* Finish Line Banner */}
      <div className="rounded-2xl bg-[#0D3037] border border-white/15 p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#E8A33D]">
              Scene 9 · Finish Line Reached
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Journey Complete!
            </h1>
            <p className="text-lg text-white/85">
              From simple two-letter memory to branching ghost cars and roof-stacked memory.
            </p>
          </div>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E8A33D] text-[#13262B] font-display font-bold text-base hover:bg-[#f0b04e] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>Drive Again</span>
          </button>
        </div>

        {/* Finish Line Graphic */}
        <div className="rounded-xl bg-[#12414A] border border-white/10 p-4 overflow-hidden">
          <svg
            viewBox="0 0 760 120"
            className="w-full h-auto block"
            role="img"
            aria-label="Car parked at the checkered finish line with waving green flag"
          >
            <rect x="30" y="62" width="700" height="24" rx="12" fill="#071E22" />
            <line
              x1="48"
              y1="74"
              x2="710"
              y2="74"
              stroke="#4C929F"
              strokeWidth="2"
              strokeDasharray="10 10"
            />
            {/* Checkered finish line */}
            <g transform="translate(560, 62)">
              {[0, 1, 2].map((col) =>
                [0, 1, 2].map((row) => (
                  <rect
                    key={`${col}-${row}`}
                    x={col * 8}
                    y={row * 8}
                    width="8"
                    height="8"
                    fill={(col + row) % 2 === 0 ? '#EAF2F1' : '#13262B'}
                  />
                ))
              )}
            </g>
            {/* Finish town + waving flag */}
            <g transform="translate(650, 74)">
              <circle cx="0" cy="0" r="28" fill="none" stroke="#E8A33D" strokeWidth="3" />
              <circle cx="0" cy="0" r="22" fill="#2A8A5E" stroke="#E8A33D" strokeWidth="2" />
              <line x1="22" y1="-10" x2="22" y2="-40" stroke="#EAF2F1" strokeWidth="2.5" />
              <path
                d="M 23 -40 L 44 -34 L 23 -28 Z"
                fill="#2A8A5E"
                stroke="#EAF2F1"
                strokeWidth="1"
                className="animate-flag-wave"
              />
            </g>
            {/* Car parked before finish */}
            <g transform="translate(510, 64)">
              <path
                d="M -22 3 L -19 -7 L -11 -8 L -5 -17 L 9 -17 L 15 -8 L 22 -5 L 22 3 Z"
                fill="#E8A33D"
                stroke="#13262B"
                strokeWidth="2"
              />
              <path
                d="M -9 -8 L -4 -14 L 7 -14 L 11 -8 Z"
                fill="#EAF2F1"
                stroke="#13262B"
                strokeWidth="1.4"
              />
              <circle cx="-12" cy="5" r="5" fill="#13262B" />
              <circle cx="12" cy="5" r="5" fill="#13262B" />
            </g>
          </svg>
        </div>
      </div>

      {/* Three Takeaways */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-md space-y-2">
          <div className="font-display text-sm font-bold text-[#1C6E7D]">Takeaway A</div>
          <h2 className="font-display text-xl font-bold text-[#12414A]">
            Finite Memory in a DFA
          </h2>
          <p className="text-base text-[#13262B]/90 leading-relaxed">
            Five towns are enough for a DFA to track the last two letters (<span className="font-mono">ab</span> or <span className="font-mono">ba</span>) without ever needing extra memory.
          </p>
        </div>

        <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-md space-y-2">
          <div className="font-display text-sm font-bold text-[#1C6E7D]">Takeaway B</div>
          <h2 className="font-display text-xl font-bold text-[#12414A]">
            Regex to ε-NFA
          </h2>
          <p className="text-base text-[#13262B]/90 leading-relaxed">
            Regular expressions convert into ε-NFAs step by step—snapping Symbol, Concatenation, Union, and Star blocks together with ε tunnels.
          </p>
        </div>

        <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-md space-y-2">
          <div className="font-display text-sm font-bold text-[#1C6E7D]">Takeaway C</div>
          <h2 className="font-display text-xl font-bold text-[#12414A]">
            Stack Power in a PDA
          </h2>
          <p className="text-base text-[#13262B]/90 leading-relaxed">
            A stack lets a PDA count the <span className="font-mono">a</span>’s and match them with <span className="font-mono">b</span>’s, which a finite automaton cannot do for <span className="font-mono">aⁿbⁿ</span>.
          </p>
        </div>
      </div>

      {/* References & Thank You */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-[#12414A]">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
            <span>References</span>
          </div>
          <ul className="text-sm sm:text-base text-[#13262B]/85 space-y-1 list-disc list-inside">
            <li>
              Hopcroft, Motwani, and Ullman, <em>Introduction to Automata Theory, Languages, and Computation</em>
            </li>
            <li>JFLAP Documentation &amp; Formal Verification Test Suite</li>
            <li>Faculty-provided Theory of Computation (BCS503) Activity Notes</li>
          </ul>
        </div>

        <div className="rounded-xl bg-[#12414A] text-white px-6 py-5 text-center shrink-0 space-y-1">
          <Flag className="w-6 h-6 text-[#E8A33D] mx-auto" aria-hidden="true" />
          <p className="font-display text-2xl font-bold">Thank You!</p>
          <p className="text-sm text-white/80">Questions &amp; live test drives welcome</p>
        </div>
      </div>
    </section>
  );
};
