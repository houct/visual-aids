/// <reference types="vite/client" />
import { lazy,Suspense } from 'react';
import { Text } from '../chapter3/Text';
import type { Scene } from './model';
import './depth.css';

type Props={code:string; preview:boolean; answer?:number; choose:(n:number)=>void};

function Investigation({scene,code,preview,answer,choose}:Props & {scene:Scene}){
  const {title,ask,start,goal,choices,range,draw,explain,accepts}=scene;
  const n=answer??(preview?goal:start);
  const tried=preview||answer!==undefined;
  const hit=tried&&(accepts?accepts(n):n===goal);
  const panel=<section className="depth" data-depth={code} aria-label={title}>
    {!scene.optional&&<h3>{title}</h3>}
    <p><Text s={ask}/></p>
    <div className="depth-stage">{draw(n)}</div>
    {choices&&<div className="depth-options">{choices.map((label,i)=>
      <button key={i} type="button" aria-pressed={tried&&n===i} onClick={()=>choose(i)}><Text s={label}/></button>
    )}</div>}
    {scene.sequence&&<div className="depth-options" data-steps={scene.sequence[1]}>
      <button type="button" disabled={n===0} onClick={()=>choose(n-1)}>退一步</button>
      <button type="button" disabled={n===scene.sequence[1]} onClick={()=>choose(n+1)}>{scene.sequence[0]}</button>
    </div>}
    {range&&<label>{range[0]}　<strong>{n}</strong>
      <input aria-label={range[0]} type="range" min={range[1]} max={range[2]} step={range[3]??1} value={n}
        onChange={e=>choose(e.target.valueAsNumber)}/>
    </label>}
    <div role="status" aria-live="polite" className="depth-result" data-hit={hit}>
      {tried&&<p key={hit?'yes':'try'}><Text s={explain(n)}/></p>}
    </div>
  </section>;
  return scene.optional?<details className="c3-notes" open={tried}>
    <summary>{title}</summary>{panel}
  </details>:panel;
}

// One small, separately loaded scene per chapter. Keep the previous numbered
// figures and saved reading progress independent of optional investigations.
const scenes=Object.fromEntries(Object.entries(import.meta.glob<{default:Scene}>('./scenes/*.tsx')).map(([path,load])=>[
  path.slice('./scenes/'.length,-4),
  lazy(async()=>{
    const {default:scene}=await load();
    return {default:(props:Props)=><Investigation {...props} scene={scene}/>};
  }),
]));
export function Depth(props:Props){
  const Component=scenes[props.code];
  return Component?<Suspense fallback={<p aria-busy="true">準備圖解…</p>}><Component {...props}/></Suspense>:null;
}
