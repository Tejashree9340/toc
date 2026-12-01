import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { roadTripAudio } from './audio';
import { IntroScreen } from './components/IntroScreen';
import { TopBar } from './components/TopBar';
import { SceneConclusion } from './components/scenes/SceneConclusion';
import { SceneDFA } from './components/scenes/SceneDFA';
import { SceneMeetMachines } from './components/scenes/SceneMeetMachines';
import { SceneNfa1 } from './components/scenes/SceneNfa1';
import { SceneNfa2 } from './components/scenes/SceneNfa2';
import { ScenePDA } from './components/scenes/ScenePDA';
import { SceneQuiz } from './components/scenes/SceneQuiz';
import { SceneRegexBlocks } from './components/scenes/SceneRegexBlocks';
import { SceneStart } from './components/scenes/SceneStart';
import { SceneTestLab } from './components/scenes/SceneTestLab';
import { SceneThankYou } from './components/scenes/SceneThankYou';
import { SceneVerification } from './components/scenes/SceneVerification';
import { runSimulation, SimulationResult } from './engine';
import {
  DFA_MACHINE,
  MachineDefinition,
  NFA1_MACHINE,
  NFA2_MACHINE,
  PDA_MACHINE,
  SCENE_META,
} from './machines';

type MachineId = MachineDefinition['id'];

