import {useLayoutEffect,useRef,useState,type PointerEvent} from 'react';
import {distance,format,minus,pair,plus,screen,world,type XY,type Frame} from '../../../plane/view';
import {closed,end,initial,materials,names,normal,place,road,samePath,scale,target,validScene,
  type Path,type Piece,type Scene} from './model';

const colors=['var(--ml-blue)','var(--ml-green)','#8a43b8','#c22a64'];
export const ink=(id:number)=>colors[Math.abs(id)-1];
export const segment=(id:number)=>(id<0?'−':'')+'uvwx'[Math.abs(id)-1];
const center=(a:XY,b:XY)=>scale(plus(a,b),.5);
function fit(size:XY,s:Scene,old?:Path,trial?:Piece[]):Frame{
  const points=[...s.path.points,...(old?.points??[])];
  if(!closed(s.path)||trial)points.push(end(initial.path));
  if(trial){
    points.push(target);
    if(trial.length<3)points.push(...Object.values(materials).map(d=>plus(end(s.path),d)));
  }
  if(s.rule==='right'){
    const c=end(s.path),mid=scale(c,.5),r=Math.hypot(...mid);
    points.push(plus(mid,[r,r]),minus(mid,[r,r]));
  }
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys);
  const [w,h]=size,top=h<330?65:105,bottom=h<330?46:78;
  const unit=Math.max(1,Math.min(142,(w-90)/(r-l+.85),(h-top-bottom)/(t-b+.65)));
  return {size,unit,center:[(l+r)/2,(t+b)/2+(top-bottom)/(2*unit)]};
}

function Arrow({a,b,color,direct=false,ghost=false,tag}:{a:XY;b:XY;color:string;direct?:boolean;ghost?:boolean;tag?:string}){
  const [x,y]=minus(b,a),d=distance(a,b);
  if(d<1)return null;
  const head=Math.min(d*.28,20),stop=Math.max(1,d-10);
  return <g color={color} pointerEvents="none">
    <g transform={'translate('+a+') rotate('+Math.atan2(y,x)*180/Math.PI+')'}>
      <path d={'M0 0H'+Math.max(1,stop-head*.7)} stroke="currentColor" fill="none" strokeLinecap="round"
        strokeWidth={ghost?3:direct?8:6} strokeDasharray={ghost?'6 7':undefined}/>
      <path d={'M'+stop+' 0l-'+head+' '+head*.47+'v-'+head*.94+'Z'} fill="currentColor"/>
    </g>
    {tag&&d>74&&<g transform={'translate('+center(a,b)+')'}>
      <circle r={d>92?13:11} fill="currentColor" stroke="white" strokeWidth="2"/>
      <text className="rl-letter" y="-1" fill="white">{tag}</text>
    </g>}
  </g>;
}

