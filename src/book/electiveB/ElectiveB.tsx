import type { ComponentProps } from 'react';
import GuidedLesson from '../chapter3/GuidedLesson';
import { LessonKit } from '../foundations/LessonKit';
import { limits } from './limits';
import { drawLimits } from './LimitArt';
import { rates } from './rates';
import { drawRates } from './RateArt';
import { totals } from './totals';
import { drawTotals } from './TotalArt';
import { chance } from './chance';
import { drawChance } from './ChanceArt';
import { numbers } from './numbers';
import { drawNumbers } from './NumberArt';
import { plans } from './plans';
import { drawPlans } from './PlanArt';
import { transfers } from './Review';
import { controls, locate } from './Objects';
import { pilots } from './pilots';
import { Order, printing, workshop } from './PilotArt';

const kit = {
  lessons: {...pilots,...limits,...rates,...totals,...chance,...numbers,...plans},
  transfers, locate,
  controls: {...controls,'乙上·2-4.1':Order},
  draw(code:string, value:number, variant:boolean, show:boolean) {
    if(code==='乙上·2-4.1') return printing(value,variant,show);
    if(code.startsWith('乙上·1')) return drawLimits(code.slice(3),value,variant,show);
    if(code.startsWith('乙上·2')) return drawRates(code.slice(3),value,variant,show);
    if(code.startsWith('乙上·3')) return drawTotals(code.slice(3),value,variant,show);
    if(code.startsWith('乙下·1')) return drawChance(code.slice(3),value,variant,show);
    if(code.startsWith('乙下·2')) return drawNumbers(code.slice(3),value,variant,show);
    if(code==='乙下·3-3.1') return workshop(value,variant,show);
    if(code.startsWith('乙下·3')) return drawPlans(code.slice(3),value,variant,show);
    throw new Error('未知的乙冊課號 '+code);
  },
};
export default function ElectiveB(props:ComponentProps<typeof GuidedLesson>) {
  return <LessonKit.Provider value={kit}><GuidedLesson {...props}/></LessonKit.Provider>;
}
