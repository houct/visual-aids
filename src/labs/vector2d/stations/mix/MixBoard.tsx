import {useLayoutEffect,useRef,useState,type PointerEvent} from 'react';
import {EyeOff} from 'lucide-react';
import {Arrow} from '../../Glyph';
import {plus,screen,world,distance,type XY,type Frame} from '../../../plane/view';
import {det,times} from '../../combination';
import {clampTarget,coords,equal,endpoint,joint,origin,moveEndpoint,reached,bounds,shape,type Scene,type Handle,type MixState} from './model';
import {Regions,latticeStep} from './Regions';

type Edit=Handle|'mix'|'locked';
type Props={
  data:Scene; previous?:MixState; edit:Edit; cycle:number; reveal:boolean;
  project?:()=>void; concealed?:boolean;
  preview:(p:Scene)=>void; finish:()=>void; cancel:()=>void;
  select:(handle:Handle)=>void; explain:(text:string)=>void;
};
function fit(size:XY,points:XY[],legend:boolean):Frame{
  const [w,h]=size;
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const l=Math.min(0,...xs),r=Math.max(4,...xs),b=Math.min(0,...ys),t=Math.max(4,...ys);
  const top=h<350?86:102,bottom=legend?57:h<350?32:54;
  const unit=Math.max(.01,Math.min(105,(w-98)/(r-l),(h-top-bottom)/(t-b)));
  return {size,unit,center:[(r+l)/2,(b+t)/2+(top-bottom)/(2*unit)]};
}

function nearArrow(p:XY,a:XY,b:XY){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const k=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1);
  const t=Math.min(1,Math.max(0,k));
  return distance(p,[a[0]+t*dx,a[1]+t*dy])<14;
}

