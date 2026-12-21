import { useStepHelp } from '../components/StepHelp';
import { useVectorCue } from './VectorNarrator';

export function useVectorHelp(label:string,hint:string,steps:readonly string[],idle?:string){
  const {reading,pause}=useVectorCue();
  const help=useStepHelp({label,hint,steps,idle,onExplore:reading?undefined:pause});
  return {...help,step:reading?help.step:0};
}

// Two legs on the original figure, independent of the learner's drag target.
export function WalkDemo({step,x,y}:{step:number;x:string;y:string}){
  if(!step)return null;
  return <g className="vi-walk-demo" aria-hidden="true" pointerEvents="none" strokeLinecap="round" strokeWidth="5" fill="none">
    <path d={x} pathLength="1" stroke="#087a68"/>
    {step>=2&&<path d={y} pathLength="1" stroke="#b45714"/>}
  </g>;
}
