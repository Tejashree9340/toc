import {
  EPSILON,
  LAMBDA,
  MachineDefinition,
  Transition,
} from './machines';

export interface SimulationStep {
  stepNumber: number;
  consumedSymbol: string;
  inputIndex: number;
  activeStatesBefore: string[];
  activeStatesAfter: string[];
  deadStates: string[];
  traversedTransitions: Transition[];
  epsilonTransitions: Transition[];
  stackBefore?: string[];
  stackAfter?: string[];
  stackAction?: 'push' | 'pop' | 'keep' | 'none';
  traceLine: string;
  traceDetails: string[];
  haltedEarly?: boolean;
  rejectReason?: 'no road for this letter' | 'ended in a non-final town' | 'step limit reached';
}

export interface SimulationResult {
  machineId: MachineDefinition['id'];
  input: string;
  accepted: boolean;
  rejectReason?: 'no road for this letter' | 'ended in a non-final town' | 'step limit reached';
  initialStates: string[];
  initialEpsilonTransitions: Transition[];
  initialStack?: string[];
  steps: SimulationStep[];
}

const isEpsilonSymbol = (symbol: string): boolean =>
  symbol === EPSILON || symbol === LAMBDA || symbol === '';

/**
 * Computes the ε-closure of a set of state IDs, returning both the closed state list
 * and the list of ε-transitions traversed during expansion.
 */
export function computeEpsilonClosure(
  startIds: string[],
  transitions: Transition[]
): { states: string[]; epsilonTransitions: Transition[] } {
  const visited = new Set<string>(startIds);
  const orderedStates: string[] = [...startIds];
  const usedTransitions: Transition[] = [];
  const queue: string[] = [...startIds];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const t of transitions) {
      if (t.from === current && isEpsilonSymbol(t.symbol)) {
        if (!visited.has(t.to)) {
          visited.add(t.to);
          orderedStates.push(t.to);
          queue.push(t.to);
          usedTransitions.push(t);
        }
      }
    }
  }

  return { states: orderedStates, epsilonTransitions: usedTransitions };
}

export function runDFA(machine: MachineDefinition, input: string): SimulationResult {
  const startState = machine.states.find((s) => s.isStart)?.id ?? machine.states[0].id;
  const finalStates = new Set(machine.states.filter((s) => s.isFinal).map((s) => s.id));

  let current = startState;
  const steps: SimulationStep[] = [];

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const transition = machine.transitions.find(
      (t) => t.from === current && t.symbol === ch
    );

    if (!transition) {
      steps.push({
        stepNumber: i + 1,
        consumedSymbol: ch,
        inputIndex: i,
        activeStatesBefore: [current],
        activeStatesAfter: [],
        deadStates: [current],
        traversedTransitions: [],
        epsilonTransitions: [],
        traceLine: `${current} --${ch}--> ✕ (no road)`,
        traceDetails: [`${current} has no road labelled '${ch}'`],
        haltedEarly: true,
        rejectReason: 'no road for this letter',
      });

      return {
        machineId: machine.id,
        input,
        accepted: false,
        rejectReason: 'no road for this letter',
        initialStates: [startState],
        initialEpsilonTransitions: [],
        steps,
      };
    }

    const next = transition.to;
    const line = `${current} --${ch}--> ${next}`;
    steps.push({
      stepNumber: i + 1,
      consumedSymbol: ch,
      inputIndex: i,
      activeStatesBefore: [current],
      activeStatesAfter: [next],
      deadStates: [],
      traversedTransitions: [transition],
      epsilonTransitions: [],
      traceLine: line,
      traceDetails: [line],
    });
    current = next;
  }

  const accepted = finalStates.has(current);
  return {
    machineId: machine.id,
    input,
    accepted,
    rejectReason: accepted ? undefined : 'ended in a non-final town',
    initialStates: [startState],
    initialEpsilonTransitions: [],
    steps,
  };
}

