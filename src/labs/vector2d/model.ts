import { clean, distance, minus, plus, screen, type Frame, type XY } from '../plane/view.ts';

import type {Mix} from './combination.ts';
export type Operation='between'|'translate'|'add'|'subtract'|'scale'|'reverse'|'copy'|'section'|'mix';
export type Rule={op:Operation;inputs:string[];factor?:number;mix?:Mix;expression?:string};
type Base = {
  id:string; name:string; color:string; origin:XY; locked:boolean; hidden:boolean;
  rule?:Rule; weight?:number; dashed?:boolean; labelOff?:boolean;
  guide?:'both'|'path'|'none';
};
export type Item = Base & ({kind:'point'} | {kind:'vector'; delta:XY});
export type Tool = 'select'|'point'|'vector'|'pan';
export type Handle = 'head'|'body';
export const palette=['#4751cf','#008477','#c25719','#af3872','#226fb2','#7750ab'];
export const end = (obj:Item):XY => obj.kind==='point' ? obj.origin : clean(plus(obj.origin,obj.delta));
export const anchors = (obj:Item):XY[] => obj.kind==='point' ? [obj.origin] : [obj.origin,end(obj)];
export const visiblePoints = (items:Item[]) => items.filter(o=>!o.hidden).flatMap(anchors);
export const inRange = (p:XY) => p.every(n=>Number.isFinite(n)&&Math.abs(n)<=1000000);

export function create(kind:Item['kind'],items:Item[],origin:XY,tip:XY=origin):Item {
  const names=kind==='point'?'ABCDEFGHJKLMNPQRSTUVWXYZ':'uvwxyzabcdefghijklmnpqrst';
  let i=0, name:string;
  do {
    const suffix=Math.floor(i/names.length);
    name=names[i%names.length]+(suffix||'');
    i++;
  } while(items.some(o=>o.name===name));
  const id=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-');
  const base={id,origin,name,color:palette[items.length%palette.length],locked:false,hidden:false};
  return kind==='point'?{...base,kind}:{...base,kind,delta:clean(minus(tip,origin))};
}

export function move(obj:Item,handle:Handle,target:XY):Item {
  if(obj.locked || (obj.rule&&(obj.kind==='point'||obj.rule.op==='between'||handle==='head'))) return obj;
  if(handle==='head' && obj.kind==='vector') {
    const delta=clean(minus(target,obj.origin));
    return distance(obj.delta,delta)===0?obj:{...obj,delta};
  }
  return distance(obj.origin,target)===0?obj:{...obj,origin:target};
}

export function replace(items:Item[],next:Item) {
  return items.map(o=>o.id===next.id?next:o);
}

// Measure in CSS pixels. Short and zero vectors must still have a draggable tip.
export function hits(items:Item[],at:XY,frame:Frame,touch:boolean,selected?:string) {
  const radius=touch?22:12;
  return items.flatMap(o=>{
    if(o.hidden) return [];
    const a=screen(o.origin,frame), b=screen(end(o),frame);
    const [dx,dy]=minus(b,a);
    const [x,y]=minus(at,a);
    const t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
    const d=Math.hypot(x-t*dx,y-t*dy);
    const tip=distance(at,b),tail=distance(at,a);
    if(Math.min(tail,tip)>radius && d>radius*.7) return [];
    const head=o.kind==='vector' && tip<=radius && tip<=tail;
    // A movable endpoint has priority over an arrow attached to it.
    const endpoint=!o.rule&&!o.locked&&(o.kind==='point'||head);
    const score=endpoint?tip-2*radius:(o.id===selected?-1:d);
    return [{o,handle:head?'head' as const:'body' as const,score}];
  }).sort((a,b)=>a.score-b.score);
}
