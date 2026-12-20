import {ArrowLeftRight,ArrowUpRight,Grid2X2,CornerUpRight,Minus,MoveHorizontal,Plus,RotateCcw,X} from 'lucide-react';
import {useState} from 'react';
import {pair,format} from '../plane/view';
import {formula,value} from './operations';
import type {Item,Rule,Tool} from './model';

type Props={
  items:Item[];current?:Item; tool:Tool; partner?:Item; waiting:boolean;
  draw:()=>void; pick:()=>void; make:(rule:Rule)=>void; explore:()=>void;
  save:(item:Item)=>void;preview:(item?:Item)=>void;inspect:()=>void;
};
export function Actions({items,current:o,tool,partner,waiting,draw,pick,make,save,preview,inspect,explore}:Props){
  const [k,setK]=useState<number>();
  if(!o||o.hidden||tool!=='select')return null;
  const r=o.rule;
  const count=items.filter(t=>!t.hidden&&t.kind===o.kind).length;
  const linked=partner&&partner.id!==o.id;
  const other=linked?partner:count===2?items.find(t=>t.kind===o.kind&&t.id!==o.id&&!t.hidden):undefined;
  const two=other&&other.kind===o.kind;
  const scale=r?.op==='scale'&&!r.expression&&!o.locked;
  const extra=items.length>1&&(!two||count>2||items.length>count);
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
  return <div className="vl-tray vl-float" role="group" aria-label="圖上操作">
    {waiting?<button onClick={pick}>再點一支箭頭或一個點 <X/></button>:<>
      <div className="vl-expression">
        <b style={{color:o.color}}>{o.name}</b>
        {r&&<span> = {formula(k!==undefined?{...r,factor:k}:r,items)}</span>}
        {k===undefined&&<span>{pair(value(o))}</span>}
        {other&&<><span className="vl-other">與</span><b style={{color:other.color}}>{other.name}</b></>}
      </div>
      {scale&&!linked&&<label className="vl-on-scale">倍數 {format(k??r.factor!)}
        <input aria-label="圖上倍數" type="range" min={Math.min(-3,r.factor!)} max={Math.max(3,r.factor!)} step=".1"
          value={k??r.factor} onChange={e=>resize(Number(e.target.value))}
          onBlur={finish} onKeyUp={finish} onPointerUp={finish} onPointerCancel={()=>{setK(undefined);preview()}}/>
      </label>}
      <div className="vl-tray-buttons">
        {r?.mix&&!linked&&<button className="is-main" onClick={explore}><Grid2X2/>玩斜格</button>}
        {swap&&!linked&&<button className="is-main" onClick={()=>save({...o,rule:{...r,inputs:[...r.inputs].reverse()}})}>
          <ArrowLeftRight/>換順序</button>}
        {o.kind==='vector'&&two&&<>
          <button className="is-main" onClick={()=>make({op:'add',inputs:[o.id,other.id]})}><CornerUpRight/>接起來</button>
          <button onClick={()=>make({op:'subtract',inputs:[o.id,other.id]})}><Minus/>相減</button>
          <button className="vl-mix" onClick={()=>make({op:'mix',inputs:[o.id,other.id]})}><Grid2X2/>玩斜格</button>
        </>}
        {o.kind==='point'&&two&&<button className="is-main" onClick={()=>make({op:'between',inputs:[o.id,other.id]})}>
          <ArrowUpRight/>{o.name} 到 {other.name}</button>}
        {other&&!two&&<button className="is-main" onClick={()=>make({op:'translate',inputs:o.kind==='point'?[o.id,other.id]:[other.id,o.id]})}>
          <ArrowUpRight/>從點出發</button>}
        {o.kind==='vector'&&count===1&&!linked&&<button className="is-main" onClick={draw}><Plus/>再畫一支</button>}
        {extra&&<button onClick={pick}>{linked?'取消配對':'再選一個'}</button>}
        {o.kind==='vector'&&!linked&&!scale&&!swap&&!r?.mix&&<>
          <button onClick={()=>make({op:'scale',inputs:[o.id],factor:2})}><MoveHorizontal/>變長短</button>
          {!two&&<button onClick={()=>make({op:'reverse',inputs:[o.id]})}><RotateCcw/>反向</button>}
        </>}
        <button onClick={inspect}>更多</button>
      </div>
    </>}
  </div>
}
