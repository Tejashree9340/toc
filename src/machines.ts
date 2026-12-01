export type MachineKind = 'dfa' | 'nfa' | 'pda';

export interface MachineState {
  id: string;
  label: string;
  townName: string;
  x: number;
  y: number;
  isStart?: boolean;
  isFinal?: boolean;
}

export interface Transition {
  id: string;
  from: string;
  to: string;
  /** Input symbol ('a', 'b', or 'ε' / 'λ' for empty move) */
  symbol: string;
  /** Optional PDA stack precondition (top of stack symbol) */
  stackPop?: string;
  /** Optional PDA replacement string pushed to stack ('λ' means pop without pushing) */
  stackPush?: string;
  /** Visual curvature offset in SVG space for parallel/opposite curves */
  curve?: number;
  /** Visual self-loop angle in degrees (-90 is straight up, 90 is straight down) */
  loopAngle?: number;
  /** Optional label position along path (0..1) */
  labelT?: number;
}

export interface PresetTest {
  input: string;
  expected: 'Accept' | 'Reject';
  note?: string;
}

export interface MachineDefinition {
  id: 'dfa' | 'nfa1' | 'nfa2' | 'pda';
  sceneNumber: number;
  kind: MachineKind;
  title: string;
  shortTitle: string;
  regexOrLanguage: string;
  storyCaption: string;
  alphabet: string[];
  stackAlphabet?: string[];
  startStackSymbol?: string;
  states: MachineState[];
  transitions: Transition[];
  tests: PresetTest[];
  defaultTestInput: string;
}

export const EPSILON = 'ε';
export const LAMBDA = 'λ';

export const DFA_MACHINE: MachineDefinition = {
  id: 'dfa',
  sceneNumber: 2,
  kind: 'dfa',
  title: 'DFA: Strings ending with ab or ba',
  shortTitle: 'DFA (ends with ab or ba)',
  regexOrLanguage: 'L = { w ∈ {a, b}* | w ends with ab or ba }',
  storyCaption:
    'The car has a very short memory. It only remembers its last two turns.',
  alphabet: ['a', 'b'],
  states: [
    { id: 'q0', label: 'q0', townName: 'Start Town', x: 120, y: 205, isStart: true },
    { id: 'q1', label: 'q1', townName: 'Last was a', x: 375, y: 105 },
    { id: 'q2', label: 'q2', townName: 'Ends in ab', x: 695, y: 105, isFinal: true },
    { id: 'q3', label: 'q3', townName: 'Last was b', x: 375, y: 305 },
    { id: 'q4', label: 'q4', townName: 'Ends in ba', x: 695, y: 305, isFinal: true },
  ],
  transitions: [
    { id: 'dfa-q0-a', from: 'q0', to: 'q1', symbol: 'a', curve: -16 },
    { id: 'dfa-q0-b', from: 'q0', to: 'q3', symbol: 'b', curve: 16 },
    { id: 'dfa-q1-a', from: 'q1', to: 'q1', symbol: 'a', loopAngle: -90 },
    { id: 'dfa-q1-b', from: 'q1', to: 'q2', symbol: 'b', curve: -16 },
    { id: 'dfa-q2-a', from: 'q2', to: 'q4', symbol: 'a', curve: 36 },
    { id: 'dfa-q2-b', from: 'q2', to: 'q3', symbol: 'b', curve: -22, labelT: 0.28 },
    { id: 'dfa-q3-a', from: 'q3', to: 'q4', symbol: 'a', curve: 16 },
    { id: 'dfa-q3-b', from: 'q3', to: 'q3', symbol: 'b', loopAngle: 90 },
    { id: 'dfa-q4-a', from: 'q4', to: 'q1', symbol: 'a', curve: -22, labelT: 0.28 },
    { id: 'dfa-q4-b', from: 'q4', to: 'q2', symbol: 'b', curve: 36 },
  ],
  tests: [
    { input: 'ab', expected: 'Accept' },
    { input: 'ba', expected: 'Accept' },
    { input: 'aababa', expected: 'Accept' },
    { input: 'abbaab', expected: 'Accept' },
    { input: 'ababaa', expected: 'Reject' },
    { input: 'abaabb', expected: 'Reject' },
    { input: 'aaabbbbb', expected: 'Reject' },
  ],
  defaultTestInput: 'ab',
};

