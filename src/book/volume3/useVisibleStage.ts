import { useEffect,useRef,useState } from 'react';

// Wait for a clear view on entry. Once the reader is following a diagram,
// scrolling its title under the header must not interrupt the current step.
export function useVisibleStage<T extends HTMLElement>(){
  const ref=useRef<T>(null);
  const [stage,setStage]=useState({visible:false,passed:false});
  useEffect(()=>{
    const el=ref.current;
    if(!el)return;
    let frame=0;
    const measure=()=>{
      const {top,bottom,height}=el.getBoundingClientRect();
      const view=Math.min(bottom,innerHeight-16)-Math.max(top,52);
      const fit=Math.min(height,innerHeight-68);
      setStage(old=>{
        const passed=bottom<=52+.45*fit;
        const threshold=(old.visible||top<52) ? .45 : .92;
        const visible=!document.hidden&&!passed&&fit>0&&view>=threshold*fit;
        return visible===old.visible&&passed===old.passed?old:{visible,passed};
      });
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
  // Only an explicit replay or cross-reference should move the page.
  function bringIntoView(){
    const el=ref.current;
    if(!el)return;
    const {top,bottom}=el.getBoundingClientRect();
    if(top<52||bottom>innerHeight-16)
      el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return {ref,...stage,bringIntoView};
}
