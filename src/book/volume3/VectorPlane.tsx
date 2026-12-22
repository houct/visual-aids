import { useEffect,useRef } from 'react';
import { displacement,type Point } from './vectorModel';

export const indigo='#4947be', green='#087a68', ochre='#b45714';

export function Arrow({start,end,color,wide=false,trace=false,size=1}:{
  start:Point;end:Point;color:string;wide?:boolean;trace?:boolean;size?:number;
}) {
  const [dx,dy]=displacement(start,end),length=Math.hypot(dx,dy);
  if(length<.1)return <circle cx={start[0]} cy={start[1]} r={7*size} stroke={color} strokeWidth={3*size} fill="#fff"/>;
  const head=Math.min(length*.55,(wide?18:14)*size);
  return <g transform={'translate('+start.join(' ')+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
    <path className={trace?'vi-travel':undefined} pathLength="1" d={'M0 0 H'+(length-head*.75)} fill="none" stroke={color} strokeWidth={(wide?8:4)*size} strokeLinecap="round"/>
    <path className={trace?'vi-tip':undefined} d={'M'+length+' 0l-'+head+' '+head*.45+'v-'+head*.9+'Z'} fill={color}/>
    <circle r={4.7*size} fill="#fff" stroke={color} strokeWidth={2.8*size}/>
  </g>;
}

// A hint below the fold should not finish before the reader sees the control.
function Pulse({color}:{color:string}){
  const ring=useRef<SVGCircleElement>(null);
  useEffect(()=>{
    const el=ring.current;
    if(!el)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        el.style.animationPlayState='running';
        observer.disconnect();
      }
    },{rootMargin:'-48px 0px 0px'});
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  return <circle ref={ring} className="vi-pulse" r="13" stroke={color} strokeWidth="2" fill="none"/>;
}

export function DragPoint({at,color,hint}:{at:Point;color:string;hint:boolean}){
  return <g transform={'translate('+at.join(' ')+')'} pointerEvents="none" aria-hidden="true">
    <circle className="vi-grip" r="13" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.6" strokeDasharray="3 3"/>
    {hint&&<Pulse color={color}/>}
  </g>;
}
