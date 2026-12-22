import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { RotateCcw, Square } from 'lucide-react';
import { useLessonLinks } from './FigureReferences';
import type { Guide } from './useGuidedReading';

type Segment = readonly [cue:string, milliseconds:number];
type Illustration = {
  focus:string; cue:string; speaking:boolean;
  handOver:()=>void;
  replay:(id:string, sequence:readonly Segment[])=>void;
  replaying?:string;
};

const Context=createContext<Illustration | null>(null);
export function useIllustration(){
  const state=useContext(Context);
  if(!state)throw new Error('Illustration needs a clock');
  return state;
}

// Narration and silent replay share the same drawing primitives. A silent
// replay has its own fraction so it cannot seek, advance or restart the audio.
export function IllustrationClock({guide,focus,children}:{
  guide:Guide;focus:string;children:ReactNode;
}){
  const [manual,setManual]=useState<{id:string;cue:string}|null>(null);
  const timer=useRef(0);
  const frame=useRef(0);
  const el=useRef<HTMLDivElement>(null);
  const {active}=useLessonLinks();
  const speaking=!!guide.step&&!guide.reading;
  const [exploring,setExploring]=useState(false);
  const stop=()=>{
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    setManual(null);
  };
  const handOver=()=>{stop();setExploring(true);if(speaking)guide.pause()};
  useLayoutEffect(()=>{
    if(speaking||active)stop();
    if(speaking)setExploring(false);
    else if(active)setExploring(true);
  },[speaking,active]);
  useLayoutEffect(()=>{
    const hide=()=>{if(document.hidden)stop()};
    document.addEventListener('visibilitychange',hide);
    return ()=>{
      document.removeEventListener('visibilitychange',hide);
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
    };
  },[]);
  function replay(id:string, sequence:readonly Segment[]){
    handOver();
    if(manual?.id===id)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const play=(i:number)=>{
      if(i>=sequence.length){stop();return}
      const [cue,ms]=sequence[i];
      setManual({id,cue});
      const start=performance.now();
      const move=(now:number)=>{
        const progress=reduced?1:Math.min(1,(now-start)/ms);
        el.current?.style.setProperty('--replay',String(progress));
        if(progress<1)frame.current=requestAnimationFrame(move);
        else timer.current=window.setTimeout(()=>play(i+1),reduced?700:240);
      };
      move(start);
    };
    play(0);
  }
  const cue=manual?.cue??(speaking||guide.paused&&!exploring?guide.step?.focus[guide.part]??'':'');
  const highlight=manual?.cue??focus;
  useLayoutEffect(()=>{
    if(!highlight||(!speaking&&!manual)||!el.current)return;
    const key=CSS.escape(highlight);
    const targets=el.current.querySelectorAll('[data-say="'+key+'"],button[data-link="'+key+'"]');
    targets.forEach(node=>node.classList.add('illustration-focus'));
    return ()=>targets.forEach(node=>node.classList.remove('illustration-focus'));
  },[highlight,speaking,manual]);
  return <Context.Provider value={{cue,focus:highlight,speaking,handOver,replay,replaying:manual?.id}}>
    <div ref={el} className="illustrations" data-motion={cue} data-replaying={manual?.id}>{children}</div>
  </Context.Provider>;
}

export function Replay({id,label,sequence}:{id:string;label:string;sequence:readonly Segment[]}){
  const {replay,replaying}=useIllustration();
  const playing=id===replaying;
  return <button type="button" className="illustration-replay" aria-label={(playing?'停止':'重播')+label}
    onClick={()=>replay(id,sequence)}>
    {playing?<Square size={13}/>:<RotateCcw size={15}/>}{playing?'停止':'重播'}
  </button>;
}
