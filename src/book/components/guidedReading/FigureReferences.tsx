import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { glide } from './focus';

export type ReferenceLayout={
  panels:string;
  frame?:string;
  preferredText?:string;
  question?:Record<string,string>;
};
export type Links={active:string;link:(id:string)=>{
  'data-link':string;'data-lit':boolean;
  onPointerEnter:React.PointerEventHandler;onPointerMove:React.PointerEventHandler;onPointerLeave:()=>void;
  onFocus:React.FocusEventHandler;onBlur:()=>void;onClick:React.MouseEventHandler;onKeyDown:React.KeyboardEventHandler;
}};

export const ReferenceContext=createContext<Links|null>(null);
export function FigureRef({id,label,children}:{id:string;label?:string;children:ReactNode}){
  const links=useLessonLinks();
  return <button type="button" {...links.link(id)} aria-label={label}>{children}</button>;
}

export function useLessonLinks(){
  const links=useContext(ReferenceContext);
  if(!links)throw new Error('Figure references require a guided lesson');
  return links;
}

const visible=(el:Element)=>el.getBoundingClientRect().height>0;

// Follow the same key in either direction. Drawings and their readouts
// lead back to the book, even when another SVG comes earlier in the section.
function counterpart(source:Element,id:string,{panels,preferredText}:ReferenceLayout,previous?:Element){
  const root=source.closest('.vn-root');
  if(!root)return;
  const key='[data-link="'+CSS.escape(id)+'"]';
  if(!(source instanceof SVGElement)&&!source.closest(panels)){
    return root.querySelector('svg[data-refs~="'+CSS.escape(id)+'"]')??root.querySelector('svg '+key)?.closest('svg');
  }
  if(previous?.isConnected&&previous instanceof HTMLButtonElement&&
    !previous.closest(panels)&&previous.matches(key)&&visible(previous))return previous;
  const words=Array.from(root.querySelectorAll('button'+key))
    .filter(el=>!el.closest(panels)&&visible(el));
  return (preferredText&&words.find(el=>el.closest(preferredText)))??words.find(el=>el.closest('p.book-prose'))??words[0];
}

function reveal(source:Element,target:Element,layout:ReferenceLayout,finish:()=>void){
  const top=64;
  const dock=source.closest('.vn-root')?.querySelector('.vn-dock');
  const bottom=Math.min(innerHeight,dock?.getBoundingClientRect().top??innerHeight)-14;
  // Include any nearby controls needed to answer the question.
  const selector=layout.question?.[source.getAttribute('data-link')??''];
  const question=selector&&target.closest(selector)?.getBoundingClientRect();
  const box=question&&question.height<=bottom-top
    ?question:target.getBoundingClientRect();
  if(box.top>=top&&box.bottom<=bottom){finish();return}
  // If the two ends do not fit, include the surrounding sentence or the
  // figure's own labels, so the new view still makes sense on a phone.
  const word=source.getBoundingClientRect();
  const frame=target.closest(layout.frame??'p.book-prose,figure')?.getBoundingClientRect();
  const fits=Math.max(word.bottom,box.bottom)-Math.min(word.top,box.top)<=bottom-top;
  const area=!fits&&frame&&frame.height<=bottom-top?frame:box;
  const delta=area.top<top?area.top-top:area.bottom-bottom;
  return glide(delta,finish,finish,Math.min(1650,400+Math.abs(delta)*1.15));
}

export function useReferences(layout:ReferenceLayout,enabled:boolean,pause?:()=>void):Links{
  const [hover,setHover]=useState('');
  const [pin,setPin]=useState<Element|null>(null);
  const cancel=useRef<(()=>void)|undefined>(undefined);
  const active=enabled?(hover||pin?.getAttribute('data-link')||''):'';
  useLayoutEffect(()=>{
    if(!enabled){setHover('');setPin(null);return}
    const clear=()=>{cancel.current?.();cancel.current=undefined;setHover('');setPin(null)};
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')clear()};
    const outside=(e:PointerEvent)=>{
      if(!(e.target as Element).closest('.vn-root [data-link]'))clear();
    };
    window.addEventListener('keydown',key);
    window.addEventListener('pointerdown',outside);
    return ()=>{
      cancel.current?.();
      cancel.current=undefined;
      window.removeEventListener('keydown',key);
      window.removeEventListener('pointerdown',outside);
    };
  },[enabled]);
  const link:Links['link']=id=>({
    'data-link':id,'data-lit':active===id,
    onPointerEnter:e=>{if(enabled&&!pin&&!cancel.current&&e.pointerType==='mouse')setHover(id)},
    onPointerMove:(e:React.PointerEvent)=>{
      if(enabled&&!cancel.current&&e.pointerType==='mouse'&&(e.movementX||e.movementY))setHover(id);
    },
    onPointerLeave:()=>setHover(''),
    onFocus:e=>{if(enabled&&e.currentTarget.matches(':focus-visible'))setHover(id)},
    onBlur:()=>setHover(''),
    onClick:e=>{
      if(!enabled&&!pause)return;
      const source=e.currentTarget;
      cancel.current?.();
      cancel.current=undefined;
      setHover('');
      if(pin===source){setPin(null);return}
      if(!enabled)pause?.();
      const target=counterpart(source,id,layout,pin??undefined);
      setPin(source);
      if(target)cancel.current=reveal(source,target,layout,()=>{cancel.current=undefined});
    },
    onKeyDown:e=>{if(e.key==='Escape'){setPin(null);setHover('')}},
  });
  return {active,link};
}
