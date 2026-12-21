import {useLayoutEffect,useRef,useState,type PointerEvent} from 'react';
import {distance,format,minus,pair,plus,screen,world,type XY,type Frame} from '../../../plane/view';
import {active,delta,equal,place,sameArrow,target,validScene,words,zero,type Part,type Scene} from './model';

type Props={
  data:Scene;part:Part;trial:boolean;locked:boolean;cycle:number;
  choose:(p:Part)=>void;selectOther:()=>void;
  preview:(s?:Scene)=>void;commit:(s:Scene)=>void;
};
function fit(size:XY,s:Scene):Frame{
  const points=[s.main.a,s.main.b,s.base.a,s.base.b,...(s.copy?[s.copy.a,s.copy.b]:[])];
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const l=Math.min(-3,...xs),r=Math.max(4,...xs),b=Math.min(-1,...ys),t=Math.max(2,...ys);
  const [w,h]=size,top=h<300?64:96,bottom=h<300?36:62;
  const unit=Math.max(1,Math.min(96,(w-90)/(r-l),(h-top-bottom)/(t-b)));
  return {size,unit,center:[(l+r)/2,(b+t)/2+(top-bottom)/(2*unit)]};
}
function Shaft({a,b,ghost=false}:{a:XY;b:XY;ghost?:boolean}){
  const size=distance(a,b),[x,y]=minus(b,a);
  if(size<1)return <circle cx={a[0]} cy={a[1]} r="15" fill="none" stroke="currentColor" strokeWidth="3"/>;
  const tip=Math.min(21,size*.32),end=Math.max(size-9,0);
  return <g transform={'translate('+a+') rotate('+Math.atan2(y,x)*180/Math.PI+')'}>
    <path d={'M0 0H'+Math.max(end-tip*.65,0)} fill="none" stroke="currentColor"
      strokeWidth={ghost?3:7} strokeLinecap="round" strokeDasharray={ghost?'7 7':undefined}/>
    <path d={'M'+end+' 0l-'+tip+' '+tip*.48+'v-'+tip*.96+'Z'} fill="currentColor"/>
  </g>;
}

