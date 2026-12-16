import type { ComponentProps } from 'react';
import GuidedLesson from '../chapter3/GuidedLesson';
import { LessonKit } from '../foundations/LessonKit';
import { division } from './division';
import { quadratics } from './quadratics';
import { cubics } from './cubics';
import { signs } from './signs';
import { divisionArt } from './DivisionArt';
import { quadraticArt } from './QuadraticArt';
import { cubicArt } from './CubicArt';
import { signArt } from './SignArt';
import { ArchCheck } from './ArchCheck';

const kit = {
  lessons: { ...division, ...quadratics, ...cubics, ...signs },
  transfers: { '4-4.4': ArchCheck },
  draw(code:string, value:number, variant:boolean, show:boolean) {
    const [section,id] = code.split('.');
    if (section==='4-1') return divisionArt(code,value,variant,show);
    const figures=section==='4-2'?quadraticArt:section==='4-3'?cubicArt:signArt;
    return figures[Number(id)-1](value,variant,show);
  },
};

export default function PolynomialLesson(props:ComponentProps<typeof GuidedLesson>) {
  return <LessonKit.Provider value={kit}><GuidedLesson {...props}/></LessonKit.Provider>;
}
