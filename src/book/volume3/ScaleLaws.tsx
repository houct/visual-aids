import { useEffect,useLayoutEffect,useRef,useState,type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { ReadThrough } from './VectorReading';
import { useVisibleStage } from './useVisibleStage';
import type { ScaleProps } from './scaleModel';

// Lay out the final equations first. Matching symbols travel between their
// actual typeset positions, including when the reader changes the font size.
function FormulaFilm({title,review,children,className,waiting=false,onBusy}:{
  title:string;review:boolean;children:ReactNode;className:string;waiting?:boolean;onBusy?:(busy:boolean)=>void;
}){
  const {ref,visible}=useVisibleStage<HTMLDivElement>();
  const [run,replay]=useState(()=>review||matchMedia('(prefers-reduced-motion: reduce)').matches?0:1);
  const [complete,setComplete]=useState(!run);
  const films=useRef<Animation[]>([]);
  useLayoutEffect(()=>{
    const el=ref.current;
    if(!el||!run)return;
    const parts=el.querySelectorAll<HTMLElement>('[data-at]');
    const animations=Array.from(parts,part=>{
      const source=part.dataset.from&&el.querySelector<HTMLElement>('[data-symbol="'+part.dataset.from+'"]');
      const start=source?source.getBoundingClientRect():null,end=part.getBoundingClientRect();
      const transform=start?'translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px)':'translateY(-3px)';
      const animation=part.animate([
        {opacity:0,transform},{opacity:1,offset:.24},{opacity:1,transform:'translate(0,0)'},
      ],{duration:start?1150:550,delay:Number(part.dataset.at),easing:'ease-in-out',fill:'backwards'});
      animation.pause();
      return animation;
    });
    films.current=animations;
    animations[animations.length-1].onfinish=()=>setComplete(true);
    return ()=>{for(const animation of animations)animation.cancel();};
  },[run,ref]);
  useEffect(()=>{
    const playing=!!run&&visible&&!waiting&&!complete;
    if(!complete)for(const animation of films.current){
      if(animation.playState==='finished')continue;
      if(playing)animation.play();else animation.pause();
    }
    onBusy?.(playing);
  },[visible,waiting,run,complete,onBusy]);
  return <div className={'vo-law-example '+className} ref={ref}>
    <div className="vi-toolbar"><b>{title}</b>
      <button className="c3-link vs-replay" onClick={()=>{
        if(!visible)ref.current?.scrollIntoView({block:'center',behavior:'smooth'});
        setComplete(false);replay(n=>n+1);
      }}><RotateCcw size={15}/>{onBusy?'重播算式':'重播合併'}</button>
    </div>
    <div className="vs-equations" data-complete={complete} key={run}>{children}</div>
  </div>;
}

export function Laws({s,teacher,update}:ScaleProps){
  const [busy,setBusy]=useState(false);
  const review=teacher||s.readLaws;
  return <div className="vo-laws space-y-3">
    <h2 className="c3-heading">係數積的分配律</h2>
    <p className="book-prose">上一課的兩段位移 <Tex math="\overrightharpoon{u}=(3,1)"/> 和 <Tex math="\overrightharpoon{v}=(-1,2)"/>，合起來是 <Tex math="(2,3)"/>。把總位移加倍，得到 <Tex math="2(2,3)=(4,6)"/>。</p>
    <FormulaFilm title="把兩段位移各自加倍" className="vs-calcs" review={review} onBusy={setBusy}>
      <div>
        <span data-symbol="two" className="vs-factor"><Tex math="2"/></span><Tex math="[(3,1)+(-1,2)]"/>
      </div>
      <div>
        <span data-at="2630"><Tex math="="/></span>
        <span data-at="1100" data-from="two" className="vs-factor"><Tex math="2"/></span>
        <span data-at="950"><Tex math="(3,1)+"/></span>
        <span data-at="1550" data-from="two" className="vs-factor"><Tex math="2"/></span>
        <span data-at="950"><Tex math="(-1,2)"/></span>
      </div>
      <div>
        <span data-at="3600"><Tex math="=(6,2)+(-2,4)"/></span>
        <span data-at="4500" className="vs-result"><Tex math="=(4,6)"/></span>
      </div>
    </FormulaFilm>
    <p className="book-prose">兩種走法都到達 <Tex math="(4,6)"/>。換成任意實數 <Tex math="k"/>，對水平和鉛直分量分別運用實數的分配律，就得到</p>
    <Tex display math="k(\overrightharpoon{u}+\overrightharpoon{v})=k\overrightharpoon{u}+k\overrightharpoon{v}"/>
    <h3 className="c3-heading">合併同一向量的倍數</h3>
    <p className="book-prose">沿著 <Tex math="\overrightharpoon{a}"/> 走三次，再反向走一次，相當於沿原方向走兩次。兩項都有相同的向量，可以把係數加起來。</p>
    <FormulaFilm title="把相同的向量提出來" className="vs-collect" review={review} waiting={busy}>
      <div>
        <span data-symbol="three" className="vs-factor"><Tex math="3"/></span>
        <span data-symbol="first" className="vs-common"><Tex math="\overrightharpoon{a}"/></span>
        <Tex math="+("/><span data-symbol="back" className="vs-back"><Tex math="-1"/></span><Tex math=")"/>
        <span data-symbol="last" className="vs-common"><Tex math="\overrightharpoon{a}"/></span>
      </div>
      <div>
        <span data-at="3530"><Tex math="="/></span><span data-at="950"><Tex math="("/></span>
        <span data-at="2250" data-from="three" className="vs-factor"><Tex math="3"/></span>
        <span data-at="2450" data-from="back" className="vs-back"><Tex math="-1"/></span>
        <span data-at="950"><Tex math=")"/></span>
        <span className="vs-stack">
          <span data-at="1100" data-from="first" aria-hidden="true"><Tex math="\overrightharpoon{a}"/></span>
          <span data-at="1100" data-from="last"><Tex math="\overrightharpoon{a}"/></span>
        </span>
        <span className="vs-result" data-at="4050"><Tex math="=2\overrightharpoon{a}"/></span>
      </div>
    </FormulaFilm>
    <Tex display math="m\overrightharpoon{a}+n\overrightharpoon{a}=(m+n)\overrightharpoon{a}"/>
    {!teacher&&!s.readLaws&&<ReadThrough onReach={()=>update({readLaws:true})}/>}
  </div>;
}
