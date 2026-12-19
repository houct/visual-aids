import type { Anchor } from '../components/guidedReading/focus';
import type { GuideStep, Speech } from '../components/guidedReading/useGuidedReading';
import { vectorClips } from './vectorClips';

export const street:Anchor={scene:'.vn-intro',first:'.vn-street'};
export const plane:Anchor={scene:'.vi-plane',first:':scope > svg',last:':scope > .vi-actions'};
const path=import.meta.env.BASE_URL+'audio/vector-basics/f1/';
export const triangle:Anchor={scene:'.vi-demo',first:'.vi-triangle'};
export const formulas:Anchor={scene:'[data-example] .c3-rule',first:'.vi-rules'};
export const origin:Anchor={scene:'.vi-origin',first:'table',last:'.vi-origin-plot'};
export const variation:Anchor={scene:'.vt-figure',first:'figcaption',last:'.vt-directions'};
export const tripQuestion:Anchor={scene:'.vt-question'};
export const calculation:Anchor={scene:'.vt-practice',first:'.vt-calc',last:'.vt-calc'};
export const lengthPQ:Anchor={scene:'.vf-length-pq'};
export const identify:Anchor={scene:'.vf-match',first:'.vf-target',last:'.vf-match-result'};
export const buildAB:Anchor={scene:'.vf-build',first:'.vt-calc'};
export const placeD:Anchor={scene:'.vf-place',first:'.book-prose',last:'.vi-confirm'};
export const lengthCD:Anchor={scene:'.vf-length-cd'};
export const recap:Anchor={scene:'.vf-recap',first:'.vf-review'};
const anchor=(beat:number):Anchor=>beat<=2?street:beat<=10?plane:beat<=15?triangle:beat===16?formulas:
  beat<=18?origin:beat<=23?variation:beat<=25?tripQuestion:beat<=27?calculation:
  beat===28?lengthPQ:beat<=30?identify:beat===31?buildAB:beat<=33?placeD:recap;

// Captions are edited separately from the pronunciation text used by the synthesizer.
export function main(beat:number,label:string,focus:string[],keyPoints:string[],lines?:string[],file?:string):Speech{
  const clip=vectorClips.find(c=>c.beat===beat&&(!file||c.file===file));
  if(!clip)throw Error('Missing voice clip '+(file??beat));
  return {beat,label,focus,keyPoints,kind:'speech',anchor:anchor(beat),
    lines:lines??clip.text,at:clip.f1,url:path+clip.file+'.mp3',
    lead:beat===1?900:550,rest:beat===1?400:beat===4||beat===8?1350:850};
}
export function cue(name:string,beat:number,label:string,focus:string[],at:number[],lines:string[],lead=450,rest=650):Speech{
  return {beat,label,focus,at,lines,lead,rest,anchor:anchor(beat),kind:'speech',url:path+(beat<10?'first9/':beat<19?'next9/':beat<28?'third9/':'final8/')+name+'.mp3'};
}
export function task(beat:number,instruction:string,focus:string):GuideStep{
  return {beat,kind:'task',anchor:anchor(beat),instruction,focus:[focus],label:'換你操作'};
}
