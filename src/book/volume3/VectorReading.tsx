import { useEffect, useRef, useState, type PointerEvent, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

// Passages unlocked by reading should enter without initiating another scroll.
// Already visible passages stay still on resume and in the teacher's view.
export function ReadingBeat({visible,children,className='',id,as:Tag='div',motion='up'}:{
  visible:boolean;children:ReactNode;className?:string;id?:string;as?:'section'|'div';motion?:'up'|'pair'|'scale';
}){
  const [initial]=useState(visible);
  return visible?<Tag id={id} className={className} data-enter={initial?undefined:motion}>{children}</Tag>:null;
}

// Each figure has its own selection. Hover temporarily overrides a tapped term.
export function useLink(){
  const [hover,setHover]=useState('');
  const [pinned,setPinned]=useState('');
  const active=hover||pinned;
  // SVG strokes are not focusable, so a tap elsewhere need not fire blur.
  useEffect(()=>{
    if(!pinned)return;
    const clear=(event:globalThis.PointerEvent)=>{
      if((event.target as Element).closest('[data-link]')?.getAttribute('data-link')!==pinned)setPinned('');
    };
    window.addEventListener('pointerdown',clear);
    return ()=>window.removeEventListener('pointerdown',clear);
  },[pinned]);
  function link(id:string){
    return {
      'data-link':id,'data-lit':active===id,
      onPointerEnter:(e:PointerEvent)=>{if(e.pointerType==='mouse')setHover(id);},
      onPointerLeave:()=>setHover(''),
      onFocus:(e:FocusEvent)=>{if(e.currentTarget.matches(':focus-visible'))setHover(id);},
      onBlur:()=>{setHover('');setPinned('');},
      onClick:(e:MouseEvent)=>{
        setHover('');
        setPinned(old=>old===id?'':id);
        // Bring the illustration into view only when the reader requests a comparison.
        const target=e.currentTarget;
        if(pinned===id||!(target instanceof HTMLButtonElement))return;
        const diagram=target.closest('#exploration,.vi-origin,.vo-pair,.vc-pair,.dp-pair')?.querySelector('svg[role=img],.dp-touch[role=slider]');
        if(!diagram)return;
        const box=diagram.getBoundingClientRect(),word=target.getBoundingClientRect();
        const offset=box.top<52?box.top-52:Math.max(0,box.bottom-innerHeight+12);
        if(offset&&word.top-offset>=48&&word.bottom-offset<=innerHeight)
          window.scrollBy({top:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      },
      onKeyDown:(e:KeyboardEvent)=>{if(e.key==='Escape'){setHover('');setPinned('');}},
    };
  }
  return {active,link};
}
export type Links=ReturnType<typeof useLink>;

// Follow the end of a passage. No timer, focus change or automatic page turn.
export function ReadThrough({onReach}:{onReach:()=>void}){
  const marker=useRef<HTMLDivElement>(null);
  const callback=useRef(onReach);
  callback.current=onReach;
  useEffect(()=>{
    const check=()=>{
      if(marker.current&&marker.current.getBoundingClientRect().top<=innerHeight*.73){
        stop();
        callback.current();
      }
    };
    function stop(){
      window.removeEventListener('scroll',check);
      window.removeEventListener('resize',check);
    }
    window.addEventListener('scroll',check,{passive:true});
    window.addEventListener('resize',check);
    check();
    return stop;
  },[]);
  return <div className="vi-marker" ref={marker} aria-hidden="true"/>;
}
