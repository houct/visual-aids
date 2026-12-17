import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import type { Links } from './VectorReading';
import { a,b,c,ab,compare,displacement,equal,fresh,pair,plus,signed,target,components,transfer,startC,endD,type Point,type VectorState } from './vectorModel';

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

const readPoint=(e:PointerEvent<SVGSVGElement>):Point=>{
  const cursor=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
  return [(cursor.x-39)/unit-4,4-(cursor.y-31)/unit];
};

function Grid({extra=false}:{extra?:boolean}){
  return <g fill="#77736d" fontSize="13" textAnchor="middle" className="vi-grid">
    {ticks(10).map(i=><g key={i}>
      <path d={'M'+(39+unit*i)+(extra?' -12v314':' 26v276')} stroke={i===4?'#a09d95':'#e4e1da'} strokeWidth={i===4?1.6:1}/>
      <text x={39+unit*i} y="322">{signed(i-4)}</text>
    </g>)}
    {extra&&<g><path d="M34 -7h352" stroke="#e4e1da"/><text x="16" y="-2">5</text></g>}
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
export function VectorPlane({state:s,update,tone,teacher,links,comparing,startCompare}:PlaneProps & {
  links:Links;comparing:boolean;startCompare:()=>void;
}) {
  const {active,link}=links;
  const [explore,setExplore]=useState(!s.building&&!teacher);
  const [showExample,setShowExample]=useState(teacher);
  const [overlaid,setOverlaid]=useState(false);
  const drag=useRef<{id:number;shift:Point}|null>(null);
  const d=showExample?target:s.d;
  const solved=showExample||s.built;
  const checked=showExample||s.compared;
  const point=explore?s.offset:d??c;
  const finish=plus(s.offset,ab);
  const locked=!comparing||(!explore&&(solved||overlaid));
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
  return <figure data-panel="main" className="vi-plane" data-focus={active}>
    <figcaption className="vi-toolbar">
      <strong>圖 1　{!comparing?'從 A 指向 B':explore?'平移整支箭頭':'從 C 畫出相等向量'}</strong>
      {!comparing?null:!explore?<button type="button" className="c3-link" onClick={()=>{setExplore(!explore);setOverlaid(false);}}>
        回看平移</button>:
        <button type="button" className="c3-link" onClick={()=>update({offset:fresh.offset})}><RotateCcw size={15}/>復原</button>}
    </figcaption>
    <p className="vi-instruction">{!comparing?'點有底線的詞，或點圖中的 A、B 和箭頭，對照圖文。':explore?'拖曳綠箭頭，或點格點換起點。每格為 1 單位。':
      overlaid?'把藍箭頭的起點 A 平移到 C，對照兩個箭頭。':
      solved?'從 C 出發，終點落在 D。試著把兩支箭頭疊起來。':'點格點或拖曳決定終點 D，讓新箭頭與藍箭頭相等。'}</p>
    <svg viewBox="0 0 420 334" role="img" aria-label={'藍箭頭 A'+pair(a)+' 到 B'+pair(b)+'。'+(!comparing?'':explore?
      '綠箭頭從 '+pair(s.offset)+' 到 '+pair(finish):'起點 C'+pair(c)+(d?'，終點 D'+pair(d):'，尚未選擇終點'))}
      tabIndex={locked?undefined:0} onKeyDown={keyMove} onPointerDown={down}
      onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(plus(readPoint(e),drag.current.shift));}}
      onLostPointerCapture={()=>{drag.current=null;}} className={locked?'':'vi-touch'}>
      <Grid/>
      <g opacity={overlaid&&!active ? .23 : 1}>
        <g className={active==='direction'?'vi-reveal':''}>
          {active&&active!=='start'&&active!=='end'&&<path d="M77 183L191 107" stroke="#c8c7fc" strokeWidth="16" strokeLinecap="round"/>}
          <Arrow start={px(a)} end={px(b)} color={indigo}/>
        </g>
        {(active==='start'||active==='end')&&<circle transform={matrix(active==='start'?a:b)} r="13" fill="none" stroke={indigo} strokeWidth="2.5"/>}
        {active==='size'&&<g transform="translate(77 183) rotate(-33.69)" fill={indigo}>
          <path d="M0 -12v-10m0 5H137m0 5v-10" stroke={indigo} strokeWidth="2"/>
          <text x="68" y="-24" fontSize="17" textAnchor="middle">長度</text>
        </g>}
        <Tag p={a} name="A" color={indigo}/><Tag p={b} name="B" color={indigo} above/>
        {!comparing&&<g fill="transparent">
          <path {...link('arrow')} d="M77 183L191 107" stroke="transparent" strokeWidth="28"/>
          <circle {...link('start')} transform={matrix(a)} r="25"/>
          <circle {...link('end')} transform={matrix(b)} r="25"/>
        </g>}
      </g>
      {comparing&&<>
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
      </>}
    </svg>
    {!comparing?<button className="c3-next" onClick={startCompare}>平移一支相等的箭頭<ArrowRight size={17}/></button>:<>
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
    </>}
  </figure>;
}

