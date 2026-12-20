import { useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import type { Links } from '../components/guidedReading/FigureReferences';
import { accepted, bankFor, components, moveCard, rowValues, signed, solved, type Draft, type Point } from './vectorModel';

const partner=(index:number)=>index%2===0?index+1:index-1;
const axis=['水平','鉛直'];
export const operand=(n:number)=>n<0?'('+n+')':String(n);
type Target=number|'bank'|null;
type Props={
  terms:Point[];
  work:Draft;
  setWork:(draft:Draft)=>void;
  tone:(ok:boolean)=>void;
  names:string;
  disabled?:boolean;
  links?:Links;
  marker?:string;
  inlineFeedback?:boolean;
  axes?:[string,string];
};

export function Differences({terms,work,setWork,tone,names,disabled=false,links,marker,inlineFeedback=false,axes}:Props){
  const root=useRef<HTMLDivElement>(null);
  const lastReturn=useRef<number|null>(null);
  const drag=useRef<{id:number;x:number;y:number;card:number;moved:boolean}|null>(null);
  const [ghost,setGhost]=useState<{x:number;y:number;card:number;over:Target}|null>(null);
  const [focus,setFocus]=useState<number|null>(null);
  const flat=work.cards.flat();
  const next=focus!==null&&flat[focus]===null?focus:flat.indexOf(null);
  const bank=bankFor(terms);
  const done=solved(work,terms);
  const locked=(i:number)=>accepted(work,terms,i);

  function place(card:number,to:Target){
    if(disabled||to===null)return;
    const draft=moveCard(work,terms,card,to==='bank'?null:to);
    if(draft===work)return;
    const source=flat.indexOf(card);
    const cells=draft.cards.flat();
    // A correction stays in the edited row even if a different row is empty.
    if(to==='bank')setFocus(lastReturn.current===partner(source)?Math.min(source,partner(source)):source);
    else if(source>=0)setFocus(cells[source]===null?source:null);
    else setFocus(cells[partner(to)]===null?partner(to):null);
    lastReturn.current=to==='bank'?source:null;
    setWork(draft);
  }

  function target(e:PointerEvent):Target{
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if(!el||!root.current?.contains(el))return null;
    const slot=el.closest<HTMLButtonElement>('[data-slot]');
    if(slot&&!slot.disabled)return Number(slot.dataset.slot);
    return el.closest('.vi-bank')?'bank':null;
  }
  function actions(card:number|null,slot?:number){
    return {
      onPointerDown(e:PointerEvent<HTMLButtonElement>){
        if(!e.isPrimary||e.button!==0)return;
        if(card===null){drag.current=null;return;}
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,card,moved:false};
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove(e:PointerEvent<HTMLButtonElement>){
        const state=drag.current;
        if(!state||state.id!==e.pointerId||!e.currentTarget.hasPointerCapture(e.pointerId))return;
        if(!state.moved&&Math.hypot(e.clientX-state.x,e.clientY-state.y)<5)return;
        state.moved=true;
        setGhost({x:e.clientX,y:e.clientY,card:state.card,over:target(e)});
      },
      onPointerUp(e:PointerEvent<HTMLButtonElement>){
        const state=drag.current;
        if(!state||state.id!==e.pointerId)return;
        if(state.moved)place(state.card,target(e));
        setGhost(null);
      },
      onLostPointerCapture(){setGhost(null);},
      onPointerCancel(){drag.current=null;setGhost(null);},
      onClick(e:{detail:number}){
        // Pointer capture may generate a click on the source after drop.
        if(e.detail&&drag.current?.moved)return;
        if(card===null&&slot!==undefined){lastReturn.current=null;setFocus(slot);}
        else if(card!==null)place(card,slot===undefined?next:'bank');
      },
    };
  }
  function hint(i:number){
    const [start,end]=terms[i];
    const [u,v]=rowValues(work,terms,i);
    if(u===start&&v===end)return '方向反了。從 '+names[0]+' 走到 '+names[1]+'，哪一點的坐標應該放在減號前面？';
    return i?'鉛直分量要用兩點的縱坐標。':'水平分量要用兩點的橫坐標。';
  }
  const mistakes=terms.map((_,i)=>work.checked[i]&&!locked(i)?hint(i):'').filter(Boolean);
  return <div ref={root} className="vi-builder">
    <div className="vi-bank" data-over={ghost?.over==='bank'} aria-label="可用的坐標" role="group">
      {bank.map((n,j)=><button key={j} type="button" disabled={disabled||flat.includes(j)}
        {...actions(j)}>{signed(n)}</button>)}
    </div>
    {ghost&&createPortal(<span aria-hidden className="vi-ghost" style={{left:ghost.x,top:ghost.y}}>
      {signed(bank[ghost.card])}
    </span>,document.body)}
    {terms.map((_,i)=>{
      const row=rowValues(work,terms,i);
      const [end,start]=row;
      const value=end===null||start===null?'？':signed(end-start);
      const cell=(j:number)=>{
        const slot=i*2+j,n=row[j];
        return <button type="button" className="vi-slot" disabled={disabled||locked(i)}
          data-slot={slot} data-active={(ghost?ghost.over:next)===slot}
          data-over={ghost?.over===slot} {...actions(flat[slot],slot)}
          aria-label={axis[i]+'第'+(j+1)+'格'+(n===null?'空格':' '+signed(n)+(locked(i)?'，正確':'，點選取回'))}>
          {n===null?'':j===1&&n<0?'('+signed(n)+')':signed(n)}
        </button>;
      };
      const ref=axes?.[i]??(i?'pqY':'pqX');
      return <div className="vi-expression" role="group" aria-label={axis[i]+'列式'} key={i} data-emphasis={marker===ref}>
        {links?<button {...links.link(ref)}>{axis[i]}</button>:<strong>{axis[i]}</strong>}{cell(0)}<span>−</span>{cell(1)}<span>＝</span>
        <output aria-live="polite">{value}</output>
        {locked(i)&&<Check className="vi-ok" aria-label="正確" size={17}/>}
      </div>;
    })}
    <div className="vi-confirm">
      {done?<p className="c3-solution" role="status">
        <Tex math={'\\overrightharpoon{'+names+'}=('+components(terms).join(',')+')'}/>
      </p>:<button className="c3-next" disabled={disabled||flat.includes(null)} onClick={()=>{
        const checked={...work,checked:terms.map(()=>true)};
        tone(solved(checked,terms));setWork(checked);
      }}>核對列式</button>}
    </div>
    {!inlineFeedback&&mistakes.length>0&&<p role="status" className="vi-feedback">{[...new Set(mistakes)].join('')}</p>}
  </div>;
}
