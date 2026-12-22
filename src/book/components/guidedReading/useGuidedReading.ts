import { useLayoutEffect, useRef, useState } from 'react';
import { useNarration } from '../useNarration';
import { approach, type Anchor } from './focus';

export type Captions='off'|'focus'|'full';
type Base={beat:number;anchor:Anchor;label:string;focus:string[]};
export type Speech=Base & {
  kind:'speech';url:string;at:number[];lines:string[];keyPoints?:string[];
  lead?:number;rest?:number;
};
export type GuideStep=Speech | (Base & {kind:'think'|'task'|'done';instruction:string});
type Phase='arrive'|'speak'|'rest'|'wait';

// Only the lesson chooses a branch. Neither a timer nor an audio event can
// advance past a waiting step. A new visit cancels the previous visit's work.
export function useGuidedReading<Id extends string>(
  steps:Record<Id,GuideStep>,next:(id:Id,local:boolean)=>Id|null,speed:number,
){
  const root=useRef<HTMLDivElement>(null);
  const meter=useRef<HTMLSpanElement>(null);
  const scene=useRef('');
  const [visit,setVisit]=useState<{id:Id;local:boolean}|null>(null);
  const [phase,setPhase]=useState<Phase>('wait');
  const [held,setHeld]=useState(false);
  const [returning,setReturning]=useState(false);
  const [look,setLook]=useState(0);
  const lastLook=useRef(0);
  const pendingFrame=useRef({part:0,progress:0});
  const step:GuideStep|null=visit?steps[visit.id]:null;
  const speech=step?.kind==='speech'?step:null;
  const player=useNarration({
    onEnd:()=>setPhase('rest'),
    onFrame:(fraction,progress,seconds,index)=>{
      if(meter.current)meter.current.style.transform='scaleX('+fraction+')';
      // A clause can change inside rAF, before React replaces its drawing.
      // Keep the old point at its destination until the new cue is mounted.
      pendingFrame.current={part:index,progress};
      if(index===player.part)root.current?.style.setProperty('--vn-p',String(progress));
      else if(index>player.part)root.current?.style.setProperty('--vn-p','1');
      if(!speech)return;
      // Lead the voice with a soft marker. Keep captions and drawing on the audio clock.
      const i=Math.max(0,speech.at.filter(t=>t<=seconds+.32*speed).length-1);
      if(i!==lastLook.current){lastLook.current=i;setLook(i)}
    },
  });
  const pending=useRef<Id|null>(null);
  const error=player.status==='error';
  const paused=!returning&&(held||player.status==='paused');
  const continuous=!!step&&!visit?.local&&!error&&step.kind!=='done';
  const guided=continuous&&!paused;
  const reading=!step||paused||error||step.kind!=='speech';
  const part=phase==='arrive'?0:player.part;
  useLayoutEffect(()=>{
    const frame=pendingFrame.current;
    if(frame.part===part)root.current?.style.setProperty('--vn-p',String(frame.progress));
  },[visit,part]);
  function go(id:Id|null,local=visit?.local??false){
    pending.current=null;
    player.stop();
    if(!visit||!id||paused||step?.kind==='think')scene.current='';
    pendingFrame.current={part:0,progress:0};
    lastLook.current=0;
    setLook(0);
    setHeld(false);
    setReturning(false);
    setPhase(id&&steps[id].kind==='speech'?'arrive':'wait');
    setVisit(id?{id,local}:null);
  }
  // A new selection may start in a previously visited scene after scrolling away.
  function listen(id:Id,local:boolean){scene.current='';go(id,local)}
  function advance(){if(visit)go(pending.current??next(visit.id,visit.local))}
  // An early answer must not cut off the spoken invitation. An edit cancels
  // the queued reply. Local listening never starts a continuous lesson.
  function respond(reply?:Id){
    if(!continuous||!visit)return;
    if(step.kind==='task'){
      if(reply)go(reply);
    }else if(step.kind==='speech'){
      pending.current=reply&&reply!==visit.id?reply:null;
    }
  }
  function handoff(invitation?:Id){
    const task=step?.kind==='task'?visit?.id:guided?invitation:undefined;
    function report(which:Id,reply?:Id){
      if(which===visit?.id||which===invitation)respond(reply);
    }
    return {task,report};
  }
  function pause(){
    setReturning(false);
    if(phase==='speak')player.pause();
    else setHeld(true);
  }
  function toggle(){
    if(!speech)return;
    if(error)player.start(speech);
    else if(paused)setReturning(true);
    else pause();
  }
  const actions=useRef({advance,pause,start:(_resume=false)=>{},rate:player.rate});
  useLayoutEffect(()=>{
    actions.current={advance,pause,start:(resume=false)=>{if(speech)player.start(speech,resume)},rate:player.rate};
  });
  useLayoutEffect(()=>{actions.current.rate(speed)},[speed]);
  useLayoutEffect(()=>{
    if(!visit||!speech||paused||error)return;
    if(document.hidden){actions.current.pause();return}
    const hide=()=>{if(document.hidden)actions.current.pause()};
    document.addEventListener('visibilitychange',hide);
    // Let the reader scroll around the current illustration. Once it leaves
    // the viewport, the next recording must not pull them back to it.
    const sceneNode=root.current?.querySelector(speech.anchor.scene);
    const checkView=()=>{
      const box=sceneNode?.getBoundingClientRect();
      if(box&&(box.bottom<48||box.top>innerHeight))actions.current.pause();
    };
    if(!returning&&phase!=='arrive')window.addEventListener('scroll',checkView,{passive:true});
    let timer=0;
    let cancel:(()=>void)|undefined;
    const interruptReturn=()=>actions.current.pause();
    if(returning){
      // A reader may be several figures away. Leave the audio clock untouched
      // until the current illustration is visible again, including on local play.
      const ready=(moved:boolean)=>{
        timer=window.setTimeout(()=>{
          scene.current=speech.anchor.scene;
          setHeld(false);
          setReturning(false);
          if(phase==='speak')actions.current.start(true);
        },moved?1000:230);
      };
      // A wheel over the floating controls still scrolls the page. Respect
      // manual scrolling even during the quiet interval after the glide.
      window.addEventListener('wheel',interruptReturn,{passive:true});
      window.addEventListener('touchmove',interruptReturn,{passive:true});
      if(root.current)cancel=approach(root.current,speech.anchor,ready,interruptReturn);
      else ready(false);
    }else if(phase==='arrive'){
      const ready=(moved:boolean)=>{
        timer=window.setTimeout(()=>{
          scene.current=speech.anchor.scene;
          setPhase('speak');
          actions.current.start();
        },Math.max(speech.lead??530,moved?1150:0));
      };
      if(scene.current!==speech.anchor.scene&&root.current){
        cancel=approach(root.current,speech.anchor,ready,()=>setHeld(true));
      }else ready(false);
    }else if(phase==='rest'){
      timer=window.setTimeout(()=>actions.current.advance(),speech.rest??850);
    }
    return ()=>{
      document.removeEventListener('visibilitychange',hide);
      window.removeEventListener('scroll',checkView);
      window.removeEventListener('wheel',interruptReturn);
      window.removeEventListener('touchmove',interruptReturn);
      window.clearTimeout(timer);
      cancel?.();
    };
  },[visit,speech,phase,paused,error,returning]);
  const focus=step?.focus[look]??step?.focus[0]??'';
  return {root,meter,audio:player.audio,step,part,phase,focus,paused,returning,error,id:visit?.id,local:visit?.local,
    continuous,guided,reading,respond,handoff,go,listen,advance,toggle,pause,stop:()=>go(null),replay:()=>{if(visit){scene.current='';go(visit.id)}}};
}
export type Guide=Omit<ReturnType<typeof useGuidedReading>,'go'|'listen'|'respond'|'handoff'>;
