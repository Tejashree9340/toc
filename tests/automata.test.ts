import { describe, expect, it } from 'vitest';
import { computeEpsilonClosure, runPDA, runSimulation } from '../src/engine';
import {
  ALL_MACHINES,
  DFA_MACHINE,
  EPSILON,
  LAMBDA,
  MachineDefinition,
  NFA1_MACHINE,
  NFA2_MACHINE,
  PDA_MACHINE,
} from '../src/machines';
import {
  generateAllStringsUpToLength,
  REFERENCE_PREDICATES,
  runCheckAExhaustive,
  runCheckBPresets,
  runCheckCStructure,
  runCheckDPDA,
  runCheckEUIConsistency,
} from '../src/verification';

describe('Check A: Exhaustive Language Verification (length 0 to 12, 8,191 strings per machine)', () => {
  const strings = generateAllStringsUpToLength(12);

  it('generates exactly 8,191 strings over {a, b} of length 0..12', () => {
    expect(strings.length).toBe(8191);
  });

  for (const machine of ALL_MACHINES) {
    it(`${machine.shortTitle} matches independent reference predicate on all 8,191 strings`, () => {
      const ref = REFERENCE_PREDICATES[machine.id];
      const mismatches: string[] = [];
      for (const s of strings) {
        const actual = runSimulation(machine, s).accepted;
        const expected = ref(s);
        if (actual !== expected && mismatches.length < 10) {
          mismatches.push(`"${s}" expected=${expected} actual=${actual}`);
        }
      }
      expect(mismatches).toEqual([]);
    });
  }

  it('runCheckAExhaustive reports 0 mismatches across 32,764 evaluations', () => {
    const res = runCheckAExhaustive();
    expect(res.passed).toBe(true);
    expect(res.failingStrings).toEqual([]);
  });
});

describe('Check B: 28 JFLAP Preset Tests', () => {
  it('all 28 presets match expected Accept/Reject', () => {
    const res = runCheckBPresets();
    expect(res.presetRows?.length).toBe(28);
    expect(res.passed).toBe(true);
    expect(res.failingStrings).toEqual([]);
  });
});

describe('Check C: Structure & Epsilon-Closure Invariants', () => {
  it('DFA is complete, deterministic, and has no epsilon transitions', () => {
    for (const state of DFA_MACHINE.states) {
      for (const sym of ['a', 'b']) {
        const matches = DFA_MACHINE.transitions.filter(
          (t) => t.from === state.id && t.symbol === sym
        );
        expect(matches.length).toBe(1);
      }
    }
    const epsMoves = DFA_MACHINE.transitions.filter(
      (t) => t.symbol === EPSILON || t.symbol === LAMBDA || t.symbol === ''
    );
    expect(epsMoves.length).toBe(0);
  });

  it('every state in every machine is reachable from its single start state', () => {
    for (const m of ALL_MACHINES) {
      const starts = m.states.filter((s) => s.isStart);
      expect(starts.length).toBe(1);
      const visited = new Set<string>([starts[0].id]);
      const queue = [starts[0].id];
      while (queue.length > 0) {
        const curr = queue.shift()!;
        for (const t of m.transitions) {
          if (t.from === curr && !visited.has(t.to)) {
            visited.add(t.to);
            queue.push(t.to);
          }
        }
      }
      expect(visited.size).toBe(m.states.length);
    }
  });

  it('computes chained epsilon-closure correctly (n0 -> n1 -> n2)', () => {
    const closure = computeEpsilonClosure(['n0'], NFA1_MACHINE.transitions);
    expect(closure.states).toEqual(['n0', 'n1', 'n2']);
    expect(closure.epsilonTransitions.map((t) => `${t.from}->${t.to}`)).toEqual([
      'n0->n1',
      'n1->n2',
    ]);
  });

  it('passes full runCheckCStructure', () => {
    const res = runCheckCStructure();
    expect(res.passed).toBe(true);
  });
});

describe('Check D: PDA Stack & Loop Safety Checks', () => {
  it('aab ends with one A left on the stack and is rejected', () => {
    const res = runPDA(PDA_MACHINE, 'aab');
    expect(res.accepted).toBe(false);
    expect(res.steps[res.steps.length - 1].stackAfter).toEqual(['A', 'Z']);
  });

  it('abb is rejected because the A-stack is empty when the third letter arrives', () => {
    const res = runPDA(PDA_MACHINE, 'abb');
    expect(res.accepted).toBe(false);
    const last = res.steps[res.steps.length - 1];
    expect(last.haltedEarly).toBe(true);
    expect(last.inputIndex).toBe(2);
    expect(last.consumedSymbol).toBe('b');
    expect(last.stackBefore).toEqual(['Z']);
  });

  it('empty string is rejected by PDA', () => {
    const res = runPDA(PDA_MACHINE, '');
    expect(res.accepted).toBe(false);
    expect(res.steps.length).toBe(0);
  });

  it('step limit (500) halts λ-loops safely', () => {
    const loopMachine: MachineDefinition = {
      ...PDA_MACHINE,
      transitions: [
        { id: 'l1', from: 'q0', to: 'q0', symbol: LAMBDA, stackPop: 'Z', stackPush: 'AZ' },
        { id: 'l2', from: 'q0', to: 'q0', symbol: LAMBDA, stackPop: 'A', stackPush: 'AA' },
      ],
    };
    const res = runPDA(loopMachine, 'a');
    expect(res.accepted).toBe(false);
    expect(res.rejectReason).toBe('step limit reached');
  });

  it('passes full runCheckDPDA', () => {
    expect(runCheckDPDA().passed).toBe(true);
  });
});

describe('Check E: UI & Engine Step Consistency', () => {
  it('all 28 preset tests maintain banner, trace, and final-state consistency', () => {
    const res = runCheckEUIConsistency();
    expect(res.uiCheckRows?.length).toBe(28);
    expect(res.passed).toBe(true);
  });
});
