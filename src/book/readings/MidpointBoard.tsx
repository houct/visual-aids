import {useEffect,useId,useRef,type ReactNode} from 'react';
import type {Point} from './plane';
import {clamp} from './PolyGraph';
import {lengthOf,minus,plus,svgPoint,times} from './VectorTools';

export type Quad=[Point,Point,Point,Point];
export const ink='#354c60',jade='#007263',rust='#b24721',blue='#335faa';
export const first:Quad=[[1,2],[8,.5],[11,6],[3,7.5]];
export const rectangle:Quad=[[3,2],[9,2],[9,6],[3,6]];
export const mid=(a:Point,b:Point)=>times(plus(a,b),.5);
export const mids=([a,b,c,d]:Quad):Quad=>[mid(a,b),mid(b,c),mid(c,d),mid(d,a)];
export const reflect=(p:Point,center:Point)=>minus(times(center,2),p);
export const pins=mids(rectangle);
export function recover(a:Point):Quad{
  const b=reflect(a,pins[0]),c=reflect(b,pins[1]),d=reflect(c,pins[2]);
  return [a,b,c,d];
}
// Parameters of the intersection along A→C and B→D, measured from 0 to 1.
export function intersection([u,v]:Point){
  const t=(1-u/3-v/2)/2,s=(1-u/3+v/2)/2;
  const middle=Math.abs(t)<1e-8?0:Math.abs(t-1)<1e-8?2:Math.abs(s)<1e-8?1:Math.abs(s-1)<1e-8?3:-1;
  return {t,s,middle};
}
export const along=(a:Point,b:Point,t:number)=>plus(a,times(minus(b,a),t));
const turn=([x,y]:Point,[u,v]:Point)=>x*v-y*u;
export const area=([a,b,c,d]:Quad)=>Math.abs(turn(minus(c,a),minus(d,b)))/2;

export function kind(q:Quad){
  if(q.some((p,i)=>lengthOf(minus(q[(i+1)%4],p))<1e-8))return '頂點重合';
  const edges=q.map((p,i)=>minus(q[(i+1)%4],p));
  const turns=edges.map((u,i)=>turn(u,edges[(i+1)%4]));
  if(turns.some(t=>Math.abs(t)<1e-8))return '三點共線';
  const count=turns.filter(t=>t>0).length;
  if(count===2)return '邊界交叉';
  return count===0||count===4?'凸四邊形':'凹四邊形';
}

export function Paper({label,children}:{label:string;children:ReactNode}){
  const id=useId();
  return <svg viewBox="-1.25 -9.25 14.5 10.5" className="mp-paper" role="group" aria-label={label}>
    <defs>
      <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
        <path d="M1 0H0V1" fill="none" stroke="#dfe6dd" strokeWidth=".032"/>
        <circle r=".044" fill="#aebeb6"/>
      </pattern>
    </defs>
    <rect x="-1.25" y="-9.25" width="14.5" height="10.5" fill={'url(#'+id+')'}/>
    <g transform="scale(1 -1)">{children}</g>
  </svg>;
}

export function Shape({points,inner=false,ghost=false}:{points:Point[];inner?:boolean;ghost?:boolean}){
  return <polygon className={ghost?'mp-ghost':inner?'mp-inner':'mp-outer'}
    points={points.join(' ')} strokeLinejoin="round"/>;
}

