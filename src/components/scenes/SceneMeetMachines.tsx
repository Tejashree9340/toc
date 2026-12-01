import React from 'react';
import { ArrowRight, GitBranch, Layers, Navigation } from 'lucide-react';

interface SceneMeetMachinesProps {
  onJumpToScene: (sceneIndex: number) => void;
  onNext: () => void;
}

const SIGNPOSTS = [
  {
    sceneIndex: 2,
    tag: 'Stop 1 · Deterministic',
    title: 'DFA',
    subtitle: 'Deterministic Finite Automaton',
    description:
      'One car, one road per letter. The car always knows the single exact turn to take.',
    example: 'Ends with ab or ba',
    icon: Navigation,
  },
  {
    sceneIndex: 4,
    tag: 'Stop 2 · Nondeterministic',
    title: 'ε-NFA',
    subtitle: 'Epsilon-NFA & Regex Blocks',
    description:
      'Roads can fork into multiple ghost cars, and dotted ε secret tunnels let cars jump for free.',
    example: '(a+b)*abb(a+bb) & ab(a+b)*aab',
    icon: GitBranch,
  },
  {
    sceneIndex: 6,
    tag: 'Stop 3 · Memory Stack',
    title: 'PDA',
    subtitle: 'Pushdown Automaton',
    description:
      'Adds a roof rack of stacked boxes so the car can count matching letters like aⁿbⁿ.',
    example: 'L = { aⁿbⁿ | n ≥ 1 }',
    icon: Layers,
  },
];

export const SceneMeetMachines: React.FC<SceneMeetMachinesProps> = ({
  onJumpToScene,
  onNext,
}) => {
  return (
    <section
      aria-label="Meet the machines"
      onClick={onNext}
      className="max-w-6xl mx-auto py-4 sm:py-8 space-y-8 cursor-pointer"
    >
      <div className="space-y-2 max-w-2xl">
        <p className="text-sm font-semibold text-[#E8A33D]">Scene 1 · Road Map Overview</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          Meet the Three Machines
        </h1>
        <p className="text-base sm:text-lg text-white/85">
          Pick any signpost to jump straight to that machine, or press Next to drive the whole
          tour in order.
        </p>
      </div>

      {/* Three Road Signposts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SIGNPOSTS.map((post) => {
          const Icon = post.icon;
          return (
            <button
              key={post.title}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJumpToScene(post.sceneIndex);
              }}
              className="group text-left rounded-2xl bg-[#EAF2F1] text-[#13262B] p-6 shadow-lg border-2 border-transparent hover:border-[#E8A33D] transition-all flex flex-col justify-between gap-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#1C6E7D]">{post.tag}</span>
                  <Icon className="w-5 h-5 text-[#12414A]" aria-hidden="true" />
                </div>

                <div>
                  <h2 className="font-display text-2xl font-bold text-[#12414A]">
                    {post.title}
                  </h2>
                  <p className="text-sm font-medium text-[#13262B]/70">{post.subtitle}</p>
                </div>

                <p className="text-base text-[#13262B]/90 leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#12414A]/15 flex items-center justify-between">
                <span className="font-mono text-xs sm:text-sm font-semibold text-[#12414A]">
                  {post.example}
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#12414A] group-hover:translate-x-1 transition-transform">
                  <span>Drive</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-[#0D3037] border border-white/15 px-5 py-3.5 text-sm sm:text-base text-white/90">
        <span>
          Up next: <strong className="text-[#E8A33D]">DFA — Strings ending with ab or ba</strong>
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E8A33D] text-[#13262B] font-semibold text-sm hover:bg-[#f0b04e] transition-colors cursor-pointer"
        >
          <span>Continue Tour</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
