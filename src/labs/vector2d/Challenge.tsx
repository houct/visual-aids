import {useEffect,useReducer,useState} from 'react';
import {ArrowLeft,Redo2,Undo2} from 'lucide-react';
import {history,step} from '../core/history';
import type {Item} from './model';
import {Studio} from './Studio';
import {previousTrial,saveTrial,trialItems} from './trial';

// Rebuild the fixed sources on every visit, even when resuming an attempt.
export function Challenge({exit}:{exit:()=>void}){
  const [attempt,resume]=useState(previousTrial);
  const [doc,send]=useReducer(step<Item[]>,null,()=>history(trialItems()));
  const [hints,hint]=useState(0);
  const [saved,setSaved]=useState(true);
  useEffect(()=>{if(!attempt)setSaved(saveTrial(doc.present,hints))},[doc,hints,attempt]);
  if(attempt)return <main className="vl-lab mx-resume">
    <section className="vl-help">
      <h2>V05　破解斜格</h2>
      <p>這台裝置有上次的走法。要接著試嗎？</p>
      <button className="vl-primary" onClick={()=>{
        send({type:'commit',value:attempt.items});hint(attempt.hints);resume(undefined);
      }}>接續上次</button>
      <div className="vl-row"><button onClick={exit}>回自由實驗</button>
        <button onClick={()=>resume(undefined)}>重新開始</button></div>
    </section>
  </main>;
  return <main className="vl-lab mx-lab">
    <header className="vl-header">
      <button onClick={exit}><ArrowLeft/>回自由實驗</button>
      <div className="vl-spacer"/>
      <button disabled={!doc.past.length} aria-label="復原" onClick={()=>send({type:'undo'})}><Undo2/></button>
      <button disabled={!doc.future.length} aria-label="重做" onClick={()=>send({type:'redo'})}><Redo2/></button>
    </header>
    <Studio items={doc.present} id={doc.present[3].id} mode="1" setMode={()=>{}} trial={{hints,hint}}
      close={exit} change={value=>send({type:'commit',value})} fitRequest={0} reset={0}/>
    {!saved&&<div role="alert" className="vl-notice">無法暫存挑戰進度</div>}
  </main>
}
