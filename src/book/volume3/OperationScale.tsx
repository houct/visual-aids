import { useEffect,useRef,useState } from 'react';
import { Pause,Play,RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo } from './VectorPlane';
import { pair,signed,type Point } from './vectorModel';
import { ReadThrough,useLink } from './VectorReading';
import { useVisibleStage } from './useVisibleStage';
import type { ScaleProps } from './scaleModel';

const at=(n:number):Point=>[180+74*n,118-37*n];
const reference=(n:number):Point=>[at(n)[0]-12,at(n)[1]-24];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const stops=[2,1,.5,0,-1,-1.5];
const presets=[2,1.5,1,.5,0,-1,-1.5];
const coefficient=(k:number)=>k===.5?'\\tfrac12':Math.abs(k)===1.5?(k<0?'-':'')+'\\tfrac32':String(k);
const label=(k:number)=>k===.5?'二分之一':Math.abs(k)===1.5?(k<0?'負':'')+'二分之三':signed(k);
function describe(k:number){
  if(k===2)return '把兩支藍箭頭接起來，方向不變，長度加倍。';
  if(k===1)return '兩支箭頭同向、等長，表示相等向量。';
  if(k===.5)return '只走一半，向右 2 格、向上 1 格。';
  if(k===0)return '留在原點，箭頭縮成一點。零向量沒有指定方向。';
  if(k===-1)return '走一樣遠，方向相反。這就是上一課的反向量。';
  if(Math.abs(k)===1.5)return (k<0?'反向':'同向')+'，長度是原來的二分之三倍。另一側的虛線箭頭一樣長。';
  return (k>0?'同向':'反向')+'，長度是原來的 '+Math.abs(k)+' 倍。';
}
function equation(k:number){
  const a='\\overrightharpoon{a}';
  if(k===-1)return '(-1)'+a+'=-'+a+'=(-4,-2)';
  if(k===0)return '0'+a+'=\\overrightharpoon{0}=(0,0)';
  return coefficient(k)+'(4,2)=('+(4*k)+','+2*k+')';
}

