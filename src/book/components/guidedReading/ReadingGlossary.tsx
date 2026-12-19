import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GLOSSARY, type GlossaryEntry } from '../../../data/glossary';
import { TermBody } from '../Term';
import './readingGlossary.css';

type Selection={word:string;trigger:HTMLButtonElement;pinned:boolean};
type Scope={
  word?:string;tipId:string;
  show:(word:string,trigger:HTMLButtonElement,pin:boolean)=>void;
  leave:()=>void;
};
const Context=createContext<Scope|null>(null);

export function GlossaryWord({id,children}:{id:string;children?:ReactNode}){
  const lookup=useContext(Context);
  if(!lookup||!GLOSSARY[id])return <b>{children??id}</b>;
  const open=lookup.word===id;
  return <button type="button" data-glossary={id} className="inline-pill-base rg-word"
    aria-expanded={open} aria-describedby={open?lookup.tipId:undefined}
    onPointerEnter={e=>{if(e.pointerType==='mouse')lookup.show(id,e.currentTarget,false)}}
    onPointerLeave={e=>{if(e.pointerType==='mouse')lookup.leave()}}
    onClick={e=>lookup.show(id,e.currentTarget,true)}>
    {children??id}
  </button>;
}

// One portal for the entire lesson. The reader owns focus and the audio clock.
// A diagram may replace the general formula to avoid revealing a later result.
export function ReadingGlossary({children,reading,pause,diagram,describe}:{
  children:ReactNode;reading:boolean;pause:()=>void;
  diagram?:(key:string)=>ReactNode;
  describe?:(entry:GlossaryEntry)=>GlossaryEntry;
}){
  const tipId=useId();
  const [card,setCard]=useState<Selection|null>(null);
  const [closing,setClosing]=useState(false);
  const timer=useRef(0);
  const box=useRef<HTMLDivElement>(null);
  function stay(){clearTimeout(timer.current);setClosing(false)}
  function close(){
    clearTimeout(timer.current);setClosing(true);
    timer.current=window.setTimeout(()=>setCard(null),140);
  }
  function leave(){
    clearTimeout(timer.current);
    if(card&&!card.pinned)timer.current=window.setTimeout(close,160);
  }
  function show(word:string,trigger:HTMLButtonElement,pinned:boolean){
    if(!pinned&&(!reading||card?.pinned))return;
    stay();
    if(pinned&&card?.word===word&&card.pinned){close();return}
    if(pinned){
      if(!reading)pause();
      setCard({word,trigger,pinned});
    }else{
      timer.current=window.setTimeout(()=>setCard({word,trigger,pinned}),170);
    }
  }
  useLayoutEffect(()=>{
    const dismiss=()=>{clearTimeout(timer.current);setCard(null);setClosing(false)};
    if(!reading){dismiss();return}
    const outside=(e:Event)=>{
      const node=e.target as Node;
      if(!card?.trigger.contains(node)&&!box.current?.contains(node))dismiss();
    };
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')dismiss()};
    const events=new AbortController();
    const options={signal:events.signal};
    window.addEventListener('pointerdown',outside,options);
    window.addEventListener('focusin',outside,options);
    window.addEventListener('keydown',key,options);
    window.addEventListener('scroll',dismiss,{...options,passive:true});
    window.addEventListener('resize',dismiss,options);
    return ()=>{clearTimeout(timer.current);events.abort()};
  },[reading,card]);

  useLayoutEffect(()=>{
    const el=box.current;
    if(!el||!card)return;
    const position=()=>{
      const rect=card.trigger.getBoundingClientRect();
      const dock=card.trigger.closest('.vn-root')?.querySelector('.vn-dock');
      const ceiling=Math.max(8,(document.querySelector('header')?.getBoundingClientRect().bottom??0)+5);
      const floor=Math.min(innerHeight,dock?.getBoundingClientRect().top??innerHeight)-8;
      const below=floor-rect.bottom-3,above=rect.top-ceiling-3;
      const flip=below<el.scrollHeight&&above>below;
      const room=Math.max(above,below);
      const left=Math.max(10,Math.min(innerWidth-el.offsetWidth-10,rect.left-3));
      el.dataset.placement=flip?'above':'below';
      el.style.maxHeight=Math.max(80,room)+'px';
      el.style.left=left+'px';
      el.style.top=(flip?rect.top-el.offsetHeight-3:rect.bottom+3)+'px';
      el.style.transformOrigin=Math.max(14,rect.left-left+10)+'px '+(flip?'bottom':'top');
    };
    position();
    const observer=new ResizeObserver(position);
    observer.observe(el);
    return ()=>observer.disconnect();
  },[card]);

  const entry=card&&GLOSSARY[card.word];
  return <Context.Provider value={{word:card?.word,tipId,leave,show}}>
    {children}
    {reading&&card&&entry&&createPortal(
      <div ref={box} id={tipId} key={card.word} role="tooltip" data-card={card.word}
        className={'rg-card'+(closing?' rg-close':'')} onPointerEnter={stay} onPointerLeave={leave}>
        <TermBody entry={describe?.(entry)??entry} diagram={diagram?.(card.word)}/>
      </div>,document.body)}
  </Context.Provider>;
}
