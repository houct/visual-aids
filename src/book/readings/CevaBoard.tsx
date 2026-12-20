import {useEffect, useId, useRef, type ReactNode} from 'react';
import {clamp} from './PolyGraph';
import type {Point} from './plane';
import {dot,minus,plus,svgPoint,times} from './VectorTools';

export const ink='#37495d', green='#007361', orange='#bb4b19', blue='#355faa';
export const blend=(a:Point,b:Point,t:number)=>plus(a,times(minus(b,a),t));
const project=(p:Point,a:Point,b:Point)=>dot(minus(p,a),minus(b,a))/dot(minus(b,a),minus(b,a));
export const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a);
export function fraction(a:number,b:number){
  if(b===0)return '無定義';
  const g=gcd(a,b);
  return (a*b<0?'−':'')+Math.abs(a/g)+(Math.abs(b)===g?'':'/'+Math.abs(b/g));
}
export const ratio=(a:number,b:number)=>a/gcd(a,b)+' : '+b/gcd(a,b);
export type Pair=[number,number];

// i and j are twelfths along B→C and C→A. Integer weights keep the parallel
// case exact, even when the external division point moves beyond the viewport.
export function triangle([i,j]:Pair,wide=false,tilt=false){
  const A:Point=[wide?108:40,220],B:Point=[wide?272:340,220],C:Point=[tilt?248:169,34];
  const D=blend(B,C,i/12),E=blend(C,A,j/12);
  const m=(12-i)*(12-j),n=i*j,k=i*(12-j);
  const F=blend(A,B,m/(m+n)),P=blend(F,C,k/(m+n+k));
  const T=m===n?null:blend(A,B,m/(m-n));
  return {A,B,C,D,E,F,P,T,m,n,k};
}
type Model=ReturnType<typeof triangle>;

export function Segment({a,b,color=ink,dash=false,w=2.2}:{a:Point;b:Point;color?:string;dash?:boolean;w?:number}){
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash?'6 5':undefined}/>;
}
export function Paper({label,children,height=260}:{label:string;children:ReactNode;height?:number}){
  const id=useId();
  return <svg className="cv-paper" viewBox={'0 0 380 '+height} role="group" aria-label={label}>
    <defs><pattern id={id} width="19" height="19" patternUnits="userSpaceOnUse">
      <circle cx="9" cy="9" r=".85" fill="#d9d9cc"/>
    </pattern></defs>
    <rect width="380" height={height} fill={'url(#'+id+')'}/>
    {children}
  </svg>;
}
export function Handle({a,b,value,set,name,min=3,max=9}:{a:Point;b:Point;value:number;set:(v:number)=>void;name:string;min?:number;max?:number}){
  const p=blend(a,b,value/12);
  const shift=useRef(0),ref=useRef<SVGCircleElement>(null);
  useEffect(()=>{
    const el=ref.current!;
    const hold=(e:TouchEvent)=>{if(e.cancelable&&e.touches.length===1)e.preventDefault()};
    el.addEventListener('touchstart',hold,{passive:false});
    return ()=>el.removeEventListener('touchstart',hold);
  },[]);
  return <g className="cv-grip">
    <circle cx={p[0]} cy={p[1]} r="11" stroke={blue} strokeWidth="2.3" fill="none"/>
    <circle ref={ref} cx={p[0]} cy={p[1]} r="29" fill="transparent" tabIndex={0} role="slider"
      aria-label={'拖曳 '+name} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
      aria-valuetext={fraction(value,12)}
      onPointerDown={e=>{
        if(!e.isPrimary)return;
        shift.current=value-12*project(svgPoint(e),a,b);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
        set(clamp(Math.round(12*project(svgPoint(e),a,b)+shift.current),min,max));
      }}
      onKeyDown={e=>{
        const next:Record<string,number>={ArrowLeft:value-1,ArrowDown:value-1,ArrowUp:value+1,ArrowRight:value+1,Home:min,End:max};
        if(e.key in next){e.preventDefault();set(clamp(next[e.key],min,max))}
      }}/>
  </g>;
}

type Mark={name:string;p:Point;color:string;offset:Point};
function Marks({list}:{list:Mark[]}){
  const placed:Point[]=[];
  return <g className="cv-marks">{list.map(({p,name,color,offset})=>{
    const options=[offset,[0,23],[0,-22],[23,0],[-23,0],[-17,-19],[18,19],[17,-19],[-18,19]] as Point[];
    const pos=options.map(d=>plus(p,d)).find(([x,y])=>x>=12&&x<=368&&y>=11&&y<=248&&
      placed.every(([u,v])=>Math.abs(x-u)>24||Math.abs(y-v)>20)&&
      list.every(m=>Math.hypot(m.p[0]-x,m.p[1]-y)>17))??plus(p,offset);
    placed.push(pos);
    return <g key={name} fill={color}>
      <circle cx={p[0]} cy={p[1]} r={name==='P'?6:5} stroke="#fffefa" strokeWidth="1.8"/>
      <text x={pos[0]} y={pos[1]} dy=".33em">{name}</text>
    </g>;
  })}</g>;
}

