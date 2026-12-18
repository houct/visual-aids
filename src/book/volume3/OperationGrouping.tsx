import { useEffect,useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useVisibleStage } from './useVisibleStage';
import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { ReadThrough,useLink } from './VectorReading';
import { VectorTag } from './OperationFigures';
import type { Point } from './vectorModel';

// Keep the same units and orientation as O → A → C in figure 1.
const O:Point=[40,220],A:Point=[226,158],C:Point=[164,34],E:Point=[226,34];
const plum='#88418a',chord='#20608c';
const legs=[
  {name:'u',key:'u',start:O,end:A,color:indigo,x:141,y:213},
  {name:'v',key:'y',start:A,end:C,color:ochre,x:177,y:124},
  {name:'w',key:'w',start:C,end:E,color:plum,x:196,y:24},
];
type Frame='recall'|'extend'|'total'|'select'|'join'|'merged'|'restore';
type Step={frame:Frame;hold?:number;right?:boolean};
const merge=(right:boolean,hold?:number):Step[]=>[
  {frame:'select',hold:1550,right},{frame:'join',hold:800,right},{frame:'merged',right,hold},
];
const introduction:Step[]=[
  {frame:'recall',hold:1700},{frame:'extend',hold:1850},{frame:'total',hold:1900},
  ...merge(false,3000),{frame:'restore',hold:1550},
  ...merge(true),
];
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Grouping({review,onRead}:{review:boolean;onRead:()=>void}){
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLDivElement>();
  const [steps,setSteps]=useState<Step[]>(()=>review||reduce()?[{frame:'merged'}]:introduction);
  // Keep explanations once seen, including when the student replays a walk.
  const [revealed,reveal]=useState(()=>review||reduce()?2:0);
  const [{frame,hold,right=false}]=steps;
  const {link,active}=useLink();
  const pair=right?'AE':'OC';
  const [start,end]=right?[A,E]:[O,C];
  const extended=frame!=='recall';
  const whole=extended&&frame!=='extend';
  const merged=frame==='merged';
  const firstSum=!whole;
  const selected=frame==='select'||frame==='join'||merged;

  useEffect(()=>{
    // Settle on crossing the upper edge, not on a replay initiated below it.
    if(!passed)return;
    setSteps(current=>current[0].hold?[{frame:'merged',right:current[0].right}]:current);
    reveal(2);
  },[passed]);

  useEffect(()=>{
    if(!visible||!hold)return;
    const timer=window.setTimeout(()=>setSteps(steps.slice(1)),hold);
    return ()=>window.clearTimeout(timer);
  },[visible,steps,hold]);

  useEffect(()=>{
    if(merged)reveal(n=>right||!hold?2:Math.max(1,n));
  },[merged,right,hold]);

  // A reader can scroll straight to the text without waiting for the movie.
  useEffect(()=>{
    if(revealed===2)return;
    const readingAhead=()=>{
      if((ref.current?.getBoundingClientRect().top??Infinity)<40||
         scrollY+innerHeight>=document.documentElement.scrollHeight-4)reveal(2);
    };
    window.addEventListener('scroll',readingAhead,{passive:true});
    return ()=>window.removeEventListener('scroll',readingAhead);
  },[revealed,ref]);

  function play(intro:boolean,right=false){
    bringIntoView();
    setSteps(reduce()?[{frame:'merged',right}]:intro?[...introduction]:merge(right));
  }
  const note=frame==='recall'?'從 O 經 A 到 C，綠箭頭 OC 表示全程。':
    frame==='extend'?'從 C 再向右走 1 格，到達 E。':
    frame==='total'?'終點變成 E，綠箭頭 OE 表示新的全程。':
    frame==='restore'?'回到原來三段，總位移 OE 不動。':
    frame==='select'?(right?'先看 A → C → E。':'先看 O → A → C。'):
    right?'先走 OA，再用 AE 代替後兩段。':'現在 OC 代替前兩段，再走 CE。';

  return <div className="vo-grouping vo-pair" data-right={right} data-frame={frame}>
    <div className="space-y-3">
      <h3 className="c3-heading">三個向量的加法</h3>
      <p className="book-prose">剛才兩種走法都到達 C。這裡選經過 A 的那一條，從 C 再向右走 1 格到 E。把多走的這段位移記作 <button {...link('w')}><Tex math="\overrightharpoon{w}=\overrightharpoon{CE}"/></button>。</p>
      <p className="book-prose">保持 O → A → C → E 的順序不變，可以先把哪兩段合成一支箭頭？</p>
    </div>
    <div className="vo-merge" ref={ref}>
      <button className="c3-link vo-replay" onClick={()=>play(true)} aria-label="重播三段位移"><RotateCcw size={15}/>重播</button>
      <svg viewBox="0 0 280 248" role="img" aria-label={'依序走 OA、AC、CE。'+note}>
        {legs.map(({name,key,start,end,color,x,y},i)=>{
          if(i===2&&!extended)return null;
          const included=selected&&(right?i>0:i<2);
          return <g key={name} {...link(key)} data-leg={name} data-included={included}>
            <path d={'M'+start+'L'+end} className="vi-halo" stroke={color}/>
            <Arrow start={start} end={end} color={color} trace={i===2&&frame==='extend'}/>
            <VectorTag x={x} y={y} name={name} color={color}/>
          </g>;
        })}
        {(firstSum||frame==='join'||merged)&&<g key={pair} {...link('chord')} data-merged={pair} color={firstSum?green:chord}>
          {active==='chord'&&<path d={'M'+start+'L'+end} className="vi-halo" stroke="currentColor"/>}
          <Arrow start={start} end={end} color="currentColor" trace={frame==='join'}/>
        </g>}
        {whole&&<g {...link('x')}>
          {active==='x'&&<path d={'M'+O+'L'+E} className="vi-halo" stroke={green}/>}
          <Arrow start={O} end={E} color={green} trace={frame==='total'}/>
        </g>}
        <g className="vo-letters" fill="#393951" textAnchor="middle">
          <text x="25" y="238">O</text><text x="242" y="167">A</text>
          <text x="150" y="28">C</text>{extended&&<text x="240" y="30">E</text>}
        </g>
      </svg>
      <div className="vo-merge-steps" aria-live="polite" aria-atomic="true">
        <p key={note}>{note}</p>
        <div>
          {frame==='recall'?<Tex math="\overrightharpoon{u}+\overrightharpoon{v}=\overrightharpoon{OC}"/>:
            frame==='extend'?<Tex math="\overrightharpoon{w}=\overrightharpoon{CE}"/>:
            <>
              <span className="vo-walk">
                {!selected?<Tex math="\overrightharpoon{u}+\overrightharpoon{v}+\overrightharpoon{w}"/>:<>
                  {right&&<Tex math="\overrightharpoon{u}\,+"/>}
                  <button {...link('chord')} className="vo-substitute">
                    <span key={merged?pair:'terms'}>
                      <Tex math={merged?'\\overrightharpoon{'+pair+'}':right?'(\\overrightharpoon{v}+\\overrightharpoon{w})':'(\\overrightharpoon{u}+\\overrightharpoon{v})'}/>
                    </span>
                  </button>
                  {!right&&<Tex math="+\,\overrightharpoon{w}"/>}
                </>}
              </span>
              <button {...link('x')}><Tex math="=\overrightharpoon{OE}"/></button>
            </>}
        </div>
      </div>
      <div className="vo-groups" role="group" aria-label="選擇先合併的兩段">
        <button aria-pressed={selected&&!right} onClick={()=>play(false,false)}>先合併前兩段</button>
        <button aria-pressed={selected&&right} onClick={()=>play(false,true)}>先合併後兩段</button>
      </div>
    </div>
    <div className="vo-after space-y-3">
      <p className="book-prose vo-beat" aria-hidden={revealed<1}>前兩段從 O 到 C，<Tex math="\overrightharpoon{u}+\overrightharpoon{v}=\overrightharpoon{OC}"/>。</p>
      <p className="book-prose vo-beat" aria-hidden={revealed<2}>後兩段從 A 到 E，<Tex math="\overrightharpoon{v}+\overrightharpoon{w}=\overrightharpoon{AE}"/>。</p>
      <div className="vo-beat space-y-3" aria-hidden={revealed<2}>
        <p className="book-prose">兩種算法的總位移都是<button {...link('x')} disabled={revealed<2}><Tex math="\overrightharpoon{OE}"/></button>。</p>
        <div className="vo-law">
          <span aria-current={selected&&!right}><Tex math="(\overrightharpoon{u}+\overrightharpoon{v})+\overrightharpoon{w}"/></span>
          <Tex math="="/>
          <span aria-current={right}><Tex math="\overrightharpoon{u}+(\overrightharpoon{v}+\overrightharpoon{w})"/></span>
        </div>
        <p className="book-prose"><b>交換律</b>改變相加的順序。這裡的三段路順序不變，只改變先合併的兩段。這就是向量加法的<b>結合律</b>。</p>
      </div>
    </div>
    {!review&&revealed===2&&<div className="vo-group-end"><ReadThrough onReach={onRead}/></div>}
  </div>;
}
