/** Inline $...$ denotes local KaTeX. [[...]] refers to a glossary entry. */
export type Choice = [prompt: string, options: string[], correct: number, explain: string, hint: string];
export type Input = [label: string, answer: number, hint: string];
export type Exercise = [question: string, blank: Input, solution: string, second?: Input];
export interface MicroLesson {
  intro: string;
  predict: [question: string, options: string[], correct: number, focus: string];
  // The graph moves from start to demo, then hands a single parameter to the reader.
  motion: [parameter: string, min: number, max: number, start: number, demo: number, target: number, step?: number];
  caption: string;
  task: string;
  observe: string;
  variation: [caption: string, parameter: string, min: number, max: number, initial: number, step?: number];
  probe: Choice;
  rule: string;
  proof: string[];
  example: Exercise;
  practice: [Exercise, Exercise, Exercise];
  transfer: Choice;
  rubric: string;
  teaching: string;
  prior: string;
}