function Graph({frame,data,previous,edit,arrived,concealed}:{frame:Frame;data:Scene;previous?:MixState;edit:Edit;arrived:boolean;concealed:boolean}){
  const {unit,size:[width,height]}=frame;
  const px=(p:XY)=>screen(p,frame);
  const a=px(origin),b=px(joint(data)),q=px(endpoint(data)),p=px(data.target);
  const directions=edit==='u'||edit==='v';
  const collinear=!det(data.u,data.v);
  const labelBottom=height-(data.grid||data.box||collinear?(height<440?45:58):12);
  const old=data.saved??previous;
  const last=old&&px(endpoint(old));
  const [x,y]=a;
  const grid=unit*Math.max(1,Math.ceil(16/unit));
  const labels:XY[]=unit>=28?[[x+unit,y+16],[x-15,y-unit]]:[];
  const avoid=[a,b,p,q];
  function label(name:string,anchor:XY,tone:string,offset:XY){
    const margin=name.length>1?33:14;
    const candidates:XY[]=name.length>1?[offset,[-60,0],[60,0],[0,35],[-45,-24],[45,24]]:
      [offset,[0,-30],[0,24],[-30,0],[30,0],[26,-25],[-26,24],[32,24],[-32,-26],[35,-25]];
    const where=candidates.map(c=>plus(anchor,c)).find(([x,y])=>
      x>margin&&x<width-margin&&y>63&&y<labelBottom&&!labels.some(point=>distance(point,[x,y])<28)
      &&!avoid.some(point=>distance(point,[x,y])<22)
      &&!nearArrow([x,y],a,b)&&!nearArrow([x,y],b,q)&&!nearArrow([x,y],a,q));
    if(!where)return null;
    labels.push(where);
    return <text x={where[0]} y={where[1]} className="mc-symbol" fill={'var(--ml-'+tone+')'}>{name}</text>;
  }
  const segment=(a:XY,b:XY,tone:string)=>{
    const d=distance(a,b);
    const gap=distance(q,b)<.1?Math.min(8,d*.3):0;
    const tip:XY=gap?[b[0]+(a[0]-b[0])*gap/d,b[1]+(a[1]-b[1])*gap/d]:b;
    return <g color={'var(--ml-'+tone+')'}><Arrow a={a} b={tip} weight={unit<38?4:6} guide/></g>;
  };
  const midpoint=(a:XY,b:XY)=>times(plus(a,b),.5);
  function leg(id:'u'|'v',start:XY,tone:string){
    const n=id==='u'?data.s:data.t;
    if(!n||equal(data[id],origin))return null;
    // Keep individual whole steps visible while there is room for arrowheads.
    const count=Math.abs(n)<=6&&Math.hypot(...data[id])*unit>24?Math.ceil(Math.abs(n)):1;
    const pieces=[px(start)];
    for(let i=1;i<=count;i++){
      pieces.push(px(plus(start,times(data[id],i===count?n:Math.sign(n)*i))));
    }
    return <g>
      {pieces.slice(1).map((end,i)=><g key={i}>{segment(pieces[i],end,tone)}</g>)}
    </g>;
  }
  function handle(id:'u'|'v'){
    const xy=px(data[id]);
    const color=id==='u'?'var(--ml-blue)':'var(--ml-green)';
    return <g key={id} color={color}>
      <Arrow a={a} b={xy} weight={4} guide/>
      <g data-handle={id} transform={'translate('+xy+')'} className="mc-grip">
        <circle r="23" fill="currentColor" opacity={edit===id?.16:.07}/>
        <circle r="12" stroke="currentColor" strokeWidth={edit===id?3:1.5} fill="white"/>
        <text fill={color} y="6" textAnchor="middle" fontSize="19" fontWeight="bold" fontStyle="italic">{id}</text>
      </g>
    </g>;
  }
  return <>
    <defs>
      <pattern id="mc-grid" x={x} y={y} width={grid} height={grid} patternUnits="userSpaceOnUse">
        <path d={'M0 '+grid+'V0H'+grid} fill="none" stroke="#d4dfef" strokeWidth="2"/>
        <circle r="3" fill="#aabed7"/>
      </pattern>
    </defs>
    <rect width={width} height={height} fill="url(#mc-grid)"/>
    <path d={'M0 '+y+'H'+width+'M'+x+' 0V'+height} stroke="#a3b5cf" strokeWidth="1.6"/>
    {unit>=28&&!concealed&&<g className="mc-ticks">
      <text x={x+unit} y={y+21}>1</text><text x={x-15} y={y-unit+5}>1</text>
    </g>}
    {data.saved&&<Regions data={data.saved} frame={frame} old/>}
    <Regions data={data} frame={frame}/>
    {old&&last&&(data.saved||!equal(last,q)||!equal(px(joint(old)),b))&&
      <g className="mc-old" fill="none" stroke="#7385a4" strokeWidth="2.6" strokeDasharray="6 6">
        <path d={'M'+a+'L'+last}/>
        {(data.saved||!equal(px(joint(old)),b))&&<path d={'M'+a+'L'+px(joint(old))+'L'+last}/>}
        <circle cx={last[0]} cy={last[1]} r="10"/>
        {data.saved&&!equal(old.target,data.target)&&<circle cx={px(old.target)[0]} cy={px(old.target)[1]} r="17"/>}
      </g>}
    <g opacity={directions?.38:1}>
      {!data.box&&data.t!==0&&data.s!==0&&<path d={'M'+a+'L'+b+'L'+q+'Z'} fill="#7f99ee" fillOpacity=".092"/>}
      {leg('u',data.reverse?joint(data):origin,'blue')}
      {leg('v',data.reverse?origin:joint(data),'green')}
      {!collinear&&data.t!==0&&data.s!==0&&!equal(a,q)&&segment(a,q,'orange')}
    </g>
    <circle cx={x} cy={y} r="6.5" fill="white" stroke="#263e64" strokeWidth="3.5"/>
    <g data-endpoint="" transform={'translate('+q+')'} className={edit==='mix'?'mc-grip':''}>
      <circle r="7" fill="#fff" stroke="var(--ml-orange)" strokeWidth="4"/>
      <circle r="22" fill="transparent"/>
    </g>
    <g data-target="" transform={'translate('+p+')'} className={edit==='locked'?'':'mc-target'}>
      <circle r={edit==='target'?24:20} stroke={arrived?'var(--ml-green)':'var(--ml-pink)'}
        strokeWidth="2.5" strokeDasharray={arrived?undefined:'6 5'} fill={arrived?'none':'#c3337115'}/>
      {!arrived&&<circle r="6" fill="var(--ml-pink)"/>}
      <circle r="24" fill="transparent"/>
    </g>
    {label(arrived?'P = Q':'P',p,arrived?'green':'pink',arrived?[0,-36]:[32,-13])}
    {!arrived&&label('Q',q,'orange',[-18,-26])}
    {label('O',a,'ink',[-20,21])}
    {directions?<>{handle(edit==='u'?'v':'u')}{handle(edit)}</>:<>
      {data.s!==0&&!equal(data.u,origin)&&label('u',data.reverse?midpoint(b,q):midpoint(a,b),'blue',[0,-24])}
      {data.t!==0&&!equal(data.v,origin)&&label('v',data.reverse?midpoint(a,b):midpoint(b,q),'green',[Math.sign(data.s||1)*27,9])}
    </>}
  </>;
}

