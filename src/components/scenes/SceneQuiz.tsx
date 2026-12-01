import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { roadTripAudio } from '../../audio';
import { runSimulation } from '../../engine';
import { ALL_MACHINES, MachineDefinition } from '../../machines';

interface QuizOption {
  id: string;
  label: string;
}

interface QuizQuestion {
  id: string;
  prompt: string;
  sublabel?: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  watchTarget?: {
    machineId: MachineDefinition['id'];
    input: string;
  };
}

interface SceneQuizProps {
  onWatchDrive: (machineId: MachineDefinition['id'], input: string) => void;
  onFinishToThankYou: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FIXED_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'How many final states does the DFA for "ends with ab or ba" have?',
    options: [
      { id: 'q1-a', label: '1 (q2 only)' },
      { id: 'q1-b', label: '2 (q2 and q4)' },
      { id: 'q1-c', label: '3 (q1, q2, and q4)' },
      { id: 'q1-d', label: '5 (all states)' },
    ],
    correctOptionId: 'q1-b',
    explanation: 'States q2 ("Ends in ab") and q4 ("Ends in ba") are both final states.',
  },
  {
    id: 'q2',
    prompt: 'Which string does the DFA for "ends with ab or ba" reject?',
    options: [
      { id: 'q2-a', label: 'ab' },
      { id: 'q2-b', label: 'ba' },
      { id: 'q2-c', label: 'ababaa' },
      { id: 'q2-d', label: 'abbaab' },
    ],
    correctOptionId: 'q2-c',
    explanation: 'ababaa ends in "aa", so it finishes in non-final state q1.',
  },
  {
    id: 'q3',
    prompt: 'What does an epsilon (ε) transition do?',
    options: [
      {
        id: 'q3-a',
        label: 'Moves to another state without reading any input letter',
      },
      { id: 'q3-b', label: 'Deletes the entire input string immediately' },
      { id: 'q3-c', label: 'Forces the machine to reject the current input' },
      { id: 'q3-d', label: 'Reads two letters at the exact same time' },
    ],
    correctOptionId: 'q3-a',
    explanation: 'An ε secret tunnel moves the car between states for free without consuming fuel.',
  },
  {
    id: 'q4',
    prompt: 'Which string does the ε-NFA for (a+b)*abb(a+bb) accept?',
    options: [
      { id: 'q4-a', label: 'abb' },
      { id: 'q4-b', label: 'abab' },
      { id: 'q4-c', label: 'abba' },
      { id: 'q4-d', label: 'aaa' },
    ],
    correctOptionId: 'q4-c',
    explanation: 'Strings must end with "abba" or "abbbb", so abba reaches final town n10.',
  },
  {
    id: 'q5',
    prompt: 'What is the shortest string accepted by ab(a+b)*aab?',
    options: [
      { id: 'q5-a', label: 'ab' },
      { id: 'q5-b', label: 'aab' },
      { id: 'q5-c', label: 'abaab' },
      { id: 'q5-d', label: 'abbaab' },
    ],
    correctOptionId: 'q5-c',
    explanation: 'The prefix "ab" followed by 0 wildcard letters and suffix "aab" gives abaab (length 5).',
  },
  {
    id: 'q6',
    prompt: 'Why is "aab" rejected by the ε-NFA for ab(a+b)*aab?',
    options: [
      { id: 'q6-a', label: 'It does not start with ab' },
      { id: 'q6-b', label: 'It has too many b letters' },
      { id: 'q6-c', label: 'It ends with b instead of a' },
      { id: 'q6-d', label: 'The machine has no epsilon tunnels' },
    ],
    correctOptionId: 'q6-a',
    explanation: 'From m0, "a" goes to m1, which only has a road for "b"—so the second "a" hits a dead end.',
  },
  {
    id: 'q7',
    prompt: 'In the PDA for aⁿbⁿ, what happens when it reads an "a"?',
    options: [
      { id: 'q7-a', label: 'It pushes an A onto the stack' },
      { id: 'q7-b', label: 'It pops an A off the stack' },
      { id: 'q7-c', label: 'It jumps directly to the final town q2' },
      { id: 'q7-d', label: 'It clears the bottom marker Z' },
    ],
    correctOptionId: 'q7-a',
    explanation: 'Each "a" adds one A box onto the car roof stack to count the a’s.',
  },
  {
    id: 'q8',
    prompt: 'Why is "aab" rejected by the PDA for aⁿbⁿ?',
    options: [
      {
        id: 'q8-a',
        label: 'One A is still left on the stack when the input ends',
      },
      { id: 'q8-b', label: 'It fails on the very first letter a' },
      { id: 'q8-c', label: 'The stack overflows past 500 boxes' },
      { id: 'q8-d', label: 'It pushes a B onto the stack' },
    ],
    correctOptionId: 'q8-a',
    explanation: 'Two a’s push two A’s and one b pops one A, leaving [A, Z] so the λ-tunnel to q2 stays locked.',
  },
  {
    id: 'q9',
    prompt: 'Which of these needs a stack?',
    options: [
      { id: 'q9-a', label: 'The DFA' },
      { id: 'q9-b', label: 'The ε-NFA' },
      { id: 'q9-c', label: 'The PDA for aⁿbⁿ' },
      { id: 'q9-d', label: 'A regular expression' },
    ],
    correctOptionId: 'q9-c',
    explanation: 'Only the Pushdown Automaton (PDA) has a stack to match unbounded counts of a’s and b’s.',
  },
  {
    id: 'q10',
    prompt: 'Which language cannot be recognised by any finite automaton?',
    options: [
      { id: 'q10-a', label: 'Strings ending with ab' },
      { id: 'q10-b', label: 'Strings containing 10' },
      { id: 'q10-c', label: 'aⁿbⁿ with n ≥ 1' },
      { id: 'q10-d', label: 'Strings of odd length' },
    ],
    correctOptionId: 'q10-c',
    explanation: 'Finite automata have finite states and cannot count arbitrarily many a’s to match b’s.',
  },
];