export const NFA1_MACHINE: MachineDefinition = {
  id: 'nfa1',
  sceneNumber: 4,
  kind: 'nfa',
  title: 'ε-NFA 1: (a+b)*abb(a+bb)',
  shortTitle: 'ε-NFA 1: (a+b)*abb(a+bb)',
  regexOrLanguage: 'L = (a+b)*abb(a+bb) — ends with abba or abbbb',
  storyCaption:
    'Whenever a road splits or an ε secret tunnel opens, the car clones into ghost cars to check every route at once.',
  alphabet: ['a', 'b'],
  states: [
    { id: 'n0', label: 'n0', townName: 'Entry', x: 65, y: 205, isStart: true },
    { id: 'n1', label: 'n1', townName: 'Loop Hub', x: 175, y: 205 },
    { id: 'n2', label: 'n2', townName: 'Start abb', x: 285, y: 205 },
    { id: 'n3', label: 'n3', townName: 'Saw a', x: 390, y: 205 },
    { id: 'n4', label: 'n4', townName: 'Saw ab', x: 495, y: 205 },
    { id: 'n5', label: 'n5', townName: 'Fork Hub', x: 595, y: 205 },
    { id: 'n6', label: 'n6', townName: 'A-Lane', x: 685, y: 100 },
    { id: 'n7', label: 'n7', townName: 'B-Lane 1', x: 615, y: 315 },
    { id: 'n8', label: 'n8', townName: 'B-Lane 2', x: 705, y: 315 },
    { id: 'n9', label: 'n9', townName: 'B-End', x: 795, y: 315 },
    { id: 'n10', label: 'n10', townName: 'Victory Town', x: 795, y: 155, isFinal: true },
  ],
  transitions: [
    { id: 'nfa1-n0-n1', from: 'n0', to: 'n1', symbol: EPSILON },
    { id: 'nfa1-n1-a', from: 'n1', to: 'n1', symbol: 'a', loopAngle: -90 },
    { id: 'nfa1-n1-b', from: 'n1', to: 'n1', symbol: 'b', loopAngle: 90 },
    { id: 'nfa1-n1-n2', from: 'n1', to: 'n2', symbol: EPSILON },
    { id: 'nfa1-n2-n3', from: 'n2', to: 'n3', symbol: 'a' },
    { id: 'nfa1-n3-n4', from: 'n3', to: 'n4', symbol: 'b' },
    { id: 'nfa1-n4-n5', from: 'n4', to: 'n5', symbol: 'b' },
    { id: 'nfa1-n5-n6', from: 'n5', to: 'n6', symbol: EPSILON, curve: -16 },
    { id: 'nfa1-n6-n10', from: 'n6', to: 'n10', symbol: 'a', curve: -14 },
    { id: 'nfa1-n5-n7', from: 'n5', to: 'n7', symbol: EPSILON, curve: 14 },
    { id: 'nfa1-n7-n8', from: 'n7', to: 'n8', symbol: 'b' },
    { id: 'nfa1-n8-n9', from: 'n8', to: 'n9', symbol: 'b' },
    { id: 'nfa1-n9-n10', from: 'n9', to: 'n10', symbol: EPSILON },
  ],
  tests: [
    { input: 'abba', expected: 'Accept' },
    { input: 'abbbb', expected: 'Accept' },
    { input: 'aabba', expected: 'Accept' },
    { input: 'abb', expected: 'Reject' },
    { input: 'abab', expected: 'Reject' },
    { input: 'aaa', expected: 'Reject' },
    { input: '', expected: 'Reject' },
  ],
  defaultTestInput: 'abba',
};

export const NFA2_MACHINE: MachineDefinition = {
  id: 'nfa2',
  sceneNumber: 5,
  kind: 'nfa',
  title: 'ε-NFA 2: ab(a+b)*aab',
  shortTitle: 'ε-NFA 2: ab(a+b)*aab',
  regexOrLanguage: 'L = ab(a+b)*aab — starts with ab, ends with aab',
  storyCaption:
    'Drive ab to reach the roundabout, loop as long as you want, then slip through the secret tunnel to finish with aab.',
  alphabet: ['a', 'b'],
  states: [
    { id: 'm0', label: 'm0', townName: 'Start', x: 65, y: 210, isStart: true },
    { id: 'm1', label: 'm1', townName: 'Saw a', x: 168, y: 210 },
    { id: 'm2', label: 'm2', townName: 'Saw ab', x: 271, y: 210 },
    { id: 'm3', label: 'm3', townName: 'Wildcard Loop', x: 380, y: 210 },
    { id: 'm4', label: 'm4', townName: 'Exit Ready', x: 490, y: 210 },
    { id: 'm5', label: 'm5', townName: 'Tail a', x: 593, y: 210 },
    { id: 'm6', label: 'm6', townName: 'Tail aa', x: 696, y: 210 },
    { id: 'm7', label: 'm7', townName: 'Finish Town', x: 795, y: 210, isFinal: true },
  ],
  transitions: [
    { id: 'nfa2-m0-m1', from: 'm0', to: 'm1', symbol: 'a' },
    { id: 'nfa2-m1-m2', from: 'm1', to: 'm2', symbol: 'b' },
    { id: 'nfa2-m2-m3', from: 'm2', to: 'm3', symbol: EPSILON },
    { id: 'nfa2-m3-a', from: 'm3', to: 'm3', symbol: 'a', loopAngle: -90 },
    { id: 'nfa2-m3-b', from: 'm3', to: 'm3', symbol: 'b', loopAngle: 90 },
    { id: 'nfa2-m3-m4', from: 'm3', to: 'm4', symbol: EPSILON },
    { id: 'nfa2-m4-m5', from: 'm4', to: 'm5', symbol: 'a' },
    { id: 'nfa2-m5-m6', from: 'm5', to: 'm6', symbol: 'a' },
    { id: 'nfa2-m6-m7', from: 'm6', to: 'm7', symbol: 'b' },
  ],
  tests: [
    { input: 'abaab', expected: 'Accept' },
    { input: 'abbaab', expected: 'Accept' },
    { input: 'ab', expected: 'Reject' },
    { input: 'aab', expected: 'Reject' },
    { input: 'abb', expected: 'Reject' },
    { input: 'abab', expected: 'Reject' },
    { input: '', expected: 'Reject' },
  ],
  defaultTestInput: 'abaab',
};

