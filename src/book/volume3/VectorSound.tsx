import { useEffect, useRef, useState } from 'react';
import { Settings2, X } from 'lucide-react';

import type { Captions } from '../components/guidedReading/useGuidedReading';

export type Voice='f1'|'m2';
export type Preferences={voice:Voice;speed:number;captions:Captions};
const speeds=[.85,1,1.15,1.3,1.5];
const key='visual-aids:vector-basics:voice:v1';
// The second voice is a local comparison recording, outside the published lesson.
const compareVoices=import.meta.env.DEV;

function load():Preferences{
  let saved:Partial<Preferences>={};
  try{saved=JSON.parse(localStorage.getItem(key)??'{}')??{}}catch{/* Storage is optional. */}
  return {
    captions:saved.captions==='full'||saved.captions==='focus'?saved.captions:'off',
    voice:compareVoices&&saved.voice==='m2'?'m2':'f1',
    speed:saved.speed&&speeds.includes(saved.speed)?saved.speed:1,
  };
}

export function useVectorSound(){
  const [prefs,set]=useState(load);
  const update=(patch:Partial<Preferences>)=>{
    const next={...prefs,...patch};
    set(next);
    try{localStorage.setItem(key,JSON.stringify(next))}catch{/* Keep the session preferences. */}
  };
  return {prefs,update};
}

// Occupy the lesson's existing sound slot, also in teacher view.
export function VectorSound({prefs,update,sound,toggle,pilot}:ReturnType<typeof useVectorSound>&{
  pilot?:boolean;sound:boolean;toggle:()=>void;
}){
  const [open,setOpen]=useState(false);
  const area=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  function close(){setOpen(false);trigger.current?.focus()}
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!area.current?.contains(e.target as Node))setOpen(false)};
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')close()};
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('keydown',escape);
    };
  },[open]);
  return <div className="vn-sound" ref={area} onBlur={e=>{
    if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false);
  }}>
    <button ref={trigger} type="button" aria-label="聲音設定" title="聲音設定" aria-expanded={open}
      onClick={()=>setOpen(!open)}><Settings2 size={17}/><span>聲音</span></button>
    {open&&<div className="vn-preferences" role="group" aria-label="聲音設定">
      <div><strong>聲音設定</strong><button type="button" aria-label="關閉設定" onClick={close}><X size={16}/></button></div>
      {pilot?<label>字幕<select value={prefs.captions} onChange={e=>update({captions:e.target.value as Captions})}>
        <option value="off">關閉</option><option value="focus">重點</option><option value="full">逐句</option>
      </select></label>:compareVoices&&<label>解說聲音<select value={prefs.voice} onChange={e=>update({voice:e.target.value as Voice})}>
        <option value="f1">女聲 1</option><option value="m2">男聲 2</option>
      </select></label>}
      <label>語速<select value={prefs.speed} onChange={e=>update({speed:Number(e.target.value)})}>
        {speeds.map(n=><option key={n} value={n}>{n===1?'正常 (1×)':n+'×'}</option>)}
      </select></label>
      <label>答題音效<input type="checkbox" checked={sound} onChange={toggle}/></label>
      <small>AI 合成語音 · BreezyVoice{pilot?' · 女聲 1':''}</small>
    </div>}
  </div>;
}
