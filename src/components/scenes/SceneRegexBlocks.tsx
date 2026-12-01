import React, { useEffect, useState } from 'react';
import { ArrowRight, Play, RotateCw } from 'lucide-react';
import { TermPopover } from '../TermPopover';

interface SceneRegexBlocksProps {
  reduceMotion: boolean;
  onNext: () => void;
}

type BlockId = 'symbol' | 'concat' | 'union' | 'star';

export const SceneRegexBlocks: React.FC<SceneRegexBlocksProps> = ({
  reduceMotion,
  onNext,
}) => {
  const [activeBlock, setActiveBlock] = useState<BlockId>('symbol');
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (reduceMotion) {
      setT(1);
      return;
    }
    if (!playing) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 2600;

    const loop = (now: number) => {
      const elapsed = (now - start) % duration;
      setT(elapsed / duration);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playing, activeBlock, reduceMotion]);

  const blocks: {
    id: BlockId;
    title: string;
    formula: string;
    caption: string;
  }[] = [
    {
      id: 'symbol',
      title: '1. Symbol',
      formula: 'a',
      caption: 'One single road labelled with the letter a.',
    },
    {
      id: 'concat',
      title: '2. Concatenation',
      formula: 'a · b',
      caption: 'Connect two roads end-to-end: first drive a, then drive b.',
    },
    {
      id: 'union',
      title: '3. Union (Forked Road)',
      formula: 'a + b',
      caption:
        'An ε secret tunnel forks the road into two choices: take the upper a lane or the lower b lane.',
    },
    {
      id: 'star',
      title: '4. Star (Roundabout)',
      formula: 'a*',
      caption:
        'Use an ε tunnel to skip a completely (0 times), or take the ε loop-back tunnel to drive a again and again.',
    },
  ];

  // Helper positions along each mini-road based on t in [0, 1]
  const symbolX = 75 + t * 170;
  const concatX = 50 + t * 220;

  // Union: car splits via ε tunnel into top (a) & bottom (b) ghost cars
  const unionUpperPos =
    t < 0.28
      ? { x: 45 + (t / 0.28) * 65, y: 80 - (t / 0.28) * 34, dim: true }
      : t < 0.72
        ? { x: 110 + ((t - 0.28) / 0.44) * 100, y: 46, dim: false }
        : { x: 210 + ((t - 0.72) / 0.28) * 65, y: 46 + ((t - 0.72) / 0.28) * 34, dim: true };

  const unionLowerPos =
    t < 0.28
      ? { x: 45 + (t / 0.28) * 65, y: 80 + (t / 0.28) * 34, dim: true }
      : t < 0.72
        ? { x: 110 + ((t - 0.28) / 0.44) * 100, y: 114, dim: false }
        : { x: 210 + ((t - 0.72) / 0.28) * 65, y: 114 - ((t - 0.72) / 0.28) * 34, dim: true };

  // Star: car drives inner path and shows bypass/loop ε tunnel ghost
  const starMainPos =
    t < 0.25
      ? { x: 45 + (t / 0.25) * 65, y: 90, dim: true }
      : t < 0.65
        ? { x: 110 + ((t - 0.25) / 0.4) * 100, y: 90, dim: false }
        : { x: 210 + ((t - 0.65) / 0.35) * 65, y: 90, dim: true };

  const starSkipAngle = Math.PI - t * Math.PI;
  const starBypassPos = {
    x: 160 + Math.cos(starSkipAngle) * 115,
    y: 90 - Math.sin(starSkipAngle) * 58,
  };

  return (
    <section
      aria-label="Regular expressions, the LEGO blocks"
      onClick={onNext}
      className="max-w-6xl mx-auto py-4 space-y-6 cursor-pointer"
    >
      {/* Header */}
      <div
        className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#12414A]">
            Regular Expressions: The LEGO Blocks
          </h1>
          <p className="text-base text-[#13262B]/90">
            Every regular expression snaps together from four tiny road pieces connected by{' '}
            <TermPopover term="ε" label="ε secret tunnels" />.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#12414A]/25 text-sm font-semibold text-[#12414A] hover:bg-[#12414A]/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
          >
            {playing ? <RotateCw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? 'Pause Demos' : 'Play Demos'}</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8A33D] text-[#13262B] text-sm font-bold hover:bg-[#f0b04e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
          >
            <span>Try ε-NFA 1</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Four Interactive LEGO Road Blocks */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        {blocks.map((block) => {
          const isSelected = activeBlock === block.id;
          return (
            <div
              key={block.id}
              onClick={() => {
                setActiveBlock(block.id);
                setPlaying(true);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveBlock(block.id);
                  setPlaying(true);
                }
              }}
              className={`rounded-2xl bg-[#0D3037] border-2 p-5 shadow-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D] ${
                isSelected ? 'border-[#E8A33D]' : 'border-white/15 hover:border-white/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-xl font-bold text-white">{block.title}</h2>
                <span className="font-mono text-base font-bold text-[#E8A33D]">
                  {block.formula}
                </span>
              </div>

              <div className="rounded-xl bg-[#12414A] border border-white/10 p-2 mb-3">
                <svg viewBox="0 0 320 155" className="w-full h-auto block" aria-hidden="true">
                  {block.id === 'symbol' && (
                    <g>
                      <line x1="75" y1="80" x2="245" y2="80" stroke="#071E22" strokeWidth="9" strokeLinecap="round" />
                      <line x1="75" y1="80" x2="245" y2="80" stroke="#4C929F" strokeWidth="1.5" strokeDasharray="5 5" />
                      <rect x="147" y="50" width="26" height="20" rx="5" fill="#EAF2F1" />
                      <text x="160" y="64" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono" fill="#13262B">a</text>
                      <circle cx="75" cy="80" r="16" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="245" cy="80" r="20" fill="none" stroke="#E8A33D" strokeWidth="2.5" />
                      <circle cx="245" cy="80" r="15" fill="#2A8A5E" />
                      <MiniCar x={symbolX} y={76} />
                    </g>
                  )}

                  {block.id === 'concat' && (
                    <g>
                      <line x1="50" y1="80" x2="270" y2="80" stroke="#071E22" strokeWidth="9" strokeLinecap="round" />
                      <line x1="50" y1="80" x2="270" y2="80" stroke="#4C929F" strokeWidth="1.5" strokeDasharray="5 5" />
                      <rect x="92" y="50" width="26" height="20" rx="5" fill="#EAF2F1" />
                      <text x="105" y="64" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono" fill="#13262B">a</text>
                      <rect x="202" y="50" width="26" height="20" rx="5" fill="#EAF2F1" />
                      <text x="215" y="64" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono" fill="#13262B">b</text>
                      <circle cx="50" cy="80" r="15" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="160" cy="80" r="15" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="270" cy="80" r="19" fill="none" stroke="#E8A33D" strokeWidth="2.5" />
                      <circle cx="270" cy="80" r="14" fill="#2A8A5E" />
                      <MiniCar x={concatX} y={76} />
                    </g>
                  )}

                  {block.id === 'union' && (
                    <g>
                      {/* ε split tunnels */}
                      <line x1="45" y1="80" x2="110" y2="46" stroke="#E8A33D" strokeWidth="3.5" strokeDasharray="5 5" />
                      <line x1="45" y1="80" x2="110" y2="114" stroke="#E8A33D" strokeWidth="3.5" strokeDasharray="5 5" />
                      <line x1="210" y1="46" x2="275" y2="80" stroke="#E8A33D" strokeWidth="3.5" strokeDasharray="5 5" />
                      <line x1="210" y1="114" x2="275" y2="80" stroke="#E8A33D" strokeWidth="3.5" strokeDasharray="5 5" />
                      {/* a and b branches */}
                      <line x1="110" y1="46" x2="210" y2="46" stroke="#071E22" strokeWidth="8" />
                      <line x1="110" y1="114" x2="210" y2="114" stroke="#071E22" strokeWidth="8" />
                      {/* Labels */}
                      <text x="72" y="55" fontSize="11" fontWeight="700" fill="#E8A33D">ε</text>
                      <text x="72" y="114" fontSize="11" fontWeight="700" fill="#E8A33D">ε</text>
                      <text x="242" y="55" fontSize="11" fontWeight="700" fill="#E8A33D">ε</text>
                      <text x="242" y="114" fontSize="11" fontWeight="700" fill="#E8A33D">ε</text>
                      <rect x="148" y="18" width="24" height="19" rx="5" fill="#EAF2F1" />
                      <text x="160" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono" fill="#13262B">a</text>
                      <rect x="148" y="120" width="24" height="19" rx="5" fill="#EAF2F1" />
                      <text x="160" y="134" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono" fill="#13262B">b</text>
                      {/* Nodes */}
                      <circle cx="45" cy="80" r="13" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="110" cy="46" r="12" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="210" cy="46" r="12" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="110" cy="114" r="12" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="210" cy="114" r="12" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="275" cy="80" r="17" fill="none" stroke="#E8A33D" strokeWidth="2" />
                      <circle cx="275" cy="80" r="13" fill="#2A8A5E" />
                      {/* Ghost cars */}
                      <MiniCar x={unionUpperPos.x} y={unionUpperPos.y - 4} dim={unionUpperPos.dim} />
                      <MiniCar x={unionLowerPos.x} y={unionLowerPos.y - 4} dim={unionLowerPos.dim} />
                    </g>
                  )}

                  {block.id === 'star' && (
                    <g>
                      {/* Bypass ε arc (top) */}
                      <path
                        d="M 45 90 Q 160 10 275 90"
                        fill="none"
                        stroke="#E8A33D"
                        strokeWidth="3.5"
                        strokeDasharray="5 5"
                      />
                      <text x="160" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E8A33D">
                        ε (skip)
                      </text>
                      {/* Repeat ε arc (bottom) */}
                      <path
                        d="M 210 90 Q 160 144 110 90"
                        fill="none"
                        stroke="#E8A33D"
                        strokeWidth="3.5"
                        strokeDasharray="5 5"
                      />
                      <text x="160" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E8A33D">
                        ε (repeat)
                      </text>
                      {/* Entry/exit ε and middle a */}
                      <line x1="45" y1="90" x2="110" y2="90" stroke="#E8A33D" strokeWidth="3.5" strokeDasharray="5 5" />
                      <line x1="210" y1="90" x2="275" y2="90" stroke="#E8A33D" strokeWidth="3.5" strokeDasharray="5 5" />
                      <line x1="110" y1="90" x2="210" y2="90" stroke="#071E22" strokeWidth="8" />
                      <rect x="148" y="64" width="24" height="19" rx="5" fill="#EAF2F1" />
                      <text x="160" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono" fill="#13262B">a</text>
                      {/* Nodes */}
                      <circle cx="45" cy="90" r="13" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="110" cy="90" r="12" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="210" cy="90" r="12" fill="#1C6E7D" stroke="#8CC5CF" strokeWidth="2" />
                      <circle cx="275" cy="90" r="17" fill="none" stroke="#E8A33D" strokeWidth="2" />
                      <circle cx="275" cy="90" r="13" fill="#2A8A5E" />
                      {/* Cars */}
                      <MiniCar x={starMainPos.x} y={starMainPos.y - 4} dim={starMainPos.dim} />
                      <MiniCar x={starBypassPos.x} y={starBypassPos.y - 4} dim />
                    </g>
                  )}
                </svg>
              </div>

              <p className="text-sm sm:text-base text-white/85 leading-snug">{block.caption}</p>
            </div>
          );
        })}
      </div>

      {/* Secret Tunnel Explanation */}
      <div className="rounded-2xl bg-[#0D3037] border border-[#E8A33D]/40 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="font-display text-lg font-bold text-[#E8A33D]">
            Why dotted ε tunnels?
          </h3>
          <p className="text-sm sm:text-base text-white/85">
            Thompson’s construction glues these four LEGO blocks together using ε tunnels—free
            secret passages that don’t burn a single fuel letter.
          </p>
        </div>
        <span className="font-mono text-sm text-[#9FD6DF] whitespace-nowrap">
          Next: (a+b)*abb(a+bb) →
        </span>
      </div>
    </section>
  );
};

const MiniCar: React.FC<{ x: number; y: number; dim?: boolean }> = ({ x, y, dim }) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`} opacity={dim ? 0.58 : 1}>
    <path
      d="M -13 2 L -11 -4 L -6 -5 L -2 -10 L 5 -10 L 9 -5 L 13 -3 L 13 2 Z"
      fill="#E8A33D"
      stroke="#13262B"
      strokeWidth="1.5"
    />
    <circle cx="-7" cy="3.5" r="3.2" fill="#13262B" />
    <circle cx="7" cy="3.5" r="3.2" fill="#13262B" />
  </g>
);
