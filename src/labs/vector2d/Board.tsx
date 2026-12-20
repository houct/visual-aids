import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { Axis3d, Crosshair, Grid2X2, Magnet, Maximize, Minus, Plus, Scan, X } from 'lucide-react';
import { baseUnit, distance, fit, home, minus, pair, plus, reframe, screen, snap, world, type Frame, type Snap, type View, type XY } from '../plane/view';
import {Starter,starter,type Kit} from './Starter';
import {ContextTray} from './ContextTray';
import { Grid } from '../plane/Grid';
import {Lattice,spacing,type Scene} from './Lattice';
import {dragCoefficients} from './combination';
import { Arrow, Glyph, Guide } from './Glyph';
import { readView, writeView } from './session';
import { create, end, hits, move, visiblePoints, type Handle, type Item, type Tool } from './model';

type Props={
  scene?:Scene; start?:(items:Item[],placed:boolean)=>void;reveal?:()=>void;
  shown:Item[]; pick?:(id:string)=>void; overlay?:React.ReactNode; pairIds:string[]; camera?:View;
  items:Item[]; selected?:string; tool:Tool; mode:Snap; setMode:(m:Snap)=>void;
  select:(id?:string)=>void; commit:(o:Item)=>void; preview:(o?:Item)=>void;
  reset:number; fitRequest:number; hint:boolean; dismiss:()=>void;
};
type Action =
  | {type:'move';obj:Item;handle:Handle;start:XY;offset:XY;cycle:string;choices:Item[];threshold:number}
  | {type:'draw';anchor:XY;start:XY;second:boolean}
  | {type:'pan';frame:Frame;start:XY}
  | {type:'pinch';frame:Frame;mid:XY;span:number}
  | {type:'pick';choices:Item[];start:XY}
  | {type:'ignore'};