export function runEpsilonNFA(machine: MachineDefinition, input: string): SimulationResult {
  const startState = machine.states.find((s) => s.isStart)?.id ?? machine.states[0].id;
  const finalStates = new Set(machine.states.filter((s) => s.isFinal).map((s) => s.id));

  const initialClosure = computeEpsilonClosure([startState], machine.transitions);
  let activeStates = initialClosure.states;
  const steps: SimulationStep[] = [];

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const nextDirectStates: string[] = [];
    const nextDirectSet = new Set<string>();
    const traversed: Transition[] = [];
    const deadStates: string[] = [];
    const details: string[] = [];

    for (const stateId of activeStates) {
      const matching = machine.transitions.filter(
        (t) => t.from === stateId && t.symbol === ch
      );
      if (matching.length === 0) {
        deadStates.push(stateId);
      } else {
        for (const t of matching) {
          traversed.push(t);
          details.push(`${t.from} --${ch}--> ${t.to}`);
          if (!nextDirectSet.has(t.to)) {
            nextDirectSet.add(t.to);
            nextDirectStates.push(t.to);
          }
        }
      }
    }

    if (nextDirectStates.length === 0) {
      steps.push({
        stepNumber: i + 1,
        consumedSymbol: ch,
        inputIndex: i,
        activeStatesBefore: activeStates,
        activeStatesAfter: [],
        deadStates,
        traversedTransitions: [],
        epsilonTransitions: [],
        traceLine: `All cars stopped on '${ch}' (no road)`,
        traceDetails: activeStates.map((s) => `${s} has no '${ch}' road`),
        haltedEarly: true,
        rejectReason: 'no road for this letter',
      });

      return {
        machineId: machine.id,
        input,
        accepted: false,
        rejectReason: 'no road for this letter',
        initialStates: initialClosure.states,
        initialEpsilonTransitions: initialClosure.epsilonTransitions,
        steps,
      };
    }

    const postClosure = computeEpsilonClosure(nextDirectStates, machine.transitions);
    for (const et of postClosure.epsilonTransitions) {
      details.push(`${et.from} --ε--> ${et.to}`);
    }

    const summary =
      details.length > 0
        ? details.slice(0, 3).join(', ') + (details.length > 3 ? ` (+${details.length - 3} more)` : '')
        : `{${postClosure.states.join(', ')}}`;

    steps.push({
      stepNumber: i + 1,
      consumedSymbol: ch,
      inputIndex: i,
      activeStatesBefore: activeStates,
      activeStatesAfter: postClosure.states,
      deadStates,
      traversedTransitions: traversed,
      epsilonTransitions: postClosure.epsilonTransitions,
      traceLine: summary,
      traceDetails: details,
    });

    activeStates = postClosure.states;
  }

  const accepted = activeStates.some((s) => finalStates.has(s));
  return {
    machineId: machine.id,
    input,
    accepted,
    rejectReason: accepted ? undefined : 'ended in a non-final town',
    initialStates: initialClosure.states,
    initialEpsilonTransitions: initialClosure.epsilonTransitions,
    steps,
  };
}

interface PDAConfigNode {
  state: string;
  index: number;
  stack: string[];
  parent: PDAConfigNode | null;
  transition: Transition | null;
  depth: number;
}

const MAX_PDA_STEPS = 500;

function applyPDAStackReplacement(stack: string[], replacement: string): string[] {
  const rest = stack.slice(1);
  if (replacement === LAMBDA || replacement === EPSILON || replacement === '') {
    return rest;
  }
  const pushedSymbols = replacement.split('');
  return [...pushedSymbols, ...rest];
}

