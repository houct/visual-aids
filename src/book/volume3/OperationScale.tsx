import { useEffect,useRef,useState } from 'react';
import { Pause,RotateCcw } from 'lucide-react';
import { useFigureEntrance } from '../components/FigureCues';
import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo } from './VectorPlane';
import { pair,signed,type Point } from './vectorModel';
import { ReadThrough,useLink } from './VectorReading';
import type { ScaleProps } from './scaleModel';

const at=(n:number):Point=>[180+74*n,118-37*n];
const reference=(n:number):Point=>[at(n)[0]-12,at(n)[1]-24];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const stops=[2,1,.5,0,-1,-1.5];
function describe(k:number){
  if(k===0)return '箭頭縮成一點，得到零向量，沒有指定方向。';
  if(k===1)return '兩支箭頭同向、等長，表示相等向量。';
  if(k===-1)return '與原向量反向、等長，得到反向量。';
  if(k===.5)return '方向不變，長度是原來的一半。';
  if(k===2)return '把兩支藍箭頭接起來，長度是原來的 2 倍。';
  return (k>0?'同向':'反向')+'，長度是原來的 '+Math.abs(k)+' 倍。';
}

export function Scaling({s,teacher,update}:ScaleProps){
  const links=useLink(),{link,active}=links;
  const [automatic]=useState(()=>!teacher&&!s.viewed&&!s.carried&&!reduced());
  const {ref,visible}=useFigureEntrance(!automatic);
  const [playing,setPlaying]=useState(automatic);
  const [run,replay]=useState(0);
  const [paused,setPaused]=useState(false);
  const offset=useRef(0);
  const [k,show]=useState(s.k);
  const [moving,setMoving]=useState(false);
  // Only the picture interpolates. The text, component values and highlighted
  // coefficient are read at each stop, without flashing strings of decimals.
  const [sample,setSample]=useState(k);
  const remember=useRef(update);
  remember.current=update;
  useEffect(()=>{
    if(!visible||!playing)return;
    let frame=0,start:number|undefined;
    const initial=offset.current;
    const next=(now:number)=>{
      start??=now;
      const time=initial+(now-start)/1550,i=Math.floor(time);
      offset.current=time;
      const n=stops[i];
      if(i>=stops.length-1){
        const last=stops[stops.length-1];
        show(last);setSample(last);setMoving(false);setPlaying(false);
        remember.current({k:last});return;
      }
      const t=Math.max(0,(time-i-.58)/.42);
      setMoving(t>0);show(n);
      setSample(n+(stops[i+1]-n)*t*t*(3-2*t));
      frame=requestAnimationFrame(next);
    };
    frame=requestAnimationFrame(next);
    return ()=>cancelAnimationFrame(frame);
  },[visible,playing,run]);
  function select(n:number){
    setPlaying(false);setPaused(false);show(n);setSample(n);setMoving(false);update({k:n});
  }
  return <div className="vo-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">從兩倍到實數倍</h2>
      <p className="book-prose">沿 <button {...link('u')}><Tex math="\overrightharpoon{a}=(4,2)"/></button> 連走兩次，向右走了 8 格，向上走了 4 格。</p>
      <Tex display math="\overrightharpoon{a}+\overrightharpoon{a}=2\overrightharpoon{a}=(8,4)"/>
      <p className="book-prose">只走一半，位移是 <Tex math="\tfrac12(4,2)=(2,1)"/>。一般來說，把向量的兩個分量都乘上<b>同一個實數</b> <Tex math="k"/>，得到的向量 <button {...link('x')}><Tex math="k\overrightharpoon{a}"/></button> 稱為<b>係數積</b>。</p>
      <Tex display math="k(x,y)=(kx,ky)"/>
    </div>
    <figure className="vi-plane vo-board vs-movie" data-panel="main">
      <div className="vi-toolbar"><b>圖 1　向量的伸縮與反向</b>
        <button className="c3-link vs-replay" onClick={()=>{
          if(playing){offset.current=Math.floor(offset.current);select(k);setPaused(true);}
          else {
            if(!paused){offset.current=0;show(2);setSample(2);}
            setPaused(false);setPlaying(true);replay(n=>n+1);
          }
        }}>{playing?<Pause size={15}/>:<RotateCcw size={15}/>}{playing?'暫停':paused?'繼續播放':'重播'}</button>
      </div>
      <p className="vi-instruction">藍箭頭表示原向量。看綠箭頭如何變化，也可以點選下方的倍數。</p>
      <svg ref={ref} viewBox="0 0 360 226" role="img" aria-label={'係數 '+k+'，向量 '+pair([4*k,2*k])+'。'+describe(k)}>
        <path d="M12 118H348 M180 13V210" stroke="#c7c2b7"/>
        <path d="M24 196L336 40" stroke="#aaa59b" strokeDasharray="5 5"/>
        {[-2,-1,0,1,2].map(n=><circle key={n} cx={at(n)[0]} cy={at(n)[1]} r="3" fill="#b2ada5"/>)}
        {[0,1,2].map(n=><path key={n} opacity={n===2?Math.max(0,sample-1):1} d={'M'+reference(n)+'L'+at(n)} stroke="#a5a39d" strokeDasharray="3 3"/>)}
        <g {...link('u')}>
          <Arrow start={reference(0)} end={reference(1)} color={indigo} wide={active==='u'}/>
          <text x="194" y="59" fill={indigo}>a</text>
          <path d="M194 45h11l-4 -4" fill="none" stroke={indigo} strokeWidth="1.4"/>
          <g className="vs-copy" opacity={sample>1?sample-1:0}>
            <Arrow start={reference(1)} end={reference(2)} color={indigo} wide={active==='u'}/>
            <text x="268" y="23" fill={indigo}>a</text><path d="M268 9h11l-4 -4" fill="none" stroke={indigo} strokeWidth="1.4"/>
          </g>
        </g>
        <g {...link('x')}>
          {Math.abs(sample)<.07?<circle cx="180" cy="118" r="6" fill={green}/>:
            <Arrow start={at(0)} end={at(sample)} color={green} wide={active==='x'}/>}
          {Math.abs(sample)>.25&&<g transform={'translate('+at(sample)+')'}>
            <text x="-5" y={sample<0?25:29} fill={green}>ka</text>
            <path d={sample<0?"M5 11h10l-4 -4":"M5 15h10l-4 -4"} stroke={green} strokeWidth="1.5" fill="none"/>
          </g>}
        </g>
        <text x="189" y="146" fill="#393951">O</text>
      </svg>
      <div className="vi-readout" data-moving={moving}><Tex math={k+'(4,2)=('+(4*k)+','+2*k+')'}/></div>
      <p className="vo-direction" data-moving={moving}>{describe(k)}</p>
      <div className="vi-actions vs-stops" role="group" aria-label="選擇係數">
        {stops.map(n=><button key={n} className="c3-choice" aria-label={'係數 '+signed(n)}
          aria-pressed={n===k&&!moving} onClick={()=>select(n)}>{n===.5?'½':signed(n)}</button>)}
      </div>
    </figure>
    <div className="vo-after space-y-3">
      <h3 className="c3-heading">負號改變方向</h3>
      <p className="book-prose">取 <Tex math="k=-\tfrac32"/>，原來向右 4 格、向上 2 格，現在向左 6 格、向下 3 格。</p>
      <Tex display math="-\tfrac32(4,2)=(-6,-3)"/>
      <p className="book-prose">方向相反，長度仍是原來的 <Tex math="\tfrac32"/> 倍。對非零向量，正倍同向，負倍反向，零倍得到零向量。長度的倍數取<b>係數的絕對值</b>。</p>
      <Tex display math="|k\overrightharpoon{a}|=|k|\,|\overrightharpoon{a}|"/>
      {!teacher&&!s.viewed&&<ReadThrough onReach={()=>update({viewed:true})}/>}
    </div>
  </div>;
}

