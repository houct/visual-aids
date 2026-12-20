import {useLayoutEffect,useRef,type ReactNode} from 'react';
import {screen,type Frame,type XY} from '../plane/view';
import {end,visiblePoints,type Item} from './model';

type Props={active:Item;items:Item[];frame:Frame;children:ReactNode};
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(n,hi));

// Score the four sides of the selection in screen pixels. Keep the buttons stable
// during slider previews by positioning against the last committed geometry.
export function ContextTray({active,items,frame,children}:Props){
  const ref=useRef<HTMLDivElement>(null);
  const {size:[w,h],center:[x,y],unit}=frame;
  useLayoutEffect(()=>{
    const el=ref.current!;
    function layout(){
      const width=el.offsetWidth,height=el.offsetHeight;
      const a=screen(active.origin,frame),b=screen(end(active),frame);
      const points=visiblePoints(items).map(p=>screen(p,frame));
      const midX=(a[0]+b[0])/2,midY=(a[1]+b[1])/2;
      const minX=w>760?100:8;
      const candidates:XY[]=[
        [midX-width/2,Math.max(a[1],b[1])+34],
        [midX-width/2,Math.min(a[1],b[1])-height-44],
        [Math.max(a[0],b[0])+40,midY-height/2],
        [Math.min(a[0],b[0])-width-34,midY-height/2],
        [(w-width)/2,h-height-70],[(w-width)/2,68],
      ];
      let best=Infinity;
      for(const [i,[left,top]] of candidates.entries()){
        const l=clamp(left,minX,w-width-8),t=clamp(top,8,h-height-8);
        const right=l+width,bottom=t+height;
        const covers=([px,py]:XY)=>px>l-23&&px<right+25&&py>t-24&&py<bottom+32;
        let cost=i*10+Math.abs(top-t)+Math.abs(left-l);
        if(covers(a)||covers(b)||covers([midX,midY]))cost+=20000;
        if((l<290&&t<74)||(right>w-218&&bottom>h-74))cost+=8000;
        for(const p of points)if(covers(p))cost+=1200;
        if(cost<best){
          best=cost;
          el.style.left=Math.round(l)+'px';el.style.top=Math.round(t)+'px';
        }
      }
    }
    layout();
    const observer=new ResizeObserver(layout);
    observer.observe(el);
    return ()=>observer.disconnect();
  },[active,items,w,h,x,y,unit]);
  return <div className="vl-context" ref={ref}>{children}</div>;
}
