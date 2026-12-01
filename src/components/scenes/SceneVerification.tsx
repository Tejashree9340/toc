import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  formatReportAsText,
  runFullVerification,
  VerificationReport,
} from '../../verification';

export const SceneVerification: React.FC = () => {
  const [report, setReport] = useState<VerificationReport>(() => runFullVerification());
  const [copied, setCopied] = useState(false);

  const handleRunVerification = () => {
    setCopied(false);
    setReport(runFullVerification());
  };

  const handleCopy = async () => {
    const text = formatReportAsText(report);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const text = formatReportAsText(report);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'automata-verification-report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const allFailures = report.groups.flatMap((g) =>
    g.items.filter((item) => !item.passed).map((item) => `[Check ${g.id}] ${item.name}: ${item.details}`)
  );

  return (
    <section aria-label="Verification" className="max-w-6xl mx-auto py-4 space-y-5">
      {/* Header & Action Bar */}
      <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#12414A]">
            QA Verification Suite (Checks A–E)
          </h1>
          <p className="text-base text-[#13262B]/85">
            Exhaustive verification across 8,191 strings per machine, 28 JFLAP presets, graph
            invariants, PDA stack safety, and UI consistency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRunVerification}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8A33D] text-[#13262B] font-bold text-base hover:bg-[#f0b04e] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
          >
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            <span>Run full verification</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#12414A]/25 text-sm font-semibold text-[#12414A] hover:bg-[#12414A]/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#2A8A5E]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy report'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#12414A]/25 text-sm font-semibold text-[#12414A] hover:bg-[#12414A]/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download report (.txt)</span>
          </button>
        </div>
      </div>

      {/* Overall Result Banner */}
      {report.allPassed ? (
        <div
          role="status"
          className="rounded-2xl bg-[#2A8A5E] text-white px-6 py-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-9 h-9 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                ALL CHECKS PASSED
              </h2>
              <p className="text-sm sm:text-base text-white/95">
                Every machine, exhaustive language predicate, structure invariant, PDA edge case,
                and UI step check succeeded in {report.durationMs} ms.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="rounded-2xl bg-[#B8452F] text-white px-6 py-5 shadow-lg space-y-2"
        >
          <div className="flex items-center gap-3">
            <XCircle className="w-8 h-8 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold">VERIFICATION FAILED</h2>
          </div>
          <ul className="list-disc list-inside text-sm sm:text-base space-y-1">
            {allFailures.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Grouped Reports A through E */}
      <div className="space-y-4">
        {report.groups.map((group) => (
          <div
            key={group.id}
            className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-5 shadow-md space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#12414A]/15 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#12414A]">
                  {group.title}
                </h3>
                <p className="text-sm text-[#13262B]/80 tabular-nums">{group.summary}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold text-sm self-start sm:self-center ${
                  group.passed
                    ? 'bg-[#2A8A5E] text-white'
                    : 'bg-[#B8452F] text-white'
                }`}
              >
                {group.passed ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{group.passed ? 'PASS' : 'FAIL'}</span>
              </span>
            </div>

            {/* Check Items List */}
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm">
              {group.items.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 bg-white/80 rounded-xl p-3 border border-[#12414A]/10"
                >
                  {item.passed ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#2A8A5E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="w-4 h-4 text-[#B8452F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <div className="font-semibold text-[#12414A]">{item.name}</div>
                    <div className="font-mono text-xs text-[#13262B]/80 tabular-nums">
                      {item.details}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Check B: 28 Presets Expected vs Actual Table */}
            {group.presetRows && (
              <details className="rounded-xl bg-white/85 border border-[#12414A]/15 overflow-hidden">
                <summary className="px-4 py-2.5 text-sm font-semibold text-[#12414A] cursor-pointer hover:bg-[#12414A]/5">
                  View all 28 preset comparisons (Expected vs. Actual)
                </summary>
                <div className="overflow-x-auto border-t border-[#12414A]/10">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-[#12414A] text-white text-xs">
                      <tr>
                        <th className="py-2 px-3">Machine</th>
                        <th className="py-2 px-3">String</th>
                        <th className="py-2 px-3">Expected</th>
                        <th className="py-2 px-3">Actual</th>
                        <th className="py-2 px-3">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.presetRows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-t border-[#12414A]/10">
                          <td className="py-1.5 px-3 font-medium">{row.machineLabel}</td>
                          <td className="py-1.5 px-3 font-mono">
                            {row.input === '' ? 'empty string (ε)' : row.input}
                          </td>
                          <td className="py-1.5 px-3">{row.expected}</td>
                          <td className="py-1.5 px-3">{row.actual}</td>
                          <td className="py-1.5 px-3 font-bold">
                            <span className={row.passed ? 'text-[#2A8A5E]' : 'text-[#B8452F]'}>
                              {row.passed ? 'PASS' : 'FAIL'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}

            {/* Failing Strings Table (if any) */}
            {group.failingStrings.length > 0 && (
              <div className="rounded-xl border border-[#B8452F]/40 bg-[#B8452F]/10 overflow-hidden">
                <div className="px-4 py-2 bg-[#B8452F] text-white text-sm font-bold">
                  Failing Strings (first {group.failingStrings.length})
                </div>
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[#B8452F]/20 text-xs">
                      <th className="py-2 px-3">Machine</th>
                      <th className="py-2 px-3">String</th>
                      <th className="py-2 px-3">Expected</th>
                      <th className="py-2 px-3">Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.failingStrings.map((f, fIdx) => (
                      <tr key={fIdx} className="border-t border-[#B8452F]/15">
                        <td className="py-1.5 px-3">{f.machineLabel}</td>
                        <td className="py-1.5 px-3 font-mono">
                          {f.input === '' ? 'empty string' : f.input}
                        </td>
                        <td className="py-1.5 px-3">{f.expected}</td>
                        <td className="py-1.5 px-3">{f.actual}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