export const PDA_MACHINE: MachineDefinition = {
  id: 'pda',
  sceneNumber: 6,
  kind: 'pda',
  title: 'PDA: L = { aⁿbⁿ | n ≥ 1 }',
  shortTitle: 'PDA: aⁿbⁿ (n ≥ 1)',
  regexOrLanguage: 'L = { aⁿbⁿ | n ≥ 1 } — equal a’s followed by b’s',
  storyCaption:
    'Every a puts a box on the roof. Every b takes one off. Park only when the roof is empty.',
  alphabet: ['a', 'b'],
  stackAlphabet: ['A', 'Z'],
  startStackSymbol: 'Z',
  states: [
    { id: 'q0', label: 'q0', townName: 'Stack Boxes', x: 205, y: 245, isStart: true },
    { id: 'q1', label: 'q1', townName: 'Unpack Boxes', x: 465, y: 245 },
    { id: 'q2', label: 'q2', townName: 'Empty Roof Park', x: 715, y: 245, isFinal: true },
  ],
  transitions: [
    {
      id: 'pda-q0-aZ',
      from: 'q0',
      to: 'q0',
      symbol: 'a',
      stackPop: 'Z',
      stackPush: 'AZ',
      loopAngle: -125,
    },
    {
      id: 'pda-q0-aA',
      from: 'q0',
      to: 'q0',
      symbol: 'a',
      stackPop: 'A',
      stackPush: 'AA',
      loopAngle: -55,
    },
    {
      id: 'pda-q0-bA',
      from: 'q0',
      to: 'q1',
      symbol: 'b',
      stackPop: 'A',
      stackPush: LAMBDA,
    },
    {
      id: 'pda-q1-bA',
      from: 'q1',
      to: 'q1',
      symbol: 'b',
      stackPop: 'A',
      stackPush: LAMBDA,
      loopAngle: -90,
    },
    {
      id: 'pda-q1-lamZ',
      from: 'q1',
      to: 'q2',
      symbol: LAMBDA,
      stackPop: 'Z',
      stackPush: 'Z',
    },
  ],
  tests: [
    { input: 'ab', expected: 'Accept' },
    { input: 'aabb', expected: 'Accept' },
    { input: 'aaabbb', expected: 'Accept' },
    { input: 'aaaabbbb', expected: 'Accept' },
    { input: 'aab', expected: 'Reject' },
    { input: 'abb', expected: 'Reject' },
    { input: 'ba', expected: 'Reject' },
  ],
  defaultTestInput: 'aabb',
};

export const ALL_MACHINES: MachineDefinition[] = [
  DFA_MACHINE,
  NFA1_MACHINE,
  NFA2_MACHINE,
  PDA_MACHINE,
];

export const SCENE_META = [
  { index: 0, label: 'Start', shortLabel: 'Start' },
  { index: 1, label: 'Meet the machines', shortLabel: 'Machines' },
  { index: 2, label: 'DFA: ends with ab or ba', shortLabel: 'DFA' },
  { index: 3, label: 'Regex LEGO blocks', shortLabel: 'Regex' },
  { index: 4, label: 'ε-NFA 1: (a+b)*abb(a+bb)', shortLabel: 'ε-NFA 1' },
  { index: 5, label: 'ε-NFA 2: ab(a+b)*aab', shortLabel: 'ε-NFA 2' },
  { index: 6, label: 'PDA: aⁿbⁿ', shortLabel: 'PDA' },
  { index: 7, label: 'Test lab', shortLabel: 'Test lab' },
  { index: 8, label: 'Verification', shortLabel: 'Verify' },
  { index: 9, label: 'Conclusion', shortLabel: 'Summary' },
  { index: 10, label: 'Quiz Time', shortLabel: 'Quiz' },
  { index: 11, label: 'Thank You', shortLabel: 'Thank You' },
];
