import React, { useEffect, useRef } from 'react';
import { SimulationResult } from '../engine';
import { EPSILON, LAMBDA, MachineDefinition } from '../machines';

interface TeacherPanelProps {
  machine: MachineDefinition;
  simulation: SimulationResult;
  stepIndex: number;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  machine,
  simulation,
  stepIndex,
}) => {
  const traceEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof traceEndRef.current?.scrollIntoView === 'function') {
      traceEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [stepIndex]);

  const startState = machine.states.find((s) => s.isStart)?.id ?? machine.states[0].id;
  const finalStates = machine.states.filter((s) => s.isFinal).map((s) => s.id);
  const currentStep = stepIndex > 0 ? simulation.steps[stepIndex - 1] : null;
  const highlightedIds = new Set<string>([
    ...(currentStep?.traversedTransitions.map((t) => t.id) ?? []),
    ...(currentStep?.epsilonTransitions.map((t) => t.id) ?? []),
    ...(stepIndex === 0 ? simulation.initialEpsilonTransitions.map((t) => t.id) : []),
  ]);

  const completedSteps = simulation.steps.slice(0, stepIndex);

  return (
    <aside
      aria-label="Teacher view"
      onClick={(e) => e.stopPropagation()}
      className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-5 shadow-lg border border-black/10 grid grid-cols-1 lg:grid-cols-3 gap-6"
    >
      {/* Column 1: Formal Definition */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[#12414A]">
          Formal Definition
        </h3>
        <div className="font-mono text-sm space-y-1.5 bg-white/80 rounded-xl p-3.5 border border-[#12414A]/15">
          <p className="font-semibold text-[#12414A]">
            {machine.kind === 'pda'
              ? 'M = (Q, Σ, Γ, δ, q₀, Z, F)'
              : 'M = (Q, Σ, δ, q₀, F)'}
          </p>
          <p>
            <span className="font-semibold">Q</span> = {'{'}
            {machine.states.map((s) => s.id).join(', ')}
            {'}'}
          </p>
          <p>
            <span className="font-semibold">Σ</span> = {'{'}
            {machine.alphabet.join(', ')}
            {'}'}
          </p>
          {machine.kind === 'pda' && machine.stackAlphabet && (
            <>
              <p>
                <span className="font-semibold">Γ</span> = {'{'}
                {machine.stackAlphabet.join(', ')}
                {'}'}
              </p>
              <p>
                <span className="font-semibold">Start Stack</span> = {machine.startStackSymbol ?? 'Z'}
              </p>
            </>
          )}
          <p>
            <span className="font-semibold">q₀</span> = {startState}
          </p>
          <p>
            <span className="font-semibold">F</span> = {'{'}
            {finalStates.join(', ')}
            {'}'}
          </p>
        </div>
      </div>

      {/* Column 2: Transition Table δ */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[#12414A]">
          Transition Function δ
        </h3>
        <div className="max-h-56 overflow-y-auto rounded-xl border border-[#12414A]/15 bg-white/80">
          <table className="w-full text-left font-mono text-sm border-collapse">
            <thead className="sticky top-0 bg-[#12414A] text-white text-xs">
              <tr>
                <th className="py-2 px-3 font-semibold">State</th>
                <th className="py-2 px-3 font-semibold">Input</th>
                {machine.kind === 'pda' && (
                  <th className="py-2 px-3 font-semibold">Stack</th>
                )}
                <th className="py-2 px-3 font-semibold">Next</th>
              </tr>
            </thead>
            <tbody>
              {machine.transitions.map((t) => {
                const isHighlighted = highlightedIds.has(t.id);
                return (
                  <tr
                    key={t.id}
                    className={`border-t border-[#12414A]/10 transition-colors ${
                      isHighlighted
                        ? 'bg-[#E8A33D]/35 font-semibold text-[#13262B]'
                        : 'hover:bg-[#1C6E7D]/10'
                    }`}
                  >
                    <td className="py-1.5 px-3">{t.from}</td>
                    <td className="py-1.5 px-3">
                      {t.symbol === '' ? EPSILON : t.symbol}
                    </td>
                    {machine.kind === 'pda' && (
                      <td className="py-1.5 px-3">
                        {t.stackPop} → {t.stackPush ?? LAMBDA}
                      </td>
                    )}
                    <td className="py-1.5 px-3">{t.to}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Column 3: Step-by-Step Trace */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[#12414A]">
          Execution Trace
        </h3>
        <div className="h-56 overflow-y-auto rounded-xl border border-[#12414A]/15 bg-white/80 p-3 font-mono text-sm space-y-1.5 tabular-nums">
          <div className="text-[#12414A]/80">
            0. Start: {'{'}
            {simulation.initialStates.join(', ')}
            {'}'}
            {simulation.initialStack ? ` · stack [${simulation.initialStack.join(', ')}]` : ''}
          </div>
          {completedSteps.length === 0 ? (
            <p className="text-[#13262B]/60 italic pt-1">
              Press Next to feed the first letter.
            </p>
          ) : (
            completedSteps.map((step) => {
              const isCurrent = step.stepNumber === stepIndex;
              return (
                <div
                  key={step.stepNumber}
                  className={`rounded-lg px-2.5 py-1.5 ${
                    step.haltedEarly
                      ? 'bg-[#B8452F]/15 text-[#8A2B18] font-semibold'
                      : isCurrent
                        ? 'bg-[#E8A33D]/35 text-[#13262B] font-semibold'
                        : 'text-[#13262B]'
                  }`}
                >
                  <div>
                    {step.stepNumber}. [{step.consumedSymbol}] {step.traceLine}
                  </div>
                  {step.traceDetails.length > 1 && (
                    <div className="text-xs text-[#13262B]/75 pl-4 mt-0.5">
                      {step.traceDetails.slice(1).join(' · ')}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={traceEndRef} />
        </div>
      </div>
    </aside>
  );
};