function endpointHint(d:Point){
  const step=components(transfer);
  const v=displacement(startC,d);
  if(equal(d,step))return '你把位移當成了終點坐標。這段位移要從 C 出發，從原點出發會走到別處。';
  if(equal(v,[0,0]))return '目前還停在 C。由 A 到 B 的兩個分量都不為 0。';
  if(equal(plus(v,step),[0,0]))return '現在畫成了回程的方向。請看從 A 到 B 的走法。';
  if(v[0]===step[0])return '水平分量對了。保留這個橫坐標，再從 C 的高度算要往上幾格。';
  if(v[1]===step[1])return '鉛直分量對了。保留這個高度，檢查第一個分量的正負。';
  return '你畫出的位移是 '+pair(v)+'。請與上面的兩個分量逐一比對。';
}

export function Endpoint({state:s,teacher,tone,update}:PlaneProps){
  const [checked,setChecked]=useState(false);
  const done=teacher||s.placed;
  const d=teacher?endD:s.endpoint;
  const point=d??startC;
  const move=([x,y]:Point)=>{
    if(done)return;
    setChecked(false);
    update({endpoint:[Math.min(5,Math.max(-4,Math.round(x))),Math.min(5,Math.max(-3,Math.round(y)))]});
  };
  const atStart=!!d&&equal(d,startC);
  return <div className="vi-endpoint" data-panel="endpoint">
    <p className="book-prose">沿著淡藍色箭頭的方向走一樣遠，從 C 出發會到哪裡？</p>
    <p className="vi-instruction">{done?'從 C 向左 3 格、向上 4 格。':'點格點或拖曳放置 D，每格 1 單位。'}</p>
    <svg viewBox="0 -38 420 372" role="img" tabIndex={done?undefined:0} className={done?'':'vi-touch'}
      aria-label={'藍箭頭從 A (4, 1) 到 B (1, 5)。起點 C '+pair(startC)+(d?'，終點 D '+pair(d):'，尚未選擇終點 D')} aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      onKeyDown={e=>{
        if(done||!steps[e.key])return;
        e.preventDefault();move(plus(point,steps[e.key]));
      }} onPointerDown={e=>{
        if(done||!e.isPrimary||e.button!==0)return;
        e.currentTarget.setPointerCapture(e.pointerId);move(readPoint(e));
      }} onPointerMove={e=>{
        if(e.currentTarget.hasPointerCapture(e.pointerId))move(readPoint(e));
      }}>
      <Grid extra/>
      <g opacity=".65">
        <Arrow start={px([4,1])} end={px([1,5])} color={indigo}/>
        <Tag p={[4,1]} name="A" color={indigo}/>
        <Tag p={[1,5]} name="B" color={indigo} above/>
      </g>
      {done&&<g className="vi-translate">
        <Arrow start={px(startC)} end={px(endD)} color={indigo} wide/>
      </g>}
      {d&&!atStart&&<Arrow start={px(startC)} end={px(d)} color={green}/>}
      <circle transform={matrix(startC)} r="5" fill="white" stroke={green} strokeWidth="3"/>
      <Tag p={startC} name={atStart?'C,D':'C'} color={green}/>
      {d&&!atStart&&<Tag p={d} name="D" color={green} above={!equal(d,[1,5])}/>}
      {d&&!done&&<circle transform={matrix(d)} r="12" fill={green} fillOpacity=".12" stroke={green} strokeDasharray="3 3"/>}
    </svg>
    <div className="vi-readout" aria-live="polite">C {pair(startC)}　→　D {d?pair(d):'（　,　）'}</div>
    {checked&&!done&&d&&<p role="status" className="vi-feedback">{endpointHint(d)}</p>}
    <div className="vi-actions vi-confirm">{done?<strong className="vi-ok" role="status">✓ 終點正確</strong>:
      <button type="button" className="c3-next" disabled={!d} onClick={()=>{
      if(!d)return;
      const ok=equal(d,endD);
      setChecked(true);tone(ok);if(ok)update({placed:true});
    }}>核對終點</button>}</div>
  </div>;
}
