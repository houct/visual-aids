// An anchor is a whole teaching scene. Its smaller frame keeps the interaction
// and its controls together on screens too short for the surrounding text.
export type Anchor={scene:string; first?:string; last?:string};

function bounds(root:HTMLElement,anchor:Anchor,available:number){
  const scene=root.querySelector(anchor.scene);
  const box=scene?.getBoundingClientRect();
  if(!scene||!box||box.height<=available)return box;
  const first=anchor.first&&scene.querySelector(anchor.first);
  const last=anchor.last&&scene.querySelector(anchor.last);
  if(!first)return box;
  const start=first.getBoundingClientRect();
  return {top:start.top,bottom:last?last.getBoundingClientRect().bottom:start.bottom};
}

export function approach(root:HTMLElement,anchor:Anchor,settled:(moved:boolean)=>void,interrupt:()=>void){
  const top=64,bottom=innerHeight-(innerWidth<620?119:101);
  const box=bounds(root,anchor,bottom-top);
  if(!box||box.top>=top&&box.bottom<=bottom){
    settled(false);
    return;
  }
  const space=bottom-top-(box.bottom-box.top);
  const delta=box.top-top-(space>=0?space*.4:space);
  return glide(delta,settled,interrupt);
}

export function glide(delta:number,settled:(moved:boolean)=>void,interrupt:()=>void,
  duration=Math.min(3900,850+Math.abs(delta)*1.6)){
  const from=window.scrollY;
  if(Math.abs(delta)<8){settled(false);return}
  let frame=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const begin=performance.now();
  const events=new AbortController();
  function cancel(){
    cancelAnimationFrame(frame);
    events.abort();
  }
  const stop=()=>{cancel();interrupt()};
  for(const type of ['wheel','touchstart','pointerdown']){
    window.addEventListener(type,e=>{
      if(!(e.target as Element)?.closest?.('.vn-dock'))stop();
    },{passive:true,signal:events.signal});
  }
  window.addEventListener('keydown',e=>{
    if(['PageUp','PageDown','ArrowUp','ArrowDown','Home','End',' '].includes(e.key))stop();
  },{signal:events.signal});
  function move(now:number){
    const p=reduced?1:Math.max(0,Math.min(1,(now-begin)/duration));
    window.scrollTo({top:from+delta*p*p*(3-2*p),behavior:'instant'});
    if(p<1)frame=requestAnimationFrame(move);
    else {events.abort();settled(true)}
  }
  frame=requestAnimationFrame(move);
  return cancel;
}
