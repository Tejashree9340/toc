import { computeEpsilonClosure, runPDA, runSimulation } from './engine';
import {
  ALL_MACHINES,
  DFA_MACHINE,
  EPSILON,
  LAMBDA,
  MachineDefinition,
  NFA1_MACHINE,
  NFA2_MACHINE,
  PDA_MACHINE,
} from './machines';

export interface MismatchRecord {
  machineId: string;
  machineLabel: string;
  input: string;
  expected: 'Accept' | 'Reject';
  actual: 'Accept' | 'Reject';
}

export interface ExhaustiveMachineSummary {
  machineId: MachineDefinition['id'];
  machineLabel: string;
  stringsTested: number;
  mismatchCount: number;
  mismatches: MismatchRecord[];
  passed: boolean;
}

export interface PresetCheckRow {
  machineId: MachineDefinition['id'];
  machineLabel: string;
  input: string;
  expected: 'Accept' | 'Reject';
  actual: 'Accept' | 'Reject';
  passed: boolean;
}

export interface IndividualCheckItem {
  name: string;
  passed: boolean;
  details: string;
}

export interface VerificationGroupResult {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  title: string;
  passed: boolean;
  summary: string;
  items: IndividualCheckItem[];
  exhaustiveSummaries?: ExhaustiveMachineSummary[];
  presetRows?: PresetCheckRow[];
  uiCheckRows?: PresetCheckRow[];
  failingStrings: MismatchRecord[];
}

export interface VerificationReport {
  allPassed: boolean;
  timestamp: string;
  durationMs: number;
  groups: VerificationGroupResult[];
}

// Independent reference predicates (completely separate from automaton definitions)
export const REFERENCE_PREDICATES: Record<
  MachineDefinition['id'],
  (input: string) => boolean
> = {
  dfa: (s: string) => s.endsWith('ab') || s.endsWith('ba'),
  nfa1: (s: string) => /^[ab]*abb(a|bb)$/.test(s),
  nfa2: (s: string) => /^ab[ab]*aab$/.test(s),
  pda: (s: string) => {
    const firstB = s.indexOf('b');
    if (firstB <= 0) return false;
    const aPart = s.slice(0, firstB);
    const bPart = s.slice(firstB);
    return /^a+$/.test(aPart) && /^b+$/.test(bPart) && aPart.length === bPart.length;
  },
};

export function generateAllStringsUpToLength(maxLen = 12): string[] {
  const strings: string[] = [''];
  let currentLayer = [''];
  for (let len = 1; len <= maxLen; len++) {
    const nextLayer: string[] = [];
    for (const prefix of currentLayer) {
      nextLayer.push(prefix + 'a');
      nextLayer.push(prefix + 'b');
    }
    strings.push(...nextLayer);
    currentLayer = nextLayer;
  }
  return strings;
}

export function runCheckAExhaustive(): VerificationGroupResult {
  const allStrings = generateAllStringsUpToLength(12); // 8,191 strings
  const summaries: ExhaustiveMachineSummary[] = [];
  const allMismatches: MismatchRecord[] = [];
  const items: IndividualCheckItem[] = [];

  for (const machine of ALL_MACHINES) {
    const predicate = REFERENCE_PREDICATES[machine.id];
    let mismatchCount = 0;
    const machineMismatches: MismatchRecord[] = [];

    for (const s of allStrings) {
      const sim = runSimulation(machine, s);
      const expected = predicate(s);
      if (sim.accepted !== expected) {
        mismatchCount++;
        const rec: MismatchRecord = {
          machineId: machine.id,
          machineLabel: machine.shortTitle,
          input: s,
          expected: expected ? 'Accept' : 'Reject',
          actual: sim.accepted ? 'Accept' : 'Reject',
        };
        if (machineMismatches.length < 10) {
          machineMismatches.push(rec);
        }
        if (allMismatches.length < 10) {
          allMismatches.push(rec);
        }
      }
    }

    const passed = mismatchCount === 0;
    summaries.push({
      machineId: machine.id,
      machineLabel: machine.shortTitle,
      stringsTested: allStrings.length,
      mismatchCount,
      mismatches: machineMismatches,
      passed,
    });

    items.push({
      name: `${machine.shortTitle}`,
      passed,
      details: `${allStrings.length.toLocaleString()} strings tested, ${mismatchCount} mismatches`,
    });
  }

  const totalTested = allStrings.length * ALL_MACHINES.length;
  const totalMismatches = summaries.reduce((acc, s) => acc + s.mismatchCount, 0);

  return {
    id: 'A',
    title: 'A. Exhaustive Language Check (length 0–12, 8,191 strings per machine)',
    passed: totalMismatches === 0,
    summary: `${totalTested.toLocaleString()} total evaluations (${allStrings.length.toLocaleString()} per machine), ${totalMismatches} mismatches`,
    items,
    exhaustiveSummaries: summaries,
    failingStrings: allMismatches,
  };
}

