import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Maximize2,Minimize2,RotateCcw} from 'lucide-react';
import {Tex} from '../components/MathFormula';
import {useSaved} from './ReadingMemory';

export function Zoom(){
  const [large,set]=useState(false);
  const button=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!large)return;
    const panel=button.current!.closest('figure')!;
    const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')set(false)};
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    panel.classList.add('is-large');
    const muted:Element[]=[];
    for(let el:Element=panel;el.parentElement&&el!==document.body;el=el.parentElement){
      for(const sibling of el.parentElement.children)if(sibling!==el&&!sibling.hasAttribute('inert')){
        sibling.setAttribute('inert','');muted.push(sibling);
      }
    }
    window.addEventListener('keydown',esc);
    return ()=>{
      window.removeEventListener('keydown',esc);
      panel.classList.remove('is-large');
      muted.forEach(s=>s.removeAttribute('inert'));
      document.body.style.overflow=previous;
    };
  },[large]);
  return <button ref={button} aria-label={large?'縮回圖解':'放大圖解'} title={large?'縮回圖解':'放大圖解'} className="ra-reset geo-zoom" onClick={()=>set(!large)}>
    {large?<Minimize2 size={17}/>:<Maximize2 size={17}/>}
  </button>;
}
export function Steps({list,step,go}:{list:string[];step:number;go:(i:number)=>void}){
  return <div className="geo-story">
    <div className="geo-steps">{list.map((label,i)=><button key={label} aria-pressed={step===i} aria-label={'第 '+(i+1)+' 步 '+label} onClick={()=>go(i)}>{i+1}</button>)}</div>
    <div className="geo-page">
      <button aria-label="上一步" disabled={step===0} onClick={()=>go(step-1)}><ChevronLeft size={17}/></button>
      <strong aria-live="polite">{list[step]}</strong>
      <button aria-label={step===list.length-1?'從頭再看':'下一步'} onClick={()=>go((step+1)%list.length)}>{step===list.length-1?<RotateCcw size={16}/>:<ChevronRight size={17}/>}</button>
    </div>
  </div>;
}
export function Formula({n,math}:{n:number;math:string}){
  return <div id={'axis-eq-'+n} className="ra-equation" tabIndex={-1}><Tex display math={math}/><span>({n})</span></div>;
}
export function FormulaRef({n}:{n:number}){
  const [,remember]=useSaved<number|null>('figure-source',null);
  return <button className="ra-cite" onClick={()=>{
    remember(window.scrollY);
    const node=document.getElementById('axis-eq-'+n);
    node?.focus({preventScroll:true});
    node?.scrollIntoView({block:'center'});
  }}>式 ({n})</button>;
}
