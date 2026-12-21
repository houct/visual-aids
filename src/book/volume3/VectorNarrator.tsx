import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { GuidedLesson } from '../components/guidedReading/GuidedLesson';
import { useGuidedReading } from '../components/guidedReading/useGuidedReading';
import { vectorDefinition, vectorSketch } from './VectorGlossary';
import { feedback } from './vectorOpeningSteps';
import { journeyInvitation, journeyResponse } from './vectorThird';
import { advanceGuide, afterSkip, fullGuide, vectorSections, type GuideId } from './vectorFinal';
import { complete, equal, stage, tried, type VectorState } from './vectorModel';
export { Listen } from '../components/guidedReading/GuidedLesson';
import type { Preferences } from '../components/guidedReading/GuideSound';
import './vectorNarrator.css';
import './vectorReferences.css';
import './vectorOpening.css';
import './vectorContinuation.css';
import './vectorThird.css';
import './vectorFinal.css';

type Cue={
  pause?:()=>void;
  startPractice?:()=>void;
  beat:number;part:number;file:string;focus?:string;
  guided?:boolean;task?:string;continuous?:boolean;reading?:boolean;
};
const CueContext=createContext<Cue>({beat:0,part:0,file:''});
const PlaneContext=createContext<[boolean,(value:boolean)=>void]>([false,()=>{}]);
export const usePlaneMode=()=>useContext(PlaneContext);
export const useVectorCue=()=>useContext(CueContext);

// The first exercise can be a silent wait within a continuous visit.
// Starting another exercise releases active narration, preserving explicit pauses.
export function SelfStudy({children}:{children:ReactNode}){
  const {startPractice}=useVectorCue();
  return <div className="vi-practice space-y-5" onPointerDownCapture={startPractice}
    onClickCapture={startPractice} onKeyDownCapture={e=>{
      if(['Enter',' '].includes(e.key)||e.key.startsWith('Arrow'))startPractice?.();
    }}>{children}</div>;
}

const layout={
  panels:'.vi-plane,.vi-triangle,.vi-origin-plot,.vt-figure,.worked-figure,.vf-plot,.vf-options',
  preferredText:'#investigation > p',
  frame:'p.book-prose,.vi-triangle,.vi-origin-plot,.vt-figure,.worked-line,.vt-calc,.vf-target,.vf-review,.numeric-check',
  question:{y:'.vi-triangle'},
};

