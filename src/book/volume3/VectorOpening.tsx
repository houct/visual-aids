import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';
import { BearTutor } from '../components/BearTutor';
import { useGuidedReading } from '../components/guidedReading/useGuidedReading';
import { GuideBar } from '../components/guidedReading/GuideBar';
import { ReadingGlossary } from '../components/guidedReading/ReadingGlossary';
import { vectorDefinition, vectorSketch } from './VectorGlossary';
import { CueContext, ListenContext, PlaneContext } from './VectorNarrator';
import { ReferenceContext, useReferences } from './vectorReferences';
import { feedback } from './vectorOpeningSteps';
import { invitation27, response27 } from './vectorThird';
import { advanceGuide, fullGuide, finalSections, invited, isEarlier, type GuideId, type Report } from './vectorFinal';
import { complete, equal, stage, type VectorState } from './vectorModel';
import { passage } from './vectorNarration';
import type { Preferences } from './VectorSound';
import './vectorOpening.css';
import './vectorContinuation.css';
import './vectorThird.css';
import './vectorFinal.css';

export function VectorOpening({s,teacher,hint,prefs,children,extended=false,third=false,full=false}:{
  s:VectorState;teacher:boolean;hint:string;prefs:Preferences;children:ReactNode;extended?:boolean;third?:boolean;full?:boolean;
}){
  const [exploring,setExploring]=useState(!s.building&&!teacher);
  const corrected=useRef(s.compared&&!s.built);
  const previous=useRef({s,exploring});
  const pending=useRef<GuideId|null>(null);
  const until=full?35:third?27:extended?18:9;
  const g=useGuidedReading<GuideId>(fullGuide,(id,local)=>
    pending.current??advanceGuide(id,local,s,exploring,teacher,extended,third,full),prefs.speed);
  const {id,step,local,go}=g;
  const continuous=!!step&&!local&&!g.error&&step.kind!=='done';
  const guided=continuous&&!g.paused;
  const reading=extended&&(!step||g.paused||g.error||step.kind!=='speech');
  const refs=useReferences(reading,extended&&step?.kind==='speech'?g.pause:undefined);
  const focus=reading?refs.active||(step?.kind==='task'||step?.kind==='think'?g.focus:''):g.focus;
  useLayoutEffect(()=>{pending.current=null},[id]);
  // Open each control as soon as the invitation starts. The spoken request
  // can finish naturally even if the student acts before the final syllable.
  const invitation=id==='slide'&&s.reached<stage.compare?'translate':
    id==='try'?'drag':id==='draw'&&exploring?'build':id==='06'&&!s.d?'place':
    (id==='12'&&g.part===1||id==='pick'||id==='negative')&&!complete(s)?'chooseY':
    id==='move'&&!s.shifted?'shift':id&&third&&isEarlier(id)?invitation27(id,s):full?invited(id):undefined;
  const task=step?.kind==='task'?id:guided?invitation:undefined;
  const report:Report=(which,reply)=>{
    if(!continuous||!id||(which!==id&&which!==invitation))return;
    if(step?.kind==='task'){
      if(reply)go(reply);
    }else pending.current=reply&&reply!==id?reply:null;
  };
  const beat=step?.beat??0;
  const actions=useRef(go);
  useLayoutEffect(()=>{actions.current=go});
  // Advance on accepted lesson changes, never on speculative pointer coordinates.
  useLayoutEffect(()=>{
    const old=previous.current;
    previous.current={s,exploring};
    if(!id||!isEarlier(id)||step?.kind==='done')return;
    if(third&&beat>=19){
      if(local||g.error)return;
      const reply=response27(id,old.s,s);
      if(reply&&reply!==id){
        if(step?.kind==='task')actions.current(reply);
        else pending.current=reply;
      }else if(s.first!==old.s.first&&pending.current==='subtract')pending.current=null;
      return;
    }
    const moved=!equal(old.s.offset,s.offset);
    const edited=old.s.d!==s.d||old.s.compared!==s.compared;
    const changedMode=old.exploring!==exploring||old.s.reached<stage.compare&&s.reached>=stage.compare;
    const chose=old.s.example!==s.example;
    const shifted=old.s.shifted!==s.shifted;
    if(extended&&g.paused){
      // A pause does not end the visit. Queue any earned feedback without
      // speaking over the reader, or leaving a completed task waiting forever.
      if(!local&&chose&&s.example&&['12','pick','negative'].includes(id)){
        const reply=complete(s)?old.s.example?.checked[0]?'fix':'good':'negative';
        pending.current=id===reply?null:reply;
      }
      if(!local&&edited&&['06','turn','xok','count'].includes(id)){
        pending.current=s.compared?feedback(s,corrected.current):null;
        if(s.compared&&!s.built)corrected.current=true;
      }
      return;
    }
    if(!guided){
      if(moved||edited||changedMode||chose||shifted)actions.current(null);
      return;
    }
    if(chose&&s.example){
      const reply=complete(s)?old.s.example?.checked[0]?'fix':'good':'negative';
      if(id==='12'||id==='pick')pending.current=reply;
      else if(id!=='negative'||reply!=='negative')actions.current(reply);
      return;
    }
    if(shifted&&s.shifted&&id==='shift'){actions.current('sameMove');return}
    if(id==='translate'&&s.reached>=stage.compare)actions.current('04');
    else if(id==='build'&&!exploring)actions.current(teacher||s.built?'07':'06');
    else if(edited&&s.compared){
      actions.current(feedback(s,corrected.current));
      if(!s.built)corrected.current=true;
    }else if(edited&&s.d&&id!=='check'&&id!=='06'){
      actions.current('check');
    }
  },[s,exploring,id,guided,extended,g.paused,local,third,beat,step,g.error]);

  useLayoutEffect(()=>{
    if(extended&&g.returning&&beat>=6&&beat<=10&&s.building)setExploring(false);
  },[extended,g.returning,beat,s.building]);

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

  const holdLength=extended&&continuous&&(beat<15||id==='straight'||id==='15'&&g.part<3);
  const cue={pilot:true,extended,third,full,report,continuous,guided,task,beat,file:id??'',part:g.part,focus,holdLength,reading};
  return <div className={'vn-root vo-nine'+(extended?' vo-eighteen':'')+(third?' vt-lesson':'')} ref={g.root} data-manual-scroll="true" data-vn-beat={reading?0:beat}
    data-reading={reading} data-point={focus} data-file={id} data-task={task} data-vn-part={g.part}>
    <div className="vn-entry" role="group" aria-label="語音解說">
      <button className="vn-main" type="button" disabled={!!step} onClick={()=>go('01',false)}>
        <Play size={15} fill="currentColor" aria-hidden/>開始導讀
      </button>
      <span>女聲 1 · {full?'全課':'前'} {until} 拍<span>　輪到你操作時，老師會等你。</span></span>
    </div>
    <PlaneContext.Provider value={[exploring,setExploring]}>
      <ListenContext.Provider value={{current:step?passage(beat)[0]:0,until,
        listen:from=>go(finalSections[from],true)}}>
        <ReferenceContext.Provider value={extended?refs:null}>
          <CueContext.Provider value={cue}>
            {extended?<ReadingGlossary reading={reading} pause={g.pause} diagram={vectorSketch}
              describe={vectorDefinition}>{children}</ReadingGlossary>:children}
          </CueContext.Provider>
        </ReferenceContext.Provider>
      </ListenContext.Provider>
    </PlaneContext.Provider>
    {!teacher&&<BearTutor toast={null} activeHelp={{hint}}/>}
    <audio ref={g.audio} preload="none"/>
    <GuideBar guide={g} captions={prefs.captions}/>
  </div>;
}
