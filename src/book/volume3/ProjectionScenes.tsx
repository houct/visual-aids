import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useVisibleStage } from './useVisibleStage';

export const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export type Scene=readonly (readonly [name:string,ms:number,tween?:boolean])[];

export function useScene(track:Scene,seen:boolean,save:()=>void,stopAt?:number,resumeAtStop=false){
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLElement>();
  const [index,go]=useState(seen?-1:resumeAtStop&&stopAt!==undefined?stopAt:0);
  const [paused,pause]=useState(false);
  const [fraction,move]=useState(0);
  const elapsed=useRef(0);
  const waiting=stopAt!==undefined&&(index>=stopAt||index<0);
  const [beat,ms]:Scene[number]=waiting?['judge',0]:track[index]??['complete',0];
  const final=beat==='complete';
  const stopped=paused||!visible;
  function finish(){
    go(stopAt??-1);pause(false);elapsed.current=0;move(0);
    if(stopAt===undefined)save();
  }
  function start(){
    pause(false);elapsed.current=0;move(0);go(0);
  }
  function replay(){
    bringIntoView();start();
  }
  useEffect(()=>{
    if(index<0||waiting)return;
    if(final||passed||quiet()){finish();return;}
    if(stopped)return;
    const start=performance.now();
    const left=ms-elapsed.current;
    let frame=0;
    if(track[index]?.[2]){
      const tick=(now:number)=>{
        const t=Math.min(1,Math.max(0,1-(start+left-now)/ms));
        move(t*t*(3-2*t));
        if(t<1)frame=requestAnimationFrame(tick);
      };
      frame=requestAnimationFrame(tick);
    }
    let ended=false;
    const timer=window.setTimeout(()=>{
      ended=true;
      elapsed.current=0;move(0);
      if(index+1===track.length)finish();
      else go(index+1);
    },left);
    return ()=>{
      window.clearTimeout(timer);cancelAnimationFrame(frame);
      if(!ended)elapsed.current+=performance.now()-start;
    };
  },[index,beat,ms,track.length,stopped,passed,stopAt,waiting]);
  return {ref,beat,final,waiting,blocked:stopAt!==undefined,stopped,fraction,finish,start,replay,paused,toggle:()=>pause(!paused)};
}

export function Playback({scene,children,skip='看完整算式',label='重播'}:{scene:ReturnType<typeof useScene>;children?:React.ReactNode;skip?:string;label?:string}){
  if(scene.waiting)return null;
  return <div className="vi-actions">
    {scene.final?<>{children}
      {!quiet()&&<button className="c3-link" onClick={scene.replay}><RotateCcw size={15}/>{label}</button>}</>:
      <><button className="c3-link" onClick={scene.toggle}>{scene.paused?'繼續播放':'暫停'}</button>
        <button className="c3-link" onClick={scene.finish}>{scene.blocked?'直接看垂足 K':skip}</button></>}
  </div>;
}