const midpoint=([a,b]:XY[]):XY=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const toolHints={
  point:'點選畫布放置一個點',
  vector:'拖曳畫向量，或依序點選起點和終點',
  pan:'拖曳平移畫布，雙指或滾輪縮放',
  select:'選取物件編輯，拖曳空白處平移畫布',
};
const centerOf=([w,h]:XY):XY=>[w/2,h/2];
function fitBoard(items:Item[],[w,h]:XY,experiment:boolean){
  // Reserve space for the floating experiment controls on wide screens.
  const reserve=experiment&&w>=1080?352:0;
  const next=fit(visiblePoints(items),[w-reserve,h]);
  if(reserve)next.center[0]+=reserve/(2*next.unit);
  return next;
}
export function Board({scene,start,reveal,shown,pick,overlay,pairIds,camera,items,selected,tool,mode,setMode,select,commit,preview,reset,fitRequest,hint,dismiss}:Props){
  const svg=useRef<SVGSVGElement>(null);
  const [size,setSize]=useState<XY>([0,0]);
  const [view,setView]=useState<View|undefined>(()=>scene?.trial?undefined:readView());
  useLayoutEffect(()=>{if(!scene?.trial)writeView(view)},[view,scene?.trial]);
  const [axes,setAxes]=useState(true), [grid,setGrid]=useState(!scene), [components,setComponents]=useState(false);
  const [cursor,setCursor]=useState<XY>();
  const [anchor,setAnchor]=useState<XY>();
  const [moving,setMoving]=useState<Item>();
  const [ghost,setGhost]=useState<Item[]>([]);
  const [choices,setChoices]=useState<Item[]>([]);
  const [preferred,prefer]=useState<string>();
  const [navigating,navigate]=useState(false);
  const committed=items.find(o=>o.id===selected);
  const fingers=useRef(new Map<number,XY>());
  const action=useRef<Action>();
  const points=visiblePoints(items);
  const frame:Frame={...(view??home(size)),size};
  const active=shown.find(o=>o.id===selected);
  const drawing=tool==='point'||tool==='vector';
  const [w,h]=size;
  const outside=points.length>0&&points.every(point=>{
    const [x,y]=screen(point,frame);
    return x<0||x>w||y<0||y>h;
  });
  const lastFit=useRef(scene&&(fitRequest||scene.trial)?-1:fitRequest);
  const manual=useRef(!!view);
  const previousSize=useRef(size);
  const [hover,setHover]=useState<string>();

  useLayoutEffect(()=>{
    const el=svg.current!;
    const observer=new ResizeObserver(([r])=>setSize([r.contentRect.width,r.contentRect.height]));
    observer.observe(el);
    function wheel(e:WheelEvent){
      e.preventDefault();
      if(action.current) return;
      manual.current=true;
      const rect=el.getBoundingClientRect(), dims:XY=[rect.width,rect.height];
      const p:XY=[e.clientX-rect.left,e.clientY-rect.top];
      const factor=Math.exp(-Math.max(-1,Math.min(1,e.deltaY*(e.deltaMode?0.05:0.002))));
      setView(v=>reframe({...(v??home(dims)),size:dims},p,p,factor));
      setCursor(undefined);
    }
    el.addEventListener('wheel',wheel,{passive:false});
    return ()=>{observer.disconnect();el.removeEventListener('wheel',wheel)};
  },[]);
  useLayoutEffect(()=>{
    const [lastW,lastH]=previousSize.current;
    const resized=lastW>0&&lastH>0&&(w!==lastW||h!==lastH);
    previousSize.current=size;
    if(lastFit.current!==fitRequest){
      lastFit.current=fitRequest;
      // The mobile sheet may have just closed, before ResizeObserver has fired.
      const {width,height}=svg.current!.getBoundingClientRect();
      manual.current=!!camera;
      setView(camera??fitBoard(items,[width,height],!!scene));
    }else if(scene&&resized&&!manual.current&&!action.current&&w&&h){
      setView(fitBoard(items,size,true));
    }
  },[fitRequest,items,size]);

  function cancel(){
    action.current=undefined;
    fingers.current.clear();
    setChoices([]);prefer(undefined);navigate(false);setGhost([]);setHover(undefined);
    setAnchor(undefined); setCursor(undefined); setMoving(undefined); preview();
  }
  useEffect(()=>{
    cancel();
    window.addEventListener('blur',cancel);
    return ()=>window.removeEventListener('blur',cancel);
  },[reset,tool,items]);
  function location(e:PointerEvent<SVGSVGElement>):XY{
    const rect=e.currentTarget.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function snapped(p:XY){return snap(world(p,frame),mode,frame.unit,points)}
  function kitAt(kind:Kit,at:XY){
    const svgEl=svg.current!;
    if(document.elementFromPoint(...at)?.closest('.vl-plane')!==svgEl)return [];
    const rect=svgEl.getBoundingClientRect();
    const xy=snapped([at[0]-rect.left,at[1]-rect.top]);
    if(xy.some(n=>Math.abs(n)>999990))return [];
    return starter(kind,xy);
  }
  function chooseOverlap(o:Item){
    setChoices([]);
    if(pick)pick(o.id);
    else{prefer(o.id);select(o.id)}
  }
  function down(e:PointerEvent<SVGSVGElement>){
    if(e.button!==0 && e.button!==1) return;
    const p=location(e), el=e.currentTarget, touch=e.pointerType!=='mouse';
    el.focus({preventScroll:true});setChoices([]);prefer(undefined);
    el.setPointerCapture(e.pointerId);
    const contacts=fingers.current;
    contacts.set(e.pointerId,p);
    if(contacts.size>1){
      const pts=Array.from(contacts.values());
      navigate(true);
      action.current={type:'pinch',frame,mid:midpoint(pts),span:Math.max(1,distance(pts[0],pts[1]))};
      setAnchor(undefined);setCursor(undefined);setMoving(undefined);preview();
      return;
    }
    if(e.button===1||tool==='pan'||scene?.trial){
      action.current={type:'pan',start:p,frame};
    }else if(drawing){
      const a=anchor??snapped(p);
      action.current={type:'draw',anchor:a,start:p,second:!!anchor};
      if(tool==='vector') setAnchor(a);
      setCursor(snapped(p));
    }else{
      const found=hits(items,p,frame,touch,selected).filter(h=>!scene||h.o.id!==selected||(!scene.answer&&h.handle==='head'));
      // When the two tips coincide, keep the result draggable in trial-and-error mode.
      if(scene&&!scene.answer)found.sort((a,b)=>Number(a.o.id===scene.mix.target)-Number(b.o.id===scene.mix.target));
      if(!found.length){
        action.current={type:'pan',start:p,frame};return;
      }
      const {o,handle}=found.find(h=>h.o.id===preferred)??found[0];
      const choices=found.map(h=>h.o);
      if(pick){action.current={type:'pick',choices,start:p};return}
      const base=handle==='head'?end(o):o.origin;
      // Preserve the grab offset on the shaft; at an endpoint snap under the pointer.
      const offset=handle==='body' && o.kind==='vector'?minus(base,world(p,frame)):[0,0] as XY;
      const stack=hits(items,p,frame,touch);
      const index=stack.findIndex(hit=>hit.o.id===selected);
      const cycle=index<0?o.id:stack[(index+1)%stack.length].o.id;
      action.current={type:'move',start:p,obj:o,handle,offset,cycle,choices,threshold:touch?7:3};
      select(o.id);
    }
  }
  function moved(a:Extract<Action,{type:'move'}>,p:XY) {
    const candidates=mode==='point'?visiblePoints(items.filter(o=>o.id!==a.obj.id)):[];
    if(a.handle==='head')candidates.push(a.obj.origin);
    const target=snap(plus(world(p,frame),a.offset),mode,frame.unit,candidates);
    if(scene&&a.obj.id===selected&&a.obj.rule?.mix&&!a.obj.locked){
      const mix=dragCoefficients(a.obj.rule.mix,scene.u,scene.v,minus(target,a.obj.origin));
      return {...a.obj,rule:{...a.obj.rule,mix}};
    }
    return move(a.obj,a.handle,target);
  }
  function drag(e:PointerEvent<SVGSVGElement>){
    const p=location(e), a=action.current, contacts=fingers.current;
    if(!a){
      if(e.pointerType!=='mouse')return;
      setHover(tool==='select'&&!scene?.trial?hits(items,p,frame,false)[0]?.o.id:undefined);
      setCursor(drawing?snapped(p):world(p,frame));
      return;
    }
    if(!contacts.has(e.pointerId))return;
    contacts.set(e.pointerId,p);
    if(a.type==='pinch'){
      manual.current=true;
      const pts=Array.from(contacts.values());
      setView(reframe(a.frame,a.mid,midpoint(pts),distance(pts[0],pts[1])/a.span));
    }else if(a.type==='pan'){
      if(distance(a.start,p)>3){manual.current=true;navigate(true)}
      setView(reframe(a.frame,a.start,p));setCursor(undefined);
    }else if(a.type==='draw'){
      setCursor(snapped(p));
    }else if(a.type==='move' && distance(a.start,p)>a.threshold){
      const obj=moved(a,p);
      setMoving(obj);preview(obj);setCursor(a.handle==='head'?end(obj):obj.origin);
    }
  }
  function up(e:PointerEvent<SVGSVGElement>){
    const contacts=fingers.current, a=action.current;
    if(!contacts.delete(e.pointerId) || !a) return;
    action.current=contacts.size?{type:'ignore'}:undefined;
    const p=location(e);
    if(!contacts.size)navigate(false);
    if(a.type==='pinch'||a.type==='ignore')return;
    const tap=distance(a.start,p)<=(a.type==='move'?a.threshold:e.pointerType==='mouse'?3:7);
    if(a.type==='pick'){
      if(tap&&a.choices.length>1)setChoices(a.choices);
      else if(tap)pick?.(a.choices[0].id);
    }else if(a.type==='pan'){
      if(tap&&tool==='select'&&!pick) select();
    }else if(a.type==='move'){
      setMoving(undefined);preview();setCursor(undefined);
      if(tap){
        select(a.cycle);
        if(a.choices.length>1)setChoices(a.choices);
      }
      else {
        const obj=moved(a,p);
        if(obj!==a.obj)commit(obj);
      }
    }else if(tool==='point'||tool==='vector'){
      if(tool==='vector'&&!a.second&&tap){setCursor(undefined);return}
      const tip=snapped(p);
      setAnchor(undefined);setCursor(undefined);
      commit(create(tool,items,tool==='point'?tip:a.anchor,tip));
    }
  }
  function zoom(factor:number){
    manual.current=true;
    const c=centerOf(size);
    setView(reframe(frame,c,c,factor));
  }
  function showAll(){
    manual.current=false;
    setView(fitBoard(shown,size,!!scene));
  }
  const msg=anchor?'選擇終點，再點起點可建立零向量':
    tool==='select'&&active ? active.locked?'物件已鎖定，可在物件清單解鎖':
    active.rule?'這個結果會跟著來源改變，點「更多」查看關係':
    active.kind==='vector'?'拖箭身平移，拖尖端改變分量':'拖曳圓點改變位置':toolHints[tool];
  const focus=screen(anchor??[0,0],frame);
  const pos=cursor&&screen(cursor,frame);
  const mobileValue=active&&(active.kind==='point'?active.origin:active.delta);
  const floating=cursor&&(moving||drawing)?screen(cursor,frame):undefined;
  const dragged=moving&&shown.find(o=>o.id===moving.id);
  const marks=scene&&spacing(frame,scene.u,scene.v);
  return <section className="vl-board" data-interacting={!!moving||navigating} data-placing={!!ghost.length} aria-label="向量作圖區">
    <svg ref={svg} className="vl-plane" tabIndex={0} role="application" aria-label={scene?
      scene.trial?'挑戰畫布，可平移與縮放':'斜格畫布，可拖動箭頭或在斜格實驗中輸入分量':
      '坐標畫布，方向鍵移動，Shift 加方向鍵改變分量'}
      style={{cursor:drawing?'crosshair':moving?'grabbing':hover?'move':'grab'}}
      onPointerDown={down} onPointerMove={drag} onPointerUp={up}
      onPointerCancel={cancel} onLostPointerCapture={e=>{if(fingers.current.has(e.pointerId))cancel()}}
      onPointerLeave={()=>{if(!action.current){setCursor(undefined);setHover(undefined)}}}>
      <Grid frame={frame} grid={grid} axes={axes}/>
      {scene&&<Lattice scene={scene} frame={frame}/>}
      {!scene&&tool==='select'&&shown.filter(o=>o.kind==='vector'&&!o.rule&&!o.hidden&&!o.locked&&
        (o.id===hover||o.id===selected||o.id===preferred||items.length===2)).map(o=>{
        const [x,y]=screen(end(o),frame);
        return <circle key={o.id} cx={x} cy={y} r={o.id===hover?16:12} fill={o.color}
          fillOpacity={o.id===hover?'.19':'.09'} stroke={o.color} strokeOpacity=".34"/>;
      })}
      {moving&&committed?.id===moving.id&&moving.kind==='vector'&&!scene&&
        <g color={moving.color} opacity=".3" pointerEvents="none">
          <Arrow a={screen(committed.origin,frame)} b={screen(end(committed),frame)} dashed guide weight={2}/>
        </g>}
      {scene&&!scene.trial&&shown.filter(o=>!o.rule&&!o.hidden&&!o.locked&&active?.rule?.inputs.includes(o.id)).map(o=>{
        const [x,y]=screen(end(o),frame);
        return <circle key={o.id} cx={x} cy={y} r="12" fill={o.color} fillOpacity=".1"
          stroke={o.color} strokeOpacity=".42" strokeDasharray="3 3"/>;
      })}
      {shown.filter(o=>o.rule&&(!o.hidden)&&(o.id===selected||o.rule.op==='translate'||o.rule.inputs.includes(selected??''))).map(o=>
        <Guide item={o} key={o.id} items={shown} frame={frame}/>)}
      {shown.filter(o=>!o.hidden&&o.id!==selected).map(o=>
        <Glyph key={o.id} item={o} active={pairIds.includes(o.id)} frame={frame} components={components}/>)}
      {active&&!active.hidden&&!scene?.answer&&<Glyph item={active} active frame={frame} components={components}
        offsetLabel={!!scene?.target&&distance(end(active),scene.target)*frame.unit<30}/>}
      {ghost.length>0&&<g opacity=".65" pointerEvents="none">
        {ghost.map(o=><Glyph key={o.name} item={o} active={false} frame={frame} components={false}/>)}
      </g>}
      <g color="#4751cf" pointerEvents="none">
        {anchor && (pos?<g opacity=".68"><Arrow a={focus} b={pos}/></g>:
          <circle cx={focus[0]} cy={focus[1]} r="6" fill="white" stroke="currentColor" strokeWidth="3"/>)}
        {drawing&&pos&&<circle cx={pos[0]} cy={pos[1]} r="6" stroke="currentColor" fill="#fff" strokeWidth="2"/>}
      </g>
    </svg>
    {start&&(tool==='vector'||tool==='select')&&!anchor&&<Starter
      preview={(k,p)=>setGhost(k&&p?kitAt(k,p):[])}
      place={(k,p)=>{
        const next=p?kitAt(k,p):starter(k);
        if(next.length)start(next,!!p);
      }}/>}
    {overlay&&committed&&!outside&&<ContextTray frame={frame} items={items} active={committed}>{overlay}</ContextTray>}
    {choices.length>1&&<div className="vl-stack vl-float" role="group" aria-label="重疊物件">
      <span>{pick?'選擇來源':'選取重疊物件'}</span>
      <div>{choices.map(o=><button key={o.id} aria-label={'改選 '+o.name} style={{color:o.color}}
        onClick={()=>chooseOverlap(o)}>{o.name}</button>)}</div>
      <button aria-label="關閉重疊選取" onClick={()=>setChoices([])}><X/></button>
    </div>}
    {marks&&scene?.mix.grid&&<small className="vl-spacing">每格 Δs = {marks[0]}　Δt = {marks[1]}</small>}
    <div className="vl-options vl-float">
      {!scene?.trial&&<label title="吸附方式"><Magnet size={17}/>
        <select aria-label="吸附方式" value={mode} onChange={e=>setMode(e.target.value as Snap)}>
          <option value="1">整數吸附</option><option value="0.5">每 0.5 格</option><option value="0.1">每 0.1 格</option>
          <option value="point">吸附到點</option><option value="off">不吸附</option>
        </select>
      </label>}
      <button title="直角格線" aria-label={scene?'直角格線':'格線'} aria-pressed={grid} onClick={()=>setGrid(!grid)}><Grid2X2/></button>
      <button title="坐標軸" aria-label="坐標軸" aria-pressed={axes} onClick={()=>setAxes(!axes)}><Axis3d/></button>
      <button title="顯示分量" aria-label="顯示分量" aria-pressed={components} onClick={()=>setComponents(!components)}><Scan/></button>
    </div>
    {cursor&&(floating?<output className="vl-drag-value" style={{
      left:Math.min(w-8,Math.max(8,floating[0])),top:floating[1]>86?floating[1]-60:floating[1]+32,
      transform:'translateX('+(floating[0]<90?'0':floating[0]>w-90?'-100%':'-50%')+')'
    }}>{dragged?.kind==='vector'&&action.current?.type==='move'&&action.current.handle==='head'?
      dragged.name+' '+pair(dragged.delta):pair(cursor)}</output>
      :<output className="vl-cursor">{pair(cursor)}</output>)}
    {!scene&&!overlay&&active&&mobileValue&&!active.hidden&&!drawing&&<output className="vl-mobile-value" style={{color:active.color}}>
      {active.name} {pair(mobileValue)}
    </output>}
    {items.length>0&&!points.length&&reveal&&!drawing?
      <button className="vl-recover vl-float" onClick={reveal}>顯示被隱藏的 {items.length} 個物件</button>
    :outside&&w>0&&h>0?<button className="vl-recover vl-float" onClick={showAll}>
      <Maximize/>找回畫面外的物件
    </button>:hint && !overlay && (!start||!!anchor||tool==='point'||tool==='pan') && w>0 && h>260 && <div className="vl-hint vl-float" role="status">{msg}
      <button aria-label="關閉操作提示" onClick={dismiss}><X/></button>
    </div>}
    <div className="vl-zoom vl-float">
      <button title="縮小" aria-label="縮小" onClick={()=>zoom(.8)}><Minus/></button>
      <button title="回到原點" aria-label="回到原點" onClick={()=>{manual.current=true;setView(home(size))}}>
        <Crosshair/><span>{Math.round(100*frame.unit/baseUnit(size))||'<1'}%</span></button>
      <button title="放大" aria-label="放大" onClick={()=>zoom(1.25)}><Plus/></button>
      <button title="顯示全部" aria-label="顯示全部" onClick={showAll}><Maximize/></button>
    </div>
  </section>;
}
