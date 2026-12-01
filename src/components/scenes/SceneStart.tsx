import React from 'react';
import { ArrowRight } from 'lucide-react';

interface SceneStartProps {
  onStart: () => void;
}

export const SceneStart: React.FC<SceneStartProps> = ({ onStart }) => {
  return (
    <section
      aria-label="Start"
      onClick={onStart}
      className="max-w-5xl mx-auto py-4 sm:py-8 space-y-8 cursor-pointer"
    >
      {/* Hero Banner */}
      <div className="rounded-2xl bg-[#0D3037] border border-white/15 p-6 sm:p-10 shadow-xl space-y-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-sm font-semibold text-[#E8A33D] tracking-wide">
            Theory of Computation · Interactive Road Trip
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
            Automata Road Trip
          </h1>
          <p className="text-lg text-white/85 leading-relaxed">
            Explore finite automata, regular expressions, and pushdown automata by driving a car
            across a map of towns. Each letter in your input string is one unit of fuel.
          </p>
        </div>

        {/* Starting Line Illustrated Road */}
        <div className="rounded-xl bg-[#12414A] border border-white/10 p-4 overflow-hidden">
          <svg
            viewBox="0 0 760 150"
            className="w-full h-auto block"
            role="img"
            aria-label="Amber car at the starting line leading toward towns and a final flag"
          >
            {/* Road */}
            <rect x="30" y="72" width="690" height="28" rx="14" fill="#071E22" />
            <line
              x1="48"
              y1="86"
              x2="700"
              y2="86"
              stroke="#4C929F"
              strokeWidth="2.5"
              strokeDasharray="12 10"
            />

            {/* Starting line checkers */}
            <rect x="115" y="72" width="12" height="28" fill="#EAF2F1" opacity="0.9" />
            <rect x="115" y="72" width="6" height="14" fill="#13262B" />
            <rect x="121" y="86" width="6" height="14" fill="#13262B" />

            {/* Car at starting line */}
            <g transform="translate(82, 74)">
              <ellipse cx="0" cy="9" rx="22" ry="5" fill="rgba(0,0,0,0.35)" />
              <path
                d="M -22 3 L -19 -7 L -11 -8 L -5 -17 L 9 -17 L 15 -8 L 22 -5 L 22 3 Z"
                fill="#E8A33D"
                stroke="#13262B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M -9 -8 L -4 -14 L 7 -14 L 11 -8 Z"
                fill="#EAF2F1"
                stroke="#13262B"
                strokeWidth="1.4"
              />
              <circle cx="20" cy="-2" r="2.4" fill="#FFF7D6" />
              <circle cx="-12" cy="5" r="5.5" fill="#13262B" />
              <circle cx="12" cy="5" r="5.5" fill="#13262B" />
            </g>

            {/* First town */}
            <g transform="translate(360, 86)">
              <circle cx="0" cy="0" r="24" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2.5" />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill="#FFFFFF"
              >
                q0
              </text>
            </g>

            {/* Road label */}
            <g transform="translate(230, 54)">
              <rect x="-15" y="-12" width="30" height="24" rx="6" fill="#EAF2F1" />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill="#13262B"
              >
                a
              </text>
            </g>

            {/* Final town */}
            <g transform="translate(620, 86)">
              <circle cx="0" cy="0" r="30" fill="none" stroke="#E8A33D" strokeWidth="3" />
              <circle cx="0" cy="0" r="24" fill="#2A8A5E" stroke="#E8A33D" strokeWidth="2.5" />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill="#FFFFFF"
              >
                q2
              </text>
              {/* Flag */}
              <g transform="translate(22, -26)">
                <line x1="0" y1="8" x2="0" y2="-18" stroke="#EAF2F1" strokeWidth="2.5" />
                <path
                  d="M 1 -18 L 20 -13 L 1 -7 Z"
                  fill="#E8A33D"
                  stroke="#13262B"
                  strokeWidth="1"
                  className="animate-flag-wave"
                />
              </g>
            </g>
          </svg>
        </div>

        {/* Start CTA & Key Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStart();
            }}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#E8A33D] text-[#13262B] font-display text-lg font-bold hover:bg-[#f0b04e] transition-colors shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Start Road Trip</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>

          <p className="text-sm text-white/75">
            Tip: Use <span className="font-mono text-white">Space</span>,{' '}
            <span className="font-mono text-white">Enter</span>, or{' '}
            <span className="font-mono text-white">→</span> to advance like slides.
          </p>
        </div>
      </div>

      {/* Tiny Visual Legend */}
      <div
        className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-5 shadow-md grid grid-cols-1 sm:grid-cols-3 gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3.5">
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" className="shrink-0">
            <circle cx="22" cy="22" r="16" fill="#1C6E7D" stroke="#12414A" strokeWidth="2" />
            <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
              q0
            </text>
          </svg>
          <div>
            <div className="font-display font-bold text-base">Town = State</div>
            <div className="text-sm text-[#13262B]/75">A stop along the journey</div>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" className="shrink-0">
            <line x1="4" y1="22" x2="36" y2="22" stroke="#12414A" strokeWidth="6" strokeLinecap="round" />
            <polygon points="33,16 42,22 33,28" fill="#E8A33D" />
          </svg>
          <div>
            <div className="font-display font-bold text-base">Road = Transition</div>
            <div className="text-sm text-[#13262B]/75">Follows one fuel letter</div>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" className="shrink-0">
            <circle cx="20" cy="24" r="14" fill="none" stroke="#E8A33D" strokeWidth="2.5" />
            <circle cx="20" cy="24" r="10" fill="#2A8A5E" />
            <line x1="30" y1="14" x2="30" y2="3" stroke="#12414A" strokeWidth="2" />
            <polygon points="31,3 41,6 31,10" fill="#E8A33D" />
          </svg>
          <div>
            <div className="font-display font-bold text-base">Flag = Final State</div>
            <div className="text-sm text-[#13262B]/75">Finish here to be Accepted</div>
          </div>
        </div>
      </div>
    </section>
  );
};