export function runPDA(machine: MachineDefinition, input: string): SimulationResult {
  const startState = machine.states.find((s) => s.isStart)?.id ?? machine.states[0].id;
  const finalStates = new Set(machine.states.filter((s) => s.isFinal).map((s) => s.id));
  const initialStack = [machine.startStackSymbol ?? 'Z'];

  const root: PDAConfigNode = {
    state: startState,
    index: 0,
    stack: initialStack,
    parent: null,
    transition: null,
    depth: 0,
  };

  const queue: PDAConfigNode[] = [root];
  const visited = new Set<string>([`${root.state}|${root.index}|${root.stack.join(',')}`]);

  let winningNode: PDAConfigNode | null = null;
  let furthestNode: PDAConfigNode = root;
  let exploredSteps = 0;

  while (queue.length > 0 && exploredSteps < MAX_PDA_STEPS) {
    const current = queue.shift()!;
    exploredSteps++;

    if (current.index === input.length && finalStates.has(current.state)) {
      winningNode = current;
      break;
    }

    if (current.index > furthestNode.index) {
      furthestNode = current;
    }

    if (current.stack.length === 0) {
      continue;
    }

    const stackTop = current.stack[0];
    const nextChar = current.index < input.length ? input[current.index] : null;

    for (const t of machine.transitions) {
      if (t.from !== current.state) continue;
      if (t.stackPop && t.stackPop !== stackTop) continue;

      const isEps = isEpsilonSymbol(t.symbol);
      if (!isEps && t.symbol !== nextChar) continue;

      const nextIndex = isEps ? current.index : current.index + 1;
      const nextStack = applyPDAStackReplacement(current.stack, t.stackPush ?? LAMBDA);
      const key = `${t.to}|${nextIndex}|${nextStack.join(',')}`;

      if (!visited.has(key)) {
        visited.add(key);
        queue.push({
          state: t.to,
          index: nextIndex,
          stack: nextStack,
          parent: current,
          transition: t,
          depth: current.depth + 1,
        });
      }
    }
  }

  const chosenNode = winningNode ?? furthestNode;
  const rawPath: PDAConfigNode[] = [];
  let cursor: PDAConfigNode | null = chosenNode;
  while (cursor) {
    rawPath.unshift(cursor);
    cursor = cursor.parent;
  }

  // Group raw BFS nodes into one SimulationStep per consumed input character
  const steps: SimulationStep[] = [];
  let nodeIdx = 1;

  while (nodeIdx < rawPath.length) {
    const prevNode = rawPath[nodeIdx - 1];
    const currNode = rawPath[nodeIdx];
    const t = currNode.transition!;

    if (!isEpsilonSymbol(t.symbol)) {
      const consumedSymbol = t.symbol;
      const inputIndex = prevNode.index;
      const traversedTransitions: Transition[] = [t];
      const epsilonTransitions: Transition[] = [];
      let endNode = currNode;

      // Include any immediately following λ-transitions along the chosen path
      while (
        nodeIdx + 1 < rawPath.length &&
        rawPath[nodeIdx + 1].transition &&
        isEpsilonSymbol(rawPath[nodeIdx + 1].transition!.symbol)
      ) {
        nodeIdx++;
        endNode = rawPath[nodeIdx];
        epsilonTransitions.push(endNode.transition!);
      }

      const stackDelta = endNode.stack.length - prevNode.stack.length;
      const stackAction: SimulationStep['stackAction'] =
        stackDelta > 0 ? 'push' : stackDelta < 0 ? 'pop' : 'keep';

      const stackOpLabel =
        stackAction === 'push'
          ? `push ${endNode.stack[0]}`
          : stackAction === 'pop'
            ? `pop ${t.stackPop}`
            : `keep ${t.stackPop}`;

      const details = [
        `${t.from} --${consumedSymbol} (${t.stackPop} → ${t.stackPush})--> ${t.to} · ${stackOpLabel}`,
        ...epsilonTransitions.map(
          (et) => `${et.from} --λ (${et.stackPop} → ${et.stackPush})--> ${et.to}`
        ),
      ];

      steps.push({
        stepNumber: steps.length + 1,
        consumedSymbol,
        inputIndex,
        activeStatesBefore: [prevNode.state],
        activeStatesAfter: [endNode.state],
        deadStates: [],
        traversedTransitions,
        epsilonTransitions,
        stackBefore: prevNode.stack,
        stackAfter: endNode.stack,
        stackAction,
        traceLine: details[0],
        traceDetails: details,
      });
    } else {
      // Standalone initial λ-transition if any occurred before input[0]
      // Attach to previous or keep moving
    }

    nodeIdx++;
  }

  const accepted = winningNode !== null;
  let rejectReason: SimulationResult['rejectReason'];

  if (!accepted) {
    if (exploredSteps >= MAX_PDA_STEPS && chosenNode.index < input.length) {
      rejectReason = 'step limit reached';
    } else if (chosenNode.index < input.length) {
      const failedChar = input[chosenNode.index];
      const top = chosenNode.stack[0] ?? 'empty';
      rejectReason = 'no road for this letter';
      steps.push({
        stepNumber: steps.length + 1,
        consumedSymbol: failedChar,
        inputIndex: chosenNode.index,
        activeStatesBefore: [chosenNode.state],
        activeStatesAfter: [],
        deadStates: [chosenNode.state],
        traversedTransitions: [],
        epsilonTransitions: [],
        stackBefore: chosenNode.stack,
        stackAfter: chosenNode.stack,
        stackAction: 'none',
        traceLine: `${chosenNode.state} --${failedChar} (top: ${top})--> ✕ (no road)`,
        traceDetails: [
          `At ${chosenNode.state} with stack [${chosenNode.stack.join(', ')}], no transition handles '${failedChar}'`,
        ],
        haltedEarly: true,
        rejectReason: 'no road for this letter',
      });
    } else {
      rejectReason = 'ended in a non-final town';
    }
  }

  return {
    machineId: machine.id,
    input,
    accepted,
    rejectReason,
    initialStates: [startState],
    initialEpsilonTransitions: [],
    initialStack,
    steps,
  };
}

export function runSimulation(machine: MachineDefinition, input: string): SimulationResult {
  switch (machine.kind) {
    case 'dfa':
      return runDFA(machine, input);
    case 'nfa':
      return runEpsilonNFA(machine, input);
    case 'pda':
      return runPDA(machine, input);
  }
}