export function Laws({s,teacher,update}:ScaleProps){
  const ref=useRef<HTMLDivElement>(null);
  const [run,setRun]=useState(teacher||s.readLaws?0:1);
  const combine=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=ref.current;
    if(!el||!run||reduced())return;
    if(run>1||teacher||s.readLaws){
      const offset=el.getBoundingClientRect().bottom+88-innerHeight;
      if(offset>0)window.scrollBy({top:offset,behavior:'smooth'});
    }
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.intersectionRatio>=.65){
        e.target.classList.add('vs-play');observer.unobserve(e.target);
      }
    },{threshold:.65});
    observer.observe(el);
    if(combine.current)observer.observe(combine.current);
    return ()=>observer.disconnect();
  },[run]);
  return <div className="vo-laws space-y-3">
    <h2 className="c3-heading">係數積的分配律</h2>
    <p className="book-prose">先走 <Tex math="\overrightharpoon{u}=(3,1)"/>，再走 <Tex math="\overrightharpoon{v}=(-1,2)"/>。把總位移加倍，和把每一段各自加倍，會走到同一點。</p>
    <div className="vo-law-example">
      <div className="vi-toolbar"><b>比較兩種算法</b><button className="c3-link vs-replay" onClick={()=>setRun(n=>n+1)}>重播算式</button></div>
      <div ref={ref} key={run} className="vs-calcs" data-animate={!!run}>
        <div><span>先合併</span><Tex math="\textcolor{#4947be}{2}[(3,1)+(-1,2)]"/></div>
        <div><span/><Tex math="=\textcolor{#4947be}{2}(2,3)=\textcolor{#087a68}{(4,6)}"/></div>
        <div><span>各自加倍</span><Tex math="\textcolor{#4947be}{2}(3,1)+\textcolor{#4947be}{2}(-1,2)"/></div>
        <div><span/><Tex math="=(6,2)+(-2,4)=\textcolor{#087a68}{(4,6)}"/></div>
      </div>
    </div>
    <p className="book-prose">把 2 換成任意實數 <Tex math="k"/> 也成立。兩個分量各自運用實數的分配律，就得到</p>
    <Tex display math="k(\overrightharpoon{u}+\overrightharpoon{v})=k\overrightharpoon{u}+k\overrightharpoon{v}"/>
    <p className="book-prose">如果兩段都是同一個向量的倍數，就可以合併係數。例如沿原方向走 3 份，再反向走 1 份，合起來是 2 份。</p>
    <div ref={combine} className="vs-collect" data-animate={!!run}>
      <div><Tex display math="\textcolor{#4947be}{3}\overrightharpoon{a}+\textcolor{#a44812}{(-1)}\overrightharpoon{a}=(\textcolor{#4947be}{3}\textcolor{#a44812}{-1})\overrightharpoon{a}=2\overrightharpoon{a}"/></div>
      <div><Tex display math="\textcolor{#4947be}{m}\overrightharpoon{a}+\textcolor{#a44812}{n}\overrightharpoon{a}=(\textcolor{#4947be}{m}+\textcolor{#a44812}{n})\overrightharpoon{a}"/></div>
    </div>
    {!teacher&&!s.readLaws&&<ReadThrough onReach={()=>update({readLaws:true})}/>}
  </div>;
}