export function MixBoard({data,previous,edit,cycle,reveal,preview,finish,cancel,select,explain,project,concealed=false}:Props){
  const [size,setSize]=useState<XY>([0,0]);
  const svg=useRef<SVGSVGElement>(null);
  const hold=useRef<{finger:number;frame:Frame;offset:XY;cycle:number;handle:Handle|'q';start:XY;source:Scene}>();
  useLayoutEffect(()=>{hold.current=undefined},[cycle]);
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([r])=>setSize([r.contentRect.width,r.contentRect.height]));
    observer.observe(svg.current!);
    return ()=>observer.disconnect();
  },[]);
  const q=endpoint(data),arrived=reveal&&reached(data);
  const old=data.saved??previous;
  const points=(m:MixState)=>[m.target,endpoint(m),joint(m),...(m.box||edit==='u'||edit==='v'?bounds(m):[])];
  const legend=data.grid||data.box||!det(data.u,data.v);
  const frame=hold.current?.cycle===cycle?hold.current.frame:fit(size,[...points(data),...old?points(old):[]],legend);
  const stride=latticeStep(data,frame.unit);
  function point(e:PointerEvent<SVGSVGElement>):XY{
    const rect=e.currentTarget.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function move(e:PointerEvent<SVGSVGElement>){
    const h=hold.current;
    if(!h||e.pointerId!==h.finger)return;
    if(h.handle==='q'&&distance(h.start,point(e))<3)return preview(h.source);
    const [x,y]=world(plus(point(e),h.offset),h.frame);
    const next:XY=h.handle==='q'?[Math.round(x),Math.round(y)]:[clampTarget(x),clampTarget(y)];
    preview(h.handle==='q'?moveEndpoint(h.source,next):{...h.source,[h.handle]:next});
  }
  function abort(){
    if(hold.current){hold.current=undefined;cancel()}
  }
  return <>
    {!concealed&&<div className="mc-readout" aria-live="polite" aria-atomic="true">
      <span>終點 <b>Q {coords(q)}</b></span><i/><span>目標 <b>P {coords(data.target)}</b></span>
      {project&&<button className="mc-hide" onClick={project} title="先猜再看，使用這張圖的副本" aria-label="隱藏讀數">
        <EyeOff size={18}/>隱藏讀數
      </button>}
    </div>}
    {legend&&!concealed&&<div className="mc-shape">
      可達範圍 · {shape(data)}{data.grid&&stride>0?'　斜格每格 × '+stride:''}
    </div>}
    <svg ref={svg} className="mc-graph" data-placing={edit!=='mix'&&edit!=='locked'} role="img"
      aria-label={concealed?'向量合成圖，讀數已隱藏。虛線是原路，實線是新走法。':'向量合成圖，終點 Q '+coords(q)+'，目標 P '+coords(data.target)}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0||hold.current||!size[0]||!size[1]||edit==='locked')return;
        const at=point(e);
        const near=(p:XY)=>distance(at,screen(p,frame));
        let handle:Handle|'q';
        if(edit==='u'||edit==='v'){
          const other=edit==='u'?'v':'u';
          handle=near(data[other])<=23&&near(data[other])<near(data[edit])?other:edit;
        }else if(edit==='target')handle='target';
        else if(arrived&&near(data.target)<=24&&(near(q)>12||data.box||!det(data.u,data.v)))handle='target';
        else if(near(q)<=22&&near(q)<=near(data.target)){
          if(data.box||!det(data.u,data.v)){
            explain('目前請用滑桿改走法，或按「移動目標」改 P。');return;
          }
          handle='q';
        }else if(near(data.target)<=24)handle='target';
        else return;
        const pos=handle==='q'?q:data[handle],pixel=screen(pos,frame);
        e.currentTarget.setPointerCapture(e.pointerId);
        hold.current={finger:e.pointerId,frame,cycle,handle,source:data,start:at,offset:near(pos)<=24?[pixel[0]-at[0],pixel[1]-at[1]]:[0,0]};
        if(handle!=='q')select(handle);
        move(e);
      }} onPointerMove={move}
      onPointerUp={e=>{if(e.pointerId===hold.current?.finger){move(e);hold.current=undefined;finish()}}}
      onLostPointerCapture={abort} onPointerCancel={abort}>
      {size[0]>0&&size[1]>0&&<Graph frame={frame} data={data} previous={previous} edit={edit} arrived={arrived} concealed={concealed}/>}
    </svg>
  </>;
}
