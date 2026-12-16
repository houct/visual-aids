import type { ComponentProps } from 'react';
import GuidedLesson from '../chapter3/GuidedLesson';
import { LessonKit } from '../foundations/LessonKit';
import { transfers } from './Review';
import { locate } from './locate';
import { pilots } from './pilots';
import { speed, trials, TrialControl } from './PilotArt';
import { limits } from './limits';
import { limits as drawLimit } from './LimitArt';
import { derivatives } from './derivatives';
import { derivatives as drawDerivative } from './DerivativeArt';
import { integrals } from './integrals';
import { integrals as drawIntegral } from './IntegralArt';
import { chance } from './chance';
import { chance as drawChance } from './ChanceArt';
import { complex } from './complex';
import { complex as drawComplex } from './ComplexArt';
import { conics } from './conics';
import { conics as drawConic } from './ConicArt';

const chapters = {
  '甲上·1':drawLimit,
  '甲上·2':drawDerivative,
  '甲上·3':drawIntegral,
  '甲下·1':drawChance,
  '甲下·2':drawComplex,
  '甲下·3':drawConic,
};
const kit = {
  lessons: {...pilots,...limits,...derivatives,...integrals,...chance,...complex,...conics},
  transfers, locate,
  controls: {'甲下·1-4.1':TrialControl},
  draw(code:string,value:number,variant:boolean,show:boolean,mode:number){
    if(code==='甲上·2-1.1')return speed(value,variant,show);
    if(code==='甲下·1-4.1')return trials(value,variant,show,mode);
    const draw=chapters[code.slice(0,4) as keyof typeof chapters];
    return draw(code.slice(3),value,variant,show);
  },
};

export default function Elective(props:ComponentProps<typeof GuidedLesson>){
  return <LessonKit.Provider value={kit}><GuidedLesson {...props}/></LessonKit.Provider>;
}
