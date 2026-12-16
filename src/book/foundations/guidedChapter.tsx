import type { ComponentProps } from 'react';
import GuidedLesson from '../chapter3/GuidedLesson';
import type { Drawing } from '../chapter3/drawing';
import type { Foundation } from './types';
import { LessonKit } from './LessonKit';

export type Illustration = (value:number, variant:boolean, show:boolean)=>Drawing;

// Keep each lesson paired with its illustrations when reordering the table of contents.
export function guidedChapter(lessons:Record<string,Foundation>, figures:Record<string,Illustration>) {
  const kit = {
    lessons,
    draw:(code:string, value:number, variant:boolean, show:boolean)=>figures[code](value,variant,show),
  };
  return function Chapter(props:ComponentProps<typeof GuidedLesson>) {
    return <LessonKit.Provider value={kit}><GuidedLesson {...props}/></LessonKit.Provider>;
  };
}
