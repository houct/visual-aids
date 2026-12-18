import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeftRight, RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow, DragPoint, green, indigo, ochre } from './VectorPlane';
import { ReadThrough, ReadingBeat, useLink } from './VectorReading';
import { useVisibleStage } from './useVisibleStage';
import { After, Collect, EndOfReading, Fill, Notes, useProduct } from './ProductTasks';
import { Feedback } from './OperationFeedback';
import { shadowOf } from './products';
import type { Point } from './vectorModel';
import './projectionMeaning.css';

const show=(n:number)=>String(Number(n.toFixed(2))).replace('-','−');
const number=(n:number)=>n<0?'('+show(n)+')':show(n);
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n:number)=>Math.min(180,Math.max(0,Math.round(n)));
const exact=(a:number)=>a%60===0||a===90;
const polar=([x,y]:Point,angle:number,r:number):Point=>[x+r*Math.cos(angle*Math.PI/180),y-r*Math.sin(angle*Math.PI/180)];
const screen=([x,y]:Point,unit:number,pt:Point):Point=>[x+unit*pt[0],y-unit*pt[1]];

// Keep the perpendicular attached to the rotating line, even on reversal.
function useMotion(target:number,ms:number){
  const [value,set]=useState(target);
  const current=useRef(target);
  useEffect(()=>{
    const from=current.current;
    if(from===target)return;
    if(!ms||quiet()){current.current=target;set(target);return;}
    let frame=0;
    const start=performance.now();
    function tick(now:number){
      const t=Math.max(0,Math.min(1,(now-start)/ms));
      current.current=from+(target-from)*t*t*(3-2*t);
      set(current.current);
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[target,ms]);
  return !ms||quiet()?target:value;
}

function Horizontal(){
  const {link,active}=useLink();
  const {s,change}=useProduct();
  const tilted=!!s.values.tilt;
  const t=useMotion(tilted?1:0,1400);
  const rad=Math.atan(.5)*t,deg=rad*180/Math.PI;
  const origin:Point=[62,224],unit=44;
  const b:Point=[194,48];
  const length=(3*Math.cos(rad)+4*Math.sin(rad))*unit;
  const h=polar(origin,deg,length),a=polar(origin,deg,5.65*unit);
  return <div className="dp-pair pm-start">
    <div className="space-y-3">
      <h2 className="c3-heading">從水平分量看正射影</h2>
      <p className="book-prose">向右 3 格、向上 4 格的位移，記作 <Tex math="(3,4)"/>。把起點移到原點 <Tex math="O"/>，終點就在 <Tex math="B=(3,4)"/>。</p>
      <p className="book-prose">從 B 向橫軸作垂線，垂足是 H。從 O 到 H 恰好向右 3 格，所以這段位移的<b>水平分量</b>是 3。</p>
    </div>
    <figure className="pm-art" data-panel="main">
      <svg viewBox="0 0 360 263" role="img" aria-label={tilted?'位移仍是 (3,4)，從 B 向斜線 OA 作垂線，交於 H':'從 O 向右 3 格到 H，再向上 4 格到 B'}>
        <g stroke="#dedbd1" strokeWidth="1">
          {[0,1,2,3,4,5,6].map(i=><path d={'M'+(62+unit*i)+' 29V244'} key={i}/>)}
          {[0,1,2,3,4].map(i=><path d={'M40 '+(224-unit*i)+'H339'} key={i}/>)}
        </g>
        <path d="M40 224H342m-5 -4 5 4-5 4 M62 244V20m-4 5 4-5 4 5" fill="none" stroke="#a7a397" strokeWidth="1.2"/>
        <text x="347" y="244" fill="#716f68">x</text>
        <text x="45" y="22" fill="#716f68">y</text>
        <path d={'M'+origin+'L'+b+'L'+h+'Z'} fill={ochre} opacity=".055"/>
        <g {...link('u')}>
          <path d={'M'+polar(origin,deg,-24)+'L'+polar(origin,deg,277)} stroke={indigo} opacity=".45" strokeWidth="1.4"/>
          <Arrow start={origin} end={a} color={indigo} wide={active==='u'}/>
          <text x={a[0]+6} y={a[1]-13} fill={indigo}>A</text>
        </g>
        <g {...link('y')} fill={ochre}>
          <path d={'M'+b+'L'+h} stroke={ochre} strokeDasharray="5 4" strokeWidth={active==='y'?3.4:2}/>
          <g transform={'translate('+origin+') rotate('+-deg+')'}>
            <path d={'M'+length+' -10h-10v10'} stroke={ochre} strokeWidth="1.6" fill="none"/>
            <path d={'M0 0H'+length} stroke={ochre} strokeWidth={active==='y'?7:4} />
            <circle cx={length} r={active==='y'?6:4} stroke="white" strokeWidth="1"/>
            <text className="pm-label" x={length/2} y="23" opacity={1-t}>向右 3</text>
          </g>
          <text className="dp-letter" x={h[0]+t*10} y={h[1]+22}>H</text>
          <text className="pm-label" opacity={1-t} x="229" y="139">向上 4</text>
        </g>
        <Arrow start={origin} end={b} color={green}/>
        <text x="202" y="32" fill={green}>B (3, 4)</text>
        <text x="47" y="244">O</text>
      </svg>
      <figcaption>圖 1　{tilted?'沿斜線看同一段位移':'沿水平方向看位移'}
        <button className="c3-link" onClick={()=>change('tilt',tilted?0:1)}>
          <RotateCcw size={15}/>{tilted?'回到水平':'把 OA 轉斜'}
        </button>
      </figcaption>
    </figure>
    <div className="space-y-3">
      <h3>換一個方向看</h3>
      <p className="book-prose">讓 <button {...link('u')}>直線 OA</button> 從水平的位置繞著 O 轉動。B 留在原處，從 B 作的垂線卻要跟著轉，<button {...link('y')}>垂足 H</button> 也就移動了。</p>
      <p className="book-prose">不論直線朝哪個方向，垂足 H 都稱為點 B 在直線 OA 上的<b>正射影</b>。</p>
    </div>
  </div>;
}


// The two diagrams read the same angle and length, including after a reload.
function useExample(){
  const {s,change}=useProduct();
  const a=s.values.angle??s.values.compareAngle??60;
  const len=s.values.shortOA?2:4;
  return {a,len,change};
}

function Angle({o,a,compare}:{o:Point;a:number;compare:boolean}){
  if(!a)return null;
  if(a===90)return <path d={'M'+o+'h14v-14h-14'} stroke={indigo} strokeWidth="1.6" fill="none"/>;
  const [x,y]=polar(o,a/2,43);
  return <g>
    <path d={'M'+o+'h29A29 29 0 0 0 '+polar(o,a,29)+'Z'} fill={indigo} opacity=".07"/>
    <path d={'M'+(o[0]+29)+' '+o[1]+'A29 29 0 0 0 '+polar(o,a,29)} stroke={indigo} fill="none" strokeWidth="1.6"/>
    {a>=35&&<text className="dp-letter" x={x} y={y+5} fill={indigo}>θ</text>}
    {compare&&a===120&&<>
      <path d="M152 176 A28 28 0 0 1 166 151.75" stroke={ochre} fill="none" strokeWidth="1.5"/>
      <text className="dp-letter" x="138" y="157" fill={ochre}>60°</text>
    </>}
  </g>;
}

const O:Point=[180,176],unit=24;
function Drop({a,len,ontoB,lit=false}:{a:number;len:number;ontoB:boolean;lit?:boolean}){
  const mask=useId();
  const {foot,p}=shadowOf(a,ontoB,len);
  const [x,y]=screen(O,unit,foot);
  const from=ontoB?polar(O,0,len*unit):polar(O,a,6*unit);
  const dir=ontoB?a:0;
  const length=p*unit;
  const side=ontoB?1:-1;
  const size=Math.min(9,Math.abs(length)*.65,Math.hypot(from[0]-x,from[1]-y)*.6);
  const corner=length>0?-size:size;
  const nearO=Math.abs(length)<24;
  const offset=nearO?Math.sign(p)*13:0;
  const label=ontoB?'K':'H';
  const collinear=a===0||a===180;
  const line='M'+from+'L'+[x,y];
  return <g fill={ochre} pointerEvents="none">
    {!collinear&&<>
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="252">
          <path className="pm-trace" d={line} stroke="white" strokeWidth="6" pathLength="1" strokeDasharray="1 1"/>
        </mask>
      </defs>
      <path d={line} mask={'url(#'+mask+')'} stroke={ochre} strokeWidth="2" strokeDasharray="5 4"/>
    </>}
    <g className="pm-foot">
      {size>2&&<path transform={'translate('+x+' '+y+') rotate('+-dir+')'} d={'M0 '+side*size+'h'+corner+'v'+(-side*size)} fill="none" stroke={ochre} strokeWidth="1.5"/>}
      <circle cx={x} cy={y} r={lit?6:4.2} stroke="#fffefa" strokeWidth="1.2"/>
      {a===90?<text className="dp-letter" x="164" y="198">O, {label}</text>:
        <text className="dp-letter" x={ontoB?x+(p<0?14:-18):x+offset} y={ontoB?y+(p<0?20:-12):y+21}>{label}</text>}
    </g>
    {length!==0&&<g transform={'translate('+O+') rotate('+-dir+')'}>
      <g transform={'translate(0 '+(ontoB?-10:34)+')'}>
        <g className="pm-measure">
          <path d={'M0 0H'+length} stroke={ochre} strokeWidth={lit?6:3.6} strokeLinecap="round"/>
          {Math.abs(length)>12&&<path d={'M'+length+' 0l'+(-Math.sign(length)*10)+' -5v10Z'}/>}
        </g>
      </g>
    </g>}
  </g>;
}

function Given({a,len,ontoB=false,drag=false,lit=''}:{a:number;len:number;ontoB?:boolean;drag?:boolean;lit?:string}){
  const A=polar(O,0,len*unit),B=polar(O,a,6*unit);
  const {p}=shadowOf(a,ontoB,len);
  const dir=ontoB?a:0;
  const nearA=!ontoB&&Math.abs(p-len)*unit<31;
  const collinear=a===0||a===180;
  const six=polar(polar(O,a,107),a+(a<90?90:-90),17);
  return <>
    {drag&&<path d="M36 176A144 144 0 0 1 324 176" className="dp-guide"/>}
    <path d={'M'+polar(O,dir,ontoB?-Math.max(len*unit+12,45):-170)+'L'+polar(O,dir,ontoB?158:170)} className="dp-guide"/>
    {!drag&&<path d={'M'+O+'L'+(ontoB?B:A)} stroke={ontoB?green:indigo} strokeWidth="13" strokeLinecap="round" opacity=".12"/>}
    <Arrow start={O} end={B} color={green} wide={lit==='v'}/>
    <Arrow start={O} end={A} color={indigo} wide={lit==='u'}/>
    <text className="dp-letter" x={B[0]+(a>90?-16:16)} y={B[1]-9} fill={green}>B</text>
    <text className="dp-letter" x={A[0]+(nearA?15:0)} y={nearA||ontoB&&a>142?159:198} fill={indigo}>A</text>
    {!collinear&&<text className="dp-letter" x={six[0]} y={six[1]+5} fill={green}>6</text>}
    {a!==90&&<text className="dp-letter" x={ontoB?162:Math.abs(p)<1?180-Math.sign(p)*12:180} y="198">O</text>}
    <Angle o={O} a={a} compare={drag}/>
  </>;
}


function AlongOA(){
  const {a,len,change}=useExample();
  const {link,active}=useLink();
  const [dragging,draggingNow]=useState(false);
  const angle=Math.round(useMotion(a,dragging?0:600));
  const base=useMotion(len,650);
  const {p}=shadowOf(angle);
  const b=polar(O,angle,6*unit);
  const equality=exact(angle)?'=':'\\approx';
  function move(n:number){change('angle',clamp(n));}
  function drag(svg:SVGSVGElement,cx:number,cy:number){
    const pt=new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM()!.inverse());
    if(Math.hypot(pt.x-O[0],pt.y-O[1])<10)return;
    move(Math.atan2(Math.max(0,O[1]-pt.y),pt.x-O[0])*180/Math.PI);
  }
  return <div className="dp-pair pm-sign">
    <div className="space-y-3">
      <p className="book-prose">圖 2 把 OA 放回水平，取從 O 到 A 的方向為正。讓長度為 6 的 <Tex math="\overrightharpoon{OB}"/> 轉動，看看 H 怎樣移動。</p>
      <p className="book-prose">從 O 到 H 的<button {...link('y')}>帶正負號的位移量</button>，稱為 <Tex math="\overrightharpoon{OB}"/> 在 <Tex math="\overrightharpoon{OA}"/> 方向上的<b>有向投影</b>，記作 <Tex math="p"/>。</p>
      <p>線段 <Tex math="\overline{OH}"/> 的長度稱為<b>投影長</b>，等於 <Tex math="|p|"/>。</p>
    </div>
    <figure className="pm-art" data-panel="angle">
      <svg className="dp-touch" viewBox="0 0 360 222" role="slider" aria-label="兩向量的夾角" tabIndex={0}
        aria-valuemin={0} aria-valuemax={180} aria-valuenow={a} aria-valuetext={angle+' 度，有向投影 '+show(p)}
        onKeyDown={e=>{
          if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
          e.preventDefault();move(e.key==='Home'?0:e.key==='End'?180:a+(['ArrowLeft','ArrowUp'].includes(e.key)?1:-1));
        }}
        onPointerDown={e=>{
          draggingNow(true);e.currentTarget.setPointerCapture(e.pointerId);drag(e.currentTarget,e.clientX,e.clientY);
        }}
        onLostPointerCapture={()=>draggingNow(false)}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e.currentTarget,e.clientX,e.clientY);}}>
        <Given a={angle} len={base} drag lit={active}/>
        <Drop a={angle} len={base} ontoB={false} lit={active==='y'}/>
        <DragPoint at={b} color={green} hint={!dragging}/>
      </svg>
      <figcaption>圖 2　拖曳 B，觀察 H 的位置{!exact(angle)&&'（'+angle+'°）'}</figcaption>
      <div className="pm-angles" role="group" aria-label="比較夾角">{[0,60,90,120,180].map(n=>
        <button key={n} aria-pressed={a===n} onClick={()=>move(n)}>{n}°</button>)}</div>
      <div className="dp-readout" data-lit={active==='y'}>
        <span>有向投影 p {exact(angle)?'＝':'≈'} {show(p)}</span>
        <span>投影長 {exact(angle)?'＝':'≈'} {show(Math.abs(p))}</span>
      </div>
      <p className="dp-note">{angle===90?'H 與 O 重合，沿 OA 的位移為 0。':angle===120?'三角形內的銳角是 60°，兩向量的夾角卻是 120°。':
        (angle===0||angle===180?'B 在直線上，H 就是 B。':'')+(angle<90?'H 在 O 的右邊，p 為正。':'H 在 O 的左邊，p 為負。')}</p>
      <div className="pm-scale">
        <span>OA 長 {show(base)}</span>
        <button className="c3-link" onClick={()=>change('shortOA',len===4?1:0)}>{len===4?'把 OA 縮短一半':'還原 OA 的長度'}</button>
      </div>
    </figure>
    <div className="space-y-3">
      <p>比較圖 2 的 60° 和 120°。兩次 H 都離 O 有 3 格遠，一次在右邊，一次在左邊，所以有向投影分別是 3 和 −3。</p>
      <h3>用夾角求有向投影</h3>
      <p>兩個非零向量從同一點出發，所夾的角取 0° 到 180°，稱為兩向量的<b>夾角</b>。圖中 <Tex math="\theta=\angle AOB"/>。</p>
      <p className="book-prose">以 O 為原點，<Tex math="p"/> 就是 B 的橫坐標。由餘弦的定義，</p>
      <Tex display math="\textcolor{#a34810}{p}=\textcolor{#087a68}{|\overrightharpoon{OB}|}\cos\theta"/>
      <div className="pm-calc" data-lit={active==='y'}>
        <Tex display math={'p=\\textcolor{#087a68}{6}\\cos '+angle+'^\\circ'+equality+'\\textcolor{#a34810}{'+Number(p.toFixed(2))+'}'}/>
      </div>
    </div>
  </div>;
}