export function Line({a,b,color=ink,arrow=false,dash=false}:{a:Point;b:Point;color?:string;arrow?:boolean;dash?:boolean}){
  const [dx,dy]=minus(b,a),len=Math.hypot(dx,dy);
  if(len<1e-6)return null;
  const tip=arrow?Math.min(.49,len*.42):0;
  return <g transform={'translate('+a+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
    <line x2={len-.86*tip} stroke={color} strokeWidth={arrow ? .115 : .067} strokeDasharray={dash?'.18 .13':undefined}/>
    {arrow&&<path d="M0 0L-1 .47L-.82 0L-1 -.47Z" transform={'translate('+len+' 0) scale('+tip+')'} fill={color}/>}
  </g>;
}

export type Mark={p:Point;name:string;color:string};
export const names=(points:Point[],letters='ABCD',color=ink):Mark[]=>
  points.map((p,i)=>({p,name:letters[i],color}));
export const midNames=(points:Point[])=>names(points,'PQRS',jade);

export function Labels({marks,spacious=false}:{marks:Mark[];spacious?:boolean}){
  const placed:Point[]=[];
  const [dx,dy,clearance]=spacious?[1.25,1.1,.85]:[.86,.8,.52];
  const yPad=spacious ? .67 : .4;
  return <g className="mp-labels">{marks.map(({p,name,color})=>{
    const angle=Math.atan2(p[1]-4,p[0]-6);
    // Try outward placements first, leaving space for other labels and points.
    const candidates=(spacious?[1,1.38,1.8]:[.72,1.04]).flatMap(r=>[0,1,-1,2,-2,3,-3,4].map(n=>{
      const t=angle+n*Math.PI/4;
      return plus(p,[r*Math.cos(t),r*Math.sin(t)]);
    }));
    const xPad=spacious?(name.length>1?1.5:.64):.39;
    const pos=candidates.find(([x,y])=>x>xPad-1.25&&x<13.25-xPad&&y>yPad-1.25&&y<9.25-yPad&&
      placed.every(([u,v])=>Math.abs(x-u)>dx||Math.abs(y-v)>dy)&&
      marks.every(m=>lengthOf(minus(m.p,[x,y]))>clearance))??candidates[0];
    placed.push(pos);
    return <g key={name} fill={color}>
      <circle cx={p[0]} cy={p[1]} r=".178" stroke="#fffefa" strokeWidth=".06"/>
      <text transform="scale(1 -1)" x={pos[0]} y={-pos[1]} dy=".32em">{name}</text>
    </g>;
  })}</g>;
}

export function Grip({p,name,move,step=.1,color=rust,scale=1,radius=1.1*scale}:{
  p:Point;name:string;move:(point:Point)=>void;step?:number;color?:string;scale?:number;radius?:number;
}){
  const offset=useRef<Point>([0,0]);
  const grip=useRef<SVGCircleElement>(null);
  useEffect(()=>{
    // Mobile browsers can cancel a drag on an SVG child to scroll the page.
    // Only claim touches on the handle. The rest of the paper stays scrollable.
    const el=grip.current!;
    const start=(e:TouchEvent)=>{if(e.cancelable&&e.touches.length===1)e.preventDefault()};
    el.addEventListener('touchstart',start,{passive:false});
    return ()=>el.removeEventListener('touchstart',start);
  },[]);
  return <g className="mp-grip">
    <circle className="mp-ring" cx={p[0]} cy={p[1]} r={.36*scale} stroke={color} strokeWidth={.072*scale} fill="none"/>
    <circle ref={grip} cx={p[0]} cy={p[1]} r={radius} fill="transparent" tabIndex={0} role="group"
      aria-label={'移動 '+name+'，使用方向鍵，目前坐標 '+p.join('，')}
      onPointerDown={e=>{
        if(!e.isPrimary)return;
        const [x,y]=svgPoint(e);
        offset.current=minus(p,[x,-y]);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
        const [x,y]=svgPoint(e);
        move(plus([x,-y],offset.current));
      }}
      onKeyDown={e=>{
        const dir:Record<string,Point>={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
        if(dir[e.key]){e.preventDefault();move(plus(p,times(dir[e.key],e.shiftKey?1:step)))}
      }}/>
  </g>;
}

export const tenth=(v:number,min:number,max:number)=>clamp(Math.round(v*10)/10,min,max);

export function Slider({label,value,set,min,max,step=.1,unit=''}:{
  label:string;value:number;set:(v:number)=>void;min:number;max:number;step?:number;unit?:string;
}){
  return <label className="mp-slider"><span>{label}</span>
    <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
      onChange={e=>set(e.target.valueAsNumber)}/>
    <output>{value}{unit}</output>
  </label>;
}
