import React from 'react';
import { SceneMachineShell } from './SceneMachineShell';

type MachineSceneProps = React.ComponentProps<typeof SceneMachineShell>;

export const SceneNfa1: React.FC<MachineSceneProps> = (props) => (
  <SceneMachineShell {...props} />
);