export function VectorGuide({s,teacher,prefs,children}:{
  s:VectorState;teacher:boolean;prefs:Preferences;children:ReactNode;
}){
  const [exploring,setExploring]=useState(!s.building&&!teacher);
  const corrected=useRef(s.compared&&!s.built);
  const previous=useRef({s,exploring});
  const g=useGuidedReading<GuideId>(fullGuide,(id,local)=>
    advanceGuide(id,local,s,exploring,teacher),prefs.speed);
  const {id,step,local,go,continuous,guided,reading}=g;
  // Open each control as soon as the invitation starts. The spoken request
  // can finish naturally even if the student acts before the final syllable.
  const invitation=id==='slide'&&!tried(s,stage.compare)?'translate':
    id==='try'?'drag':id==='draw'&&exploring?'build':id==='06'&&!s.d?'place':
    (id==='12'&&g.part===1||id==='pick'||id==='negative')&&!complete(s)?'chooseY':
    id==='move'&&!s.shifted?'shift':id!=='35'?journeyInvitation(id,s):undefined;
  const {task}=g.handoff(invitation);
  const beat=step?.beat??0;
  const actions=useRef(go);
  useLayoutEffect(()=>{actions.current=go});
  // Advance on accepted lesson changes, never on speculative pointer coordinates.
  useLayoutEffect(()=>{
    const old=previous.current;
    previous.current={s,exploring};
    if(!id||id==='35')return;
    if(beat>=19){
      if(local||g.error)return;
      const reply=journeyResponse(id,s);
      if(reply&&reply!==id)g.respond(reply);
      return;
    }
    const moved=!equal(old.s.offset,s.offset);
    const edited=old.s.d!==s.d||old.s.compared!==s.compared;
    const changedMode=old.exploring!==exploring||!tried(old.s,stage.compare)&&tried(s,stage.compare);
    const chose=old.s.example!==s.example;
    const shifted=old.s.shifted!==s.shifted;
    if(g.paused){
      // A pause does not end the visit. Queue any earned feedback without
      // speaking over the reader, or leaving a completed task waiting forever.
      if(!local&&chose&&s.example&&['12','pick','negative'].includes(id)){
        const reply=complete(s)?old.s.example?.checked[0]?'fix':'good':'negative';
        g.respond(reply);
      }
      if(!local&&edited&&['06','turn','xok','count'].includes(id)){
        g.respond(s.compared?feedback(s,corrected.current):undefined);
        if(s.compared&&!s.built)corrected.current=true;
      }
      return;
    }
    if(!guided){
      if(moved||edited||changedMode||chose||shifted)actions.current(null);
      return;
    }
    if(chose&&s.example&&['12','pick','negative','chooseY','retryY'].includes(id)){
      const reply=complete(s)?old.s.example?.checked[0]?'fix':'good':'negative';
      if(id==='12'||id==='pick')g.respond(reply);
      else if(id!=='negative'||reply!=='negative')actions.current(reply);
      return;
    }
    if(shifted&&s.shifted&&id==='shift'){actions.current('sameMove');return}
    if(id==='translate'&&tried(s,stage.compare))actions.current('04');
    else if(id==='build'&&!exploring)actions.current(teacher||s.built?'07':'06');
    else if(edited&&s.compared&&beat===6){
      actions.current(feedback(s,corrected.current));
      if(!s.built)corrected.current=true;
    }else if(edited&&s.d&&['place','retry','turn','xok','count'].includes(id)){
      actions.current('check');
    }
  },[s,exploring,id,guided,g.paused,local,beat,step,g.error]);

  useLayoutEffect(()=>{
    if(g.returning&&beat>=6&&beat<=10&&s.building)setExploring(false);
  },[g.returning,beat,s.building]);

  const initial=useRef(s.offset);
  useLayoutEffect(()=>{
    if(id==='try')return;
    if(id!=='drag'){initial.current=s.offset;return}
    if(equal(initial.current,s.offset))return;
    // The last pointer move can be well before release. Wait for both the
    // release and a quiet interval, including keyboard adjustments.
    let timer=0;
    const plot=g.root.current?.querySelector('.vi-plane > svg');
    const ready=()=>{clearTimeout(timer);timer=window.setTimeout(()=>{
      if(!plot?.matches(':active'))actions.current('same');
    },650)};
    ready();
    plot?.addEventListener('lostpointercapture',ready);
    return ()=>{clearTimeout(timer);plot?.removeEventListener('lostpointercapture',ready)};
  },[id,s.offset,g.root]);

  const skip=step?.kind==='task'&&id?afterSkip(id):undefined;
  return <GuidedLesson guide={g} sections={vectorSections} voice="女聲 1" description="觀念導讀"
    note="可自由跳讀，點耳機只聽這段。" onSkipTask={skip?()=>go(skip):undefined}
    className="vector-guide" captions={prefs.captions} task={task} layout={layout}
    glossary={{diagram:vectorSketch,describe:vectorDefinition}}>
    {focus=><PlaneContext.Provider value={[exploring,setExploring]}>
      <CueContext.Provider value={{pause:g.pause,startPractice:id==='workPQ'?undefined:id==='practice'?()=>go('workPQ'):step&&!g.paused?g.stop:undefined,continuous,guided,task,beat,file:id??'',part:g.part,focus,reading}}>
        {children}
      </CueContext.Provider>
    </PlaneContext.Provider>}
  </GuidedLesson>;
}