type Drawing={data:Scene;old?:Path;trial?:Piece[];selected:number;trace:boolean;editable:boolean};
function Plot({data,old,selected,frame,trial,trace,editable}:{frame:Frame}&Drawing){
  const {unit,size:[w,h]}=frame;
  const px=(p:XY)=>screen(p,frame);
  const {path,rule}=data;
  const pts=path.points.map(px),a=pts[0],c=px(end(path)),mid=center(a,c);
  const [x,y]=a,step=unit*Math.max(1,Math.ceil(16/unit));
  const loop=closed(path);
  const overlap=loop&&pts.length===3&&distance(pts[0],pts[1])>45;
  const current=pts[selected];
  const moving=pts.slice(1,-1).map((_,i)=>i+1).sort((i,j)=>Number(i===selected)-Number(j===selected));
  const choices:Piece[]=trial&&trial.length<3?['u','v']:[];
  const blocked=[...pts,...choices.map(k=>px(plus(end(path),materials[k])))];
  if(trial)blocked.push(px(target));
  function label(p:XY,name:string,preferred:XY,color='var(--ml-ink)'){
    const offsets:XY[]=[preferred,[-23,-20],[23,20],[-24,19],[24,-19],[0,28],[0,-28],[-33,0],[33,0]];
    const pos=offsets.map(d=>plus(p,d)).find(([x,y])=>x>14&&x<w-14&&y>50&&y<h-11&&blocked.every(q=>distance([x,y],q)>21));
    if(!pos)return null;
    blocked.push(pos);
    return <text className="rl-label" x={pos[0]} y={pos[1]} fill={color}>{name}</text>;
  }
  const d=normal(minus(c,a)),r=distance(a,c)/2;
  const line=r>0?scale(d,(w+h)/r):d;
  const right=rule==='right',leg=pts[1];
  const mark=(p:XY)=>scale(minus(p,leg),Math.min(.28,15/Math.max(1,distance(p,leg))));
  const badge=editable&&current&&samePath(path,initial.path)&&rule==='free';
  return <>
    <defs><pattern id="relay-grid" x={x} y={y} width={step} height={step} patternUnits="userSpaceOnUse">
      <path d={'M0 '+step+'V0H'+step} stroke="#d6e1f1" strokeWidth="2" fill="none"/>
      <circle r="2.4" fill="#b3c5dc"/>
    </pattern></defs>
    <rect width={w} height={h} fill="url(#relay-grid)"/>
    <path d={'M0 '+y+'H'+w+'M'+x+' 0V'+h} stroke="#b0c3de" strokeWidth="1.7"/>
    {trace&&rule!=='free'&&<g data-locus={rule} fill="none" stroke="#8051b9" strokeWidth="3" strokeDasharray="5 5">
      {right?<circle cx={mid[0]} cy={mid[1]} r={r}/>:loop?<rect width={w} height={h} fill="#8851b915"/>:
        <path d={'M'+minus(mid,line)+'L'+plus(mid,line)}/>}
    </g>}
    {old&&!samePath(old,path)&&<g data-previous="">
      <polyline points={old.points.map(px).join(' ')} stroke="#8798b3" strokeWidth="3" strokeDasharray="7 7" fill="none"/>
      {old.points.slice(1).map((p,i)=><circle key={i} cx={px(p)[0]} cy={px(p)[1]} r="5" fill="white" stroke="#8798b3" strokeWidth="2"/>)}
    </g>}
    {trial&&<g transform={'translate('+px(target)+')'} data-target="">
      <circle r="20" stroke="var(--ml-pink)" strokeWidth="3" strokeDasharray="6 4" fill="#ffe9f2"/>
      <circle r="4" fill="var(--ml-pink)"/>
    </g>}
    {!loop&&<Arrow a={a} b={c} color="var(--ml-orange)" direct/>}
    {path.ids.map((id,i)=>{
      const k=trial?.[i];
      const offset:XY=overlap?scale(normal(minus(pts[i+1],pts[i])),6/distance(pts[i],pts[i+1])):[0,0];
      return <Arrow key={id} a={plus(pts[i],offset)} b={plus(pts[i+1],offset)} color={ink(k?(k==='u'?1:2):id)}
        tag={overlap?undefined:k??segment(id)}/>;
    })}
    {right&&<path d={'M'+plus(leg,mark(a))+'l'+mark(c)+'l'+scale(mark(a),-1)} fill="none" stroke="#8051b9" strokeWidth="2"/>}
    {choices.map(k=>{
      const p=px(plus(end(path),materials[k])),color=ink(k==='u'?1:2);
      return <g key={k}>
        <Arrow a={c} b={p} color={color} ghost/>
        <g data-step={k} transform={'translate('+p+')'}>
          <circle r="17" fill="white" stroke={color} strokeWidth="2.5"/>
          <text className="rl-letter" y="-1" fill={color}>{k}</text><circle r="22" fill="transparent"/>
        </g>
      </g>;
    })}
    {[a,c].map((p,i)=><g key={i} data-anchor={i?'C':'A'} transform={'translate('+p+')'}>
      {loop&&i===1?<circle r="16" fill="none" stroke="var(--ml-orange)" strokeWidth="3"/>:
        <circle r="9" fill={right?'white':i?'var(--ml-orange)':'#203756'} stroke={right?'#8051b9':'white'} strokeWidth="3"/>}
    </g>)}
    {moving.map(i=><g key={i} transform={'translate('+pts[i]+')'} data-node={i}>
      {editable&&i===selected&&<circle r="21" fill="#425de92b"/>}
      <circle r={editable?11:6} fill="white" stroke={editable?'var(--ml-blue)':'#40536e'} strokeWidth={editable?4:2}/>
      {editable&&<><circle r="4" fill="var(--ml-blue)"/><circle r="22" fill="transparent"/></>}
    </g>)}
    <g pointerEvents="none">
      {label(a,trial?'O':loop?'A=C':'A',[-23,20])}
      {trial?label(px(target),'P',[25,-17],'var(--ml-pink)'):!loop&&label(c,'C',[22,-18])}
      {!trial&&moving.map(i=><g key={i}>{label(pts[i],names[i],badge?[31,3]:[22,18],'var(--ml-blue)')}</g>)}
    </g>
    {badge&&<g data-node={selected} data-grip="" transform={'translate('+[current[0],current[1]+36]+')'}>
      <rect x="-34" y="-14" width="68" height="29" rx="14" fill="var(--ml-blue)"/>
      <text x="0" y="5" textAnchor="middle" fill="white" fontSize="14" fontWeight="700">↔ 拖我</text>
      <rect x="-36" y="-22" width="72" height="44" fill="transparent"/>
    </g>}
  </>;
}

