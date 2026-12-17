import { useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { accepted, bankFor, rowValues, signed, solved, type Draft, type Point } from './vectorModel';

const axis=['水平','鉛直'];
export const operand=(n:number)=>n<0?'('+n+')':String(n);
export const difference=([end,start]:(number|null)[])=>
  end===null||start===null?null:end-start;

type Props={
  terms:Point[];
  work:Draft;
  setWork:(draft:Draft)=>void;
  tone:(ok:boolean)=>void;
  names:string;
};

export function Differences({terms,work,setWork,tone,names}:Props){
  const root=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;y:number;moved:boolean}|null>(null);
  const [ghost,setGhost]=useState<{x:number;y:number;n:number;over:number}|null>(null);
  const [focus,setFocus]=useState<number|null>(null);
  const flat=work.cards.flat();
  const next=focus??flat.indexOf(null);
  const bank=bankFor(terms);
  const locked=(i:number)=>accepted(work,terms,i);

  function put(slot:number,card:number|null){
    const i=Math.floor(slot/2);
    if(slot<0||locked(i)||(card!==null&&flat.includes(card)))return;
    const cards=work.cards.map((row,k)=>k===i?row.map((v,j)=>j===slot%2?card:v):row);
    setWork({cards,checked:work.checked.map((flag,k)=>k===i?false:flag)});
    setFocus(null);
  }

  function dropSlot(e:PointerEvent){
    const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-slot]');
    return slot&&root.current?.contains(slot)?Number(slot.dataset.slot):-1;
  }
  function move(e:PointerEvent<HTMLButtonElement>,n:number){
    const state=drag.current;
    if(!state||!e.currentTarget.hasPointerCapture(e.pointerId))return;
    if(!state.moved&&Math.hypot(e.clientX-state.x,e.clientY-state.y)<6)return;
    state.moved=true;
    setGhost({x:e.clientX,y:e.clientY,n,over:dropSlot(e)});
  }
  function hint(i:number){
    const [start,end]=terms[i];
    const [u,v]=rowValues(work,terms,i);
    if(u===start&&v===end){
      if(terms.length===1)return '從 1 走到 5 是向上走。你的箭頭向下，看看減號兩邊的順序。';
      return '方向反了。從 '+names[0]+' 走到 '+names[1]+'，哪一點的坐標應該放在減號前面？';
    }
    return (i?'鉛直分量只用兩點的縱坐標。':'水平分量只用兩點的橫坐標。')+'請再看一遍坐標的順序。';
  }
  return <div ref={root} className="vi-builder">
    <div className="vi-bank" aria-label="可用的坐標" role="group">
      {bank.map((n,j)=>{
        return <button key={j} type="button" disabled={flat.includes(j)}
          onPointerDown={e=>{
            if(!e.isPrimary||e.button!==0)return;
            drag.current={x:e.clientX,y:e.clientY,moved:false};
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={e=>move(e,n)}
          onPointerUp={e=>{
            if(!e.isPrimary)return;
            if(drag.current?.moved)put(dropSlot(e),j);
            setGhost(null);
          }}
          onLostPointerCapture={()=>setGhost(null)}
          onClick={e=>{if(!e.detail||!drag.current?.moved)put(next,j);}}>
          {signed(n)}
        </button>;
      })}
    </div>
    {ghost&&createPortal(<span aria-hidden className="vi-ghost" style={{left:ghost.x,top:ghost.y}}>{signed(ghost.n)}</span>,document.body)}
    {terms.map((_,i)=>{
      const row=rowValues(work,terms,i);
      const label=axis[terms.length===1?1:i];
      const value=difference(row);
      return <div className="vi-sum" role="group" aria-label={label+'列式'} key={i}>
        <div className="vi-expression">
          {terms.length>1&&<strong>{label}</strong>}
          {row.map((n,j)=>{
            const slot=i*2+j;
            return <span className="vi-term" key={j}>{j===1&&'−'}
              <button type="button" className="vi-slot"
                data-slot={slot} disabled={locked(i)} data-active={(ghost?ghost.over:next)===slot}
                aria-label={label+'第'+(j+1)+'格'+(n===null?'空格':' '+signed(n)+(locked(i)?'，正確':'，點選取回'))}
                onClick={()=>n===null?setFocus(slot):put(slot,null)}>
                {n===null?'':j===1&&n<0?'('+signed(n)+')':signed(n)}
              </button>
            </span>;
          })}
          <span aria-live="polite">= {value===null?'？':signed(value)}</span>
          {locked(i)&&<Check className="vi-ok" aria-label="正確" size={19}/>}
        </div>
        {work.checked[i]&&!locked(i)&&<p role="status" className="vi-feedback">{hint(i)}</p>}
      </div>;
    })}
    <button className="c3-next" disabled={flat.includes(null)} onClick={()=>{
      const checked={...work,checked:terms.map(()=>true)};
      tone(solved(checked,terms));setWork(checked);
    }}>核對列式</button>
  </div>;
}
