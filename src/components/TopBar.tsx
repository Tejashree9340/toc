import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  PauseCircle,
  PlayCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SCENE_META } from '../machines';

interface TopBarProps {
  currentScene: number;
  onSelectScene: (index: number) => void;
  onBack: () => void;
  onNext: () => void;
  canGoBack: boolean;
  canGoNext: boolean;
  reduceMotion: boolean;
  onToggleReduceMotion: () => void;
  muted: boolean;
  onToggleMute: () => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentScene,
  onSelectScene,
  onBack,
  onNext,
  canGoBack,
  canGoNext,
  reduceMotion,
  onToggleReduceMotion,
  muted,
  onToggleMute,
  volume,
  onChangeVolume,
}) => {
  return (
    <header className="w-full border-b border-white/15 bg-[#0D3037]/95 backdrop-blur-sm px-3 sm:px-5 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => onSelectScene(0)}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-white hover:text-[#E8A33D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8A33D] rounded cursor-pointer"
        >
          Automata Road Trip
        </button>

        {/* Zone 2: 12-Scene Road Progress Bar */}
        <nav
          aria-label="Slide scenes"
          className="order-3 xl:order-2 w-full xl:w-auto flex items-center justify-center py-0.5 overflow-x-auto"
        >
          <ol className="relative flex items-center gap-1.5 sm:gap-2">
            <span
              aria-hidden="true"
              className="absolute left-2.5 right-2.5 top-1/2 -translate-y-1/2 h-1 bg-white/15 rounded-full"
            />
            <span
              aria-hidden="true"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 h-1 bg-[#E8A33D] rounded-full transition-all duration-300"
              style={{
                width: `calc(${(currentScene / (SCENE_META.length - 1)) * 100}% - 10px)`,
                maxWidth: 'calc(100% - 20px)',
              }}
            />

            {SCENE_META.map((scene) => {
              const isCurrent = scene.index === currentScene;
              const isVisited = scene.index < currentScene;
              return (
                <li key={scene.index} className="relative z-10 flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => onSelectScene(scene.index)}
                    aria-label={`Scene ${scene.index}: ${scene.label}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    title={`${scene.index}. ${scene.label}`}
                    className={`group relative flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D] ${
                      isCurrent ? 'scale-110' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full border-2 transition-colors ${
                        isCurrent
                          ? 'bg-[#E8A33D] border-white shadow-[0_0_0_3px_rgba(232,163,61,0.35)]'
                          : isVisited
                            ? 'bg-[#E8A33D] border-[#12414A]'
                            : 'bg-[#1C6E7D] border-white/50 group-hover:border-white'
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ol>
          <span className="ml-2.5 text-xs sm:text-sm font-medium text-white/85 whitespace-nowrap hidden md:inline tabular-nums">
            {currentScene + 1}/{SCENE_META.length} · {SCENE_META[currentScene].shortLabel}
          </span>
        </nav>

        {/* Zone 3: Audio Controls, Reduce Motion & Back/Next */}
        <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
          {/* Music & SFX Toggle + Volume Slider */}
          <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-lg px-2 py-1">
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? 'Unmute music and sound (M)' : 'Mute music and sound (M)'}
              title={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
              className="inline-flex items-center justify-center w-7 h-7 rounded text-white hover:text-[#E8A33D] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-[#E8A33D]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label="Audio volume"
              title={`Volume: ${Math.round((muted ? 0 : volume) * 100)}%`}
              className="w-16 sm:w-20 accent-[#E8A33D] cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={onToggleReduceMotion}
            aria-pressed={reduceMotion}
            title="Toggle jump mode instead of driving animations"
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D] ${
              reduceMotion
                ? 'bg-[#E8A33D] text-[#13262B] border-[#E8A33D]'
                : 'bg-white/10 text-white/90 border-white/20 hover:bg-white/15'
            }`}
          >
            {reduceMotion ? (
              <PauseCircle className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden 2xl:inline">Reduce motion</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            aria-label="Back"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-sm font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!canGoNext}
            aria-label="Next"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold bg-[#E8A33D] text-[#13262B] hover:bg-[#f0b04e] disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