function InnerProduct(){
  const {a,len,change}=useExample();
  const {s,teacher}=useProduct();
  const {ref,visible,passed}=useVisibleStage<HTMLElement>();
  const {ref:heading,visible:atSwap}=useVisibleStage<HTMLHeadingElement>();
  const [demo,setDemo]=useState(()=>!teacher&&!quiet()&&!s.completed.includes('read')&&s.values.ontoB===undefined);
  const [reversed,showSecond]=useState(false);
  const ontoB=s.values.ontoB===undefined?reversed:s.values.ontoB===1;
  const base=ontoB?'OB':'OA';
  const {p,product,moving}=shadowOf(a,ontoB,len);
  const [switched,setSwitched]=useState(false);
  const {active,link}=useLink();
  const point=ontoB?'A':'B',foot=ontoB?'K':'H';
  const baseColor=ontoB?green:indigo;
  const symbol=(s:string)=>'\\overrightharpoon{'+s+'}';
  const eq=exact(a)?'=':'\\approx';
  // No progress depends on playback. Both calculations remain readable.
  useEffect(()=>{
    if(!demo)return;
    if(passed){setDemo(false);return;}
    if(!visible||!atSwap||active)return;
    const timer=window.setTimeout(()=>{
      showSecond(true);setSwitched(true);setDemo(false);
    },5200);
    return ()=>window.clearTimeout(timer);
  },[demo,visible,passed,atSwap,active,a,len]);
  function switchTo(b:boolean){
    setDemo(false);
    change('ontoB',b?1:0);
    if(b!==ontoB)setSwitched(true);
  }
  return <>
    <div className="pm-lead space-y-3">
      <h2 className="c3-heading">從有向投影到內積</h2>
      <p>在圖 2 中，即使把 OA 縮短一半，直線仍是同一條，垂足 H 和有向投影都不變。</p>
      <p>如果這支箭頭代表推力，長度就很重要了。同樣把箱子沿施力方向推動 3 公尺，推力加倍，做的功也加倍。一般來說，定力所做的功等於<b>力的大小</b>乘上<b>位移在施力方向上的有向投影</b>。</p>
    </div>
    <div className="dp-pair pm-inner">
      <div className="space-y-3">
        <p>向量也有這樣的乘法。選一個向量作為<b>基準向量</b>，用它的長度乘上另一個向量在這個方向上的有向投影，所得的數稱為兩向量的<b>內積</b>。</p>
        <p className="book-prose">圖 3 沿用剛才的兩支箭頭。沿 <button {...link(ontoB?'v':'u')}>{base} 方向</button> 看，{a===0||a===180?<>{point} 在直線上，垂足 {foot} 就是 {point}。</>:<>從 {point} 作垂線，垂足是 {foot}。</>}由此得到<button {...link('y')}>有向投影</button></p>
        <Tex display math={'p='+moving+'\\cos '+a+'^\\circ'+eq+'\\textcolor{'+ochre+'}{'+Number(p.toFixed(2))+'}'}/>
        <Tex display math={symbol(base)+'\\cdot'+symbol(ontoB?'OA':'OB')+'=\\underbrace{\\textcolor{'+baseColor+'}{|'+symbol(base)+'|}}_{\\text{基準長}}\\times\\underbrace{\\textcolor{'+ochre+'}{p}}_{\\text{有向投影}}'}/>
        <p>中間的點讀作「內積」。內積是一個數，稱為<b>純量</b>。</p>
      </div>
      <figure ref={ref} className="pm-art pm-swap" data-panel="swap" data-base={base}>
        <svg viewBox="0 0 360 252" role="img" aria-label={(ontoB?'A':'B')+' 投影到直線 '+base+'，夾角 '+a+' 度，有向投影 '+show(p)+'，內積 '+show(product)}>
          <Given a={a} len={len} ontoB={ontoB} lit={active}/>
          {[false,true].map(b=><g key={String(b)} aria-hidden={b!==ontoB}
            className={b!==ontoB?'pm-out':switched?'pm-switch':''}>
            <Drop a={a} len={len} ontoB={b} lit={active==='y'}/>
          </g>)}
        </svg>
        <figcaption>圖 3　OA 長 {len}，OB 長 6
          <button className="c3-link" onClick={()=>switchTo(!ontoB)}><ArrowLeftRight size={16}/>交換投影方向</button>
        </figcaption>
        <div className="pm-rows" role="group" aria-label="對照兩種算法">
          {[false,true].map(b=>{
            const v=shadowOf(a,b,len),active=ontoB===b;
            const baseColor=b?green:indigo,movingColor=b?indigo:green;

            return <button className="pm-row" aria-pressed={active} key={String(b)}
              aria-label={'沿 '+(b?'OB':'OA')+'，有向投影 '+show(v.p)+'，內積 '+show(v.product)} onClick={()=>switchTo(b)}>
              <span style={{color:baseColor}}>沿 {b?'OB':'OA'}</span>
              <span className={active&&switched?'pm-animate':''} key={active?'on':'off'}>
                <Tex math={'\\textcolor{'+baseColor+'}{'+v.base+'}\\times(\\textcolor{'+movingColor+'}{'+v.moving+'}\\cos '+a+'^\\circ)'}/>
                <Tex math={exact(a)?'='+v.base+'\\times\\textcolor{'+ochre+'}{'+number(v.p)+'}='+v.product:'\\approx '+Number(v.product.toFixed(2))}/>
              </span>
            </button>;
          })}
        </div>
      </figure>
      <div className="space-y-3">
        <h3 ref={heading}>交換投影方向</h3>
        <p>{a===90?'這時兩個垂足都在 O，兩次有向投影和內積都是 0。':
          <>沿 OA 和沿 OB 投影，得到的有向投影不同。為什麼算出的內積卻相同？</>}</p>
        <p>把兩個算式寫在一起。夾角沒變，只是長度 {len} 和 6 交換了相乘的順序。</p>
        <Tex display math={'\\textcolor{#4947be}{'+len+'}(\\textcolor{#087a68}{6}\\cos\\theta)=\\textcolor{#087a68}{6}(\\textcolor{#4947be}{'+len+'}\\cos\\theta)'}/>
      </div>
    </div>
    <div className="c3-rule space-y-2">
      <p>設兩個非零向量 <Tex math="\overrightharpoon{u}"/>、<Tex math="\overrightharpoon{v}"/> 的夾角為 <Tex math="\theta"/>，則</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>
      <p>交換兩向量，內積不變，這就是<b>內積的交換律</b>。</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=\overrightharpoon{v}\cdot\overrightharpoon{u}"/>
    </div>
    <p>兩向量都非零時，內積的正負取決於 <Tex math="\cos\theta"/>。夾角小於 90° 時為正，大於 90° 時為負，兩向量互相垂直時為 0。</p>
    <p><b>零向量</b>沒有指定的方向，無法談夾角。另規定它與任何向量的內積都是 0。</p>
  </>;
}

