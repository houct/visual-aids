import type { MicroLesson } from '../chapter3/types';

export interface Foundation extends MicroLesson {
  check: [goal: number, instruction: string];
  // The two diagrams switch between the known quantities and the complete argument.
  examplePath: [given:string, step:string, conclusion:string];
  transferPath: [given:string, step:string, conclusion:string];
}
