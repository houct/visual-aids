import {useId, useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {RotateCcw} from 'lucide-react';
import {Zoom} from './LabTools';
import {numberText, type Point} from './plane';

export const colors=['#007667','#3559b0','#b65416','#823d88'];
export const sumInk='#282c46';
export const same=(a:number,b:number)=>Math.abs(a-b)<1e-9;
export const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));

export function Panel({n,title,name,reset,children,caption}:{
  n:number;title:string;name:string;reset?:()=>void;children:ReactNode;caption:string;
}){
  return <figure id={'reading-figure-'+n} tabIndex={-1} className={'ra-panel geo-lab poly-panel '+name}>
    <div className="geo-head"><b>{title}</b><div className="geo-tools">
      {reset&&<button type="button" className="ra-reset" onClick={reset}><RotateCcw size={15}/>重設</button>}
      <Zoom/>
    </div></div>
    {children}
    <figcaption>圖 {n}　{caption}</figcaption>
  </figure>;
}

type Curve={f:(x:number)=>number;color:string;dashed?:boolean;weight?:number};
type Dot={p:Point;color:string;label?:string;title?:string;hollow?:boolean;ring?:boolean;move?:(p:Point)=>void;step?:number};
type GraphProps={
  x:Point;y:Point;lines:Curve[];dots?:Dot[];label:string;axis?:string;
  addends?:number[];
  circle?:{center:Point;r:number;bisectors?:Point[];upper?:boolean};
  isometric?:boolean;
  zones?:{roots:number[];signs:number[]};guide?:number;
  comparison?:{points:Point[];from:Point;to:Point};
};

function ticks(lo:number,hi:number,max:number){
  const scale=10**Math.floor(Math.log10((hi-lo)/max));
  const step=[1,2,5,10].map(v=>v*scale).find(v=>v*max>=hi-lo)??10*scale;
  const first=Math.ceil(lo/step),last=Math.floor(hi/step);
  return Array.from({length:last-first+1},(_,i)=>step*(i+first));
}