function Altitude({p,a,b,color}:{p:Point;a:Point;b:Point;color:string}){
  const foot=blend(a,b,project(p,a,b));
  const unit=(v:Point)=>times(v,7/Math.hypot(...v));
  const side=unit(minus(project(p,a,b)>.5?a:b,foot)),up=unit(minus(p,foot));
  return <>
    <Segment a={p} b={foot} color={color} dash w={2}/>
    <polyline points={[plus(foot,side),plus(plus(foot,side),up),plus(foot,up)].join(' ')} fill="none" stroke={color} strokeWidth="1.6"/>
  </>;
}

export const offBoard=(p:Point)=>p[0]<15||p[0]>365;
type DiagramProps={
  model:Model;label:string;mode:'try'|'ceva'|'area'|'line'|'both';pair?:Pair;change?:(value:Pair)=>void;
  guess?:number;move?:(v:number)=>void;heights?:boolean;pairIndex?:number;hint?:boolean;
};

export function Diagram({model,label,mode,pair,change,guess,move,heights,pairIndex=0,hint}:DiagramProps){
  const {A,B,C,D,E,F,P,T}=model;
  const area=mode==='area',line=mode==='line'||mode==='both';
  const concurrent=mode!=='line'&&!area;
  const f=guess===undefined?F:blend(A,B,guess/12);
  const vertices=[A,B,C],cuts=[D,E,F];
  const a=vertices[pairIndex],b=vertices[(pairIndex+1)%3],c=vertices[(pairIndex+2)%3];
  const cut=cuts[pairIndex];
  const xPoint=(x:number)=>blend(E,D,(x-E[0])/(D[0]-E[0]));
  const marks:Mark[]=[
    {name:'A',p:A,offset:[-12,21],color:ink},
    {name:'B',p:B,offset:[12,21],color:ink},
    {name:'C',p:C,offset:[0,-20],color:ink},
  ];
  if(concurrent||area)marks.push({name:'P',p:P,offset:[P[0]<190?23:-23,-9],color:green});
  if(!area||pairIndex===0)marks.push({name:'D',p:D,offset:area?[0,-22]:[21,-8],color:blue});
  if(!area||pairIndex===1)marks.push({name:'E',p:E,offset:[-21,-7],color:blue});
  if(concurrent||(area&&pairIndex===2))marks.push({name:'F',p:f,offset:[0,22],color:green});
  if(line&&T&&!offBoard(T))marks.push({name:'F′',p:T,offset:[0,22],color:orange});
  const h=blend(a,cut,project(b,a,cut)),k=blend(a,cut,project(c,a,cut));
  if(area&&heights&&pairIndex===0){
    marks.push({name:'H',p:h,offset:[18,-10],color:blue},{name:'K',p:k,offset:[-5,22],color:orange});
  }
  const axisEnds=[a,cut,h,k].sort((u,v)=>project(u,a,cut)-project(v,a,cut));
  return <Paper label={label}>
    {line&&<Segment a={[7,220]} b={[373,220]} color="#9b9281" dash w={1.65}/>}
    <polygon points={vertices.join(' ')} stroke={ink} strokeWidth="2.4" fill="#f5e5c8" fillOpacity=".35" strokeLinejoin="round"/>
    {area&&<>
      <polygon points={[P,a,b].join(' ')} fill={blue} fillOpacity=".22" stroke={blue} strokeWidth="1.8"/>
      <polygon points={[P,a,c].join(' ')} fill={orange} fillOpacity=".24" stroke={orange} strokeWidth="1.8"/>
      <Segment a={axisEnds[0]} b={axisEnds[3]} color={green} dash/>
      <Segment a={a} b={P} color={green} w={4}/>
      <Segment a={b} b={cut} color={blue} w={4}/>
      <Segment a={cut} b={c} color={orange} w={4}/>
      {heights&&<><Altitude p={b} a={a} b={cut} color={blue}/><Altitude p={c} a={a} b={cut} color={orange}/></>}
    </>}
    {concurrent&&<>
      <Segment a={A} b={D} color={green}/>
      <Segment a={B} b={E} color={green}/>
      {mode==='try'&&Array.from({length:13},(_,n)=>{
        const [x,y]=blend(A,B,n/12);
        return <Segment key={n} a={[x,y-4]} b={[x,y+5]} w={1.6}/>;
      })}
      <Segment a={C} b={f} color={guess!==undefined&&guess*(model.m+model.n)!==12*model.m?blue:green} w={3}/>
      {hint&&<Segment a={C} b={F} color={orange} dash w={2.8}/>}
    </>}
    {line&&<>
      <Segment a={xPoint(3)} b={xPoint(377)} color={orange} w={2.8}/>
      {heights&&vertices.map((v,i)=><Altitude key={i} p={v} a={E} b={D} color={i===2?green:blue}/>)}
      {T&&offBoard(T)&&<text x={T[0]<A[0]?43:337} y="245" fill={orange}>{T[0]<A[0]?'← F′':'F′ →'}</text>}
    </>}
    <Marks list={marks}/>
    {move&&guess!==undefined&&<Handle a={A} b={B} min={1} max={11} name="F" value={guess} set={move}/>}
    {change&&pair&&<>
      <Handle a={B} b={C} name="D" value={pair[0]} set={i=>change([i,pair[1]])}/>
      <Handle a={C} b={A} name="E" value={pair[1]} set={j=>change([pair[0],j])}/>
    </>}
  </Paper>;
}
