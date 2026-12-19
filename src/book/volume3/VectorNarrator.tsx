import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Hand, Headphones, Lightbulb, LocateFixed, Pause, Play, RotateCcw, X } from 'lucide-react';
import { BearTutor } from '../components/BearTutor';
import { useNarration } from '../components/useNarration';
import type { VectorState } from './vectorModel';
import type { Report } from './vectorFinal';
import { vectorClips as clips } from './vectorClips';
import { beforeClip, clipAt, passage, thoughts } from './vectorNarration';
import type { Voice, Preferences } from './VectorSound';
import './vectorNarrator.css';

const animatedBeats=new Set(['1','4','5','7','8','14','15','17','19','26','27','28','31','33','34']);
type Cue={
  full?:boolean;report?:Report;
  beat:number;part:number;file:string;holdLength?:boolean;focus?:string;
  guided?:boolean;task?:string;pilot?:boolean;extended?:boolean;continuous?:boolean;reading?:boolean;third?:boolean;
};
export const CueContext=createContext<Cue>({beat:0,part:0,file:''});
export const PlaneContext=createContext<[boolean,(value:boolean)=>void]>([false,()=>{}]);
export const usePlaneMode=()=>useContext(PlaneContext);
export const useVectorCue=()=>useContext(CueContext);

export const ListenContext=createContext<{current:number;listen:(beat:number)=>void;until?:number}>({current:0,listen:()=>{}});
export function Listen({from}:{from:number}){
  const {current,listen,until}=useContext(ListenContext);
  if(until&&from>until)return null;
  const title='只聽這段，'+passage(from)[1];
  return <button type="button" className="vn-listen" data-vn-from={from}
    disabled={!!current} aria-current={current===from?'step':undefined}
    aria-label={title} title={title} onClick={()=>listen(from)}>
    <Headphones size={16} aria-hidden/>
  </button>;
}

function track(i:number,v:Voice){
  const segment=clips[i];
  return {url:import.meta.env.BASE_URL+'audio/vector-basics/'+v+'/'+segment.file+'.mp3',at:segment[v]};
}

// The spoken sentence and the reading anchor can have different targets.
function illustration(file:string,base:string){
  switch(file){
    case '12':return '.vi-turn';
    case '28':return '[data-practice="1"] .vi-length';
    case '30':return '.vi-options';
    case '32':case '33a':case '34':return '.vi-endpoint';
    case '33b':return '[data-practice="3"] .vi-length';
    default:return base;
  }
}

function elementFor(selector:string){
  const node=document.querySelector<HTMLElement>('.vi '+selector);
  return node?.getClientRects().length?node:node?.querySelector<SVGElement>('svg[role]');
}

