import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { a,b,c,ab,compare,displacement,equal,fresh,pair,plus,signed,target,type Point,type VectorState } from './vectorModel';

export const indigo='#4947be', green='#087a68', ochre='#b45714';
const unit=38;
const px=([x,y]:Point):Point=>[39+(x+4)*unit,31+(4-y)*unit];
const matrix=(p:Point)=>'translate('+px(p).join(' ')+')';
const ticks=(n:number)=>Array.from({length:n},(_,i)=>i);
const steps:Record<string,Point>={ArrowLeft:[-1,0],ArrowDown:[0,-1],ArrowUp:[0,1],ArrowRight:[1,0]};

export function Arrow({start,end,color,wide=false}:{
  start:Point;end:Point;color:string;wide?:boolean;
}) {
  const [dx,dy]=displacement(start,end),length=Math.hypot(dx,dy);
  if(length<.1)return <circle cx={start[0]} cy={start[1]} r="7" stroke={color} strokeWidth="3" fill="#fff"/>;
  const head=Math.min(length*.55,wide?18:14);
  return <g transform={'translate('+start.join(' ')+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
    <path d={'M0 0 H'+(length-head*.75)} fill="none" stroke={color} strokeWidth={wide?8:4} strokeLinecap="round"/>
    <path d={'M'+length+' 0l-'+head+' '+head*.45+'v-'+head*.9+'Z'} fill={color}/>
    <circle r="4.7" fill="#fff" stroke={color} strokeWidth="2.8"/>
  </g>;
}

function Grid(){
  return <g fill="#77736d" fontSize="13" textAnchor="middle" className="vi-grid">
    {ticks(10).map(i=><g key={i}>
      <path d={'M'+(39+unit*i)+' 26v276'} stroke={i===4?'#a09d95':'#e4e1da'} strokeWidth={i===4?1.6:1}/>
      <text x={39+unit*i} y="322">{signed(i-4)}</text>
    </g>)}
    {ticks(8).map(i=><g key={i}>
      <path d={'M34 '+(31+unit*i)+'h352'} stroke={i===4?'#a09d95':'#e4e1da'} strokeWidth={i===4?1.6:1}/>
      <text x="16" y={36+unit*i}>{signed(4-i)}</text>
    </g>)}
  </g>;
}

function Tag({p,name,color,above=false}:{p:Point;name:string;color:string;above?:boolean}){
  return <g transform={matrix(p)}><text x={above?9:-11} y={above?-9:21} fontSize="19" textAnchor="middle"
    stroke="#fffefa" strokeWidth="5" paintOrder="stroke" fontFamily="Georgia,serif" fontStyle="italic"
    fill={color} fontWeight="bold">{name}</text></g>;
}

type PlaneProps={
  state:VectorState;update:(patch:Partial<VectorState>)=>void;
  tone:(ok:boolean)=>void;teacher:boolean;
};
export function VectorPlane({state:s,update,tone,teacher}:PlaneProps) {
  const [explore,setExplore]=useState(!s.building&&!teacher);
  const [showExample,setShowExample]=useState(teacher);
  const [overlaid,setOverlaid]=useState(false);
  const drag=useRef<{id:number;shift:Point}|null>(null);
  const d=showExample?target:s.d;
  const solved=showExample||s.built;
  const checked=showExample||s.compared;
  const point=explore?s.offset:d??c;
  const finish=plus(s.offset,ab);
  const locked=!explore&&(solved||overlaid);
  const start=explore?s.offset:c;
  const end=explore?finish:d;
  const knot=(p:Point):Point=>[Math.max(-4,Math.min(explore?2:5,Math.round(p[0]))),
    Math.max(-3,Math.min(explore?2:4,Math.round(p[1])))];
  const move=(p:Point)=>{
    if(locked)return;
    const candidate=knot(p);
    if(explore)update({offset:candidate});
    else update({d:candidate,compared:false});
  };
  const readPoint=(e:PointerEvent<SVGSVGElement>):Point=>{
    const cursor=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
    return [(cursor.x-39)/unit-4,4-(cursor.y-31)/unit];
  };
  const down=(e:PointerEvent<SVGSVGElement>)=>{
    if(locked||e.button!==0||!e.isPrimary)return;
    const at=readPoint(e);
    // Grab anywhere on the shaft without snapping its tail to the finger.
    const onArrow=explore && (e.target as Element).closest('[data-shaft]');
    drag.current={id:e.pointerId,shift:onArrow?displacement(at,point):[0,0]};
    e.currentTarget.setPointerCapture(e.pointerId);
    if(!onArrow)move(at);
  };
  const keyMove=(e:KeyboardEvent)=>{
    if(!steps[e.key]||locked)return;
    e.preventDefault();move(plus(point,steps[e.key]));
  };
  function check(){
    if(!d)return;
    const ok=equal(d,target);
    update({compared:true,built:ok});tone(ok);setOverlaid(true);
  }
  function newAttempt(){
    setShowExample(false);setOverlaid(false);
    update({compared:false,d:null,built:false});
  }
  const coincident=end&&equal(start,end);
  const labels=(p:Point)=>[a,b].some(q=>equal(p,q));
  return <figure data-panel="main" className="vi-plane">
    <figcaption className="vi-toolbar">
      <strong>圖 1　{explore?'平移整支箭頭':'從 C 畫出相等向量'}</strong>
      {!explore?<button type="button" className="c3-link" onClick={()=>{setExplore(!explore);setOverlaid(false);}}>
        回看平移</button>:
        <button type="button" className="c3-link" onClick={()=>update({offset:fresh.offset})}><RotateCcw size={15}/>復原</button>}
    </figcaption>
    <p className="vi-instruction">{explore?'拖曳綠箭頭，或點格點換起點。每格為 1 單位。':
      overlaid?'把藍箭頭的起點 A 平移到 C，對照兩個箭頭。':
      solved?'從 C 出發，終點落在 D。試著把兩支箭頭疊起來。':'點格點或拖曳決定終點 D，讓新箭頭與藍箭頭相等。'}</p>
    <svg viewBox="0 0 420 334" role="img" aria-label={'藍箭頭 A'+pair(a)+' 到 B'+pair(b)+'。'+(explore?
      '綠箭頭從 '+pair(s.offset)+' 到 '+pair(finish):'起點 C'+pair(c)+(d?'，終點 D'+pair(d):'，尚未選擇終點'))}
      tabIndex={locked?undefined:0} onKeyDown={keyMove} onPointerDown={down}
      onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(plus(readPoint(e),drag.current.shift));}}
      onLostPointerCapture={()=>{drag.current=null;}} className={locked?'':'vi-touch'}>
      <Grid/>
      <g opacity={overlaid ? .23 : 1}>
        <g className="vi-reveal"><Arrow start={px(a)} end={px(b)} color={indigo}/></g>
        <Tag p={a} name="A" color={indigo}/><Tag p={b} name="B" color={indigo} above/>
      </g>
      {!explore&&<g className="vi-overlay" style={{transform:overlaid?'translate(152px,38px)':'none',opacity:overlaid ? .72 : 0}}>
        <Arrow start={px(a)} end={px(b)} color={indigo} wide/>
      </g>}
      {end&&!coincident&&<g data-shaft="">
        <Arrow start={px(start)} end={px(end)} color={green}/>
        <path d={'M'+px(start).join(' ')+'L'+px(end).join(' ')} stroke="transparent" strokeWidth="32"/>
      </g>}
      {!explore&&<>
        <circle transform={matrix(c)} r="5" fill="white" stroke={green} strokeWidth="3"/>
        <Tag p={c} name={coincident?'C,D':'C'} color={green}/>
        {d&&!coincident&&<Tag p={d} name="D" color={green} above={!equal(d,b)}/>}
      </>}
      {explore&&!labels(start)&&<Tag p={start} name="E" color={green} above={start[1]===-3}/>}
      {explore&&!labels(finish)&&<Tag p={finish} name="F" color={green} above/>}
      {!locked&&<circle transform={matrix(point)} r="12" fill={green} fillOpacity=".1" stroke={green} strokeDasharray="3 3"/>}
    </svg>
    <div className="vi-readout" aria-live="polite">
      {explore?<><b>E {pair(s.offset)}</b><span>→</span><b>F {pair(finish)}</b><span>位移 {pair(ab)}</span></>:
        <><b>C {pair(c)}</b><span>→</span><b>D {d?pair(d):'（　,　）'}</b>{checked&&d&&<span>位移 {pair(displacement(c,d))}</span>}</>}
    </div>
    {!locked&&<div role="group" aria-label={explore?'平移綠箭頭':'移動終點 D'} className="vi-controls">
      {[ArrowLeft,ArrowDown,ArrowUp,ArrowRight].map((Icon,i)=>{
        const next=plus(point,Object.values(steps)[i]);
        return <button key={i} type="button" aria-label={'向'+['左','下','上','右'][i]+'一格'}
          disabled={!equal(knot(next),next)} onClick={()=>move(next)}><Icon size={18}/></button>;
      })}
    </div>}
    {!explore&&checked&&d&&<p className={solved?'vi-success':'vi-feedback'} role="status">{compare(d)}</p>}
    <div className="vi-actions">
      {explore?<button className="c3-next" onClick={()=>{setExplore(false);update({building:true});}}>
        {s.building||teacher?'回到作圖':'換你畫一支相等的箭頭'}<ArrowRight size={17}/></button>:
        <>
          {(overlaid||solved)&&<button className="c3-choice" onClick={()=>setOverlaid(!overlaid)}>
            {overlaid?solved?'分開看':'保留我的箭頭，繼續改':'疊合比較'}</button>}
          {!solved&&!overlaid&&<button className="c3-next" disabled={!d} onClick={check}>確認並疊合</button>}
          {(teacher||!!d&&!solved)&&<button className="c3-link" onClick={newAttempt}>重新畫</button>}
        </>}
    </div>
  </figure>;
}