// The two choices have different mathematical roles, even if reversing them
// happens to give the same scalar product.
const choices=[
  {len:5,angle:120,value:-2.5},{len:8,angle:60,value:4},
  {len:8,angle:120,value:-4},{len:5,angle:60,value:2.5},
];
function Compose(){
  const {s,pick,done,solve,tone,answers}=useProduct();
  const [error,report]=useState('');
  const ok=done('compose');
  const [base,index]=ok?[5,2]:s.picks.compose??[0,-1];
  const c=choices[index];
  function check(){
    if(base===5&&c.value===answers[0][0]){
      solve('compose');report('');return;
    }
    tone(false);
    if(base===8&&c.len===5&&c.angle===120)
      report('內積的數值相同，但你求的是另一個方向的投影。題目要沿哪個向量？');
    else if(base!==5)report('先看「在 v 的方向上」。基準向量 v 的長度是多少？');
    else if(c.len===5)report('長 5 的向量已經是基準。要投影的是哪一支向量？');
    else report('60° 是直角三角形內的銳角。兩支箭頭的夾角是 120°，有向投影應該是正還是負？');
  }
  return <PracticeCard num={1} title="選定基準，列出內積算式" solved={ok}>
    <p>已知 <Tex math="|\overrightharpoon{u}|=8"/>、<Tex math="|\overrightharpoon{v}|=5"/>，夾角為 120°。先求 <Tex math="\overrightharpoon{u}"/> 在 <b><Tex math="\overrightharpoon{v}"/> 方向上</b>的有向投影，再求兩向量的內積。</p>
    <div className="dp-question" data-question="compose">
      <div className="pm-inputs">
        <label>基準長<select value={base} disabled={ok} onChange={e=>{pick('compose',[Number(e.target.value),index]);report('');}}>
          <option value={0} disabled>選長度</option><option>8</option><option>5</option>
        </select></label>
        <span>×</span>
        <label>有向投影<select value={index} disabled={ok} onChange={e=>{pick('compose',[base,Number(e.target.value)]);report('');}}>
          <option value={-1} disabled>選算式</option>
          {choices.map(({len,angle},i)=><option key={i} value={i}>{len} cos {angle}°</option>)}
        </select></label>
      </div>
      <div aria-live="polite" className="pm-preview">
        <Tex math={c?'p='+c.len+'\\cos '+c.angle+'^\\circ='+c.value:'p=\\square'}/>
        <Tex math={String.raw`\overrightharpoon{u}\cdot\overrightharpoon{v}=`+(base||'\\square')+'\\times'+(c?number(c.value):'\\square')+(base&&c?'='+base*c.value:'')}/>
      </div>
      {!ok&&<button className="c3-next" disabled={!base||!c} onClick={check}>核對列式</button>}
      {error&&!ok&&<Feedback>{error}</Feedback>}
      {ok&&<p className="c3-solution">沿著 <Tex math="\overrightharpoon{v}"/> 投影，基準長為 5。有向投影是 −4，所以內積為 −20。</p>}
    </div>
  </PracticeCard>;
}

