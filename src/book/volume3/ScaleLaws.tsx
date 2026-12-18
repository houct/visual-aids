import { useLayoutEffect,useRef,useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { ReadThrough } from './VectorReading';
import { useVisibleStage } from './useVisibleStage';
import type { ScaleProps } from './scaleModel';

function Distribution({review}:{review:boolean}){
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLDivElement>();
  const [complete,setComplete]=useState(()=>review||matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [run,replay]=useState(0);
  const started=useRef(false);

  useLayoutEffect(()=>{
    const el=ref.current;
    if(!el||complete)return;
    // Once a derivation has started, leaving it restores the fully typeset
    // expression. Returning readers never find a number frozen in transit.
    if(!visible){
      if(started.current||(passed&&!run))setComplete(true);
      return;
    }
    started.current=true;
    const animations:Animation[]=[];
    const origin=el.querySelector<HTMLElement>('[data-symbol=two]')!.getBoundingClientRect();
    for(const part of el.querySelectorAll<HTMLElement>('[data-at]')){
      const delay=Number(part.dataset.at);
      const duration=part.dataset.from?1050:420;
      const end=part.getBoundingClientRect();
      const transform=part.dataset.from?'translate('+(origin.left-end.left)+'px,'+(origin.top-end.top)+'px)':'none';
      animations.push(part.animate([
        {opacity:0,transform},{opacity:1,offset:.24},{opacity:1,transform:'translate(0,0)'},
      ],{duration,delay,easing:'ease-in-out',fill:'backwards'}));
      if(part.dataset.from){
        const vector=part.nextElementSibling!;
        animations.push(vector.animate([
          {backgroundColor:'transparent'},{backgroundColor:'#e5e6fa',offset:.25},
          {backgroundColor:'#e5e6fa',offset:.7},{backgroundColor:'transparent'},
        ],{delay:delay+duration-180,duration:1320}));
      }
    }
    animations[animations.length-1].onfinish=()=>setComplete(true);
    return ()=>{for(const animation of animations)animation.cancel();};
  },[ref,visible,passed,complete,run]);

  return <div className="vo-law-example vs-calcs">
    <div className="vi-toolbar"><b>把兩段位移各自加倍</b>
      <button className="c3-link vs-replay" onClick={()=>{
        bringIntoView();
        started.current=false;
        setComplete(false);replay(n=>n+1);
      }}><RotateCcw size={15}/>重播算式</button>
    </div>
    <div ref={ref} className="vs-equations" data-complete={complete} data-waiting={!visible&&!complete}>
      <div>
        <span data-symbol="two" className="vs-factor"><Tex math="2"/></span><Tex math="[(3,1)+(-1,2)]"/>
      </div>
      <div>
        <span data-at="3990"><Tex math="="/></span>
        <span data-at="1300" data-from="two" className="vs-factor"><Tex math="2"/></span>
        <span data-at="800" className="vs-operand"><Tex math="(3,1)"/></span>
        <span data-at="800"><Tex math="+"/></span>
        <span data-at="2920" data-from="two" className="vs-factor"><Tex math="2"/></span>
        <span data-at="800" className="vs-operand"><Tex math="(-1,2)"/></span>
      </div>
      <div>
        <span data-at="6500"><Tex math="=(6,2)+(-2,4)"/></span>
        <span data-at="7800" className="vs-result"><Tex math="=(4,6)"/></span>
      </div>
    </div>
  </div>;
}

export function Laws({s,teacher,update}:ScaleProps){
  return <div className="vo-laws space-y-3">
    <h2 className="c3-heading">係數積的分配律</h2>
    <p className="book-prose">沿用上一課的 <Tex math="\overrightharpoon{u}=(3,1)"/> 和 <span className="whitespace-nowrap"><Tex math="\overrightharpoon{v}=(-1,2)"/>。</span>先求和得到 <span className="whitespace-nowrap"><Tex math="(2,3)"/>，</span>再加倍得到 <span className="whitespace-nowrap"><Tex math="2(2,3)=(4,6)"/>。</span></p>
    <Distribution review={teacher||s.readLaws}/>
    <p className="book-prose">兩種算法都得到 <span className="whitespace-nowrap"><Tex math="(4,6)"/>。</span>把 2 換成<span className="whitespace-nowrap">任意實數 <Tex math="k"/>，</span>對兩個分量分別用分配律，可得</p>
    <Tex display math="k(\overrightharpoon{u}+\overrightharpoon{v})=k\overrightharpoon{u}+k\overrightharpoon{v}"/>
    <div className="vs-collect">
      <p className="book-prose">如果兩項都是<b>同一個向量</b>的倍數，就可以把係數相加。沿原方向走三次，再反向走一次，合起來等於沿原方向走兩次。</p>
      <Tex display math="3\textcolor{#087a68}{\overrightharpoon{a}}+(-1)\textcolor{#087a68}{\overrightharpoon{a}}=(3-1)\textcolor{#087a68}{\overrightharpoon{a}}=2\overrightharpoon{a}"/>
      <p className="book-prose">一般而言，對任意實數 <Tex math="m"/>、<Tex math="n"/>，都有</p>
      <Tex display math="m\overrightharpoon{a}+n\overrightharpoon{a}=(m+n)\overrightharpoon{a}"/>
    </div>
    {!teacher&&!s.readLaws&&<ReadThrough onReach={()=>update({readLaws:true})}/>}
  </div>;
}
