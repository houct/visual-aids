/** Inline $...$ denotes local KaTeX. [[...]] refers to a glossary entry. */
// Keep a general tutor hint. A distractor can also point to a specific misconception.
export type Choice = [prompt: string, options: string[], correct: number, explain: string, hint: string, hintsByOption?: (string | null)[]];
// A fraction literal asks for the reduced form. Numbers still accept equivalent expressions.
export type RootBounds = {radicand:number; places:0|1|2};
export type Endpoints = {kind:'endpoints';left:boolean;right:boolean};
export type IntegerSet = {kind:'integers';values:number[]};
export type Input = [label: string, answer: number | `${number}/${number}` | Endpoints | IntegerSet, hint: string, bounds?:RootBounds];
export type Exercise = [question: string, blank: Input, solution: string, second?: Input, third?: Input];
export const blanksOf = (ex:Exercise) => [ex[1],ex[3],ex[4]].filter((b):b is Input=>!!b);
export interface MicroLesson {
  intro: string;
  predict: [question: string, options: string[], correct: number, focus: string];
  // Set demo = start to leave the first move to the reader.
  motion: [parameter: string, min: number, max: number, start: number, demo: number, target: number, step?: number];
  caption: string;
  task: string;
  observe: string;
  variation: [caption: string, parameter: string, min: number, max: number, initial: number, step?: number];
  variationCaption?: string;
  probe: Choice;
  rule: string;
  conclusion?: string;
  proof: string[];
  example: Exercise;
  practice: [Exercise, Exercise, Exercise];
  transfer: Choice;
  rubric: string;
  teaching: string;
  prior: string;
}
