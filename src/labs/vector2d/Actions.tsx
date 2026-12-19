import {ArrowLeftRight,ArrowUpRight,CornerUpRight,Minus,MoveHorizontal,Plus,RotateCcw,X} from 'lucide-react';
import {useState} from 'react';
import {pair,format} from '../plane/view';
import {formula,value} from './operations';
import type {Item,Rule,Tool} from './model';

type Props={
  items:Item[];current?:Item; tool:Tool; partner?:Item; waiting:boolean;
  draw:()=>void; pick:()=>void; example:()=>void; make:(rule:Rule)=>void; explore:()=>void;
  save:(item:Item)=>void;preview:(item?:Item)=>void;inspect:()=>void;
};
export function Actions({items,current:o,tool,partner,waiting,draw,pick,example,make,save,preview,inspect,explore}:Props){
  const [k,setK]=useState<number>();
  if(!items.length)return <div className="vl-tray vl-float vl-start">
    <p>{tool==='point'?'在畫布上點一下，放一個點':tool==='vector'?'在畫布上拖曳，畫一支向量':'選「向量」開始畫箭頭'}</p>
    <button onClick={example}>
      <svg width="48" height="28" viewBox="0 0 48 28" fill="none" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 23 44 14m-7-3 7 3-4 7" stroke="#4751cf"/>
        <path d="M16 23 6 4m-2 8 2-8 8 3" stroke="#008477"/>
      </svg>拿兩支箭頭試試
    </button><button onClick={explore}>打開斜格紙</button></div>;
  if(!o||o.hidden||tool!=='select')return null;
  const r=o.rule;
  const count=items.filter(t=>!t.hidden&&t.kind===o.kind).length;
  const linked=partner&&partner.id!==o.id;
  const other=linked?partner:count===2?items.find(t=>t.kind===o.kind&&t.id!==o.id&&!t.hidden):undefined;
  const two=other&&other.kind===o.kind;
  const scale=r?.op==='scale'&&!r.expression&&!o.locked;
  const swap=r&&(r.op==='add'||r.op==='subtract'||r.op==='between')&&!o.locked;
  function resize(n:number){
    if(!r||!o)return;
    setK(n);preview({...o,rule:{...r,factor:n}});
  }
  function finish(){
    preview();
    if(o&&k!==undefined&&r&&k!==r.factor)save({...o,rule:{...r,factor:k}});
    setK(undefined);
  }
  return <div className="vl-tray vl-float" aria-label="圖上操作">
    {waiting?<button onClick={pick}>再點一支箭頭或一個點 <X/></button>:<>
      <div className="vl-expression">
        <b style={{color:o.color}}>{o.name}</b>
        {r&&<span> = {formula(k!==undefined?{...r,factor:k}:r,items)}</span>}
        {k===undefined&&<span>{pair(value(o))}</span>}
        {other&&<b style={{color:other.color}}>與 {other.name}</b>}
      </div>
      {scale&&!linked&&<label className="vl-on-scale">倍數 {format(k??r.factor!)}
        <input aria-label="圖上倍數" type="range" min={Math.min(-3,r.factor!)} max={Math.max(3,r.factor!)} step=".1"
          value={k??r.factor} onChange={e=>resize(Number(e.target.value))}
          onBlur={finish} onKeyUp={finish} onPointerUp={finish} onPointerCancel={()=>{setK(undefined);preview()}}/>
      </label>}
      <div className="vl-tray-buttons">
        {r?.mix&&<button className="is-main" onClick={explore}>玩斜格</button>}
        {swap&&!linked&&<button className="is-main" onClick={()=>save({...o,rule:{...r,inputs:[...r.inputs].reverse()}})}>
          <ArrowLeftRight/>換順序</button>}
        {o.kind==='vector'&&two&&<>
          <button className="is-main" onClick={()=>make({op:'add',inputs:[o.id,other.id]})}><CornerUpRight/>接起來</button>
          <button onClick={()=>make({op:'subtract',inputs:[o.id,other.id]})}><Minus/>相減</button>
          <button onClick={()=>make({op:'mix',inputs:[o.id,other.id]})}>玩斜格</button>
        </>}
        {o.kind==='point'&&two&&<button className="is-main" onClick={()=>make({op:'between',inputs:[o.id,other.id]})}>
          <ArrowUpRight/>{o.name} 到 {other.name}</button>}
        {other&&!two&&<button className="is-main" onClick={()=>make({op:'translate',inputs:o.kind==='point'?[o.id,other.id]:[other.id,o.id]})}>
          <ArrowUpRight/>從點出發</button>}
        {o.kind==='vector'&&count===1&&!linked&&<button className="is-main" onClick={draw}><Plus/>再畫一支</button>}
        {items.length>1&&(!two||count>2||items.length>count)&&<button onClick={pick}>{linked?'取消配對':'再選一個'}</button>}
        {o.kind==='vector'&&!linked&&!scale&&!swap&&<>
          <button onClick={()=>make({op:'scale',inputs:[o.id],factor:2})}><MoveHorizontal/>變長短</button>
          {!two&&<button onClick={()=>make({op:'reverse',inputs:[o.id]})}><RotateCcw/>反向</button>}
        </>}
        <button onClick={inspect}>更多</button>
      </div>
    </>}
  </div>
}