// Work in screen-sized SVG units so type and drag targets stay legible on narrow phones.
export function PolyGraph({x:[left,right],y:[bottom,top],lines,dots=[],zones,guide,label,axis='x',comparison,addends,circle,isometric}:GraphProps){
  const id=useId();
  const svg=useRef<SVGSVGElement>(null);
  const [w,setWidth]=useState(600);
  useLayoutEffect(()=>{
    const el=svg.current!;
    const update=()=>setWidth(Math.max(180,Math.round(el.getBoundingClientRect().width)));
    const observer=new ResizeObserver(update);
    observer.observe(el);
    update();
    return ()=>observer.disconnect();
  },[]);
  const h=isometric?w*(top-bottom)/(right-left):w<440?205:w>740?355:242;
  const X=(x:number)=>w*(x-left)/(right-left),Y=(y:number)=>h*(top-y)/(top-bottom);
  const dx=ticks(left,right,w/40),dy=ticks(bottom,top,h/37);
  const precise=right-left<.05;
  const decimals=Math.ceil(-Math.log10(right-left))+1;
  const zeroX=clamp(X(0),0,w),zeroY=clamp(Y(0),0,h);
  const edges=[left,...(zones?.roots??[]),right];
  const divisions=Math.max(420,w);
  const samples=Array.from({length:divisions+1},(_,i)=>left+(right-left)*i/divisions);
  if(zones)samples.push(...zones.roots);
  samples.sort((a,b)=>a-b);
  return <svg ref={svg} className="poly-graph" viewBox={'0 0 '+w+' '+h} role="group" aria-label={label}>
    <defs><clipPath id={id}><rect width={w} height={h}/></clipPath></defs>
    {zones?.signs.map((v,i)=>
      <rect key={i} x={X(edges[i])} y={0} width={X(edges[i+1])-X(edges[i])} height={h} fill={v>0?'#e2f5ee':'#fff0de'}/>
    )}
    <g stroke="#8e9e96" strokeWidth=".65" opacity=".36">
      {dx.map(x=><path key={x} d={'M'+X(x)+' 0v'+h}/>)}
      {dy.map(y=><path key={y} d={'M0 '+Y(y)+'h'+w}/>)}
    </g>
    <path d={'M0 '+zeroY+'h'+w+'M'+zeroX+' 0v'+h} fill="none" stroke="#71857e" strokeWidth="1.3"/>
    <g clipPath={'url(#'+id+')'}>
      {circle?.upper&&<path d={'M'+X(-circle.r)+' '+Y(0)+'A'+[circle.r*w/(right-left),circle.r*w/(right-left),0,0,1,X(circle.r),Y(0)].join(' ')}
        stroke={colors[1]} fill="none" strokeDasharray="6 4" strokeWidth="2.8"/>}
      {circle&&!circle.upper&&<>
        <circle cx={X(circle.center[0])} cy={Y(circle.center[1])} r={circle.r*w/(right-left)}
          stroke={colors[1]} strokeWidth="2.4" fill="#385baa" fillOpacity=".05" strokeDasharray="7 4"/>
        {circle.bisectors?.map(([u,v],i,points)=>{
          const [a,b]=points[(i+1)%points.length],mx=(u+a)/2,my=(v+b)/2;
          return <line key={i} x1={X(mx+50*(v-b))} y1={Y(my-50*(u-a))} x2={X(mx-50*(v-b))} y2={Y(my+50*(u-a))} stroke={colors[i]} strokeWidth="1.4" strokeDasharray="4 4"/>;
        })}
      </>}
      {comparison&&<>
        <polyline points={comparison.points.map(([u,v])=>X(u)+','+Y(v)).join(' ')}
          fill="none" stroke={colors[0]} strokeWidth="3.5" strokeLinejoin="round"/>
        <line x1={X(comparison.from[0])} y1={Y(comparison.from[1])} x2={X(comparison.to[0])} y2={Y(comparison.to[1])}
          stroke={colors[2]} strokeWidth="5" strokeLinecap="round"/>
      </>}
      {zones?.roots.map((r,i)=><path key={i} stroke="#79857d" strokeDasharray="3 5" d={'M'+X(r)+' 0v'+h}/>)}
      {guide!==undefined&&<path stroke="#ad551f" strokeDasharray="5 4" strokeWidth="1.6" d={'M'+X(guide)+' '+(zones?31:0)+'V'+h}/>}
      {lines.map(({f,color,dashed,weight},i)=><polyline key={i} fill="none" stroke={color} strokeWidth={weight??3.3} strokeLinejoin="round" strokeDasharray={dashed?'6 4':undefined}
        points={samples.map(x=>X(x).toFixed(2)+','+clamp(Y(f(x)),-10000,10000).toFixed(2)).join(' ')}/>)}
      {guide!==undefined&&addends?.map((v,i)=>{
        const a=addends.slice(0,i).reduce((s,n)=>s+n,0);
        const p=Y(a),q=Y(a+v),dx=X(guide)>w/2?-13:13;
        const cx=X(guide)+dx*(addends.length-i);
        const head=Math.sign(q-p)*Math.min(6,Math.abs(p-q)*.48);
        return <g key={i}>
          <path d={'M'+cx+' '+q+'h'+(-dx)} stroke="#545469" strokeDasharray="2 2"/>
          <line x1={cx} x2={cx} y1={p} y2={q} stroke={colors[i]} strokeWidth="4"/>
          {head?<path fill={colors[i]} d={'M'+cx+' '+q+'l-5 '+(-head)+'h10Z'}/>:<circle cx={cx} cy={q} r="3" fill={colors[i]}/>}
        </g>;
      })}
    </g>
    <g className="poly-tick" fill="#374b45" fontSize={w<380?12:13} pointerEvents="none">
      {precise?<text x={w/2} y={zeroY+27}>√2</text>:
        dx.map(x=>X(x)>14&&X(x)<w-24&&<text key={x} x={X(x)} y={zeroY+(zones?30:21)}>{numberText(x)}</text>)}
      {dy.map(y=>y!==0&&Y(y)>(zones?35:16)&&Y(y)<h-10&&<text key={y} textAnchor="start" x={6} y={Y(y)-4}>{precise?y.toFixed(decimals):numberText(y)}</text>)}
      <text x={w-11} y={zeroY-9} fontStyle="italic">{axis}</text>
      {zones?.signs.map((v,i)=><text key={i} x={X((edges[i]+edges[i+1])/2)} y="23" fontSize="21" fontWeight="700" fill={v>0?colors[0]:colors[2]}>{v>0?'＋':'−'}</text>)}
    </g>
    {dots.map(({p:[x,y],label:letter,move,color,title,hollow,ring,step=.5},i)=>
      <g key={i} transform={'translate('+X(x)+','+Y(y)+')'} className={move?'poly-move':undefined} tabIndex={move?0:undefined} pointerEvents={move?'auto':'none'}
        role={move?'button':'img'} aria-label={(title??letter??'點')+' ('+numberText(x)+', '+numberText(y)+')'+(move?'，用方向鍵移動':'')}
        onPointerDown={e=>{if(move){e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus({preventScroll:true})}}}
        onPointerMove={e=>{
          if(!move||!e.currentTarget.hasPointerCapture(e.pointerId))return;
          const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
          move([left+pt.x/w*(right-left),top-pt.y/h*(top-bottom)]);
        }}
        onKeyDown={e=>{
          const dir:Record<string,Point>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
          if(!move||!dir[e.key])return;
          e.preventDefault();
          const [u,v]=dir[e.key];move([x+u*step,y+v*step]);
        }}>
        {move&&<circle r="19" fill="transparent"/>}
        {ring?<circle r="15" fill="none" stroke={color} strokeWidth="2.5"/>:
          <circle r={letter?11.5:6.2} fill={hollow?'#fffefa':color} stroke={hollow?color:'#fffefa'} strokeWidth="2.3"/>}
        {letter&&<text fontFamily="Georgia,serif" fontSize="14" fontWeight="bold" y="4.7" fill={hollow?color:'white'}>{letter}</text>}
      </g>)}
  </svg>;
}
