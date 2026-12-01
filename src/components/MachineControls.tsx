import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  StepBack,
  StepForward,
  XCircle,
} from 'lucide-react';
import { SimulationResult } from '../engine';
import { MachineDefinition } from '../machines';

interface MachineControlsProps {
  machine: MachineDefinition;
  inputString: string;
  onChangeInput: (nextInput: string) => void;
  simulation: SimulationResult;
  stepIndex: number;
  onStepForward: () => void;
  onStepBack: () => void;
  onReset: () => void;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  speed: number;
  onChangeSpeed: (speed: number) => void;
  teacherView: boolean;
  onToggleTeacherView: () => void;
  prediction: 'Accept' | 'Reject' | null;
  onSelectPrediction: (guess: 'Accept' | 'Reject') => void;
  score: { correct: number; total: number };
}

export const MachineControls: React.FC<MachineControlsProps> = ({
  machine,
  inputString,
  onChangeInput,
  simulation,
  stepIndex,
  onStepForward,
  onStepBack,
  onReset,
  autoPlay,
  onToggleAutoPlay,
  speed,
  onChangeSpeed,
  teacherView,
  onToggleTeacherView,
  prediction,
  onSelectPrediction,
  score,
}) => {
  const isFinished = stepIndex >= simulation.steps.length;
  const currentStep = stepIndex > 0 ? simulation.steps[stepIndex - 1] : null;
  const haltedAt = currentStep?.haltedEarly ? currentStep.inputIndex : null;

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filtered = e.target.value.toLowerCase().replace(/[^ab]/g, '');
    onChangeInput(filtered);
  };

  const actualLabel: 'Accept' | 'Reject' = simulation.accepted ? 'Accept' : 'Reject';
  const predictionCorrect = isFinished && prediction !== null && prediction === actualLabel;

  return (
    <div
      className="space-y-4"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Fuel Row + Result Banner */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-4 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 text-sm font-semibold text-[#12414A]">
            <span>Fuel Tank (Input String)</span>
            <span className="text-[#13262B]/60 font-normal tabular-nums">
              {stepIndex} / {simulation.steps.length} step{simulation.steps.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Big Letter Tiles */}
          <div className="flex flex-wrap items-center gap-2 min-h-[44px]" aria-label="Input letter tiles">
            {inputString.length === 0 ? (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-[#12414A]/20 font-mono text-base font-semibold text-[#12414A]">
                empty string (ε)
              </span>
            ) : (
              inputString.split('').map((ch, idx) => {
                const isConsumed = idx < stepIndex && (haltedAt === null || idx < haltedAt);
                const isNext = idx === stepIndex && !isFinished;
                const isFailedTile = haltedAt === idx;
                return (
                  <span
                    key={`${idx}-${ch}`}
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-mono text-xl font-bold border-2 transition-all duration-200 ${
                      isFailedTile
                        ? 'bg-[#B8452F] text-white border-[#8A2B18] scale-105'
                        : isNext
                          ? 'bg-[#E8A33D] text-[#13262B] border-[#13262B] -translate-y-0.5 shadow-sm'
                          : isConsumed
                            ? 'bg-[#1C6E7D]/15 text-[#13262B]/45 border-[#12414A]/15 scale-95'
                            : 'bg-white text-[#13262B] border-[#12414A]/25'
                    }`}
                  >
                    {ch}
                  </span>
                );
              })
            )}
          </div>
        </div>

        {/* Result Banner (Accept or Reject with Icon + Text + Reason) */}
        {isFinished ? (
          <div
            role="status"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-base shrink-0 ${
              simulation.accepted
                ? 'bg-[#2A8A5E] text-white'
                : 'bg-[#B8452F] text-white'
            }`}
          >
            {simulation.accepted ? (
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-6 h-6 shrink-0" aria-hidden="true" />
            )}
            <div>
              <div className="font-display text-lg leading-tight">
                {simulation.accepted ? 'Accepted!' : 'Rejected'}
              </div>
              {!simulation.accepted && simulation.rejectReason && (
                <div className="text-sm font-normal text-white/95">
                  Reason: {simulation.rejectReason}
                </div>
              )}
              {simulation.accepted && (
                <div className="text-sm font-normal text-white/95">
                  Parked at a final town with all fuel used
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-sm text-[#13262B]/80 bg-white/80 rounded-xl px-4 py-2.5 border border-[#12414A]/15">
            Next letter:{' '}
            <span className="font-mono font-bold text-base text-[#12414A]">
              {inputString[stepIndex]}
            </span>
            <span className="block text-xs text-[#13262B]/65">
              Press Space, Right Arrow, or Next to drive 1 letter
            </span>
          </div>
        )}
      </div>

      {/* Controls Deck: String Picker, Custom Input, Playback, Predict Game, Teacher View */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-4 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Preset Strings + Custom Input (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="custom-fuel-input" className="text-sm font-semibold text-[#12414A]">
              Pick a test string or type {'{a, b}'}
            </label>
            <button
              type="button"
              onClick={() => onChangeInput('')}
              className="text-xs font-semibold text-[#1C6E7D] hover:text-[#12414A] underline underline-offset-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D] rounded px-1"
            >
              Use empty string
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {machine.tests.map((test) => {
              const isSelected = inputString === test.input;
              const label = test.input === '' ? 'empty string' : test.input;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onChangeInput(test.input)}
                  className={`px-2.5 py-1.5 rounded-lg font-mono text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E8A33D] ${
                    isSelected
                      ? 'bg-[#12414A] text-white border-[#12414A]'
                      : 'bg-white text-[#13262B] border-[#12414A]/20 hover:border-[#12414A]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="custom-fuel-input"
              type="text"
              value={inputString}
              onChange={handleTextChange}
              placeholder="Type a and b (e.g. aabb)"
              maxLength={16}
              aria-label="Custom input string using letters a and b"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-[#12414A]/25 font-mono text-base text-[#13262B] placeholder:text-[#13262B]/40 focus:outline-none focus:border-[#12414A] focus:ring-2 focus:ring-[#E8A33D]"
            />
          </div>
        </div>

        {/* Playback Controls + Speed Slider (4 cols) */}
        <div className="lg:col-span-4 space-y-3 border-t lg:border-t-0 lg:border-l border-[#12414A]/10 pt-3 lg:pt-0 lg:pl-5">
          <div className="text-sm font-semibold text-[#12414A]">Drive Controls</div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#12414A]/20 text-sm font-semibold hover:bg-[#12414A]/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={onStepBack}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#12414A]/20 text-sm font-semibold hover:bg-[#12414A]/5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
            >
              <StepBack className="w-4 h-4" aria-hidden="true" />
              <span>Step back</span>
            </button>

            <button
              type="button"
              onClick={onStepForward}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8A33D] text-[#13262B] text-sm font-bold hover:bg-[#f0b04e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
            >
              <StepForward className="w-4 h-4" aria-hidden="true" />
              <span>{isFinished ? 'Next scene' : 'Drive 1 letter'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onToggleAutoPlay}
              disabled={isFinished}
              aria-pressed={autoPlay}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#E8A33D] ${
                autoPlay
                  ? 'bg-[#12414A] text-white border-[#12414A]'
                  : 'bg-white text-[#13262B] border-[#12414A]/20 hover:bg-[#12414A]/5'
              }`}
            >
              {autoPlay ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{autoPlay ? 'Pause' : 'Auto-play'}</span>
            </button>

            <label className="flex items-center gap-2 text-sm font-medium text-[#13262B]">
              <FastForward className="w-4 h-4 text-[#1C6E7D]" aria-hidden="true" />
              <span className="whitespace-nowrap tabular-nums">Speed: {speed.toFixed(1)}x</span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.25"
                value={speed}
                onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
                aria-label="Auto-play and animation speed"
                className="w-24 accent-[#12414A] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Predict-First Mini-Game + Teacher View Toggle (3 cols) */}
        <div className="lg:col-span-3 space-y-3 border-t lg:border-t-0 lg:border-l border-[#12414A]/10 pt-3 lg:pt-0 lg:pl-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#12414A]">Predict first</span>
              <span className="text-xs font-mono text-[#13262B]/75 tabular-nums">
                Score: {score.correct}/{score.total}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={stepIndex > 0 && prediction !== null}
                onClick={() => onSelectPrediction('Accept')}
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#E8A33D] ${
                  prediction === 'Accept'
                    ? 'bg-[#2A8A5E] text-white border-[#2A8A5E]'
                    : 'bg-white text-[#13262B] border-[#12414A]/20 hover:border-[#2A8A5E]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Accept</span>
              </button>

              <button
                type="button"
                disabled={stepIndex > 0 && prediction !== null}
                onClick={() => onSelectPrediction('Reject')}
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#E8A33D] ${
                  prediction === 'Reject'
                    ? 'bg-[#B8452F] text-white border-[#B8452F]'
                    : 'bg-white text-[#13262B] border-[#12414A]/20 hover:border-[#B8452F]'
                }`}
              >
                <XCircle className="w-4 h-4" aria-hidden="true" />
                <span>Reject</span>
              </button>
            </div>

            {isFinished && prediction !== null && (
              <p
                className={`text-xs font-semibold ${
                  predictionCorrect ? 'text-[#2A8A5E]' : 'text-[#B8452F]'
                }`}
              >
                {predictionCorrect
                  ? 'Spot on! Your prediction matched.'
                  : `Good try — the machine answered ${actualLabel}.`}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTeacherView}
            aria-pressed={teacherView}
            className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D] ${
              teacherView
                ? 'bg-[#12414A] text-white border-[#12414A]'
                : 'bg-white text-[#12414A] border-[#12414A]/30 hover:bg-[#12414A]/5'
            }`}
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{teacherView ? 'Hide Teacher View' : 'Show Teacher View'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