function WorkingBack(){
  const {done,answers}=useProduct();
  return <PracticeCard num={2} title="由內積反求投影" solved={done('inverse')&&done('base')}>
    <p>已知 <Tex math="|\overrightharpoon{u}|=6"/>、<Tex math="|\overrightharpoon{v}|=4"/>，且 <Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=-18"/>。求 <Tex math="\overrightharpoon{v}"/> 在 <Tex math="\overrightharpoon{u}"/> 方向上的有向投影。</p>
    <Fill id="inverse" label="有向投影" math="p=" answer={answers[1][0]}
      hint={n=>n===3?'投影長是 3。內積為負，有向投影帶什麼符號？':n===-4.5?'除以 4 得到的是另一方向的投影。這次沿哪個方向？':'用基準向量的長度乘上 p，結果應是 −18。可以直接輸入算式。'}
      solution={<><Tex math="6p=-18"/>，所以 <Tex math="p=-18/6=-3"/>。</>}/>
    <After ids="inverse">
      <p>兩向量從同一點出發。保持 <Tex math="\overrightharpoon{v}"/> 不動，把基準 <Tex math="\overrightharpoon{u}"/> 改成 <Tex math="2\overrightharpoon{u}"/>。選出所有不變的量。</p>
      <Collect id="base" label="不變的量" items={['垂足位置','兩向量的內積','有向投影','基準長度']} answers={answers[1].slice(1)}
        hint={i=>i===1?'垂足沒移動，但乘上去的長度改變了。':i===3?'新基準的長度是原來的兩倍。':'直線與正方向都沒有改變。再看垂足和有向投影。'}
        solution="垂足不動，有向投影仍為 −3。基準長變成 12，內積就變成 12 × (−3) ＝ −36。"/>
    </After>
  </PracticeCard>;
}
export function Meaning(){
  const {s,done,solve}=useProduct();
  const [started,start]=useState(()=>done('shadow')||s.floor===1||s.values.angle!==undefined);
  const crossed=done('shadow')||s.floor===1;
  return <section id="exploration" className="space-y-6 pm">
    <Horizontal/>
    <div className="pm-lead pm-intro space-y-3">
      <h2 className="c3-heading">有向投影與投影長</h2>
      <p>垂足 H 告訴我們走到哪裡。要用一個數表示從 O 到 H 的位移，還得先約定正方向。</p>
    </div>
    {!started&&<ReadThrough onReach={()=>start(true)}/>}
    <ReadingBeat visible={started} className="pm-middle">
      <AlongOA/>
      {!done('shadow')&&<ReadThrough onReach={()=>solve('shadow')}/>}
    </ReadingBeat>
    <ReadingBeat visible={crossed} className="pm-next space-y-6">
      <InnerProduct/>
      <EndOfReading/>
      <After ids="read">
        <Compose/>
        <After ids="compose">
          <WorkingBack/>
          <After ids="inverse base"><Notes>
            <dt>有向投影</dt><dd>把 <Tex math="\overrightharpoon{v}"/> 投影到非零向量 <Tex math="\overrightharpoon{u}"/> 的方向，有向投影 <Tex math="p=(\overrightharpoon{u}\cdot\overrightharpoon{v})/|\overrightharpoon{u}|"/>，投影長是 <Tex math="|p|"/>。</dd>
            <dt>內積</dt><dd>基準長乘上有向投影。兩向量都非零時，<Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>。交換兩向量，內積相同。</dd>
            <dt>垂直判定</dt><dd>兩向量都非零時，內積為 0 與互相垂直等價。零向量與任何向量的內積都是 0。</dd>
          </Notes></After>
        </After>
      </After>
    </ReadingBeat>
  </section>;

}
