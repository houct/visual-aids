import { useEffect,useRef,useState } from 'react';

// A diagram and its explanation share a viewport. Pause when the reader
// moves away. On short screens use the available height as the threshold.
export function useVisibleStage<T extends HTMLElement>(){
  const ref=useRef<T>(null);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const el=ref.current;
    if(!el)return;
    let frame=0;
    const measure=()=>{
      const {top,bottom,height}=el.getBoundingClientRect();
      const view=Math.min(bottom,innerHeight-16)-Math.max(top,52);
      setVisible(!document.hidden&&view>=.94*Math.min(height,innerHeight-68));
    };
    const queue=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(measure);
    };
    const observer=new ResizeObserver(queue);
    observer.observe(el);
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue);
    document.addEventListener('visibilitychange',measure);
    measure();
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll',queue);
      window.removeEventListener('resize',queue);
      document.removeEventListener('visibilitychange',measure);
    };
  },[]);
  return {ref,visible};
}
