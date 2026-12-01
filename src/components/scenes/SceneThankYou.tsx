import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { roadTripAudio } from '../../audio';
import { TEAM_CONFIG } from '../../teamConfig';

interface SceneThankYouProps {
  reduceMotion: boolean;
  onReplayFromStart: () => void;
}

export const SceneThankYou: React.FC<SceneThankYouProps> = ({
  reduceMotion,
  onReplayFromStart,
}) => {
  const fullText = TEAM_CONFIG.signOffDialogue;
  const [typedCount, setTypedCount] = useState(reduceMotion ? fullText.length : 0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [beatPulse, setBeatPulse] = useState(false);

  const isTyping = typedCount < fullText.length;

  // Soft fanfare & duck music when scene opens; restore ducking when dialogue finishes/unmounts
  useEffect(() => {
    roadTripAudio.playFanfare(true);
    roadTripAudio.setDucked(true);
    return () => {
      roadTripAudio.setDucked(false);
    };
  }, []);

  // Type out speech bubble letter by letter
  useEffect(() => {
    if (reduceMotion) {
      setTypedCount(fullText.length);
      roadTripAudio.setDucked(false);
      return;
    }

    if (typedCount >= fullText.length) {
      const restoreTimer = window.setTimeout(() => {
        roadTripAudio.setDucked(false);
      }, 600);
      return () => window.clearTimeout(restoreTimer);
    }

    const timer = window.setTimeout(() => {
      setTypedCount((c) => c + 1);
    }, 45);
    return () => window.clearTimeout(timer);
  }, [typedCount, fullText.length, reduceMotion]);

  // Occasional blink animation
  useEffect(() => {
    if (reduceMotion) return;
    let blinkTimeout = 0;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      blinkTimeout = window.setTimeout(() => setIsBlinking(false), 160);
    }, 3400);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(blinkTimeout);
    };
  }, [reduceMotion]);

  // Glow headphone ear cups in time with the music beat
  useEffect(() => {
    if (reduceMotion) return;
    const unsub = roadTripAudio.onBeat((beatIdx) => {
      setBeatPulse(beatIdx % 2 === 0);
    });
    const fallbackInterval = window.setInterval(() => {
      setBeatPulse((b) => !b);
    }, 520);
    return () => {
      unsub();
      window.clearInterval(fallbackInterval);
    };
  }, [reduceMotion]);

  const mouthOpen = isTyping && typedCount % 3 !== 0;

  return (
    <section
      aria-label="Thank you"
      className="max-w-5xl mx-auto py-4 sm:py-8 space-y-6"
    >
      <div className="relative rounded-2xl bg-[#0D3037] border border-white/15 p-6 sm:p-10 shadow-xl overflow-hidden">
        {/* Confetti burst on entry */}
        {!reduceMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden">
            {[
              { left: '10%', color: '#E8A33D', delay: '0ms' },
              { left: '22%', color: '#2A8A5E', delay: '120ms' },
              { left: '35%', color: '#EAF2F1', delay: '220ms' },
              { left: '50%', color: '#E8A33D', delay: '80ms' },
              { left: '64%', color: '#2A8A5E', delay: '180ms' },
              { left: '78%', color: '#EAF2F1', delay: '40ms' },
              { left: '90%', color: '#E8A33D', delay: '160ms' },
            ].map((c, idx) => (
              <span
                key={idx}
                style={{ left: c.left, backgroundColor: c.color, animationDelay: c.delay }}
                className="absolute top-2 w-2.5 h-2.5 rounded-sm animate-confetti"
              />
            ))}
          </div>
        )}

        {/* Girl + Speech Bubble */}
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-8 pt-2">
          {/* Illustrated Girl wearing over-ear headphones (inline SVG) */}
          <div className={`shrink-0 ${reduceMotion ? '' : 'animate-girl-bob'}`}>
            <svg
              width="210"
              height="210"
              viewBox="0 0 210 210"
              role="img"
              aria-label="Smiling illustrated girl wearing glowing over-ear headphones"
            >
              {/* Subtle warm backdrop halo */}
              <circle cx="105" cy="110" r="88" fill="#12414A" stroke="#1C6E7D" strokeWidth="2.5" />

              {/* Headphone headband */}
              <path
                d="M 46 105 C 46 46, 164 46, 164 105"
                fill="none"
                stroke="#E8A33D"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M 54 95 C 58 54, 152 54, 156 95"
                fill="none"
                stroke="#13262B"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Back hair */}
              <path
                d="M 55 98 C 52 145, 55 168, 70 175 L 140 175 C 155 168, 158 145, 155 98 C 152 60, 58 60, 55 98 Z"
                fill="#1D2D33"
              />

              {/* Shoulders / Sweater */}
              <path
                d="M 52 186 C 58 156, 82 148, 105 148 C 128 148, 152 156, 158 186 Z"
                fill="#1C6E7D"
                stroke="#EAF2F1"
                strokeWidth="2"
              />
              {/* Neck */}
              <rect x="94" y="132" width="22" height="22" rx="8" fill="#F2C6A0" />

              {/* Face */}
              <circle cx="105" cy="103" r="38" fill="#F2C6A0" stroke="#13262B" strokeWidth="1.5" />

              {/* Front bangs */}
              <path
                d="M 67 96 C 72 64, 138 64, 143 96 C 129 82, 114 82, 105 88 C 94 82, 80 82, 67 96 Z"
                fill="#1D2D33"
              />

              {/* Rosy cheeks */}
              <ellipse cx="82" cy="113" rx="6" ry="3.5" fill="#E88D72" opacity="0.45" />
              <ellipse cx="128" cy="113" rx="6" ry="3.5" fill="#E88D72" opacity="0.45" />

              {/* Eyes (blink occasionally) */}
              {isBlinking ? (
                <>
                  <path d="M 83 102 Q 89 106 95 102" fill="none" stroke="#13262B" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 115 102 Q 121 106 127 102" fill="none" stroke="#13262B" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="89" cy="102" r="4.2" fill="#13262B" />
                  <circle cx="87.8" cy="100.5" r="1.4" fill="#FFFFFF" />
                  <circle cx="121" cy="102" r="4.2" fill="#13262B" />
                  <circle cx="119.8" cy="100.5" r="1.4" fill="#FFFFFF" />
                </>
              )}

              {/* Mouth (animates while typing) */}
              {mouthOpen ? (
                <ellipse
                  cx="105"
                  cy="122"
                  rx="7.5"
                  ry="5.5"
                  fill="#8A2B18"
                  stroke="#13262B"
                  strokeWidth="1.5"
                />
              ) : (
                <path
                  d="M 94 120 Q 105 130 116 120"
                  fill="none"
                  stroke="#13262B"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              )}

              {/* Left Over-Ear Headphone Cup (glows on beat) */}
              <g transform="translate(52, 102)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="13"
                  ry="20"
                  fill={beatPulse ? '#FFF0C2' : '#E8A33D'}
                  stroke="#13262B"
                  strokeWidth="2.5"
                  style={{
                    filter: beatPulse
                      ? 'drop-shadow(0 0 8px rgba(232,163,61,0.9))'
                      : 'drop-shadow(0 0 3px rgba(232,163,61,0.4))',
                    transition: 'all 140ms ease',
                  }}
                />
                <ellipse cx="4" cy="0" rx="5" ry="13" fill="#13262B" />
              </g>

              {/* Right Over-Ear Headphone Cup (glows on beat) */}
              <g transform="translate(158, 102)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="13"
                  ry="20"
                  fill={beatPulse ? '#FFF0C2' : '#E8A33D'}
                  stroke="#13262B"
                  strokeWidth="2.5"
                  style={{
                    filter: beatPulse
                      ? 'drop-shadow(0 0 8px rgba(232,163,61,0.9))'
                      : 'drop-shadow(0 0 3px rgba(232,163,61,0.4))',
                    transition: 'all 140ms ease',
                  }}
                />
                <ellipse cx="-4" cy="0" rx="5" ry="13" fill="#13262B" />
              </g>
            </svg>
          </div>

          {/* Speech Bubble */}
          <div className="relative max-w-md w-full rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-xl">
            <span
              aria-hidden="true"
              className="hidden md:block absolute -left-3 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[10px] border-y-transparent border-r-[14px] border-r-[#EAF2F1]"
            />
            <p className="sr-only">{fullText}</p>
            <p
              aria-hidden="true"
              className="font-display text-xl sm:text-2xl font-bold text-[#12414A] leading-snug min-h-[4.2rem]"
            >
              {fullText.slice(0, typedCount)}
              {isTyping && (
                <span className="inline-block w-0.5 h-6 bg-[#E8A33D] ml-1 align-middle" />
              )}
            </p>
          </div>
        </div>

        {/* Road-trip exit car along the bottom */}
        <div className="mt-8 rounded-xl bg-[#12414A] border border-white/10 p-3 overflow-hidden">
          <svg
            viewBox="0 0 820 70"
            className="w-full h-auto block"
            role="img"
            aria-label="Amber road-trip car driving across the bottom road and exiting"
          >
            <rect x="0" y="38" width="820" height="16" rx="8" fill="#071E22" />
            <line
              x1="12"
              y1="46"
              x2="808"
              y2="46"
              stroke="#4C929F"
              strokeWidth="2"
              strokeDasharray="12 10"
            />
            <g className={reduceMotion ? '' : 'animate-exit-car'}>
              <g transform={reduceMotion ? 'translate(410, 36)' : 'translate(0, 36)'}>
                <path
                  d="M -20 3 L -17 -6 L -10 -7 L -5 -15 L 8 -15 L 13 -7 L 20 -4 L 20 3 Z"
                  fill="#E8A33D"
                  stroke="#13262B"
                  strokeWidth="1.8"
                />
                <path
                  d="M -8 -7 L -4 -12 L 6 -12 L 10 -7 Z"
                  fill="#EAF2F1"
                  stroke="#13262B"
                  strokeWidth="1.2"
                />
                <circle cx="-11" cy="4.5" r="4.5" fill="#13262B" />
                <circle cx="11" cy="4.5" r="4.5" fill="#13262B" />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Team Credits & Replay Button */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-display text-lg font-bold text-[#12414A]">
            Team: {TEAM_CONFIG.teamDisplay}
          </p>
          <p className="text-base text-[#13262B]/85">{TEAM_CONFIG.courseName}</p>
        </div>

        <button
          type="button"
          onClick={onReplayFromStart}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E8A33D] text-[#13262B] font-display font-bold text-base hover:bg-[#f0b04e] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
        >
          <RotateCcw className="w-5 h-5" aria-hidden="true" />
          <span>Replay from start</span>
        </button>
      </div>
    </section>
  );
};