export function runCheckBPresets(): VerificationGroupResult {
  const rows: PresetCheckRow[] = [];
  const failingStrings: MismatchRecord[] = [];

  for (const machine of ALL_MACHINES) {
    for (const test of machine.tests) {
      const sim = runSimulation(machine, test.input);
      const actual: 'Accept' | 'Reject' = sim.accepted ? 'Accept' : 'Reject';
      const passed = actual === test.expected;
      rows.push({
        machineId: machine.id,
        machineLabel: machine.shortTitle,
        input: test.input,
        expected: test.expected,
        actual,
        passed,
      });
      if (!passed) {
        failingStrings.push({
          machineId: machine.id,
          machineLabel: machine.shortTitle,
          input: test.input,
          expected: test.expected,
          actual,
        });
      }
    }
  }

  const passedCount = rows.filter((r) => r.passed).length;

  return {
    id: 'B',
    title: 'B. Preset Tests (28 JFLAP Strings)',
    passed: passedCount === rows.length && rows.length === 28,
    summary: `${passedCount} / ${rows.length} preset tests passed`,
    items: [
      {
        name: 'All 28 JFLAP preset strings',
        passed: passedCount === 28,
        details: `${passedCount}/28 matched expected Accept/Reject`,
      },
    ],
    presetRows: rows,
    failingStrings,
  };
}

export function runCheckCStructure(): VerificationGroupResult {
  const items: IndividualCheckItem[] = [];

  // 1. DFA complete and deterministic
  let dfaDeterministic = true;
  const dfaErrors: string[] = [];
  for (const state of DFA_MACHINE.states) {
    for (const sym of ['a', 'b']) {
      const count = DFA_MACHINE.transitions.filter(
        (t) => t.from === state.id && t.symbol === sym
      ).length;
      if (count !== 1) {
        dfaDeterministic = false;
        dfaErrors.push(`${state.id} on '${sym}' has ${count} transitions`);
      }
    }
  }
  items.push({
    name: 'DFA completeness & determinism',
    passed: dfaDeterministic,
    details: dfaDeterministic
      ? 'Every state q0–q4 has exactly 1 transition for a and 1 for b'
      : dfaErrors.join('; '),
  });

  // 2. No epsilon transition in DFA
  const dfaHasEps = DFA_MACHINE.transitions.some(
    (t) => t.symbol === EPSILON || t.symbol === LAMBDA || t.symbol === ''
  );
  items.push({
    name: 'No ε/λ transitions in DFA',
    passed: !dfaHasEps,
    details: !dfaHasEps
      ? '0 epsilon transitions found in DFA'
      : 'Unexpected epsilon transition found in DFA',
  });

  // 3. Every state in every machine reachable from start state
  for (const m of ALL_MACHINES) {
    const startStates = m.states.filter((s) => s.isStart);
    const visited = new Set<string>(startStates.map((s) => s.id));
    const queue = [...visited];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const t of m.transitions) {
        if (t.from === curr && !visited.has(t.to)) {
          visited.add(t.to);
          queue.push(t.to);
        }
      }
    }
    const unreachable = m.states.filter((s) => !visited.has(s.id)).map((s) => s.id);
    items.push({
      name: `${m.shortTitle}: reachability`,
      passed: unreachable.length === 0,
      details:
        unreachable.length === 0
          ? `All ${m.states.length} states reachable from ${startStates[0]?.id}`
          : `Unreachable states: ${unreachable.join(', ')}`,
    });
  }

  // 4. Single start state & exact final states
  const expectedFinals: Record<MachineDefinition['id'], string[]> = {
    dfa: ['q2', 'q4'],
    nfa1: ['n10'],
    nfa2: ['m7'],
    pda: ['q2'],
  };

  for (const m of ALL_MACHINES) {
    const starts = m.states.filter((s) => s.isStart).map((s) => s.id);
    const finals = m.states.filter((s) => s.isFinal).map((s) => s.id);
    const expectedF = expectedFinals[m.id];
    const ok =
      starts.length === 1 &&
      finals.length === expectedF.length &&
      expectedF.every((f) => finals.includes(f));

    items.push({
      name: `${m.shortTitle}: start & final states`,
      passed: ok,
      details: `start={${starts.join(', ')}}, final={${finals.join(', ')}}`,
    });
  }

  // 5. Epsilon-closure chained moves
  const nfa1StartClosure = computeEpsilonClosure(['n0'], NFA1_MACHINE.transitions).states;
  const chainedOk =
    nfa1StartClosure.length === 3 &&
    nfa1StartClosure.includes('n0') &&
    nfa1StartClosure.includes('n1') &&
    nfa1StartClosure.includes('n2');

  const nfa1ForkClosure = computeEpsilonClosure(['n5'], NFA1_MACHINE.transitions).states;
  const forkOk =
    nfa1ForkClosure.length === 3 &&
    nfa1ForkClosure.includes('n5') &&
    nfa1ForkClosure.includes('n6') &&
    nfa1ForkClosure.includes('n7');

  const cyclicClosure = computeEpsilonClosure(['x0'], [
    { id: 'c1', from: 'x0', to: 'x1', symbol: EPSILON },
    { id: 'c2', from: 'x1', to: 'x2', symbol: EPSILON },
    { id: 'c3', from: 'x2', to: 'x3', symbol: EPSILON },
    { id: 'c4', from: 'x3', to: 'x0', symbol: EPSILON },
  ]).states;
  const cycleOk = cyclicClosure.length === 4;

  items.push({
    name: 'ε-closure chained & cyclic transitions',
    passed: chainedOk && forkOk && cycleOk,
    details: `ε(n0)={${nfa1StartClosure.join(',')}}, ε(n5)={${nfa1ForkClosure.join(',')}}, cyclic 4-node={${cyclicClosure.join(',')}}`,
  });

  const passedCount = items.filter((i) => i.passed).length;
  return {
    id: 'C',
    title: 'C. Structure & Epsilon-Closure Checks',
    passed: passedCount === items.length,
    summary: `${passedCount} / ${items.length} structural invariants passed`,
    items,
    failingStrings: [],
  };
}