function Plot({data,frame,part,trial}:{data:Scene;frame:Frame;part:Part;trial:boolean}){
  const v=active(data),other=data.selected==='main'?data.copy:data.main;
  const {unit,size:[w,h]}=frame;
  const px=(p:XY)=>screen(p,frame);
  const [x,y]=px([0,0]),a=px(v.a),b=px(v.b),c=px(target);
  const mid:XY=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const [dx,dy]=delta(v);
  const grid=unit*Math.max(1,Math.ceil(16/unit));
  const name=data.selected==='main'?['A','B']:['E','F'];
  const pin=equal(target,v.a);
  const body=trial||part==='body';
  const labelSpots:XY[]=[a,b,c];
  const showX=Math.abs(dx*unit)>65&&Math.abs(dy*unit)>22;
  const showY=Math.abs(dy*unit)>48&&Math.abs(dx*unit)>22;
  const xLabel:XY=[mid[0],a[1]+Math.sign(dy)*19],yLabel:XY=[b[0]+Math.sign(dx)*25,mid[1]];
  if(showX)labelSpots.push(xLabel);
  if(showY)labelSpots.push(yLabel);
  // Keep the drag handle clear of both endpoints, even on a vertical arrow.
  const offsets:XY[]=[[-18,-44],[18,44],[-68,0],[68,0],[0,-56],[0,56],[-65,-45],[65,-45],[-65,45],[65,45],[-94,0],[94,0],[0,-86],[0,86]];
  const badges=offsets.map(([dx,dy]):XY=>[Math.min(w-42,Math.max(42,mid[0]+dx)),mid[1]+dy]);
  const [badgeX,badgeY]=badges.find(([x,y])=>y>62&&y<h-20&&labelSpots.every(
    p=>Math.abs(p[0]-x)>54||Math.abs(p[1]-y)>39))??[badges[0][0],Math.max(62,Math.min(h-20,badges[0][1]))];
  function label(text:string,p:XY,preferred:XY,color:string){
    const offsets:XY[]=[preferred,[-23,22],[25,-21],[25,20],[-25,-20],[0,30],[0,-30],[33,0],[-33,0]];
    const pos=offsets.map(d=>plus(p,d)).find(([x,y])=>x>12&&x<w-12&&y>54&&y<h-11&&
      (!body||Math.abs(x-badgeX)>48||Math.abs(y-badgeY)>26)&&
      labelSpots.every(q=>distance([x,y],q)>22&&(text.length===1||Math.abs(x-q[0])>38||Math.abs(y-q[1])>18)));
    if(!pos)return null;
    labelSpots.push(pos);
    return <text x={pos[0]} y={pos[1]} className="mv-symbol" fill={color}>{text}</text>;
  }
  const grip=(p:XY,id:Part)=><g data-part={trial?'body':id} data-handle={id} transform={'translate('+p+')'}>
    <circle r="16" fill="currentColor" opacity={part===id?.19:.09}/>
    <circle r="8" fill="white" stroke="currentColor" strokeWidth="4"/>
    <circle r="22" fill="transparent"/>
  </g>;
  return <>
    <defs><pattern id="mv-grid" x={x} y={y} width={grid} height={grid} patternUnits="userSpaceOnUse">
      <path d={'M0 '+grid+'V0H'+grid} stroke="#cfdbec" strokeWidth="2" fill="none"/>
      <circle r="2.6" fill="#aabbd5"/>
    </pattern></defs>
    <rect width={w} height={h} fill="url(#mv-grid)"/>
    <path d={'M0 '+y+'H'+w+'M'+x+' 0V'+h} stroke="#a6bad0" strokeWidth="1.7"/>
    {!sameArrow(data.base,v)&&<g data-reference="" color="#7586a4" opacity=".85">
      <Shaft a={px(data.base.a)} b={px(data.base.b)} ghost/>
      {[data.base.a,data.base.b].map((p,i)=><circle key={i} cx={px(p)[0]} cy={px(p)[1]} r="7" stroke="currentColor" strokeWidth="2" fill="white"/>)}
    </g>}
    {other&&<g data-other="" color={data.selected==='main'?'var(--ml-green)':'var(--ml-blue)'} opacity=".64">
      <Shaft a={px(other.a)} b={px(other.b)}/>
      <path d={'M'+px(other.a)+'L'+px(other.b)} stroke="transparent" strokeWidth="33" strokeLinecap="round"/>
    </g>}
    <g data-goal="" transform={'translate('+c+')'}>
      <circle r="20" fill="#fff0f6" stroke="var(--ml-pink)" strokeWidth="2.5" strokeDasharray="6 4"/>
      <circle r="5" fill="var(--ml-pink)"/>
      <circle r="22" fill="transparent"/>
    </g>
    <g className="mv-components">
      <path d={'M'+a+'H'+b[0]+'V'+b[1]} fill="none" stroke="#738bb4" strokeDasharray="5 5" strokeWidth="2"/>
      {showX&&<text x={xLabel[0]} y={xLabel[1]}>{dx>0?'右 ':'左 '}{format(Math.abs(dx))}</text>}
      {showY&&<text x={yLabel[0]} y={yLabel[1]}>{dy>0?'上 ':'下 '}{format(Math.abs(dy))}</text>}
    </g>
    <g color={data.selected==='main'?'var(--ml-blue)':'var(--ml-green)'}>
      <g data-part="body">
        <Shaft a={a} b={b}/>
        <path d={'M'+a+'L'+b} stroke="transparent" strokeWidth="44"/>
      </g>
      {zero(v)?<g data-handle="zero" data-part={part==='tail'?'tail':'tip'} transform={'translate('+a+')'}>
        <circle r="21" fill="white" stroke="currentColor" strokeWidth="3"/>
        <circle r="10" fill="none" stroke="currentColor" strokeWidth="3"/>
        <circle r="4" fill="currentColor"/>
      </g>:<>{grip(a,'tail')}{grip(b,'tip')}</>}
      {body&&<g data-part="body" data-badge="" transform={'translate('+badgeX+','+badgeY+')'}>
        <rect x="-36" y="-16" width="72" height="32" rx="16" fill="currentColor"/>
        <path d="M-26 0h14m-10 -4 -4 4 4 4m6 -8 4 4 -4 4" fill="none" stroke="white" strokeWidth="2"/>
        <text x="8" y="5" fontWeight="700" fontSize="14" fill="white" textAnchor="middle">搬我</text>
        <rect x="-37" y="-22" width="74" height="44" fill="transparent"/>
      </g>}
    </g>
    <g pointerEvents="none">
      {label(pin?name[0]+'=C':'C',c,[24,20],'var(--ml-pink)')}
      {!pin&&!zero(v)&&label(name[0],a,[-22,17],'var(--ml-ink)')}
      {!zero(v)&&label(name[1],b,[22,-16],'var(--ml-ink)')}
    </g>
  </>;
}

