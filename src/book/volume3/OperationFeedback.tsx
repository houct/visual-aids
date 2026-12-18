import { useLayoutEffect,useRef,type ReactNode } from 'react';

// Keep the student's answer in view. Only reveal the part of the hint that
// would otherwise fall outside the viewport or behind the sticky header.
export function Feedback({children}:{children:ReactNode}){
  const note=useRef<HTMLParagraphElement>(null);
  useLayoutEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      const rect=note.current?.getBoundingClientRect();
      if(!rect)return;
      const bottomSpace=rect.right>innerWidth-85?92:16;
      const below=rect.bottom-(window.visualViewport?.height??innerHeight)+bottomSpace;
      const offset=rect.top<64?rect.top-64:Math.max(0,below);
      if(offset)window.scrollBy({top:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    return ()=>cancelAnimationFrame(frame);
  },[children]);
  return <p className="vi-feedback" role="status" ref={note}>{children}</p>;
}