const SCENE_TO_MACHINE: Record<number, MachineDefinition | undefined> = {
  2: DFA_MACHINE,
  4: NFA1_MACHINE,
  5: NFA2_MACHINE,
  6: PDA_MACHINE,
};

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [sceneIndex, setSceneIndex] = useState(0);

  const [inputs, setInputs] = useState<Record<MachineId, string>>({
    dfa: DFA_MACHINE.defaultTestInput,
    nfa1: NFA1_MACHINE.defaultTestInput,
    nfa2: NFA2_MACHINE.defaultTestInput,
    pda: PDA_MACHINE.defaultTestInput,
  });

  const [stepIndices, setStepIndices] = useState<Record<MachineId, number>>({
    dfa: 0,
    nfa1: 0,
    nfa2: 0,
    pda: 0,
  });

  const [autoPlay, setAutoPlay] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [teacherView, setTeacherView] = useState(false);

  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.25);

  const [predictions, setPredictions] = useState<
    Record<MachineId, 'Accept' | 'Reject' | null>
  >({
    dfa: null,
    nfa1: null,
    nfa2: null,
    pda: null,
  });

  const [scoredRunKeys, setScoredRunKeys] = useState<Set<string>>(() => new Set());
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const [reduceMotion, setReduceMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const activeMachine = SCENE_TO_MACHINE[sceneIndex];

  const activeSimulation: SimulationResult | null = useMemo(() => {
    if (!activeMachine) return null;
    return runSimulation(activeMachine, inputs[activeMachine.id]);
  }, [activeMachine, inputs]);

  const activeStepIndex = activeMachine ? stepIndices[activeMachine.id] : 0;

  // Play Web Audio SFX when a machine advances forward by 1 step
  const prevSoundStepRef = useRef<{ scene: number; step: number }>({
    scene: 0,
    step: 0,
  });

  useEffect(() => {
    if (showIntro || !activeMachine || !activeSimulation) {
      prevSoundStepRef.current = { scene: sceneIndex, step: activeStepIndex };
      return;
    }

    const prev = prevSoundStepRef.current;
    prevSoundStepRef.current = { scene: sceneIndex, step: activeStepIndex };

    if (prev.scene === sceneIndex && activeStepIndex === prev.step + 1) {
      const step = activeSimulation.steps[activeStepIndex - 1];
      if (step) {
        roadTripAudio.playLetterDing();
        if (!step.haltedEarly) {
          roadTripAudio.playEngineRev();
        }
        if (activeMachine.kind === 'pda') {
          if (step.stackAction === 'push') {
            roadTripAudio.playStackPop(true);
          } else if (step.stackAction === 'pop') {
            roadTripAudio.playStackPop(false);
          }
        }
      }

      if (activeStepIndex >= activeSimulation.steps.length) {
        window.setTimeout(() => {
          if (activeSimulation.accepted) {
            roadTripAudio.playFanfare(false);
          } else {
            roadTripAudio.playBuzzer();
          }
        }, 180);
      }
    }
  }, [showIntro, sceneIndex, activeMachine, activeSimulation, activeStepIndex]);

  // Score prediction automatically upon reaching the end of a machine's simulation
  useEffect(() => {
    if (!activeMachine || !activeSimulation) return;
    const mid = activeMachine.id;
    const isFinished = activeStepIndex >= activeSimulation.steps.length;
    const guess = predictions[mid];

    if (isFinished && guess !== null) {
      const runKey = `${mid}:${inputs[mid]}:${guess}`;
      if (!scoredRunKeys.has(runKey)) {
        const actual: 'Accept' | 'Reject' = activeSimulation.accepted ? 'Accept' : 'Reject';
        setScoredRunKeys((prev) => new Set(prev).add(runKey));
        setScore((prev) => ({
          correct: prev.correct + (guess === actual ? 1 : 0),
          total: prev.total + 1,
        }));
      }
    }
  }, [activeMachine, activeSimulation, activeStepIndex, predictions, inputs, scoredRunKeys]);

  const goToScene = useCallback((idx: number) => {
    setAutoPlay(false);
    setSceneIndex(Math.max(0, Math.min(SCENE_META.length - 1, idx)));
  }, []);

  // Auto-play step ticker
  useEffect(() => {
    if (!autoPlay || !activeMachine || !activeSimulation) return;
    if (activeStepIndex >= activeSimulation.steps.length) {
      setAutoPlay(false);
      return;
    }

    const intervalMs = Math.round(980 / Math.max(0.5, speed));
    const timer = window.setTimeout(() => {
      setStepIndices((prev) => ({
        ...prev,
        [activeMachine.id]: Math.min(
          activeSimulation.steps.length,
          prev[activeMachine.id] + 1
        ),
      }));
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [autoPlay, activeMachine, activeSimulation, activeStepIndex, speed]);

  const handleNext = useCallback(() => {
    if (showIntro) return;
    if (activeMachine && activeSimulation) {
      const current = stepIndices[activeMachine.id];
      if (current < activeSimulation.steps.length) {
        setStepIndices((prev) => ({
          ...prev,
          [activeMachine.id]: current + 1,
        }));
        return;
      }
    }
    if (sceneIndex < SCENE_META.length - 1) {
      goToScene(sceneIndex + 1);
    }
  }, [showIntro, activeMachine, activeSimulation, stepIndices, sceneIndex, goToScene]);

  const handleBack = useCallback(() => {
    if (showIntro) return;
    setAutoPlay(false);
    if (activeMachine) {
      const current = stepIndices[activeMachine.id];
      if (current > 0) {
        setStepIndices((prev) => ({
          ...prev,
          [activeMachine.id]: current - 1,
        }));
        return;
      }
    }
    if (sceneIndex > 0) {
      goToScene(sceneIndex - 1);
    }
  }, [showIntro, activeMachine, stepIndices, sceneIndex, goToScene]);

  const handleStepBack = useCallback(() => {
    if (!activeMachine) return;
    setAutoPlay(false);
    setStepIndices((prev) => ({
      ...prev,
      [activeMachine.id]: Math.max(0, prev[activeMachine.id] - 1),
    }));
  }, [activeMachine]);

  const handleReset = useCallback(() => {
    if (!activeMachine) return;
    setAutoPlay(false);
    setStepIndices((prev) => ({ ...prev, [activeMachine.id]: 0 }));
    setPredictions((prev) => ({ ...prev, [activeMachine.id]: null }));
  }, [activeMachine]);

  const handleChangeInput = useCallback(
    (nextVal: string) => {
      if (!activeMachine) return;
      const mid = activeMachine.id;
      setAutoPlay(false);
      setInputs((prev) => ({ ...prev, [mid]: nextVal }));
      setStepIndices((prev) => ({ ...prev, [mid]: 0 }));
      setPredictions((prev) => ({ ...prev, [mid]: null }));
    },
    [activeMachine]
  );

  const handleInspectTest = useCallback(
    (machineId: MachineId, testInput: string) => {
      const targetScene =
        machineId === 'dfa' ? 2 : machineId === 'nfa1' ? 4 : machineId === 'nfa2' ? 5 : 6;
      setAutoPlay(false);
      setInputs((prev) => ({ ...prev, [machineId]: testInput }));
      setStepIndices((prev) => ({ ...prev, [machineId]: 0 }));
      setPredictions((prev) => ({ ...prev, [machineId]: null }));
      setSceneIndex(targetScene);
    },
    []
  );

  const handleToggleMute = useCallback(() => {
    roadTripAudio.startMusicOnFirstGesture();
    setMuted((prev) => {
      const next = !prev;
      roadTripAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleChangeVolume = useCallback((nextVol: number) => {
    roadTripAudio.startMusicOnFirstGesture();
    setVolume(nextVol);
    roadTripAudio.setVolume(nextVol);
    if (nextVol > 0) {
      setMuted(false);
      roadTripAudio.setMuted(false);
    }
  }, []);

  const handleStartFromIntro = useCallback(() => {
    roadTripAudio.startMusicOnFirstGesture();
    setShowIntro(false);
    setSceneIndex(0);
  }, []);

  // Keyboard navigation + 'M' shortcut for mute
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTextInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (isTextInput) {
        if (e.key === 'Enter') {
          target?.blur();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (showIntro) return;

      const isInteractiveControl =
        tag === 'button' ||
        tag === 'a' ||
        target?.getAttribute('role') === 'button';

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      } else if ((e.key === ' ' || e.key === 'Enter') && !isInteractiveControl) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIntro, handleNext, handleBack, handleToggleMute]);

  // Accessible ARIA live announcement string
  const liveAnnouncement = useMemo(() => {
    if (showIntro) {
      return 'Automata Roadmap introduction screen. Press Start the journey or Skip to enter.';
    }
    if (!activeMachine || !activeSimulation) {
      return `Scene ${sceneIndex + 1} of ${SCENE_META.length}: ${SCENE_META[sceneIndex].label}`;
    }
    if (activeStepIndex === 0) {
      if (activeSimulation.steps.length === 0) {
        return `${activeMachine.title}. Empty string. ${
          activeSimulation.accepted ? 'Accepted.' : `Rejected: ${activeSimulation.rejectReason}.`
        }`;
      }
      return `${activeMachine.title}. Ready at start state ${activeSimulation.initialStates.join(', ')}.`;
    }
    const step = activeSimulation.steps[activeStepIndex - 1];
    const finished = activeStepIndex >= activeSimulation.steps.length;
    const stepMsg = `Step ${step.stepNumber}: letter ${step.consumedSymbol}. ${step.traceLine}.`;
    if (finished) {
      return `${stepMsg} ${
        activeSimulation.accepted
          ? 'Accepted! Car stopped at a final town.'
          : `Rejected! ${activeSimulation.rejectReason ?? ''}`
      }`;
    }
    return stepMsg;
  }, [showIntro, sceneIndex, activeMachine, activeSimulation, activeStepIndex]);

  const canGoBack = sceneIndex > 0 || (activeMachine !== undefined && activeStepIndex > 0);
  const canGoNext =
    sceneIndex < SCENE_META.length - 1 ||
    (activeMachine !== undefined &&
      activeSimulation !== null &&
      activeStepIndex < activeSimulation.steps.length);

  if (showIntro) {
    return (
      <div className={reduceMotion ? 'reduce-motion' : ''}>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>
        <IntroScreen
          reduceMotion={reduceMotion}
          onStartJourney={handleStartFromIntro}
        />
      </div>
    );
  }

  return (
    <div
      onPointerDown={() => roadTripAudio.startMusicOnFirstGesture()}
      className={`min-h-screen flex flex-col bg-[#12414A] text-white ${reduceMotion ? 'reduce-motion' : ''}`}
    >
      <TopBar
        currentScene={sceneIndex}
        onSelectScene={goToScene}
        onBack={handleBack}
        onNext={handleNext}
        canGoBack={canGoBack}
        canGoNext={canGoNext}
        reduceMotion={reduceMotion}
        onToggleReduceMotion={() => setReduceMotion((r) => !r)}
        muted={muted}
        onToggleMute={handleToggleMute}
        volume={volume}
        onChangeVolume={handleChangeVolume}
      />

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <main className="flex-1 w-full px-4 sm:px-6 pb-8 pt-2">
        {sceneIndex === 0 && <SceneStart onStart={() => goToScene(1)} />}

        {sceneIndex === 1 && (
          <SceneMeetMachines
            onJumpToScene={goToScene}
            onNext={() => goToScene(2)}
          />
        )}

        {sceneIndex === 2 && activeSimulation && (
          <SceneDFA
            machine={DFA_MACHINE}
            inputString={inputs.dfa}
            onChangeInput={handleChangeInput}
            simulation={activeSimulation}
            stepIndex={stepIndices.dfa}
            onStepForward={handleNext}
            onStepBack={handleStepBack}
            onReset={handleReset}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => setAutoPlay((a) => !a)}
            speed={speed}
            onChangeSpeed={setSpeed}
            teacherView={teacherView}
            onToggleTeacherView={() => setTeacherView((t) => !t)}
            reduceMotion={reduceMotion}
            prediction={predictions.dfa}
            onSelectPrediction={(g) => setPredictions((p) => ({ ...p, dfa: g }))}
            score={score}
          />
        )}

        {sceneIndex === 3 && (
          <SceneRegexBlocks
            reduceMotion={reduceMotion}
            onNext={() => goToScene(4)}
          />
        )}

        {sceneIndex === 4 && activeSimulation && (
          <SceneNfa1
            machine={NFA1_MACHINE}
            inputString={inputs.nfa1}
            onChangeInput={handleChangeInput}
            simulation={activeSimulation}
            stepIndex={stepIndices.nfa1}
            onStepForward={handleNext}
            onStepBack={handleStepBack}
            onReset={handleReset}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => setAutoPlay((a) => !a)}
            speed={speed}
            onChangeSpeed={setSpeed}
            teacherView={teacherView}
            onToggleTeacherView={() => setTeacherView((t) => !t)}
            reduceMotion={reduceMotion}
            prediction={predictions.nfa1}
            onSelectPrediction={(g) => setPredictions((p) => ({ ...p, nfa1: g }))}
            score={score}
          />
        )}

        {sceneIndex === 5 && activeSimulation && (
          <SceneNfa2
            machine={NFA2_MACHINE}
            inputString={inputs.nfa2}
            onChangeInput={handleChangeInput}
            simulation={activeSimulation}
            stepIndex={stepIndices.nfa2}
            onStepForward={handleNext}
            onStepBack={handleStepBack}
            onReset={handleReset}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => setAutoPlay((a) => !a)}
            speed={speed}
            onChangeSpeed={setSpeed}
            teacherView={teacherView}
            onToggleTeacherView={() => setTeacherView((t) => !t)}
            reduceMotion={reduceMotion}
            prediction={predictions.nfa2}
            onSelectPrediction={(g) => setPredictions((p) => ({ ...p, nfa2: g }))}
            score={score}
          />
        )}

        {sceneIndex === 6 && activeSimulation && (
          <ScenePDA
            machine={PDA_MACHINE}
            inputString={inputs.pda}
            onChangeInput={handleChangeInput}
            simulation={activeSimulation}
            stepIndex={stepIndices.pda}
            onStepForward={handleNext}
            onStepBack={handleStepBack}
            onReset={handleReset}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => setAutoPlay((a) => !a)}
            speed={speed}
            onChangeSpeed={setSpeed}
            teacherView={teacherView}
            onToggleTeacherView={() => setTeacherView((t) => !t)}
            reduceMotion={reduceMotion}
            prediction={predictions.pda}
            onSelectPrediction={(g) => setPredictions((p) => ({ ...p, pda: g }))}
            score={score}
          />
        )}

        {sceneIndex === 7 && <SceneTestLab onInspectTest={handleInspectTest} />}

        {sceneIndex === 8 && <SceneVerification />}

        {sceneIndex === 9 && <SceneConclusion onRestart={() => goToScene(0)} />}

        {sceneIndex === 10 && (
          <SceneQuiz
            onWatchDrive={handleInspectTest}
            onFinishToThankYou={() => goToScene(11)}
          />
        )}

        {sceneIndex === 11 && (
          <SceneThankYou
            reduceMotion={reduceMotion}
            onReplayFromStart={() => goToScene(0)}
          />
        )}
      </main>
    </div>
  );
}
