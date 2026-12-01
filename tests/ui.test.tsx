// @vitest-environment jsdom
import React, { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SceneMachineShell } from '../src/components/scenes/SceneMachineShell';
import { runSimulation } from '../src/engine';
import { ALL_MACHINES, MachineDefinition } from '../src/machines';

afterEach(() => {
  cleanup();
});

const MachineHarness: React.FC<{ machine: MachineDefinition; input: string }> = ({
  machine,
  input,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const sim = runSimulation(machine, input);

  return React.createElement(SceneMachineShell, {
    machine,
    inputString: input,
    onChangeInput: () => {},
    simulation: sim,
    stepIndex,
    onStepForward: () => setStepIndex((s) => Math.min(sim.steps.length, s + 1)),
    onStepBack: () => setStepIndex((s) => Math.max(0, s - 1)),
    onReset: () => setStepIndex(0),
    autoPlay: false,
    onToggleAutoPlay: () => {},
    speed: 1,
    onChangeSpeed: () => {},
    teacherView: true,
    onToggleTeacherView: () => {},
    reduceMotion: true,
    prediction: null,
    onSelectPrediction: () => {},
    score: { correct: 0, total: 0 },
  });
};

describe('Check E (DOM): Rendered Animation, Trace & Banner Match Engine for All 28 Presets', () => {
  for (const machine of ALL_MACHINES) {
    for (const preset of machine.tests) {
      const label = preset.input === '' ? '<empty>' : preset.input;
      it(`${machine.shortTitle} on "${label}" renders matching banner & trace`, () => {
        const sim = runSimulation(machine, preset.input);
        render(React.createElement(MachineHarness, { machine, input: preset.input }));

        // Step forward through every letter using the "Drive 1 letter" button
        for (let i = 0; i < sim.steps.length; i++) {
          const btn = screen.getByRole('button', { name: /Drive 1 letter/i });
          fireEvent.click(btn);
        }

        // Verify final status banner matches engine
        const statusBanner = screen.getByRole('status');
        if (sim.accepted) {
          expect(statusBanner.textContent).toContain('Accepted!');
        } else {
          expect(statusBanner.textContent).toContain('Rejected');
        }
        expect(sim.accepted ? 'Accept' : 'Reject').toBe(preset.expected);

        // Verify Teacher View trace contains final step traceLine when steps > 0
        if (sim.steps.length > 0) {
          const lastTrace = sim.steps[sim.steps.length - 1].traceLine;
          expect(document.body.textContent).toContain(lastTrace);
        }
      });
    }
  }
});
