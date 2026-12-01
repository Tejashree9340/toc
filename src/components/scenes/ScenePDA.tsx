import React from 'react';
import { SceneMachineShell } from './SceneMachineShell';

type MachineSceneProps = React.ComponentProps<typeof SceneMachineShell>;

export const ScenePDA: React.FC<MachineSceneProps> = (props) => (
  <SceneMachineShell {...props} />
);
