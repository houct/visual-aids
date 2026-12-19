import type {Item} from './model.ts';
import {initialMix} from './combination.ts';
import {template} from './work.ts';
import {resolve} from './operations.ts';

const key='houct_lab_vector2d_V05_1';
export function trialItems(s=1,t=1){
  const items=template('oblique-grid');
  const r=items[3].rule!;
  r.mix={...initialMix(items[2].id),s,t};
  return resolve(items);
}
export function passed(items:Item[]){
  if(items.length!==4)return false;
  const [u,v,p,w]=items;
  const m=w.rule?.mix;
  return !!m&&w.rule?.op==='mix'&&w.rule.inputs[0]===u.id&&w.rule.inputs[1]===v.id&&m.target===p.id
    &&u.kind==='vector'&&u.delta[0]===2&&u.delta[1]===0&&v.kind==='vector'&&v.delta[0]===1&&v.delta[1]===2
    &&p.kind==='point'&&p.origin[0]===1&&p.origin[1]===4&&items.every(o=>o===p||o.origin.every(n=>n===0))
    &&w.kind==='vector'&&w.delta[0]===1&&w.delta[1]===4&&m.s*2+m.t===1&&m.t*2===4;
}
export function previousTrial(){
  try{
    const p=JSON.parse(localStorage.getItem(key)??'null');
    if(p&&[p.s,p.t].every(x=>Number.isFinite(x)&&Math.abs(x)<=3)){
      const hints=Number.isInteger(p.hints)&&p.hints>=0&&p.hints<=3?p.hints:0;
      if(hints||p.s!==1||p.t!==1)return {items:trialItems(p.s,p.t),hints};
    }
  }catch{ /* No progress to restore. */ }
}
export function saveTrial(items:Item[],hints:number){
  const {s,t}=items[3].rule!.mix!;
  try{localStorage.setItem(key,JSON.stringify({s,t,hints}));return true}catch{return false}
}
