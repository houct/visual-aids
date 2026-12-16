import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { LabProps } from '../chapter3/Lab';
import { useFigureEntrance } from '../components/FigureCues';
import { useSmartSilkScroll } from '../components/TextbookLayout';
import { Text } from '../chapter3/Text';
import './stage.css';

export const blue='#3954b5', orange='#b44914', green='#007260', ink='#22314b', faint='#bfcde0';
export const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
export const fmt=(n:number,digits=2)=>String(Number(n.toFixed(digits))).replace('-','−');
export const portion=(p:number,from:number,to:number)=>Math.min(1,Math.max(0,(p-from)/(to-from)));
export function line(x:number,y:number,u:number,v:number,color=faint,w=1.5,dash=false){
  return <line x1={x} y1={y} x2={u} y2={v} stroke={color} strokeWidth={w} strokeDasharray={dash?'5 5':undefined}/>;
}
export function label(x:number,y:number,text:ReactNode,color=ink,size=17){
  return <text x={x} y={y} fontSize={size} textAnchor="middle" style={{fill:color}}>{text}</text>;
}
export function dot(x:number,y:number,color=blue,r=5){
  return <circle cx={x} cy={y} r={r} fill={color} stroke="white" strokeWidth={1.5}/>;
}

// Persist mathematical choices, never a time, playback frame or teacher demonstration.
export function useStage(props:LabProps, start:number[], home:number[], duration=1100){
  const {active,done,demo,snapshot,saveDiagram,onGoal}=props;
  const {ref,visible}=useFigureEntrance(done,active);
  const [values,setValues]=useState(snapshot??(done?home:start));
  const [p,setP]=useState(done||snapshot?1:0);
  const [run,setRun]=useState(0);
  const seen=useRef(demo);
  const ready=visible&&p===1;
  const move=(next:number[],hit=false)=>{
    setValues(next);
    saveDiagram?.(next);
    if(hit&&!done)onGoal();
  };
  const replay=()=>{
    setValues(start);
    saveDiagram?.(start);
    setP(0);
    setRun(n=>n+1);
  };
  useEffect(()=>{
    if(!visible||p===1)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce||duration===0){setP(1);return;}
    let id=0,t0:number|undefined;
    const tick=(t:number)=>{
      t0??=t;
      const next=Math.min(1,(t-t0)/duration);
      setP(next);
      if(next<1)id=requestAnimationFrame(tick);
    };
    id=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(id);
  },[visible,run,duration,p===1]);
  useEffect(()=>{
    if(seen.current===demo)return;
    seen.current=demo;
    ref.current?.closest('figure')?.scrollIntoView({block:'center'});
    setP(1);
    move(home,true);
  });
  return {props,values,move,ref,p:visible?p:0,ready,replay,restore:()=>move(home)};
}

type StageState=ReturnType<typeof useStage>;
export function Stage({state,height,description,children,controls,hint,caption,extra}:{
  state:StageState; height:number; description:string; children:ReactNode; controls:ReactNode;
  hint:string; caption?:string; extra?:ReactNode;
}){
  const {props:{code,lesson,variant,active,done},ref,ready,replay,restore}=state;
  const frame=useRef<HTMLElement>(null);
  useSmartSilkScroll(frame,active);
  return <figure ref={frame} className="c3-lab story-stage" data-panel={variant?'variant':'main'} data-ready={ready}>
    <svg ref={ref} role="img" aria-label={description} viewBox={'0 0 400 '+height}>{children}</svg>
    <figcaption><b>{code} · 圖 {variant?2:1}</b>　<Text s={caption??(variant?lesson.variationCaption??lesson.variation[1]:lesson.caption)}/></figcaption>
    <fieldset className="story-tools" disabled={!ready} aria-hidden={!ready} hidden={!active}>
      {controls}
      <div className="story-nav">
        {extra}
        <button type="button" onClick={replay}>重播</button>
        {done&&<button type="button" onClick={restore}>回到原例</button>}
      </div>
      <div className="story-hint" role="status"><Text s={hint}/></div>
    </fieldset>
  </figure>;
}

export function Scale({name,value,min,max,step=1,onChange,readout}:{
  name:string; value:number; min:number; max:number; step?:number;
  onChange:(n:number)=>void; readout?:string;
}){
  return <label className="story-scale">{name}　<output>{readout??fmt(value)}</output>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={name} aria-valuetext={readout} onChange={e=>onChange(e.target.valueAsNumber)}/>
  </label>;
}