function buildQuizDeck(): QuizQuestion[] {
  // 10 fixed questions with shuffled options
  const fixed: QuizQuestion[] = FIXED_QUESTIONS.map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));

  // Pool of all (machine, preset) pairs for 4 unique auto-generated questions
  const pool: { machine: MachineDefinition; input: string }[] = [];
  for (const m of ALL_MACHINES) {
    for (const t of m.tests) {
      pool.push({ machine: m, input: t.input });
    }
  }
  const picked = shuffleArray(pool).slice(0, 4);

  const generated: QuizQuestion[] = picked.map((item, idx) => {
    // Evaluate live using the pure simulation engine (never hard-coded)
    const sim = runSimulation(item.machine, item.input);
    const displayStr = item.input === '' ? 'empty string (ε)' : `"${item.input}"`;
    const acceptId = `gen-${idx}-accept`;
    const rejectId = `gen-${idx}-reject`;

    return {
      id: `gen-${idx}-${item.machine.id}-${item.input}`,
      prompt: `Will ${item.machine.shortTitle} accept ${displayStr}?`,
      sublabel: `Language: ${item.machine.regexOrLanguage}`,
      options: shuffleArray([
        { id: acceptId, label: 'Accept' },
        { id: rejectId, label: 'Reject' },
      ]),
      correctOptionId: sim.accepted ? acceptId : rejectId,
      explanation: sim.accepted
        ? `The simulation engine accepts ${displayStr} on ${item.machine.shortTitle}.`
        : `The simulation engine rejects ${displayStr} (${sim.rejectReason ?? 'does not match'}).`,
      watchTarget: {
        machineId: item.machine.id,
        input: item.input,
      },
    };
  });

  return shuffleArray([...fixed, ...generated]);
}