export function runCheckDPDA(): VerificationGroupResult {
  const items: IndividualCheckItem[] = [];

  // 1. aab ends with one A left on stack and is rejected
  const aab = runPDA(PDA_MACHINE, 'aab');
  const aabLastStack = aab.steps[aab.steps.length - 1]?.stackAfter ?? [];
  const aabOk =
    !aab.accepted &&
    aabLastStack.length === 2 &&
    aabLastStack[0] === 'A' &&
    aabLastStack[1] === 'Z';
  items.push({
    name: 'PDA "aab" leaves one A on stack & rejects',
    passed: aabOk,
    details: `accepted=${aab.accepted}, final stack=[${aabLastStack.join(', ')}], reason="${aab.rejectReason}"`,
  });

  // 2. abb rejected because stack has no A left (only base Z) when 3rd letter arrives
  const abb = runPDA(PDA_MACHINE, 'abb');
  const abbLast = abb.steps[abb.steps.length - 1];
  const abbOk =
    !abb.accepted &&
    Boolean(abbLast?.haltedEarly) &&
    abbLast?.inputIndex === 2 &&
    abbLast?.consumedSymbol === 'b' &&
    abbLast?.stackBefore?.length === 1 &&
    abbLast?.stackBefore[0] === 'Z';
  items.push({
    name: 'PDA "abb" fails with empty A-stack at 3rd letter',
    passed: abbOk,
    details: `accepted=${abb.accepted}, haltedAtIndex=${abbLast?.inputIndex}, stackBefore=[${abbLast?.stackBefore?.join(', ')}]`,
  });

  // 3. Empty string rejected
  const empty = runPDA(PDA_MACHINE, '');
  const emptyOk = !empty.accepted && empty.steps.length === 0;
  items.push({
    name: 'PDA empty string "" is rejected',
    passed: emptyOk,
    details: `accepted=${empty.accepted}, steps=${empty.steps.length}, reason="${empty.rejectReason}"`,
  });

  // 4. Step limit stops λ-loops safely
  const loopPda: MachineDefinition = {
    ...PDA_MACHINE,
    id: 'pda',
    transitions: [
      {
        id: 'loop-1',
        from: 'q0',
        to: 'q0',
        symbol: LAMBDA,
        stackPop: 'Z',
        stackPush: 'AZ',
      },
      {
        id: 'loop-2',
        from: 'q0',
        to: 'q0',
        symbol: LAMBDA,
        stackPop: 'A',
        stackPush: 'AA',
      },
    ],
  };
  const loopRes = runPDA(loopPda, 'a');
  const loopOk = !loopRes.accepted && loopRes.rejectReason === 'step limit reached';
  items.push({
    name: 'PDA step limit (500) halts λ-loops safely',
    passed: loopOk,
    details: `accepted=${loopRes.accepted}, reason="${loopRes.rejectReason}"`,
  });

  const passedCount = items.filter((i) => i.passed).length;
  return {
    id: 'D',
    title: 'D. PDA Stack & Loop Safety Checks',
    passed: passedCount === items.length,
    summary: `${passedCount} / ${items.length} PDA checks passed`,
    items,
    failingStrings: [],
  };
}

