import { useEffect,useRef,useState } from 'react';

export function useVectorTone(){
  const [sound,setSound]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>()=>{void audio.current?.close();},[]);
  const tone=(ok:boolean)=>{
    if(!sound||!window.AudioContext)return;
    try{
      const ctx=audio.current??=new AudioContext();
      if(ctx.state==='suspended')void ctx.resume();
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.value=ok?660:260;osc.connect(gain);gain.connect(ctx.destination);
      gain.gain.setValueAtTime(.045,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);
      osc.start();osc.stop(ctx.currentTime+.19);
    }catch{/* Reading still works without sound. */}
  };
  return {sound,setSound,tone};
}
