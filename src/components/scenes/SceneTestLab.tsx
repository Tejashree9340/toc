import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, PlayCircle, XCircle } from 'lucide-react';
import { runSimulation } from '../../engine';
import { ALL_MACHINES, MachineDefinition } from '../../machines';

interface SceneTestLabProps {
  onInspectTest: (machineId: MachineDefinition['id'], input: string) => void;
}

interface TestRow {
  machine: MachineDefinition;
  input: string;
  expected: 'Accept' | 'Reject';
  actual: 'Accept' | 'Reject';
  passed: boolean;
  reason?: string;
}

export const SceneTestLab: React.FC<SceneTestLabProps> = ({ onInspectTest }) => {
  const [hasRun, setHasRun] = useState(true);
  const [runCounter, setRunCounter] = useState(1);

  const rows: TestRow[] = useMemo(() => {
    if (!hasRun) return [];
    const results: TestRow[] = [];
    for (const machine of ALL_MACHINES) {
      for (const test of machine.tests) {
        const sim = runSimulation(machine, test.input);
        const actual: 'Accept' | 'Reject' = sim.accepted ? 'Accept' : 'Reject';
        results.push({
          machine,
          input: test.input,
          expected: test.expected,
          actual,
          passed: actual === test.expected,
          reason: sim.rejectReason,
        });
      }
    }
    return results;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasRun, runCounter]);

  const passedCount = rows.filter((r) => r.passed).length;

  return (
    <section aria-label="Test lab" className="max-w-6xl mx-auto py-4 space-y-5">
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#12414A]">
            Test Lab: All 28 JFLAP Verification Strings
          </h1>
          <p className="text-base text-[#13262B]/85">
            Every row runs directly through the pure simulation engine—zero hard-coded answers.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {hasRun && (
            <div
              role="status"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-base tabular-nums ${
                passedCount === rows.length
                  ? 'bg-[#2A8A5E] text-white'
                  : 'bg-[#B8452F] text-white'
              }`}
            >
              {passedCount === rows.length ? (
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <XCircle className="w-5 h-5" aria-hidden="true" />
              )}
              <span>
                {passedCount} / {rows.length} Passed
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setHasRun(true);
              setRunCounter((c) => c + 1);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8A33D] text-[#13262B] font-bold text-base hover:bg-[#f0b04e] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
          >
            <PlayCircle className="w-5 h-5" aria-hidden="true" />
            <span>Run all tests</span>
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] shadow-lg overflow-hidden border border-black/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-base">
            <thead className="bg-[#12414A] text-white text-sm">
              <tr>
                <th className="py-3 px-4 font-semibold">#</th>
                <th className="py-3 px-4 font-semibold">Machine</th>
                <th className="py-3 px-4 font-semibold">Input String</th>
                <th className="py-3 px-4 font-semibold">Expected</th>
                <th className="py-3 px-4 font-semibold">Actual</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Drive</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={`${row.machine.id}-${idx}`}
                  className="border-t border-[#12414A]/10 hover:bg-white/70 transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono text-sm text-[#13262B]/65 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-[#12414A]">
                    {row.machine.shortTitle}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold">
                    {row.input === '' ? 'empty string (ε)' : row.input}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        row.expected === 'Accept' ? 'text-[#2A8A5E]' : 'text-[#B8452F]'
                      }`}
                    >
                      {row.expected === 'Accept' ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{row.expected}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        row.actual === 'Accept' ? 'text-[#2A8A5E]' : 'text-[#B8452F]'
                      }`}
                    >
                      {row.actual === 'Accept' ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{row.actual}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-sm font-bold ${
                        row.passed
                          ? 'bg-[#2A8A5E]/15 text-[#1F6A47]'
                          : 'bg-[#B8452F]/15 text-[#8A2B18]'
                      }`}
                    >
                      {row.passed ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{row.passed ? 'Pass' : 'Fail'}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onInspectTest(row.machine.id, row.input)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#1C6E7D] hover:text-[#12414A] underline underline-offset-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D] rounded px-1"
                    >
                      <span>Watch</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
