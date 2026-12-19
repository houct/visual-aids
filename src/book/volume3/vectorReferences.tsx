import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { glide } from '../components/guidedReading/focus';
import { useLink, type Links } from './VectorReading';
import './vectorReferences.css';

export const ReferenceContext=createContext<Links|null>(null);
export function FigureRef({id,label,children}:{id:string;label?:string;children:ReactNode}){
  const links=useContext(ReferenceContext);
  return links?<button type="button" {...links.link(id)} aria-label={label}>{children}</button>:<>{children}</>;
}

export function useLessonLinks(){
  const local=useLink();
  return useContext(ReferenceContext)??local;
}

const panels='.vi-plane,.vi-triangle,.vi-origin-plot,.vt-figure,.vt-return-plot,.vt-pq,.vf-plot,.vf-options';
const visible=(el:Element)=>el.getBoundingClientRect().height>0;

// Follow the same key in either direction. Drawings and their readouts
// lead back to the book, even when another SVG comes earlier in the section.
function counterpart(source:Element,id:string,previous?:Element){
  const root=source.closest('.vo-eighteen');
  if(!root)return;
  const key='[data-link="'+id+'"]';
  if(!(source instanceof SVGElement)&&!source.closest(panels)){
    return root.querySelector('svg[data-refs~="'+id+'"]')??root.querySelector('svg '+key)?.closest('svg');
  }
  if(previous?.isConnected&&previous instanceof HTMLButtonElement&&
    !previous.closest(panels)&&previous.matches(key)&&visible(previous))return previous;
  const words=Array.from(root.querySelectorAll('button'+key))
    .filter(el=>!el.closest(panels)&&visible(el));
  return words.find(el=>el.closest('#investigation > p'))??words.find(el=>el.closest('p.book-prose'))??words[0];
}

function reveal(source:Element,target:Element,finish:()=>void){
  const top=64;
  const dock=source.closest('.vo-eighteen')?.querySelector('.vn-dock');
  const bottom=Math.min(innerHeight,dock?.getBoundingClientRect().top??innerHeight)-14;
  const question=target.closest('.vi-triangle')?.getBoundingClientRect();
  // The vertical component includes the question and both choices. A
  // visible stroke alone is not enough to let the learner answer it.
  const box=source.getAttribute('data-link')==='y'&&question&&question.height<=bottom-top
    ?question:target.getBoundingClientRect();
  if(box.top>=top&&box.bottom<=bottom){finish();return}
  // If the two ends do not fit, include the surrounding sentence or the
  // figure's own labels, so the new view still makes sense on a phone.
  const word=source.getBoundingClientRect();
  const frame=target.closest('p.book-prose,.vi-triangle,.vi-origin-plot,.vt-figure,.vt-question,.vt-calc,.vf-target,.vf-review,.vf-place,.vf-size')?.getBoundingClientRect();
  const fits=Math.max(word.bottom,box.bottom)-Math.min(word.top,box.top)<=bottom-top;
  const area=!fits&&frame&&frame.height<=bottom-top?frame:box;
  const delta=area.top<top?area.top-top:area.bottom-bottom;
  return glide(delta,finish,finish,Math.min(1650,400+Math.abs(delta)*1.15));
}

export function useReferences(enabled:boolean,pause?:()=>void):Links{
  const [hover,setHover]=useState('');
  const [pin,setPin]=useState<Element|null>(null);
  const cancel=useRef<(()=>void)|undefined>(undefined);
  const active=enabled?(hover||pin?.getAttribute('data-link')||''):'';
  useLayoutEffect(()=>{
    if(!enabled){setHover('');setPin(null);return}
    const clear=()=>{cancel.current?.();cancel.current=undefined;setHover('');setPin(null)};
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')clear()};
    const outside=(e:PointerEvent)=>{
      if(!(e.target as Element).closest('.vo-eighteen [data-link]'))clear();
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
      const target=counterpart(source,id,pin??undefined);
      setPin(source);
      if(target)cancel.current=reveal(source,target,()=>{cancel.current=undefined});
    },
    onKeyDown:e=>{if(e.key==='Escape'){setPin(null);setHover('')}},
  });
  return {active,link};
}
