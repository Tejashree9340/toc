import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface IntroScreenProps {
  reduceMotion: boolean;
  onStartJourney: () => void;
}

const INTRO_TITLE = 'Automata Roadmap';

export const IntroScreen: React.FC<IntroScreenProps> = ({
  reduceMotion,
  onStartJourney,
}) => {
  const [readyToShowButton, setReadyToShowButton] = useState(reduceMotion);

  useEffect(() => {
    if (reduceMotion) {
      setReadyToShowButton(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setReadyToShowButton(true);
    }, 1750);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <div className="min-h-screen w-full bg-[#12414A] text-white flex flex-col items-center justify-center px-6 py-10 relative overflow-hidden">
      {/* Skip link */}
      <button
        type="button"
        onClick={onStartJourney}
        className="absolute top-6 right-6 text-sm font-semibold text-white/80 hover:text-[#E8A33D] underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D] rounded px-2 py-1"
      >
        Skip
      </button>

      <div className="max-w-4xl w-full flex flex-col items-center text-center space-y-6">
        {/* Falling bouncing letters */}
        <h1
          aria-label={INTRO_TITLE}
          className="font-display text-4xl sm:text-6xl font-bold tracking-tight flex flex-wrap justify-center"
        >
          {INTRO_TITLE.split('').map((char, idx) => (
            <span
              key={idx}
              style={
                reduceMotion
                  ? undefined
                  : { animationDelay: `${idx * 55}ms` }
              }
              className={`inline-block ${
                reduceMotion ? '' : 'animate-letter-drop'
              } ${char === ' ' ? 'w-3 sm:w-5' : ''}`}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h1>

        {/* Road line + driving car stopping at flag */}
        <div className="w-full max-w-xl">
          <svg
            viewBox="0 0 560 95"
            className="w-full h-auto block overflow-visible"
            role="img"
            aria-label="Small amber car driving along the road line to a flag"
          >
            {/* Road line */}
            <rect x="20" y="54" width="520" height="14" rx="7" fill="#071E22" />
            <line
              x1="34"
              y1="61"
              x2="526"
              y2="61"
              stroke="#4C929F"
              strokeWidth="2"
              strokeDasharray="10 10"
            />

            {/* Destination Flag */}
            <g transform="translate(470, 56)">
              <circle cx="0" cy="4" r="14" fill="none" stroke="#E8A33D" strokeWidth="2.5" />
              <circle cx="0" cy="4" r="9" fill="#2A8A5E" />
              <line x1="12" y1="-2" x2="12" y2="-36" stroke="#EAF2F1" strokeWidth="2.5" />
              <path
                d="M 13 -36 L 34 -30 L 13 -24 Z"
                fill="#E8A33D"
                stroke="#13262B"
                strokeWidth="1"
                className="animate-flag-wave"
              />
            </g>

            {/* Car driving from left to flag */}
            <g
              transform="translate(415, 48)"
            >
              <g
                className={reduceMotion ? '' : 'animate-intro-car'}
                style={reduceMotion ? undefined : { animationDelay: '750ms' }}
              >
                <ellipse cx="0" cy="9" rx="20" ry="4" fill="rgba(0,0,0,0.35)" />
                <path
                  d="M -20 3 L -17 -6 L -10 -7 L -5 -15 L 8 -15 L 13 -7 L 20 -4 L 20 3 Z"
                  fill="#E8A33D"
                  stroke="#13262B"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M -8 -7 L -4 -12 L 6 -12 L 10 -7 Z"
                  fill="#EAF2F1"
                  stroke="#13262B"
                  strokeWidth="1.2"
                />
                <circle cx="18" cy="-1.5" r="2.2" fill="#FFF7D6" />
                <circle cx="-11" cy="4.5" r="4.8" fill="#13262B" />
                <circle cx="11" cy="4.5" r="4.8" fill="#13262B" />
              </g>
            </g>
          </svg>
        </div>

        {/* Start Button fades in */}
        <div className="min-h-[68px] flex flex-col items-center justify-center">
          {readyToShowButton && (
            <button
              type="button"
              onClick={onStartJourney}
              className={`inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#E8A33D] text-[#13262B] font-display text-lg font-bold hover:bg-[#f0b04e] transition-colors shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                reduceMotion ? '' : 'animate-fade-in-up'
              }`}
            >
              <span>Start the journey</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
