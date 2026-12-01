import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SimulationResult, SimulationStep } from '../engine';
import { EPSILON, LAMBDA, MachineDefinition, MachineState, Transition } from '../machines';

interface AutomatonMapProps {
  machine: MachineDefinition;
  simulation: SimulationResult;
  stepIndex: number;
  speed: number;
  reduceMotion: boolean;
  onStageClick?: () => void;
}

interface ComputedEdge {
  transition: Transition;
  d: string;
  labelX: number;
  labelY: number;
  isEpsilon: boolean;
  labelText: string;
}

interface MovingCar {
  key: string;
  x: number;
  y: number;
  isGhost: boolean;
  isDimmed: boolean;
  facingLeft: boolean;
  stack?: string[];
  stackPopped?: boolean;
}

function formatTransitionLabel(t: Transition): string {
  const sym = t.symbol === '' ? EPSILON : t.symbol;
  if (t.stackPop !== undefined) {
    return `${sym}, ${t.stackPop}→${t.stackPush ?? LAMBDA}`;
  }
  return sym;
}

function buildEdgeGeometry(
  t: Transition,
  stateMap: Map<string, MachineState>
): ComputedEdge {
  const from = stateMap.get(t.from)!;
  const to = stateMap.get(t.to)!;
  const isEpsilon = t.symbol === EPSILON || t.symbol === LAMBDA || t.symbol === '';

  if (from.id === to.id) {
    const rad = ((t.loopAngle ?? -90) * Math.PI) / 180;
    const rStart = from.isFinal ? 31 : 27;
    const rEnd = to.isFinal ? 34 : 30;
    const sx = from.x + Math.cos(rad - 0.42) * rStart;
    const sy = from.y + Math.sin(rad - 0.42) * rStart;
    const ex = from.x + Math.cos(rad + 0.42) * rEnd;
    const ey = from.y + Math.sin(rad + 0.42) * rEnd;
    const c1x = from.x + Math.cos(rad - 0.62) * 82;
    const c1y = from.y + Math.sin(rad - 0.62) * 82;
    const c2x = from.x + Math.cos(rad + 0.62) * 82;
    const c2y = from.y + Math.sin(rad + 0.62) * 82;

    const labelDist = t.stackPop ? 72 : 64;
    return {
      transition: t,
      d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      labelX: from.x + Math.cos(rad) * labelDist,
      labelY: from.y + Math.sin(rad) * labelDist,
      isEpsilon,
      labelText: formatTransitionLabel(t),
    };
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;
  const curve = t.curve ?? 0;

  const mx = (from.x + to.x) / 2 + nx * curve;
  const my = (from.y + to.y) / 2 + ny * curve;

  const rFrom = from.isFinal ? 32 : 28;
  const rTo = to.isFinal ? 35 : 31;

  // Tangent from start to control point
  const sdx = mx - from.x;
  const sdy = my - from.y;
  const sdist = Math.hypot(sdx, sdy) || 1;
  const sx = from.x + (sdx / sdist) * rFrom;
  const sy = from.y + (sdy / sdist) * rFrom;

  // Tangent from control point to end
  const edx = to.x - mx;
  const edy = to.y - my;
  const edist = Math.hypot(edx, edy) || 1;
  const ex = to.x - (edx / edist) * rTo;
  const ey = to.y - (edy / edist) * rTo;

  const d =
    curve === 0
      ? `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`
      : `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;

  const lt = t.labelT ?? 0.5;
  const oneMinus = 1 - lt;
  const lx =
    curve === 0
      ? sx + (ex - sx) * lt
      : oneMinus * oneMinus * sx + 2 * oneMinus * lt * mx + lt * lt * ex;
  const ly =
    curve === 0
      ? sy + (ey - sy) * lt
      : oneMinus * oneMinus * sy + 2 * oneMinus * lt * my + lt * lt * ey;

  return {
    transition: t,
    d,
    labelX: lx,
    labelY: ly - (curve === 0 ? 14 : 0),
    isEpsilon,
    labelText: formatTransitionLabel(t),
  };
}

const CarGlyph: React.FC<{
  x: number;
  y: number;
  isGhost?: boolean;
  isDimmed?: boolean;
  facingLeft?: boolean;
  spinning?: boolean;
  stack?: string[];
  showSmoke?: boolean;
}> = ({
  x,
  y,
  isGhost = false,
  isDimmed = false,
  facingLeft = false,
  spinning = false,
  stack,
  showSmoke = false,
}) => {
  const opacity = isDimmed ? 0.52 : isGhost ? 0.85 : 1;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
      style={{ opacity, transition: 'opacity 200ms ease' }}
    >
      {/* Roof stack boxes for PDA (kept upright and crisp above car) */}
      {stack && stack.length > 0 && (
        <g transform="translate(0, -18)">
          {/* Roof rack bar */}
          <line
            x1="-12"
            y1="2"
            x2="12"
            y2="2"
            stroke="#13262B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {[...stack].reverse().map((sym, idx) => {
            const boxY = -14 - idx * 16;
            const isBase = sym === 'Z';
            return (
              <g
                key={`${idx}-${sym}`}
                transform={`translate(-10, ${boxY})`}
                className={idx === stack.length - 1 ? 'animate-box-in' : undefined}
              >
                <rect
                  x="0"
                  y="0"
                  width="20"
                  height="14"
                  rx="3"
                  fill={isBase ? '#2B7A88' : '#EAF2F1'}
                  stroke="#13262B"
                  strokeWidth="1.5"
                />
                <text
                  x="10"
                  y="10.5"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={isBase ? '#FFFFFF' : '#13262B'}
                >
                  {sym}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Car body (mirrors horizontally when driving left) */}
      <g transform={facingLeft ? 'scale(-1, 1)' : undefined}>
        {/* Ground shadow */}
        <ellipse cx="0" cy="8" rx="18" ry="4" fill="rgba(0,0,0,0.35)" />

        {/* Car chassis */}
        <path
          d="M -18 3 L -16 -5 L -9 -6 L -4 -13 L 7 -13 L 12 -6 L 18 -4 L 18 3 Z"
          fill={isGhost ? '#F5C469' : '#E8A33D'}
          stroke="#13262B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Windows */}
        <path
          d="M -7 -6 L -3 -11 L 5 -11 L 9 -6 Z"
          fill="#EAF2F1"
          stroke="#13262B"
          strokeWidth="1.2"
        />

        {/* Headlight */}
        <circle cx="16.5" cy="-1.5" r="2" fill="#FFF7D6" />

        {/* Wheels */}
        <g transform="translate(-10, 4)">
          <circle cx="0" cy="0" r="4.5" fill="#13262B" />
          <g className={spinning ? 'animate-wheel-spin' : undefined}>
            <line x1="-2.5" y1="0" x2="2.5" y2="0" stroke="#EAF2F1" strokeWidth="1.2" />
            <line x1="0" y1="-2.5" x2="0" y2="2.5" stroke="#EAF2F1" strokeWidth="1.2" />
          </g>
        </g>
        <g transform="translate(10, 4)">
          <circle cx="0" cy="0" r="4.5" fill="#13262B" />
          <g className={spinning ? 'animate-wheel-spin' : undefined}>
            <line x1="-2.5" y1="0" x2="2.5" y2="0" stroke="#EAF2F1" strokeWidth="1.2" />
            <line x1="0" y1="-2.5" x2="0" y2="2.5" stroke="#EAF2F1" strokeWidth="1.2" />
          </g>
        </g>
      </g>

      {/* Smoke puff on reject */}
      {showSmoke && (
        <g transform="translate(-20, -4)">
          <circle
            cx="0"
            cy="0"
            r="6"
            fill="#D4E2E4"
            className="animate-smoke-puff"
          />
          <circle
            cx="-6"
            cy="-5"
            r="5"
            fill="#B8452F"
            opacity="0.7"
            className="animate-smoke-puff"
          />
        </g>
      )}
    </g>
  );
};

export const AutomatonMap: React.FC<AutomatonMapProps> = ({
  machine,
  simulation,
  stepIndex,
  speed,
  reduceMotion,
  onStageClick,
}) => {
  const stateMap = useMemo(
    () => new Map(machine.states.map((s) => [s.id, s])),
    [machine.states]
  );

  const edges = useMemo(
    () => machine.transitions.map((t) => buildEdgeGeometry(t, stateMap)),
    [machine.transitions, stateMap]
  );

  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const prevStepRef = useRef<number>(stepIndex);
  const [animPhase, setAnimPhase] = useState<number>(1);
  const [animatedStep, setAnimatedStep] = useState<SimulationStep | null>(null);

  // Trigger smooth getPointAtLength animation when advancing forward by 1 step
  useEffect(() => {
    const prev = prevStepRef.current;
    prevStepRef.current = stepIndex;

    if (reduceMotion || stepIndex === 0 || stepIndex !== prev + 1) {
      setAnimPhase(1);
      setAnimatedStep(null);
      return;
    }

    const step = simulation.steps[stepIndex - 1];
    if (!step || (step.traversedTransitions.length === 0 && step.epsilonTransitions.length === 0)) {
      setAnimPhase(1);
      setAnimatedStep(null);
      return;
    }

    setAnimatedStep(step);
    setAnimPhase(0);

    const hasEpsilon = step.epsilonTransitions.length > 0;
    const totalMs = (hasEpsilon ? 920 : 620) / Math.max(0.5, speed);
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / totalMs);
      // Smooth ease-in-out cubic
      const eased =
        rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      setAnimPhase(eased);
      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setAnimatedStep(null);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stepIndex, simulation, speed, reduceMotion]);

  const currentStep = stepIndex > 0 ? simulation.steps[stepIndex - 1] : null;
  const isFinished = stepIndex >= simulation.steps.length;
  const isAccepted = isFinished && simulation.accepted;
  const isRejected = isFinished && !simulation.accepted;

  const activeStateIds = useMemo(() => {
    if (stepIndex === 0) return simulation.initialStates;
    const st = simulation.steps[stepIndex - 1];
    return st ? st.activeStatesAfter : simulation.initialStates;
  }, [simulation, stepIndex]);

  const activeTransitionIds = useMemo(() => {
    if (stepIndex === 0) {
      return new Set(simulation.initialEpsilonTransitions.map((t) => t.id));
    }
    const st = simulation.steps[stepIndex - 1];
    if (!st) return new Set<string>();
    return new Set([
      ...st.traversedTransitions.map((t) => t.id),
      ...st.epsilonTransitions.map((t) => t.id),
    ]);
  }, [simulation, stepIndex]);

  // Compute car positions either mid-animation (along SVG paths) or parked at active states
  const carsToRender: MovingCar[] = useMemo(() => {
    if (animatedStep && animPhase < 1) {
      const hasEps = animatedStep.epsilonTransitions.length > 0;
      const letterCutoff = hasEps ? 0.65 : 1;

      if (animPhase <= letterCutoff) {
        const localT = animPhase / letterCutoff;
        const moving: MovingCar[] = [];
        const stackDuringMove =
          machine.kind === 'pda'
            ? localT > 0.55
              ? animatedStep.stackAfter
              : animatedStep.stackBefore
            : undefined;

        animatedStep.traversedTransitions.forEach((t, idx) => {
          const pathEl = pathRefs.current[t.id];
          const from = stateMap.get(t.from)!;
          const to = stateMap.get(t.to)!;
          let x = from.x + (to.x - from.x) * localT;
          let y = from.y + (to.y - from.y) * localT;
          let facingLeft = to.x < from.x;

          if (pathEl && typeof pathEl.getTotalLength === 'function') {
            const len = pathEl.getTotalLength();
            if (len > 0) {
              const pt = pathEl.getPointAtLength(localT * len);
              const ptAhead = pathEl.getPointAtLength(Math.min(len, localT * len + 2));
              x = pt.x;
              y = pt.y;
              facingLeft = ptAhead.x < pt.x - 0.1;
            }
          }

          moving.push({
            key: `drive-${t.id}-${idx}`,
            x,
            y: y - 4,
            isGhost: machine.kind === 'nfa' && animatedStep.traversedTransitions.length > 1,
            isDimmed: false,
            facingLeft,
            stack: stackDuringMove,
          });
        });

        if (moving.length > 0) return moving;
      } else {
        // Epsilon tunnel phase
        const localT = (animPhase - letterCutoff) / (1 - letterCutoff);
        const moving: MovingCar[] = [];

        // Keep cars that already landed at non-epsilon destinations
        const epsSources = new Set(animatedStep.epsilonTransitions.map((e) => e.from));
        for (const t of animatedStep.traversedTransitions) {
          if (!epsSources.has(t.to) || animatedStep.activeStatesAfter.includes(t.to)) {
            const st = stateMap.get(t.to)!;
            moving.push({
              key: `landed-${t.to}`,
              x: st.x,
              y: st.y - 26,
              isGhost: machine.kind === 'nfa',
              isDimmed: false,
              facingLeft: false,
              stack: animatedStep.stackAfter,
            });
          }
        }

        // Slide dimmed ghost cars through ε secret tunnels
        animatedStep.epsilonTransitions.forEach((et, idx) => {
          const pathEl = pathRefs.current[et.id];
          const from = stateMap.get(et.from)!;
          const to = stateMap.get(et.to)!;
          let x = from.x + (to.x - from.x) * localT;
          let y = from.y + (to.y - from.y) * localT;
          let facingLeft = to.x < from.x;

          if (pathEl && typeof pathEl.getTotalLength === 'function') {
            const len = pathEl.getTotalLength();
            if (len > 0) {
              const pt = pathEl.getPointAtLength(localT * len);
              const ptAhead = pathEl.getPointAtLength(Math.min(len, localT * len + 2));
              x = pt.x;
              y = pt.y;
              facingLeft = ptAhead.x < pt.x - 0.1;
            }
          }

          moving.push({
            key: `eps-${et.id}-${idx}`,
            x,
            y: y - 4,
            isGhost: true,
            isDimmed: true,
            facingLeft,
            stack: animatedStep.stackAfter,
          });
        });

        if (moving.length > 0) return moving;
      }
    }

    // Parked at active states (or last known state if halted early)
    const stack =
      machine.kind === 'pda'
        ? currentStep
          ? currentStep.stackAfter
          : simulation.initialStack
        : undefined;

    const statesToPark =
      activeStateIds.length > 0
        ? activeStateIds
        : currentStep?.deadStates ?? [];

    const isMultiple = statesToPark.length > 1;
    return statesToPark.map((id) => {
      const s = stateMap.get(id)!;
      const isEpsilonArrival =
        stepIndex === 0
          ? simulation.initialEpsilonTransitions.some((et) => et.to === id)
          : Boolean(currentStep?.epsilonTransitions.some((et) => et.to === id)) &&
            !currentStep?.traversedTransitions.some((t) => t.to === id);

      return {
        key: `park-${id}`,
        x: s.x,
        y: s.y - 26,
        isGhost: machine.kind === 'nfa' && isMultiple,
        isDimmed: isEpsilonArrival,
        facingLeft: false,
        stack,
      };
    });
  }, [
    animatedStep,
    animPhase,
    activeStateIds,
    currentStep,
    machine.kind,
    simulation.initialEpsilonTransitions,
    simulation.initialStack,
    stateMap,
    stepIndex,
  ]);

  const activeSet = new Set(activeStateIds);
  const deadSet = new Set(currentStep?.deadStates ?? []);

  return (
    <div
      onClick={onStageClick}
      className="relative w-full rounded-2xl bg-[#0D3037] border border-white/15 shadow-lg overflow-hidden select-none cursor-pointer"
    >
      {/* Top subtle map hint */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-xs sm:text-sm text-white/75">
        <span className="font-mono">{machine.regexOrLanguage}</span>
        <span className="hidden sm:inline text-white/65">
          {machine.kind === 'nfa' && activeStateIds.length > 1
            ? `${activeStateIds.length} active ghost cars`
            : 'Click map or press Next to drive'}
        </span>
      </div>

      <svg
        viewBox="0 0 860 390"
        className="w-full h-auto block max-h-[420px]"
        role="img"
        aria-label={`${machine.title} state map`}
      >
        <defs>
          {/* Subtle map grid pattern */}
          <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(255,255,255,0.035)"
              strokeWidth="1"
            />
          </pattern>

          <marker
            id="arrow-road"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#8CC5CF" />
          </marker>

          <marker
            id="arrow-road-active"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#E8A33D" />
          </marker>

          <marker
            id="arrow-eps"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#E8A33D" />
          </marker>
        </defs>

        <rect x="0" y="0" width="860" height="390" fill="url(#map-grid)" />

        {/* Roads (Transitions) */}
        <g>
          {edges.map((edge) => {
            const isActive = activeTransitionIds.has(edge.transition.id);
            return (
              <g key={edge.transition.id}>
                {/* Road asphalt base */}
                <path
                  ref={(el) => {
                    pathRefs.current[edge.transition.id] = el;
                  }}
                  d={edge.d}
                  fill="none"
                  stroke={
                    edge.isEpsilon
                      ? isActive
                        ? '#E8A33D'
                        : 'rgba(232, 163, 61, 0.45)'
                      : isActive
                        ? '#E8A33D'
                        : '#071E22'
                  }
                  strokeWidth={edge.isEpsilon ? 4 : 10}
                  strokeDasharray={edge.isEpsilon ? '6 6' : undefined}
                  strokeLinecap="round"
                  markerEnd={
                    edge.isEpsilon
                      ? 'url(#arrow-eps)'
                      : isActive
                        ? 'url(#arrow-road-active)'
                        : 'url(#arrow-road)'
                  }
                />

                {/* Center dashed lane line for normal roads */}
                {!edge.isEpsilon && (
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={isActive ? '#FFF4DC' : '#4C929F'}
                    strokeWidth="1.6"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                )}

                {/* Road signpost label */}
                <g transform={`translate(${edge.labelX.toFixed(1)}, ${edge.labelY.toFixed(1)})`}>
                  <rect
                    x={edge.labelText.length > 3 ? -32 : -13}
                    y="-11"
                    width={edge.labelText.length > 3 ? 64 : 26}
                    height="22"
                    rx="6"
                    fill={
                      isActive
                        ? '#E8A33D'
                        : edge.isEpsilon
                          ? '#1A3E47'
                          : '#EAF2F1'
                    }
                    stroke={edge.isEpsilon ? '#E8A33D' : '#12414A'}
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize={edge.labelText.length > 3 ? '11' : '13'}
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                    fill={
                      isActive
                        ? '#13262B'
                        : edge.isEpsilon
                          ? '#F5C469'
                          : '#13262B'
                    }
                  >
                    {edge.labelText}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        {/* Towns (States) */}
        <g>
          {machine.states.map((state) => {
            const isActive = activeSet.has(state.id);
            const isDead = deadSet.has(state.id) && activeStateIds.length === 0;
            const r = 27;

            return (
              <g key={state.id} transform={`translate(${state.x}, ${state.y})`}>
                {/* Start arrow */}
                {state.isStart && (
                  <g transform="translate(-52, 0)">
                    <line
                      x1="0"
                      y1="0"
                      x2="20"
                      y2="0"
                      stroke="#E8A33D"
                      strokeWidth="3"
                      markerEnd="url(#arrow-road-active)"
                    />
                    <text
                      x="-2"
                      y="-8"
                      textAnchor="start"
                      fontSize="11"
                      fontWeight="600"
                      fill="#E8A33D"
                    >
                      Start
                    </text>
                  </g>
                )}

                {/* Final state double ring */}
                {state.isFinal && (
                  <circle
                    cx="0"
                    cy="0"
                    r={r + 6}
                    fill="none"
                    stroke={isActive && isAccepted ? '#2A8A5E' : '#E8A33D'}
                    strokeWidth="3"
                  />
                )}

                {/* Town circle */}
                <circle
                  cx="0"
                  cy="0"
                  r={r}
                  fill={
                    isActive
                      ? isAccepted && state.isFinal
                        ? '#2A8A5E'
                        : isDead || (isRejected && isFinished)
                          ? '#B8452F'
                          : '#268C9E'
                      : '#1C6E7D'
                  }
                  stroke={isActive ? '#E8A33D' : '#8CC5CF'}
                  strokeWidth={isActive ? '3.5' : '2'}
                />

                {/* State ID */}
                <text
                  x="0"
                  y="5"
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#FFFFFF"
                >
                  {state.label}
                </text>

                {/* Friendly town name for DFA & PDA (plenty of vertical space) */}
                {(machine.kind === 'dfa' || machine.kind === 'pda') && (
                  <text
                    x="0"
                    y={state.id === 'q1' && machine.kind === 'dfa' ? -38 : 48}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="600"
                    fill="#D4E8EB"
                  >
                    {state.townName}
                  </text>
                )}

                {/* Final state waving flag */}
                {state.isFinal && (
                  <g transform={`translate(${r - 2}, -${r + 2})`}>
                    <line
                      x1="0"
                      y1="8"
                      x2="0"
                      y2="-18"
                      stroke="#EAF2F1"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 1 -18 L 19 -13 L 1 -7 Z"
                      fill={isAccepted && isActive ? '#2A8A5E' : '#E8A33D'}
                      stroke="#13262B"
                      strokeWidth="1"
                      className={isAccepted && isActive ? 'animate-flag-wave' : undefined}
                    />
                  </g>
                )}

                {/* Confetti on accepted final town */}
                {isAccepted && state.isFinal && isActive && !reduceMotion && (
                  <g transform="translate(0, -48)">
                    {[
                      { dx: -22, dy: -8, color: '#E8A33D', delay: '0ms' },
                      { dx: -8, dy: -16, color: '#2A8A5E', delay: '80ms' },
                      { dx: 10, dy: -14, color: '#EAF2F1', delay: '140ms' },
                      { dx: 24, dy: -6, color: '#E8A33D', delay: '40ms' },
                      { dx: 0, dy: -22, color: '#7EE0B5', delay: '110ms' },
                    ].map((c, idx) => (
                      <rect
                        key={idx}
                        x={c.dx}
                        y={c.dy}
                        width="6"
                        height="6"
                        rx="1.5"
                        fill={c.color}
                        style={{ animationDelay: c.delay }}
                        className="animate-confetti"
                      />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* Fading dead-end ghost cars on ε-NFA */}
        {currentStep &&
          currentStep.deadStates.map((deadId) => {
            if (activeSet.has(deadId)) return null;
            const s = stateMap.get(deadId);
            if (!s) return null;
            return (
              <g key={`dead-${deadId}`} transform={`translate(${s.x}, ${s.y - 24})`} opacity="0.4">
                <circle
                  cx="-16"
                  cy="-6"
                  r="6"
                  fill="#B8452F"
                  className="animate-smoke-puff"
                />
                <text
                  x="0"
                  y="-16"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#F3A293"
                >
                  no road
                </text>
              </g>
            );
          })}

        {/* Active Car(s) / Ghost Cars */}
        <g>
          {carsToRender.map((car) => (
            <CarGlyph
              key={car.key}
              x={car.x}
              y={car.y}
              isGhost={car.isGhost}
              isDimmed={car.isDimmed}
              facingLeft={car.facingLeft}
              spinning={Boolean(animatedStep && animPhase < 1)}
              stack={car.stack}
              showSmoke={Boolean(isRejected && currentStep?.haltedEarly)}
            />
          ))}
        </g>
      </svg>
    </div>
  );
};