type Hold={id:number;source:Scene;frame:Frame;i:number;start:XY;grab:boolean};
type Props=Drawing&{cycle:number;locked:boolean;add?:(k:Piece)=>void}&(
  {editable:true;choose:(i:number)=>void;preview:(s?:Scene)=>void;commit:(s:Scene)=>void;warn:(msg:string)=>void}|
  {editable:false;choose?:never;preview?:never;commit?:never;warn?:never});
export function RelayBoard(props:Props){
  const {data,cycle,editable,choose,add,locked,commit,preview,warn,trial}=props;
  const [size,setSize]=useState<XY>([0,0]);
  const svg=useRef<SVGSVGElement>(null),hold=useRef<Hold>();
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setSize([entry.contentRect.width,entry.contentRect.height]));
    observer.observe(svg.current!);
    return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{hold.current=undefined},[cycle]);
  const frame=hold.current?.frame??fit(size,data,props.old,trial);
  function point(e:PointerEvent<SVGSVGElement>):XY{
    const rect=e.currentTarget.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function next(h:Hold,p:XY){
    if(h.grab&&distance(h.start,p)<3)return h.source;
    const q=h.grab?plus(h.source.path.points[h.i],minus(world(p,h.frame),world(h.start,h.frame))):world(p,h.frame);
    const excluded=h.source.rule==='right'&&[h.source.path.points[0],end(h.source.path),scale(end(h.source.path),.5)]
      .some(pt=>distance(q,pt)*h.frame.unit<3);
    const s=excluded?undefined:place(h.source,h.i,q);
    if(!s){warn?.('直角需要兩段非零箭頭。請避開 A、C 和圓心。');return}
    if(!validScene(s)){warn?.('坐標超出 ±24 格，請往回移。');return}
    warn?.('');
    return s;
  }
  function abort(){if(hold.current){hold.current=undefined;preview?.(undefined);warn?.('')}}
  const summary=trial?'目前終點 '+pair(end(data.path)):'總位移 '+pair(end(data.path));
  return <>
    <div className="rl-readout" role="status"><b>{summary}</b>
      <span>{trial?'目標 (3, 3)':'路程約 '+format(Math.round(road(data.path)*100)/100)+' 格'}</span>
    </div>
    <svg ref={svg} className="rl-board" role="img" data-edit={editable}
      aria-label={'接力路線 '+data.path.points.map(pair).join(' 到 ')+'，'+summary}
      onPointerDown={e=>{
        if(e.button!==0||locked||!e.isPrimary||hold.current)return;
        const el=e.target as SVGElement;
        const k=el.closest('[data-step]')?.getAttribute('data-step');
        if(add&&(k==='u'||k==='v')){add(k);return}
        if(!editable||data.path.ids.length<2)return;
        const hit=el.closest('[data-node]')?.getAttribute('data-node');
        const start=point(e);
        let i=props.selected;
        if(hit&&!el.closest('[data-grip]')){
          // Pick the nearest center when two touch areas overlap. At an exact
          // tie keep the turn selected by name in the controls.
          const gap=(k:number)=>distance(start,screen(data.path.points[k],frame));
          for(let k=1;k<data.path.ids.length;k++)if(gap(k)<gap(i))i=k;
        }
        hold.current={id:e.pointerId,source:data,frame,i,start,grab:!!hit};
        e.currentTarget.setPointerCapture(e.pointerId);
        choose(i);preview(data);warn('');
      }}
      onPointerMove={e=>{
        const h=hold.current;
        if(h?.id===e.pointerId)preview?.(next(h,point(e))??h.source);
      }}
      onPointerUp={e=>{
        const h=hold.current;
        if(!h||h.id!==e.pointerId)return;
        hold.current=undefined;preview?.(undefined);
        const s=next(h,point(e));
        if(s)commit?.(s);
      }}
      onLostPointerCapture={abort} onPointerCancel={abort}>
      {size[0]>0&&size[1]>0&&<Plot {...props} frame={frame}/>}
    </svg>
  </>;
}