function locate(selector:string){
  const node=elementFor(selector);
  if(!node)return;
  const stick=innerWidth<860&&innerHeight>=540;
  const triangle=stick&&node.closest('.vi-notes')&&document.querySelector('.vi-triangle');
  const variant=stick&&node.closest('.vi-compare')&&node.closest('svg')===null&&document.querySelector('.vi-compare svg[role=group]');
  const top=64+(triangle?triangle.getBoundingClientRect().height:variant?variant.getBoundingClientRect().height:0);
  const bottom=innerHeight-(innerWidth<620?125:104);
  const group=node.closest('figure,.vi-endpoint,.vi-origin-plot');
  if(group?.querySelector('.vi-touch:active,.vi-handle:active'))return;
  const frame=group?.getBoundingClientRect();
  let box=frame&&frame.height>0&&frame.height<=bottom-top?frame:node.getBoundingClientRect();
  // Short screens may not fit the entire figure. Keep the drawing surface and
  // its check button together even as the feedback below them grows.
  if(group?.matches('.vi-plane,.vi-endpoint')&&frame&&frame.height>bottom-top){
    const plot=group.querySelector(':scope > svg')?.getBoundingClientRect();
    const controls=group.querySelector(':scope > .vi-actions')?.getBoundingClientRect();
    if(plot&&controls&&controls.bottom-plot.top<=bottom-top){
      box=new DOMRect(plot.x,plot.y,plot.width,controls.bottom-plot.top);
    }
  }
  const marker=node.classList.contains('vi-marker');
  if(marker&&box.top<=innerHeight*.71)return;
  if(!marker&&box.top>=top-10&&box.bottom<=bottom+6)return;
  const offset=marker?innerHeight*.62:top+Math.max(0,(bottom-top-box.height)*.40);
  if(Math.abs(box.top-offset)<14)return;
  window.scrollBy({top:box.top-offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}

export function VectorNarrator({s,teacher,hint,prefs,children}:{
  s:VectorState;teacher:boolean;hint:string;prefs:Preferences;children:ReactNode;
}){
  const [exploring,setExploring]=useState(!s.building&&!teacher);
  const [all,setAll]=useState(false);
  const [away,setAway]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const meter=useRef<HTMLSpanElement>(null);
  const {voice,speed}=prefs;
  const gate=(i:number)=>clips[i]&&beforeClip(clips[i].file,s,teacher,exploring);
  const player=useNarration({
    track:i=>track(i,voice),
    onFrame:(fraction,progress)=>{
      if(meter.current)meter.current.style.transform='scaleX('+fraction+')';
      if(root.current&&animatedBeats.has(root.current.dataset.vnBeat??'')){
        root.current.style.setProperty('--vn-p',String(progress));
      }
    },
    onEnd:i=>{
      const here=clips[i],next=clips[i+1];
      if(thoughts[here.file])return;
      if(!next||gate(i+1)||(!all&&passage(here.beat)!==passage(next.beat))){
        if(!all)player.stop();
        return;
      }
      play(i+1,all);
    },
  });
  const {index,part,status}=player;
  const clip=clips[index],next=clips[index+1];
  const [first,label,base]=passage(clip.beat);
  const waiting=status==='waiting',failed=status==='error',playing=status==='playing';
  const active=playing||status==='paused',running=status!=='idle';
  const blocked=gate(index+1);
  const lock=all&&waiting?blocked:undefined;
  const reading=lock?.target.endsWith('.vi-marker');
  const done=waiting&&!next;
  const thought=waiting&&thoughts[clip.file];
  const visual=active||!!thought;
  const cue:Cue={
    beat:visual?clip.beat:0,part:visual?part:0,file:visual?clip.file:'',
    holdLength:all&&running&&!failed&&(clip.beat<15||(clip.beat===15&&part<3)),
  };
  const aimed=lock?.target||(visual?illustration(clip.file,base):'');
  const last=useRef({s,exploring});
  const lastVoice=useRef(voice);

  function play(i:number,continuous:boolean){
    if(!clips[i]||gate(i))return;
    setAll(continuous);
    player.start(i,track(i,voice));
  }
  useLayoutEffect(()=>{player.rate(speed)},[speed]);
  useLayoutEffect(()=>{
    if(voice===lastVoice.current)return;
    lastVoice.current=voice;
    if(active&&!gate(index))player.start(index,track(index,voice),false,status==='paused');
  },[voice]);

  // Only full guidance follows the lesson. Local listening never moves the page.
  useLayoutEffect(()=>{
    setAway(false);
    if(!aimed||!all)return;
    const el=elementFor(aimed);
    if(!el)return;
    if(!reading)el.setAttribute('data-vn-focus',lock?'task':'look');
    locate(aimed);
    const watcher=new IntersectionObserver(([entry])=>setAway(!entry.isIntersecting),
      {rootMargin:'-50px 0px -108px 0px'});
    watcher.observe(el);
    return ()=>{watcher.disconnect();el.removeAttribute('data-vn-focus')};
  },[aimed,all,!!lock]);

  useLayoutEffect(()=>{
    const old=last.current;
    last.current={s,exploring};
    if(!running||failed)return;
    const prior=next&&beforeClip(next.file,old.s,teacher,old.exploring);
    const edited=old.exploring!==exploring||(!old.s.reached&&s.reached)||
      (Object.keys(s) as (keyof VectorState)[]).some(k=>k!=='reached'&&s[k]!==old.s[k]);
    // A reading marker can be reached mid-sentence. Never cut the sentence short.
    if(all&&(waiting||playing&&edited)&&prior&&!blocked&&!document.hidden){
      play(index+1,true);
      return;
    }
    if(!edited||!active)return;
    if(!all||status==='paused'){player.stop();return}
    if((clip.beat===4||clip.beat===5)&&old.exploring&&exploring)return;
    if(clip.beat===4&&old.exploring&&!exploring){play(clipAt(6),true);return}
    if(blocked)player.interrupt();
    else player.pause();
  },[s,exploring]);

  function primary(){
    if(playing)player.pause();
    else if(status==='paused')player.start(index,track(index,voice),true);
    else if(failed)play(index,all);
    else if(done)player.stop();
    else play(index+1,all);
  }
  const action=playing?'暫停':failed?'重試':done?'完成':thought?'聽老師解釋':'繼續聽';
  const line=failed?'無法播放，仍可閱讀與作答。':lock?lock.hint:done?'已聽完本課，隨時可以回看。':
    thought||clip.text[part];
  const state=failed?'播放中斷':reading?'讀一讀':lock?'換你操作 · 完成後自動續講':thought?'想一想':
    done?'導讀完成':status==='paused'?'已暫停':all?'老師講解 · '+label:'只聽這段 · '+label;
  const StateIcon=reading?Headphones:lock?Hand:thought?Lightbulb:done?Check:Headphones;
  return <div ref={root} className="vn-root" data-vn-beat={cue.beat} data-vn-part={cue.part}
    data-manual-scroll="true" data-vn-locked={!!lock&&!reading}>
    <div className="vn-entry" role="group" aria-label="語音解說">
      <button className="vn-main" type="button" disabled={running} onClick={()=>play(0,true)}>
        <Play size={15} fill="currentColor" aria-hidden/>整課導讀
      </button>
      <span>遇到練習會停下來等你。<span> 點耳機只聽這一段。</span></span>
    </div>
    <PlaneContext.Provider value={[exploring,setExploring]}>
      <ListenContext.Provider value={{current:running?first:0,listen:from=>play(clipAt(from),false)}}>
        <CueContext.Provider value={cue}>{children}</CueContext.Provider>
      </ListenContext.Provider>
    </PlaneContext.Provider>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint}}/>}
    <audio ref={player.audio} preload="none"/>
    {running&&<aside className="vn-dock" aria-label="伴讀控制" data-file={clip.file} data-status={status}
      data-step={reading?'read':lock?'task':thought?'think':done?'done':'listen'}>
      <div className="vn-message" role="status">
        <div className="vn-kicker"><StateIcon size={15} aria-hidden/>{state}</div>
        <span className="vn-caption">{line}</span>
      </div>
      <div className="vn-buttons">
        {away&&aimed&&<button type="button" title="回到目前圖文" aria-label="回到目前圖文" onClick={()=>locate(aimed)}><LocateFixed size={17}/></button>}
        {!reading&&!done&&!failed&&!gate(index)&&<button type="button" aria-label="重聽這句" title="重聽這句"
          onClick={()=>play(index,all)}><RotateCcw size={17}/></button>}
        {!lock&&<button className="vn-main" type="button" onClick={primary} aria-label={action} title={action}>
          {playing?<Pause size={16} fill="currentColor"/>:done?<Check size={16}/>:<Play size={15} fill="currentColor"/>}
          {!playing&&action}
        </button>}
        <button type="button" title="停止伴讀，回到自讀" aria-label="停止伴讀" onClick={player.stop}><X size={18}/></button>
      </div>
      <div className="vn-meter" aria-hidden="true"><span ref={meter}/></div>
    </aside>}
  </div>;
}
