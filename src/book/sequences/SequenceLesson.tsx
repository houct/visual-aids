import type { ComponentProps } from 'react';
import GuidedLesson from '../chapter3/GuidedLesson';
import { LessonKit } from '../foundations/LessonKit';
import { terms } from './terms';
import { recursion } from './recursion';
import { sums } from './sums';
import { powers } from './powers';
import { termArt } from './TermArt';
import { recursionArt } from './RecursionArt';
import { sumArt } from './SumArt';

const figures = [termArt, recursionArt, sumArt];
const kit = {
  lessons: { ...terms, ...recursion, ...sums, ...powers },
  draw(code:string, value:number, variant:boolean, show:boolean) {
    const [section, lesson] = code.split('-')[1].split('.').map(Number);
    return figures[section-1][lesson-1](value,variant,show);
  },
};

export default function SequenceLesson(props:ComponentProps<typeof GuidedLesson>) {
  return <LessonKit.Provider value={kit}><GuidedLesson {...props}/></LessonKit.Provider>;
}