export const SceneQuiz: React.FC<SceneQuizProps> = ({
  onWatchDrive,
  onFinishToThankYou,
}) => {
  const [attemptSeed, setAttemptSeed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => buildQuizDeck(), [attemptSeed]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentQuestion = questions[currentIdx];
  const hasAnswered = selectedOptionId !== null;
  const isCorrect =
    hasAnswered && selectedOptionId === currentQuestion.correctOptionId;

  const handleSelectOption = (optionId: string) => {
    if (hasAnswered) return;
    roadTripAudio.playQuizClick();
    setSelectedOptionId(optionId);
    if (optionId === currentQuestion.correctOptionId) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOptionId(null);
    } else {
      setCompleted(true);
      if (score >= 10) {
        roadTripAudio.playFanfare(true);
      }
    }
  };

  const handleRetry = () => {
    setAttemptSeed((s) => s + 1);
    setCurrentIdx(0);
    setSelectedOptionId(null);
    setScore(0);
    setCompleted(false);
  };

  if (completed) {
    const greatJob = score >= 10;
    return (
      <section
        aria-label="Quiz Time Results"
        className="max-w-3xl mx-auto py-6 sm:py-10 space-y-6"
      >
        <div className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-8 shadow-xl text-center space-y-5">
          <Award
            className={`w-14 h-14 mx-auto ${
              greatJob ? 'text-[#2A8A5E]' : 'text-[#E8A33D]'
            }`}
            aria-hidden="true"
          />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#1C6E7D]">Quiz Time Complete</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#12414A]">
              {greatJob ? 'Great job!' : 'Keep practising!'}
            </h1>
            <p className="font-mono text-2xl font-bold text-[#12414A] tabular-nums">
              Final Score: {score} / {questions.length}
            </p>
          </div>

          <p className="text-base text-[#13262B]/85 max-w-lg mx-auto">
            {greatJob
              ? 'You nailed DFA memory, ε secret tunnels, and PDA roof stacks.'
              : 'Take another spin through the machines or retry the quiz to sharpen your score.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#12414A]/25 text-[#12414A] font-semibold text-base hover:bg-[#12414A]/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retry Quiz</span>
            </button>

            <button
              type="button"
              onClick={onFinishToThankYou}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E8A33D] text-[#13262B] font-bold text-base hover:bg-[#f0b04e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
            >
              <span>Final Thank You</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const progressPct = ((currentIdx + (hasAnswered ? 1 : 0)) / questions.length) * 100;

  return (
    <section aria-label="Quiz Time" className="max-w-4xl mx-auto py-4 sm:py-6 space-y-5">
      {/* Quiz Header + Progress */}
      <div className="rounded-2xl bg-[#0D3037] border border-white/15 p-5 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Quiz Time
            </h1>
            <p className="text-sm text-white/75">
              10 conceptual questions + 4 live engine challenges
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm sm:text-base font-mono tabular-nums">
            <span className="text-white/90">
              Question {currentIdx + 1} / {questions.length}
            </span>
            <span className="font-bold text-[#E8A33D]">Score: {score}</span>
          </div>
        </div>

        <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#E8A33D] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div
        className="rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 sm:p-8 shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1.5">
          {currentQuestion.sublabel && (
            <p className="font-mono text-xs sm:text-sm font-medium text-[#1C6E7D]">
              {currentQuestion.sublabel}
            </p>
          )}
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#12414A]">
            {currentQuestion.prompt}
          </h2>
        </div>

        {/* Options */}
        <div
          className={`grid gap-3 ${
            currentQuestion.options.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {currentQuestion.options.map((opt, idx) => {
            const isPicked = selectedOptionId === opt.id;
            const isAnswer = opt.id === currentQuestion.correctOptionId;

            let styleClass =
              'bg-white text-[#13262B] border-[#12414A]/20 hover:border-[#12414A]';
            if (hasAnswered) {
              if (isAnswer) {
                styleClass = 'bg-[#2A8A5E] text-white border-[#2A8A5E]';
              } else if (isPicked && !isAnswer) {
                styleClass = 'bg-[#B8452F] text-white border-[#B8452F]';
              } else {
                styleClass = 'bg-white/60 text-[#13262B]/60 border-[#12414A]/10';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(opt.id)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border-2 font-medium text-base transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#E8A33D] ${styleClass}`}
              >
                <span>
                  <span className="font-mono font-bold mr-2.5 opacity-75">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt.label}
                </span>
                {hasAnswered && isAnswer && (
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
                {hasAnswered && isPicked && !isAnswer && (
                  <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback + Watch Car Drive It + Next Button */}
        {hasAnswered && (
          <div
            role="status"
            className={`rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isCorrect
                ? 'bg-[#2A8A5E]/15 border border-[#2A8A5E]/40 text-[#13262B]'
                : 'bg-[#B8452F]/15 border border-[#B8452F]/40 text-[#13262B]'
            }`}
          >
            <div className="space-y-0.5">
              <div
                className={`font-display font-bold text-base flex items-center gap-1.5 ${
                  isCorrect ? 'text-[#1F6A47]' : 'text-[#8A2B18]'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-5 h-5" aria-hidden="true" />
                )}
                <span>{isCorrect ? 'Correct!' : 'Not quite!'}</span>
              </div>
              <p className="text-sm sm:text-base">{currentQuestion.explanation}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {currentQuestion.watchTarget && (
                <button
                  type="button"
                  onClick={() =>
                    onWatchDrive(
                      currentQuestion.watchTarget!.machineId,
                      currentQuestion.watchTarget!.input
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#12414A]/25 text-sm font-semibold text-[#12414A] hover:bg-[#12414A]/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8A33D]"
                >
                  <span>Watch the car drive it</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E8A33D] text-[#13262B] font-bold text-sm sm:text-base hover:bg-[#f0b04e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#12414A]"
              >
                <span>
                  {currentIdx + 1 < questions.length ? 'Next question' : 'See final score'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