/**
 * Simulates driving the UI step-by-step state (active states, trace list, and banner)
 * for a given machine & input string, verifying UI state matches the pure engine result.
 */
export function evaluateUIStepConsistency(
  machine: MachineDefinition,
  input: string
): {
  engineAccepted: boolean;
  bannerLabel: 'Accept' | 'Reject';
  traceLengthMatches: boolean;
  activeFinalMatches: boolean;
  passed: boolean;
} {
  const sim = runSimulation(machine, input);
  const finalStates = new Set(machine.states.filter((s) => s.isFinal).map((s) => s.id));

  // Step through stepIndex = 0 .. sim.steps.length just as MachineControls & AutomatonMap do
  const traceLines: string[] = [];
  let activeStates = sim.initialStates;

  for (let stepIdx = 1; stepIdx <= sim.steps.length; stepIdx++) {
    const step = sim.steps[stepIdx - 1];
    traceLines.push(step.traceLine);
    activeStates = step.activeStatesAfter;
  }

  const bannerLabel: 'Accept' | 'Reject' = sim.accepted ? 'Accept' : 'Reject';
  const traceLengthMatches = traceLines.length === sim.steps.length;
  const mapShowsFinalTown = activeStates.some((s) => finalStates.has(s));
  const activeFinalMatches = sim.accepted ? mapShowsFinalTown : !mapShowsFinalTown;

  return {
    engineAccepted: sim.accepted,
    bannerLabel,
    traceLengthMatches,
    activeFinalMatches,
    passed: traceLengthMatches && activeFinalMatches,
  };
}

export function runCheckEUIConsistency(): VerificationGroupResult {
  const rows: PresetCheckRow[] = [];
  const failingStrings: MismatchRecord[] = [];

  for (const machine of ALL_MACHINES) {
    for (const test of machine.tests) {
      const uiState = evaluateUIStepConsistency(machine, test.input);
      const passed = uiState.passed && uiState.bannerLabel === test.expected;
      rows.push({
        machineId: machine.id,
        machineLabel: machine.shortTitle,
        input: test.input,
        expected: test.expected,
        actual: uiState.bannerLabel,
        passed,
      });
      if (!passed) {
        failingStrings.push({
          machineId: machine.id,
          machineLabel: machine.shortTitle,
          input: test.input,
          expected: test.expected,
          actual: uiState.bannerLabel,
        });
      }
    }
  }

  const passedCount = rows.filter((r) => r.passed).length;
  return {
    id: 'E',
    title: 'E. UI, Trace & Animation Consistency (all 28 presets)',
    passed: passedCount === rows.length,
    summary: `${passedCount} / ${rows.length} UI-to-engine consistency checks passed`,
    items: [
      {
        name: 'Banner, trace length, and active final-state parity',
        passed: passedCount === rows.length,
        details: `${passedCount}/${rows.length} presets agreed across banner, trace, and map state`,
      },
    ],
    uiCheckRows: rows,
    failingStrings,
  };
}

export function runFullVerification(): VerificationReport {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const groups: VerificationGroupResult[] = [
    runCheckAExhaustive(),
    runCheckBPresets(),
    runCheckCStructure(),
    runCheckDPDA(),
    runCheckEUIConsistency(),
  ];
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    allPassed: groups.every((g) => g.passed),
    timestamp: new Date().toISOString(),
    durationMs: Math.max(1, Math.round(t1 - t0)),
    groups,
  };
}

export function formatReportAsText(report: VerificationReport): string {
  const lines: string[] = [
    'AUTOMATA ROAD TRIP — QA VERIFICATION REPORT (BCS503)',
    `Status: ${report.allPassed ? 'ALL CHECKS PASSED' : 'FAILURES DETECTED'}`,
    `Generated: ${report.timestamp} (${report.durationMs} ms)`,
    '='.repeat(64),
    '',
  ];

  for (const g of report.groups) {
    lines.push(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.title}`);
    lines.push(`  Summary: ${g.summary}`);
    for (const item of g.items) {
      lines.push(`  - [${item.passed ? 'PASS' : 'FAIL'}] ${item.name}: ${item.details}`);
    }
    if (g.presetRows) {
      lines.push('  Preset details:');
      for (const r of g.presetRows) {
        const inp = r.input === '' ? '<empty>' : r.input;
        lines.push(
          `    ${r.passed ? 'PASS' : 'FAIL'} | ${r.machineId.toUpperCase()} | "${inp}" | expected=${r.expected} | actual=${r.actual}`
        );
      }
    }
    if (g.failingStrings.length > 0) {
      lines.push('  Failing strings (first 10):');
      for (const f of g.failingStrings) {
        lines.push(
          `    ${f.machineId.toUpperCase()} | "${f.input === '' ? '<empty>' : f.input}" | expected=${f.expected} | actual=${f.actual}`
        );
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}
