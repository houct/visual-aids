import {useRef,type PointerEvent} from 'react';
import {plus,type XY} from '../plane/view';
import {create,type Item} from './model';
import {template} from './work';

export type Kit='arrows'|'grid';
export function starter(kind:Kit,origin:XY=[0,0]):Item[]{
  if(kind==='grid')return template('oblique-grid').map(o=>({...o,origin:plus(o.origin,origin)}));
  const u=create('vector',[],origin,plus(origin,[3,1]));
  return [u,create('vector',[u],origin,plus(origin,[-1,2]))];
}

type Props={
  preview:(kind?:Kit,at?:XY)=>void;
  place:(kind:Kit,at?:XY)=>void;
};
export function Starter({preview,place}:Props){
  const drag=useRef<{key:number;from:XY;active:boolean}>();
  const skipClick=useRef(false);
  function stop(){
    drag.current=undefined;preview();
  }
  function tile(kind:Kit,text:string){
    const position=(e:PointerEvent)=>[e.clientX,e.clientY] as XY;
    return <button className={'vl-kit kit-'+kind} aria-label={text} key={kind}
      onPointerDown={e=>{
        if(e.button!==0||!e.isPrimary||drag.current)return;
        e.currentTarget.setPointerCapture(e.pointerId);
        skipClick.current=false;
        drag.current={key:e.pointerId,from:position(e),active:false};
      }}
      onPointerMove={e=>{
        const a=drag.current;
        if(!a||a.key!==e.pointerId)return;
        if(!a.active&&Math.hypot(e.clientX-a.from[0],e.clientY-a.from[1])<8)return;
        a.active=true;preview(kind,position(e));
      }}
      onPointerUp={e=>{
        const a=drag.current;
        if(!a||a.key!==e.pointerId)return;
        if(a.active){skipClick.current=true;place(kind,position(e))}
        stop();
      }}
      onPointerCancel={stop} onLostPointerCapture={e=>{if(e.pointerId===drag.current?.key)stop()}}
      onClick={e=>{if(!skipClick.current||e.detail===0)place(kind);skipClick.current=false}}>
      <svg viewBox="0 0 64 44" aria-hidden="true" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        {kind==='grid'?<>
          <path d="M1 7H64M1 21H64M1 35H64M0 41L20 1M16 41L36 1M32 41L52 1M48 41L64 9" stroke="#178879" opacity=".32" strokeWidth="1.4"/>
          <path d="M12 35H42M36 30L42 35L36 40" stroke="#4751cf"/>
          <path d="M12 35L25 9M17 12L25 9L27 17" stroke="#008477"/>
          <circle cx="49" cy="10" r="5" fill="#c14380"/>
        </>:<>
          <path d="M20 35L56 20M47 16L56 20L52 29" stroke="#4751cf"/>
          <path d="M20 35L9 7M6 16L9 7L18 11" stroke="#008477"/>
          <circle cx="20" cy="35" r="4" fill="white" stroke="#4751cf"/>
        </>}
      </svg>
      <span>{text}</span>
    </button>;
  }
  return <div className="vl-start vl-float">
    <p>在格子上畫箭頭，或點選、拖入下方教具</p>
    <div>{tile('arrows','拿兩支箭頭試試')}{tile('grid','打開斜格紙')}</div>
  </div>;
}