type Hold={id:number;frame:Frame;start:XY;part:Part;source:Scene;cycle:number;grab:boolean;badge:boolean};
export function MoveBoard({data,trial,part,locked,cycle,choose,selectOther,preview,commit}:Props){
  const svg=useRef<SVGSVGElement>(null);
  const [size,setSize]=useState<XY>([0,0]);
  const hold=useRef<Hold>();
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setSize([entry.contentRect.width,entry.contentRect.height]));
    observer.observe(svg.current!);
    return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{hold.current=undefined},[cycle]);
  const frame=hold.current?.cycle===cycle?hold.current.frame:fit(size,data);
  function point(e:PointerEvent<SVGSVGElement>):XY{
    const rect=e.currentTarget.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function calculate(h:Hold,p:XY){
    const v=active(h.source);
    if(!h.grab)return place(h.source,h.part,world(p,h.frame));
    if(distance(p,h.start)<3)return h.source;
    if(h.badge&&distance(p,screen(target,h.frame))<18)return place(h.source,'body',target);
    const diff=minus(world(p,h.frame),world(h.start,h.frame));
    const anchor=h.part==='tip'?v.b:v.a;
    return place(h.source,h.part,plus(anchor,diff));
  }
  function abort(){if(hold.current){hold.current=undefined;preview(undefined)}}
  const v=active(data);
  return <>
    <div className="mv-readout" role="status" data-arrow={data.selected}><b>{words(v)}</b><span>分量 {pair(delta(v))}</span></div>
    <svg className="mv-board" ref={svg} role="img" aria-label={'向量搬運圖，起點 '+pair(v.a)+'，尖端 '+pair(v.b)+'，C '+pair(target)}
      onPointerDown={e=>{
        if(locked||e.button!==0||!e.isPrimary||hold.current||!size[0])return;
        const el=e.target as SVGElement;
        if(el.closest('[data-other]')){selectOther();return}
        const hit=el.closest('[data-part]')?.getAttribute('data-part') as Part|null;
        const key=trial?'body':hit??part;
        const start=point(e);
        const h={id:e.pointerId,frame,start,source:data,part:key,cycle,grab:!!hit,badge:!!el.closest('[data-badge]')};
        e.currentTarget.setPointerCapture(e.pointerId);
        hold.current=h;
        choose(key);
        preview(data);
      }}
      onPointerMove={e=>{
        const h=hold.current;
        if(h&&h.id===e.pointerId){
          const next=calculate(h,point(e));
          if(validScene(next))preview(next);
        }
      }}
      onPointerUp={e=>{
        const h=hold.current;
        if(!h||h.id!==e.pointerId)return;
        hold.current=undefined;
        preview(undefined);commit(calculate(h,point(e)));
      }}
      onLostPointerCapture={abort} onPointerCancel={abort}>
      {size[0]>0&&size[1]>0&&<Plot data={data} frame={frame} part={part} trial={trial}/>}
    </svg>
  </>;
}
