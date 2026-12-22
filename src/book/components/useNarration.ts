import { useEffect, useLayoutEffect, useRef, useState } from 'react';

type Status='idle'|'playing'|'paused'|'waiting'|'error';
type Track={url:string;at:number[]};
type Options={
  onEnd:()=>void;
  onFrame:(fraction:number,clauseFraction:number,seconds:number,part:number)=>void;
};

// One element per lesson. No src is attached before the first explicit play.
// The audio clock also drives the illustration, including after a seek or speed change.
export function useNarration(options:Options){
  const audio=useRef<HTMLAudioElement>(null);
  const latest=useRef(options);
  useLayoutEffect(()=>{latest.current=options});
  const [part,setPart]=useState(0);
  const [status,setStatus]=useState<Status>('idle');
  const speed=useRef(1);
  const session=useRef(0);
  const frame=useRef(0);
  const timeout=useRef(0);
  const lastPart=useRef(-1);

  function detach(remove=false){
    ++session.current;
    cancelAnimationFrame(frame.current);
    window.clearTimeout(timeout.current);
    const a=audio.current;
    if(!a)return;
    a.onended=a.onerror=a.onwaiting=a.onplaying=a.onpause=null;
    a.pause();
    if(remove&&a.hasAttribute('src')){a.removeAttribute('src');a.load()}
  }
  useLayoutEffect(()=>()=>detach(true),[]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden&&status==='playing')pause()};
    document.addEventListener('visibilitychange',hide);
    return ()=>document.removeEventListener('visibilitychange',hide);
  },[status]);

  function sync(a:HTMLAudioElement,at:number[]){
    const t=a.currentTime;
    const p=Math.max(0,at.filter(v=>v<=t).length-1);
    if(p!==lastPart.current){lastPart.current=p;setPart(p)}
    if(!Number.isFinite(a.duration)||!a.duration)return;
    const end=at[p+1]??a.duration;
    latest.current.onFrame(Math.min(1,t/a.duration),Math.min(1,(t-at[p])/Math.max(.01,end-at[p])),t,p);
  }

  function start(track:Track,resume=false){
    const a=audio.current;
    if(!a)return;
    detach();
    const token=session.current;
    const current=()=>token===session.current;
    const fail=()=>{if(current()){detach(true);setStatus('error')}};
    const stall=()=>{
      if(!current())return;
      window.clearTimeout(timeout.current);
      timeout.current=window.setTimeout(fail,12000);
    };
    if(!resume){
      setPart(0);lastPart.current=0;
      latest.current.onFrame(0,0,0,0);
      a.src=track.url;
      a.load();
    }
    setStatus('playing');
    a.playbackRate=speed.current;
    a.onerror=fail;
    a.onwaiting=stall;
    a.onplaying=()=>{if(current())window.clearTimeout(timeout.current)};
    a.onpause=()=>{if(current()&&a.paused&&!a.ended)pause()};
    a.onended=()=>{
      if(!current()||!a.ended)return;
      sync(a,track.at);
      detach();
      setStatus('waiting');
      latest.current.onEnd();
    };
    const draw=()=>{
      if(!current())return;
      sync(a,track.at);
      frame.current=requestAnimationFrame(draw);
    };
    stall();
    a.play().catch(fail);
    draw();
  }
  function pause(){detach();setStatus('paused')}
  function stop(){detach(true);setStatus('idle')}
  function rate(value:number){
    if(audio.current)audio.current.playbackRate=value;
    speed.current=value;
  }
  return {audio,part,status,start,pause,stop,rate};
}
