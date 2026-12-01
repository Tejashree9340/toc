import React from 'react';
import { SceneMachineShell } from './SceneMachineShell';

type MachineSceneProps = Omit<React.ComponentProps<typeof SceneMachineShell>, 'machine'> & {
  machine: React.ComponentProps<typeof SceneMachineShell>['machine'];
};

export const SceneDFA: React.FC<MachineSceneProps> = (props) => (
  <SceneMachineShell {...props} />
);