export function Scaling({s,teacher,update}:ScaleProps){
  const {link,active}=useLink();
  const {ref,visible,bringIntoView}=useVisibleStage<HTMLElement>();
  const [playback,setPlayback]=useState(()=>!teacher&&!s.viewed&&!s.carried&&s.k===2&&!reduced()?'auto':'idle');
  const playing=playback==='auto';
  const [k,show]=useState(s.k);
  const [sample,setSample]=useState(k);
  const moving=sample!==k;
  const compare=!moving&&Math.abs(k)===1.5;
  const copy=k===2?Math.max(0,sample-1):0;
  const remember=useRef(update);
  remember.current=update;
  // Keep the formula still at each stop. Give zero and the return journey
  // time to register before extending the arrow in the opposite direction.
  useEffect(()=>{
    if(!visible||!playing){setSample(k);return;}
    const next=stops[stops.indexOf(k)+1];
    if(next===undefined){
      setPlayback('idle');
      remember.current({k});
      return;
    }
    let frame=0,start:number|undefined;
    function move(now:number){
      start??=now;
      const t=Math.min(1,(now-start)/820);
      if(t===1){show(next);setSample(next);return;}
      setSample(k+(next-k)*t*t*(3-2*t));
      frame=requestAnimationFrame(move);
    }
    const timer=setTimeout(()=>{frame=requestAnimationFrame(move);},k===0||k===-1||k===2?3500:2350);
    return ()=>{clearTimeout(timer);cancelAnimationFrame(frame);};
  },[visible,playing,k]);
  function select(n:number){
    setPlayback('idle');show(n);setSample(n);update({k:n});
  }
  function referenceLink(n:number){
    return {className:'vs-return','aria-label':'在圖 1 對照'+(n===-1?'負一倍':n===0?'零倍':n===.5?'一半':label(n)+'倍'),
      'aria-pressed':k===n&&!moving,onClick:()=>{
        select(n);
        bringIntoView();
      }};
  }
  function toggle(){
    if(playing&&visible){select(k);setPlayback('paused');return;}
    if(playback==='idle'){show(2);setSample(2);}
    bringIntoView();
    setPlayback('auto');
  }
  return <div className="vo-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">從連走兩次到反向走</h2>
      <p className="book-prose">沿 <button {...link('u')}><Tex math="\overrightharpoon{a}=(4,2)"/></button> 連走兩次，合起來向右 8 格、向上 4 格。這段位移可以寫成</p>
      <Tex display math="\overrightharpoon{a}+\overrightharpoon{a}=2\overrightharpoon{a}=(8,4)"/>
      <p className="book-prose">只走<button {...referenceLink(.5)}>一半</button>，兩個分量也都減半。若<button {...referenceLink(0)}>停在原地</button>，或是反向走，位移又會怎麼變？</p>
      <p className="book-prose">用 <Tex math="k"/> 表示倍數。圖 1 的<button {...link('x')}>綠箭頭 <Tex math="k\overrightharpoon{a}"/></button> 表示原向量的 <Tex math="k"/> 倍。</p>
    </div>
    <figure ref={ref} className="vi-plane vo-board vs-movie" data-panel="main" data-playing={playing&&visible}>
      <div className="vi-toolbar"><b>圖 1　向量的伸縮與反向</b>
        <button className="c3-link vs-replay" onClick={toggle}>
          {playing&&visible?<><Pause size={15}/>暫停</>:playback==='idle'?<><RotateCcw size={15}/>重播</>:
            <><Play size={15}/>{playing?'播放':'繼續播放'}</>}
        </button>
      </div>
      <p className="vi-instruction">藍箭頭是原向量。點選倍數，可停在那一步對照。</p>
      <svg viewBox="0 0 360 226" role="img" aria-label={'係數 '+label(k)+'，向量 '+pair([4*k,2*k])+'。'+describe(k)}>
        <path d="M12 118H348 M180 13V210" stroke="#c7c2b7"/>
        <path d="M24 196L336 40" stroke="#aaa59b" strokeDasharray="5 5"/>
        {[-2,-1,0,1,2].map(n=><circle key={n} cx={at(n)[0]} cy={at(n)[1]} r="3" fill="#b2ada5"/>)}
        {[0,1,2].map(n=><path key={n} opacity={n===2?copy:1} d={'M'+reference(n)+'L'+at(n)} stroke="#a5a39d" strokeDasharray="3 3"/>)}
        <g {...link('u')}>
          <Arrow start={reference(0)} end={reference(1)} color={indigo} wide={active==='u'}/>
          <text x="194" y="59" fill={indigo}>a</text>
          <path d="M194 45h11l-4 -4" fill="none" stroke={indigo} strokeWidth="1.4"/>
          <g className="vs-copy" opacity={copy}>
            <Arrow start={reference(1)} end={reference(2)} color={indigo} wide={active==='u'}/>
            <text x="268" y="23" fill={indigo}>a</text><path d="M268 9h11l-4 -4" fill="none" stroke={indigo} strokeWidth="1.4"/>
          </g>
        </g>
        {compare&&<g className="vs-shadow" aria-hidden="true">
          <Arrow start={at(0)} end={at(-k)} color="#799c99"/>
          {[-1.5,1.5].map(n=><text className="vs-point" key={n} x={at(n)[0]} y={at(n)[1]+26}
            textAnchor="middle" fill={n===k?green:'#576d71'}>{pair([4*n,2*n])}</text>)}
        </g>}
        <g {...link('x')}>
          {Math.abs(sample)<.07?<circle cx="180" cy="118" r="6" fill={green}/>:
            <Arrow start={at(0)} end={at(sample)} color={green} wide={active==='x'}/>}
          {!compare&&Math.abs(sample)>.25&&<g transform={'translate('+at(sample)+')'}>
            <text x="-5" y={sample<0?25:29} fill={green}>ka</text>
            <path d={sample<0?"M5 11h10l-4 -4":"M5 15h10l-4 -4"} stroke={green} strokeWidth="1.5" fill="none"/>
          </g>}
        </g>
        <text x="189" y="146" fill="#393951">O</text>
      </svg>
      <div className="vi-readout" data-moving={moving}>
        <button {...link('x')}><Tex math={equation(k)}/></button>
      </div>
      <div className="vo-direction" data-moving={moving} aria-live={playing?'off':'polite'}>
        {Math.abs(k)===1.5?<>{k<0?'反向':'同向'}，與虛線箭頭等長。<br/>
          <Tex math={k<0?'|-\\tfrac32|=\\tfrac32':'|\\tfrac32|=\\tfrac32'}/>，長度是原來的 <Tex math="\tfrac32"/> 倍。</>:describe(k)}
      </div>
      <div className="vi-actions vs-stops" role="group" aria-label="選擇係數">
        {presets.map(n=><button key={n} className="c3-choice" aria-label={'係數 '+label(n)}
          aria-pressed={n===k&&!moving} onClick={()=>select(n)}><Tex math={coefficient(n)}/></button>)}
      </div>
    </figure>
    <div className="vo-after space-y-3">
      <h3 className="c3-heading">負一倍就是反向量</h3>
      <p className="book-prose">沿用上一課的記法，去程的位移是 <Tex math="\overrightharpoon{a}"/>，回程就是
        <button {...referenceLink(-1)}><Tex math="-\overrightharpoon{a}"/></button>。兩個分量都變號，正好是各乘上 <Tex math="-1"/>。</p>
      <Tex display math="(-1)(4,2)=(-4,-2)=-\overrightharpoon{a}"/>
      <h3 className="c3-heading">係數積</h3>
      <p className="book-prose">把向量 <Tex math="\overrightharpoon{a}"/> 的兩個分量都乘上<b>同一個實數</b> <Tex math="k"/>，得到的向量稱為兩者的<b>係數積</b>，記作 <Tex math="k\overrightharpoon{a}"/>。</p>
      <Tex display math="k(x,y)=(kx,ky)"/>
      <h3 className="c3-heading">方向與長度</h3>
      <p className="book-prose">比較圖 1 的 <button {...referenceLink(1.5)}><Tex math="\tfrac32\overrightharpoon{a}"/></button> 和 <button {...referenceLink(-1.5)}><Tex math="-\tfrac32\overrightharpoon{a}"/></button>。兩支箭頭從 O 指向相反的方向，長度卻都是原來的 <Tex math="\tfrac32"/> 倍。</p>
      <p className="book-prose">對非零向量，正倍同向，負倍反向，零倍得到零向量。長度不會是負數，所以要把原長乘上<b>係數的絕對值</b>。</p>
      <Tex display math="|k\overrightharpoon{a}|=|k|\,|\overrightharpoon{a}|"/>
      {!teacher&&!s.viewed&&<ReadThrough onReach={()=>update({viewed:true})}/>}
    </div>
  </div>;
}
