import React from 'react';
import { SimulationResult } from '../../engine';
import { MachineDefinition } from '../../machines';
import { AutomatonMap } from '../AutomatonMap';
import { MachineControls } from '../MachineControls';
import { TeacherPanel } from '../TeacherPanel';
import { GlossaryTermKey, KidGlossaryBar } from '../TermPopover';

interface SceneMachineShellProps {
  machine: MachineDefinition;
  inputString: string;
  onChangeInput: (val: string) => void;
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
  reduceMotion: boolean;
  prediction: 'Accept' | 'Reject' | null;
  onSelectPrediction: (guess: 'Accept' | 'Reject') => void;
  score: { correct: number; total: number };
}

export const SceneMachineShell: React.FC<SceneMachineShellProps> = ({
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
  reduceMotion,
  prediction,
  onSelectPrediction,
  score,
}) => {
  const glossaryTerms: GlossaryTermKey[] =
    machine.kind === 'dfa'
      ? ['state', 'transition', 'final state']
      : machine.kind === 'nfa'
        ? ['state', 'transition', 'final state', 'ε']
        : ['state', 'transition', 'final state', 'stack', 'ε'];

  const currentStep = stepIndex > 0 ? simulation.steps[stepIndex - 1] : null;
  const activeStack =
    machine.kind === 'pda'
      ? currentStep?.stackAfter ?? simulation.initialStack ?? ['Z']
      : [];

  return (
    <section aria-label={machine.title} className="max-w-7xl mx-auto py-3 space-y-4">
      {/* Header + Kid-Friendly Story Caption + Tap-for-Meaning Bar */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] px-5 py-4 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#12414A]">
            {machine.title}
          </h1>
          <p className="text-base text-[#13262B]/90">{machine.storyCaption}</p>
        </div>

        <div className="shrink-0">
          <KidGlossaryBar terms={glossaryTerms} />
        </div>
      </div>

      {/* Main Stage: Map (+ PDA Roof Stack Tower when PDA) */}
      <div className={machine.kind === 'pda' ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch' : ''}>
        <div className={machine.kind === 'pda' ? 'lg:col-span-9' : ''}>
          <AutomatonMap
            machine={machine}
            simulation={simulation}
            stepIndex={stepIndex}
            speed={speed}
            reduceMotion={reduceMotion}
            onStageClick={onStepForward}
          />
        </div>

        {machine.kind === 'pda' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="lg:col-span-3 rounded-2xl bg-[#0D3037] border border-white/15 p-4 shadow-lg flex flex-col justify-between"
          >
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-white">Roof Box Stack</h2>
              <p className="text-sm text-white/75">
                {activeStack.length <= 1
                  ? 'Roof is empty (only base Z)'
                  : `${activeStack.length - 1} A-box${activeStack.length - 1 === 1 ? '' : 'es'} on the roof`}
              </p>
            </div>

            <div className="my-4 flex-1 flex flex-col justify-end items-center min-h-[180px] bg-[#12414A] rounded-xl p-4 border border-white/10">
              <div className="flex flex-col items-center gap-1.5 w-full max-w-[140px]">
                {activeStack.map((sym, idx) => {
                  const isBase = sym === 'Z';
                  const isTop = idx === 0;
                  return (
                    <div
                      key={`${idx}-${sym}-${activeStack.length}`}
                      className={`w-full py-2 px-3 rounded-lg font-mono text-base font-bold text-center border-2 transition-all ${
                        isBase
                          ? 'bg-[#1C6E7D] text-white border-[#8CC5CF]'
                          : isTop
                            ? 'bg-[#E8A33D] text-[#13262B] border-white animate-box-in'
                            : 'bg-[#EAF2F1] text-[#13262B] border-[#13262B]/40'
                      }`}
                    >
                      {isBase ? 'Z (Base)' : `${sym} (Box)`}
                    </div>
                  );
                })}
              </div>
              <div className="w-full max-w-[160px] h-2 bg-[#E8A33D] rounded-full mt-2" />
              <span className="text-xs text-white/70 mt-1">Car Roof Rack</span>
            </div>

            <div className="text-xs font-mono text-[#9FD6DF] text-center">
              Top → [{activeStack.join(', ')}]
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <MachineControls
        machine={machine}
        inputString={inputString}
        onChangeInput={onChangeInput}
        simulation={simulation}
        stepIndex={stepIndex}
        onStepForward={onStepForward}
        onStepBack={onStepBack}
        onReset={onReset}
        autoPlay={autoPlay}
        onToggleAutoPlay={onToggleAutoPlay}
        speed={speed}
        onChangeSpeed={onChangeSpeed}
        teacherView={teacherView}
        onToggleTeacherView={onToggleTeacherView}
        prediction={prediction}
        onSelectPrediction={onSelectPrediction}
        score={score}
      />

      {/* Optional Teacher View */}
      {teacherView && (
        <TeacherPanel machine={machine} simulation={simulation} stepIndex={stepIndex} />
      )}
    </section>
  );
};
