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

function Angle({o,a,compare,scaling,numbered}:{o:Point;a:number;compare:boolean;scaling:boolean;numbered:boolean}){
  if(!a)return null;
  if(a===90)return <path d={'M'+o+'h14v-14h-14'} stroke={indigo} strokeWidth="1.6" fill="none"/>;
  // While OA grows from one unit its label can pass through the angle.
  const degrees=numbered&&exact(a);
  const [x,y]=scaling&&a>=60&&a<=95?polar(o,a*.6,72):polar(o,a/2,degrees?56:43);
  // Keep the angle symbol clear of BH when the perpendicular crosses the arc.
  const footX=polar(o,a,6*unit)[0];
  const labelX=numbered&&a<90&&Math.abs(x-footX)<10?footX+(x<footX?-10:10):x;
  return <g>
    <path d={'M'+o+'h29A29 29 0 0 0 '+polar(o,a,29)+'Z'} fill={indigo} opacity=".07"/>
    <path d={'M'+(o[0]+29)+' '+o[1]+'A29 29 0 0 0 '+polar(o,a,29)} stroke={indigo} fill="none" strokeWidth="1.6"/>
    {a>=35&&<text className="dp-letter" x={labelX} y={y+5} fill={indigo}>{degrees?a+'°':'θ'}</text>}
    {compare&&a===120&&<>
      <path d="M152 176 A28 28 0 0 1 166 151.75" stroke={ochre} fill="none" strokeWidth="1.5"/>
      <text className="dp-letter" x="138" y="157" fill={ochre}>60°</text>
    </>}
  </g>;
}

const O:Point=[180,176],unit=24;
function Drop({a,len,ontoB,lit=false,measure=true}:{a:number;len:number;ontoB:boolean;lit?:boolean;measure?:boolean}){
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
    {!collinear&&a!==90&&<>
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
    {measure&&length!==0&&<g transform={'translate('+O+') rotate('+-dir+')'}>
      <g transform={'translate(0 '+(ontoB?-10:34)+')'}>
        <g className="pm-measure">
          <path d={'M0 -4V4M0 0H'+length+'m0 -4v8'} stroke={ochre} strokeWidth={lit?3.5:2.2} fill="none"/>
        </g>
      </g>
    </g>}
  </g>;
}

function Given({a,len,ontoB=false,drag=false,scaling=false,lit='',compare=false}:{a:number;len:number;ontoB?:boolean;drag?:boolean;scaling?:boolean;lit?:string;compare?:boolean}){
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
    <Angle o={O} a={a} compare={compare} numbered={drag} scaling={scaling}/>
  </>;
}


// H is a point. Its coordinate is a signed number, while the span measures distance.
function FootScale({p,lit,hide}:{p:number;lit:string;hide:boolean}){
  const x=O[0]+p*unit;
  const tick=hide?'？':show(p);
  const middle=Math.abs(p)===3;
  return <g className="pm-ruler" aria-hidden="true">
    <path d={'M'+x+' 199V223'} stroke={ochre} strokeDasharray="3 3"/>
    <path d="M22 223H338" stroke="#85818a" strokeWidth="1.4"/>
    {Array.from({length:13},(_,i)=>{
      const px=O[0]+(i-6)*unit;
      return <path key={i} d={'M'+px+' 217v'+(i%3?9:13)} stroke="#76737b" strokeWidth={i%3?1.2:1.7}/>;
    })}
    <path className="pm-distance" d={'M180 223H'+x} stroke={lit==='route'?'#343249':'#767283'} strokeWidth={lit==='route'?6:3}/>
    {[-6,0,6].map(n=><text key={n} x={180+n*unit} y="248" fill={p===n?ochre:'#565260'}>{show(n)}</text>)}
    <circle className="pm-coordinate" cx={x} cy="223" r={lit==='y'?7:5} fill={ochre} stroke="#fffefa" strokeWidth="1.2"/>
    {middle&&<text x={x} y="248" fill={ochre}>{tick}</text>}
  </g>;
}

const missing=99;
function ProjectionCheck({complete,angle}:{complete:boolean;angle:number}){
  const {s,pick,change,tone}=useProduct();
  const pair=complete?[-3,3]:s.picks.signs??[missing,missing];
  function select(i:number,value:number){
    const next=[...pair];
    next[i]=value;
    change('angle',120);
    pick('signs',next);
    if(!next.includes(missing))tone(next[0]===-3&&next[1]===3);
  }
  return <div className="pm-check">
    <p>比較兩次的垂足位置。夾角為 120° 時，H 對應哪個數？它離 O 多遠？</p>
    <table aria-label="比較 60° 和 120° 時 H 對應的數與距離">
      <thead><tr><th scope="col">夾角</th><th scope="col">H 的位置</th><th scope="col">有向投影<Tex math="p"/></th><th scope="col">投影長<Tex math="|p|"/></th></tr></thead>
      <tbody>
        <tr aria-current={angle===60}><th scope="row">60°</th><td>O 右方 3 格</td><td>3</td><td>3</td></tr>
        <tr aria-current={angle===120}><th scope="row">120°</th><td>O 左方 3 格</td>{pair.map((v,i)=><td key={i}>
          <select aria-label={'120° 的'+(i?'投影長':'有向投影')} value={v} disabled={complete}
            onChange={e=>select(i,Number(e.target.value))}>
            <option value={missing} disabled>？</option>
            <option value={3}>3</option><option value={0}>0</option><option value={-3}>−3</option>
          </select>
        </td>)}</tr>
      </tbody>
    </table>
    {complete?<p className="c3-solution">H 從 O 的右方換到左方，有向投影從 3 變成 −3。兩次都離 O 有 3 格，投影長不變。</p>:
      angle===120&&!pair.includes(missing)&&<Feedback>{pair.includes(0)?'H 和 O 重合時才會是 0。現在兩點相距幾格？':
        pair[1]<0?'投影長是 O 和 H 之間的距離。距離可以是負數嗎？':
        '從 O 朝 A 是正向。120° 時，從 O 到 H 是朝哪個方向走？'}</Feedback>}
  </div>;
}

function AlongOA({complete}:{complete:boolean}){
  const {a,len,change}=useExample();
  const {link,active}=useLink();
  const [dragging,draggingNow]=useState(false);
  const angle=Math.round(useMotion(a,dragging?0:900));
  const base=useMotion(len,650);
  const {p}=shadowOf(angle);
  const b=polar(O,angle,6*unit);
  const conceal=!complete&&(angle===120||a===120);
  const equality=exact(angle)?'=':'\\approx';
  const location=angle===90?'H 與 O 重合':angle<90?'H 在 O 的右方':'H 在 O 的左方';
  const observation=angle===90?'H 與 O 重合，對應的數和距離都是 0。':
    (angle===0||angle===180?'B 在直線上，H 就是 B。':'')+location+'，'+(angle<90?'對應正數。':'對應負數。');
  function move(n:number){change('angle',clamp(n));}
  function drag(svg:SVGSVGElement,cx:number,cy:number){
    const pt=new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM()!.inverse());
    if(Math.hypot(pt.x-O[0],pt.y-O[1])<10)return;
    move(Math.atan2(Math.max(0,O[1]-pt.y),pt.x-O[0])*180/Math.PI);
  }
  return <div className="dp-pair pm-sign">
    <div className="space-y-3">
      <p>圖 2 固定向右的水平向量 <Tex math={vector('OA')}/>，讓長度為 6 的向量 <Tex math={vector('OB')}/> 繞著 O 轉動。兩個非零向量從同一點出發，取 0° 到 180° 的角作為<b>夾角</b>。圖中 <Tex math="\theta=\angle AOB"/>。</p>
      <p>把直線 OA 當作數線，以 O 為原點，從 O 往 A 的方向為正向。每格代表 1 單位。</p>
      <p>夾角為 60° 時，H 在 O 的右方 3 格，對應的數是 3。點選圖下的 <b>120°</b>，看看 H 移到了哪一邊。</p>
    </div>
    <figure className="pm-art" data-panel="angle">
      <svg className="dp-touch" viewBox="0 0 360 258" role="slider" aria-label="兩向量的夾角" tabIndex={0}
        aria-valuemin={0} aria-valuemax={180} aria-valuenow={angle}
        aria-valuetext={angle+' 度，'+location+(conceal?'':'，對應的數 '+show(p)+'，距離 '+show(Math.abs(p)))}
        onKeyDown={e=>{
          if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
          e.preventDefault();move(e.key==='Home'?0:e.key==='End'?180:a+(['ArrowLeft','ArrowUp'].includes(e.key)?1:-1));
        }}
        onPointerDown={e=>{
          const svg=e.currentTarget;
          const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
          if(pt.y>O[1]+16)return;
          draggingNow(true);svg.setPointerCapture(e.pointerId);drag(svg,e.clientX,e.clientY);
        }}
        onLostPointerCapture={()=>draggingNow(false)}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e.currentTarget,e.clientX,e.clientY);}}>
        <Given a={angle} len={base} drag lit={active} compare={complete&&active==='acute'}/>
        <Drop a={angle} len={base} ontoB={false} lit={active==='y'} measure={false}/>
        <FootScale p={p} lit={active} hide={conceal}/>
        <DragPoint at={b} color={green} hint={!dragging}/>
      </svg>
      <figcaption>圖 2　拖曳 B，觀察垂足 H　θ ＝ {angle}°</figcaption>
      <div className="pm-angles" role="group" aria-label="比較夾角">{[0,60,90,120,180].map(n=>
        <button key={n} aria-pressed={a===n} onClick={()=>move(n)}>{n}°</button>)}</div>
      <div className="dp-readout">
        <span data-lit={active==='y'}>{complete?'有向投影 p':'H 對應的數'} {conceal?'＝ ？':(exact(angle)?'＝ ':'≈ ')+show(p)}</span>
        <span data-lit={active==='route'}>{complete?'投影長':'距離'} {conceal?'＝ ？':(exact(angle)?'＝ ':'≈ ')+show(Math.abs(p))}</span>
      </div>
      {complete?<div className="pm-scale">
        <span><Tex math={'|'+vector('OA')+'|='+Number(base.toFixed(2))}/></span>
        <button className="c3-link" onClick={()=>change('shortOA',len===4?1:0)}>{len===4?'把藍箭頭縮短一半':'還原藍箭頭的長度'}</button>
      </div>:<p className="dp-note">{conceal?'比較 H 的位置和它到 O 的距離，再填下表。':observation}</p>}
    </figure>
    <div className="space-y-3">
      <h3>有向投影與投影長</h3>
      <p className="book-prose">把數線上<button {...link('y')}>H 對應的數</button>記作 <Tex math="p"/>，稱為 <Tex math={vector('OB')}/> 在 <Tex math={vector('OA')}/> 方向上的<b>有向投影</b>。<b><Tex math="p"/> 是純量</b>，可以是正數、負數或 0。</p>
      <p className="book-prose"><button {...link('route')}>H 到 O 的距離</button>稱為<b>投影長</b>。這段距離等於 <Tex math="|p|"/>，一定大於或等於 0。</p>
      <ProjectionCheck complete={complete} angle={a}/>
      <ReadingBeat visible={complete} className="space-y-3 pt-2">
        <h3>用夾角求有向投影</h3>
        <p className="book-prose">把數線當作橫軸。B 和 H 的橫坐標相同，所以 <Tex math="p"/> 就是 <Tex math={vector('OB')}/> 的水平分量。由餘弦的定義，</p>
        <Tex display math="\textcolor{#a34810}{p}=\textcolor{#087a68}{|\overrightharpoon{OB}|}\cos\theta"/>
        <div className="pm-calc" data-lit={active==='y'}>
          <Tex display math={'p=\\textcolor{#087a68}{6}\\cos '+angle+'^\\circ'+equality+'\\textcolor{#a34810}{'+Number(p.toFixed(2))+'}'}/>
        </div>
        <p className="book-prose">{angle===120?<>直角三角形內的銳角是 <button {...link('acute')}><Tex math="\angle BOH=60^\circ"/></button>。上式用的是兩向量的夾角 <Tex math="\angle AOB=120^\circ"/>，餘弦值為負，和 H 在 O 的左方相符。</>:observation}</p>
        <p>若只把 <Tex math={vector('OB')}/> 的長度減半，<Tex math="6\cos\theta"/> 就變成 <Tex math="3\cos\theta"/>，有向投影跟著減半。若只把 <Tex math={vector('OA')}/> 的長度減半，直線和正方向都沒變，垂足 H 和有向投影也就不變。</p>
      </ReadingBeat>
    </div>
  </div>;
}

const vector=(label:string)=>'\\overrightharpoon{'+label+'}';
const ink=(color:string,n:string|number)=>'\\textcolor{'+color+'}{'+n+'}';
const relation=(a:number)=>exact(a)?'=':'\\approx';
const cosine=(a:number,n:number,color:string)=>ink(color,n)+'\\cos '+a+'^\\circ';

// Each part of figure 3 follows its own place in the text. Only the two
// stretches need intermediate frames. An off-screen pause keeps elapsed time.
type Scene=readonly (readonly [name:string,ms:number])[];
const buildScene=[['projection',2500],['unit',2600],['toTwo',900],['double',2600],['toFour',900]] as const;
const swapScene=[['alongA',2400],['drawK',1800],['alongB',2800],['baseB',1700],['multiplyB',2200]] as const;

function useScene(track:Scene,seen:boolean,save:()=>void){
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLElement>();
  const [index,go]=useState(seen?-1:0);
  const [paused,pause]=useState(false);
  const [fraction,move]=useState(0);
  const elapsed=useRef(0);
  const [beat,ms]=track[index]??['complete',0];
  const final=beat==='complete';
  const stopped=paused||!visible;
  function finish(){
    go(-1);pause(false);elapsed.current=0;move(0);save();
  }
  function replay(){
    bringIntoView();pause(false);elapsed.current=0;move(0);go(0);
  }
  useEffect(()=>{
    if(index<0)return;
    if(final||passed||quiet()){finish();return;}
    if(stopped)return;
    const start=performance.now();
    const left=ms-elapsed.current;
    let frame=0;
    if(beat==='toTwo'||beat==='toFour'){
      const tick=(now:number)=>{
        const t=Math.min(1,Math.max(0,1-(start+left-now)/ms));
        move(t*t*(3-2*t));
        if(t<1)frame=requestAnimationFrame(tick);
      };
      frame=requestAnimationFrame(tick);
    }
    let ended=false;
    const timer=window.setTimeout(()=>{
      ended=true;
      elapsed.current=0;move(0);
      if(index+1===track.length)finish();
      else go(index+1);
    },left);
    return ()=>{
      window.clearTimeout(timer);cancelAnimationFrame(frame);
      if(!ended)elapsed.current+=performance.now()-start;
    };
  },[index,beat,ms,track.length,stopped,passed]);
  return {ref,beat,final,stopped,fraction,finish,replay,paused,toggle:()=>pause(!paused)};
}

function Playback({scene,children}:{scene:ReturnType<typeof useScene>;children:React.ReactNode}){
  return <div className="vi-actions">
    {scene.final?<>{children}
      {!quiet()&&<button className="c3-link" onClick={scene.replay}><RotateCcw size={15}/>重播</button>}</>:
      <><button className="c3-link" onClick={scene.toggle}>{scene.paused?'繼續播放':'暫停'}</button>
        <button className="c3-link" onClick={scene.finish}>看完整算式</button></>}
  </div>;
}

function BaseProduct(){
  const {a,len,change}=useExample();
  const {s,done}=useProduct();
  const {active,link}=useLink();
  const seen=done('read')||s.floor===1||s.values.ontoB!==undefined||!!s.values.scaled||quiet();
  const scene=useScene(len===2?buildScene.slice(0,3):buildScene,seen,()=>change('scaled',1));
  const {beat,final,fraction}=scene;
  const manual=useMotion(len,720);
  const length=final?manual:beat==='toFour'?2+2*fraction:beat==='double'?2:beat==='toTwo'?1+fraction:1;
  const moving=final?manual!==len:beat==='toTwo'||beat==='toFour';
  const hasBase=beat!=='projection';
  const {p,product}=shadowOf(a,false,length);
  const sign=p<0?'H 在 O 的左方，有向投影為負。':p===0?'H 與 O 重合，有向投影為 0。':'H 在 O 的右方，有向投影為正。';
  const note=beat==='projection'?sign:beat==='unit'?'基準長是 1，乘積就等於有向投影。':
    moving?'只改變基準長，垂足 H 留在原處。':p===0?'有向投影是 0，乘積仍是 0。':
    length===2?<>兩段各長 1，合起來取 <Tex math="p+p=2p"/>。</>:
    <>基準長加倍，乘積從 <Tex math="2p"/> 變成 <Tex math="4p"/>。</>;
  return <>
    <div className="dp-pair pm-build">
      <div className="space-y-3">
        <h2 className="c3-heading">為什麼要乘上基準向量的長度？</h2>
        <p>現在想用一個數，同時反映兩個向量的長度和夾角。</p>
        <p>把兩段相同的位移首尾相接，位移就加倍了。我們希望這個數也能分段相加。這樣，<b>任一個向量加倍，這個數也跟著加倍</b>。</p>
        <p className="book-prose">圖 3（甲）中，取 <Tex math={vector('OA')}/> 作為<b>基準向量</b>，它的長度 <button {...link('u')}><Tex math={'|'+vector('OA')+'|'}/></button> 稱為<b>基準長</b>。</p>
        <p className="book-prose">先讓基準長為 1，這個數就取<button {...link('y')}>有向投影 <Tex math="p"/></button>。接著讓基準長加倍。</p>
      </div>
      <figure ref={scene.ref} className="pm-art pm-weight" data-panel="weight" data-beat={beat} data-paused={scene.stopped&&!final}>
        <svg viewBox="0 0 360 260" role="img" aria-label={'沿 OA 投影，基準長 '+show(length)+'，有向投影 '+show(p)}>
          <Given a={a} len={length} lit={active} scaling/>
          <Drop a={a} len={length} ontoB={false} lit={active==='y'||beat==='projection'}/>
          <g stroke={indigo} fill="none" strokeWidth={active==='u'?2.5:1.5}>
            <path d={'M180 223v9m0 -4h'+length*unit+'m0 -5v9'}/>
            {[1,2,3].filter(n=>n<length).map(n=><path key={n} d={'M'+(180+n*unit)+' 225v6'}/>)}
          </g>
          {!moving&&<text x={180+length*unit/2} y="249" fill={indigo}>{length}</text>}
        </svg>
        <figcaption>圖 3（甲）　以 O 到 A 為正向，夾角 {a}°</figcaption>
        <p className="pm-narration" aria-live="polite">{note}</p>
        <div className="pm-building" data-moving={moving}>
          <span className="pm-factor" data-lit={active==='u'}>{hasBase&&!moving&&<>
            <Tex math={ink(indigo,length)}/><Tex math="\times"/>
          </>}</span>
          <span className="pm-constant" data-lit={active==='y'}>
            <Tex math={'\\underbrace{('+cosine(a,6,green)+')}_{\\textstyle '+ink(ochre,'p'+relation(a)+Number(p.toFixed(2)))+'}'}/>
          </span>
          <span className="pm-result">{hasBase&&!moving&&<Tex math={relation(a)+Number(product.toFixed(2))}/>}</span>
        </div>
        <Playback scene={scene}>
          <button className="c3-link" onClick={()=>change('shortOA',len===4?1:0)}>
            <ArrowLeftRight size={16}/>改看基準長 {len===4?2:4}
          </button>
        </Playback>
      </figure>
      <ReadingBeat visible={seen||final} className={'pm-factor-text space-y-3'+(final?'':' pm-replaying')}>
        <p>兩段長 1 的位移接起來，基準長變成 2，對應的數就是 <Tex math="p+p=2p"/>。同樣地，基準長是 4，就取 <Tex math="4p"/>。</p>
        <p>推廣到任意的基準長，要讓這個數與基準長成正比，可以這樣算。</p>
        <Tex display math={ink(indigo,'\\text{基準長}')+'\\times'+ink(ochre,'\\text{有向投影}')}/>
        <p>只把 <Tex math={vector('OA')}/> 的長度加倍，第一個因數加倍。只把 <Tex math={vector('OB')}/> 的長度加倍，第二個因數加倍。兩種情形都讓乘積加倍。</p>
      </ReadingBeat>
    </div>
    <ReadingBeat visible={seen||final} className="pm-second space-y-6">
      <InnerProduct/>
    </ReadingBeat>
  </>;
}

function ProductRow({b,a,len,active,beat,choose}:{
  b:boolean;a:number;len:number;active:boolean;beat:string;choose:()=>void;
}){
  const v=shadowOf(a,b,len);
  const base=b?'OB':'OA',baseInk=b?green:indigo;
  const projected=!b||!['alongA','drawK'].includes(beat);
  const multiplied=!b||beat==='multiplyB'||beat==='complete';
  const projection=cosine(a,v.moving,b?indigo:green);
  const factor=exact(a)?ink(ochre,number(v.p)):'('+projection+')';
  return <button className="pm-row" disabled={beat!=='complete'} aria-pressed={active} onClick={choose}
    aria-label={'沿 '+base+(projected?'，有向投影 '+show(v.p):'')+(multiplied?'，乘積 '+show(v.product):'')}>
    <span style={{color:baseInk}}>沿 <Tex math={vector(base)}/></span>
    <span>
      {projected&&<span className="pm-val"><small>有向投影</small><Tex math={projection+relation(a)+ink(ochre,Number(v.p.toFixed(2)))}/></span>}
      {(multiplied||beat==='baseB')&&<span className="pm-product"><small>乘積</small>
        <span><Tex math={ink(baseInk,v.base)+'\\times'+factor}/>{multiplied&&<Tex className="pm-total" math={relation(a)+Number(v.product.toFixed(2))}/>}</span>
      </span>}
    </span>
  </button>;
}

function InnerProduct(){
  const {a,len,change}=useExample();
  const {s,done}=useProduct();
  const {active,link}=useLink();
  const ready=done('read')||s.floor===1||s.values.ontoB!==undefined||quiet();
  const scene=useScene(swapScene,ready,()=>change('ontoB',1));
  const {beat,final}=scene;
  const [trace,setTrace]=useState(!ready);
  const ontoB=final?s.values.ontoB!==0:beat!=='alongA';
  const base=ontoB?'OB':'OA',other=ontoB?'OA':'OB';
  const {p,product}=shadowOf(a,ontoB,len);
  const point=ontoB?'A':'B',foot=ontoB?'K':'H';
  const baseColor=ontoB?green:indigo;
  const explanation=beat==='alongA'?'保留以 O 到 A 為正向算出的乘積，兩支箭頭都不動。':
    beat==='drawK'?a===0||a===180?'A 在直線 OB 上，垂足 K 就是 A。':'從 A 向直線 OB 作垂線，垂足是 K。':
    beat==='alongB'?p===0?'K 和 O 重合，這次的有向投影也是 0。':p<0?'K 落在負向的一側，有向投影為負。':'K 落在正向的一側，有向投影為正。':
    !final?'換成以 O 到 B 為正向，乘上基準長 6。':
    '兩個乘積'+(exact(a)?'都是':'都約為')+show(product)+'。點算式可回看作圖。';
  function choose(b:boolean){
    setTrace(b!==ontoB);
    change('ontoB',b?1:0);
  }
  function direction(b:boolean){
    const term=link(b?'v':'u');
    return <button {...term} data-lit={term['data-lit']||ontoB===b}
      aria-label={b?'OB 方向':'OA 方向'} onClick={e=>{term.onClick(e);if(final)choose(b);}}><Tex math={vector(b?'OB':'OA')}/> 的方向</button>;
  }
  const eq=relation(a);
  return <>
    <div className="dp-pair pm-inner">
      <div className="space-y-3">
        <h2 className="c3-heading">交換投影方向，乘積會變嗎？</h2>
        <p className="book-prose">以 {direction(false)} 為正向時，取 B 在直線 OA 上的正射影 H。換成以 {direction(true)} 為正向時，取 A 在直線 OB 上的正射影 K。</p>
        <p>改以 <Tex math={vector('OB')}/> 為基準，先看 K 在 O 的哪一側，再把新的有向投影乘上基準長 6。</p>
      </div>
      <figure ref={scene.ref} className="pm-art pm-swap" data-panel="swap" data-base={base} data-beat={final?'compare':beat} data-paused={!final&&scene.stopped}>
        <svg viewBox="0 0 360 252" role="img" aria-label={'OA 長 '+len+'，OB 長 6，夾角 '+a+' 度。把 '+point+' 投影到直線 '+base+'，垂足是 '+foot+'。'+explanation}>
          <Given a={a} len={len} ontoB={ontoB} lit={active||(beat==='baseB'?'v':'')}/>
          {[false,true].map(b=><g key={String(b)} aria-hidden={b!==ontoB}
            className={b!==ontoB?'pm-out':beat==='alongA'||(final&&!trace)?'':'pm-switch'}>
            <Drop a={a} len={len} ontoB={b} lit={beat==='alongB'}/>
          </g>)}
        </svg>
        <figcaption>圖 3（乙）　夾角 {a}°　<span style={{color:indigo}}><Tex math={'|'+vector('OA')+'|='+len}/></span><span style={{color:green}}><Tex math={'|'+vector('OB')+'|=6'}/></span></figcaption>
        <p className="pm-narration" aria-live="polite">{explanation}</p>
        <div className="pm-rows" role="group" aria-label="對照兩種算法">
          {[false,true].map(b=><ProductRow key={String(b)} b={b} a={a} len={len} active={ontoB===b} beat={beat} choose={()=>choose(b)}/>)}
        </div>
        <Playback scene={scene}>
          <button className="c3-link" onClick={()=>choose(!ontoB)}><ArrowLeftRight size={16}/>交換投影方向</button>
        </Playback>
      </figure>
      <ReadingBeat visible={ready||final} className={'pm-reason space-y-3'+(final?'':' pm-replaying')}>
        <h3>把兩個有向投影寫回乘式</h3>
        <p>{a===90?'兩支箭頭互相垂直，兩個有向投影和兩個乘積都是 0。':
          <>兩個有向投影不同，兩個乘積卻{exact(a)?'都是':'都約為'} {show(product)}。</>}這是巧合嗎？</p>
        <Tex display math={ink(indigo,len)+'('+ink(green,6)+'\\cos\\theta)='+ink(indigo,len)+'\\times'+ink(green,6)+'\\times\\cos\\theta'}/>
        <Tex display math={ink(green,6)+'('+ink(indigo,len)+'\\cos\\theta)='+ink(green,6)+'\\times'+ink(indigo,len)+'\\times\\cos\\theta'}/>
        <p>換個方向投影，夾角 <Tex math="\theta"/> 沒變。兩個長度只交換了相乘的順序，乘積當然相同。</p>
      </ReadingBeat>
    </div>
    <ReadingBeat visible={ready||final} className="pm-definition space-y-4">
      <h2 className="c3-heading">內積的意義</h2>
      <p>用一個向量的長度乘上另一個向量在這個方向上的有向投影，得到的數稱為兩向量的<b>內積</b>。中間的點讀作「內積」。</p>
      <div className={final?'pm-example':'pm-example pm-replaying'}>
        <p>圖 3（乙）目前以 <Tex math={vector(base)}/> 的方向為正向，<Tex math="p"/> 是 <Tex math={vector(other)}/> 在這個方向上的有向投影。</p>
        <Tex display math={vector(base)+'\\cdot'+vector(other)+'=\\underbrace{'+ink(baseColor,'|'+vector(base)+'|')+'}_{\\text{基準長}}\\times\\underbrace{'+ink(ochre,'p')+'}_{\\text{有向投影}}'}/>
        <Tex display math={'='+ink(baseColor,ontoB?6:len)+'\\times'+(exact(a)?ink(ochre,number(p)):'('+ink(ochre,(ontoB?len:6)+'\\cos '+a+'^\\circ')+')')+eq+Number(product.toFixed(2))}/>
      </div>
      <div className="c3-rule space-y-2">
        <p>設兩個非零向量 <Tex math="\overrightharpoon{u}"/>、<Tex math="\overrightharpoon{v}"/> 的夾角為 <Tex math="\theta"/>，則</p>
        <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>
        <p>內積是一個<b>純量</b>。交換兩向量，內積不變，這就是<b>內積的交換律</b>。</p>
        <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=\overrightharpoon{v}\cdot\overrightharpoon{u}"/>
      </div>
      <p>兩向量都非零時，內積的正負取決於 <Tex math="\cos\theta"/>。夾角小於 90° 時為正，大於 90° 時為負，兩向量互相垂直時為 0。</p>
      <p><b>零向量</b>沒有指定的方向，無法談夾角。另規定它與任何向量的內積都是 0。</p>
      <WorkExample/>
      <EndOfReading/>
    </ReadingBeat>
  </>;
}

function WorkExample(){
  const {teacher}=useProduct();
  const [angle,turn]=useState(60);
  const a=Math.round(useMotion(angle,850));
  const force=shadowOf(a,true).p;
  const from:Point=[108,136],to=polar(from,a,108);
  const end=from[0]+force*27;
  const eq=exact(a)?'=':'\\approx';
  return <details className="dp-detail pm-work" open={teacher}>
    <summary>應用（選讀）　斜拉箱子時，拉力做了多少功？</summary>
    <p>箱子沿地面向右移動 3 公尺。每次都用 4 牛頓的力拉箱子，只改變拉力的方向。拉力做的功會一樣嗎？</p>
    <div className="pm-work-pair">
      <figure className="pm-art">
        <svg viewBox="0 0 352 236" role="img" aria-label={'箱子向右移動 3 公尺，拉力與水平夾角 '+a+' 度，水平分量 '+show(force)+' 牛頓'}>
          <path d="M10 181H342" stroke="#a39d8d" strokeWidth="2"/>
          <g fill="none" stroke="#9f998d" strokeDasharray="5 4">
            <rect x="252" y="126" width="74" height="54" rx="4"/>
          </g>
          <g stroke="#876444" strokeWidth="1.7">
            <rect x="34" y="126" width="74" height="54" rx="4" fill="#ebd5b5"/>
            <path d="M40 133H102V173H40Z M40 133L102 173 M40 173L102 133" fill="none" opacity=".7"/>
          </g>
          <path d="M108 136H236" stroke="#999382" strokeDasharray="4 3"/>
          {a>0&&a<90&&<path d={'M'+to+'V153'} stroke={ochre} strokeWidth="1.8" strokeDasharray="4 3"/>}
          {force>0&&<Arrow start={[108,153]} end={[end,153]} color={ochre}/>}
          <text className="pm-label" x="178" y="174" fill={ochre}>水平分量 {show(force)} N</text>
          <Arrow start={from} end={to} color={green}/>
          <text className="pm-label" x={to[0]+44} y={to[1]-16} fill={green}>拉力 4 N</text>
          {a===90?<path d="M108 120h16v16" stroke={indigo} strokeWidth="1.6" fill="none"/>:
            a>0&&<path d={'M132 136A24 24 0 0 0 '+polar(from,a,24)} fill="none" stroke={indigo}/>}
          {a===60&&<text className="dp-letter" x="145" y="123" fill={indigo}>60°</text>}
          <Arrow start={[71,199]} end={[289,199]} color={indigo}/>
          <text className="pm-label" x="180" y="224" fill={indigo}>位移 3 m</text>
        </svg>
        <figcaption>圖 4　改變拉力方向，位移不變</figcaption>
        <div className="vi-actions" role="group" aria-label="拉力方向">
          {['水平拉','斜向上拉','鉛直拉'].map((label,i)=>{
            const t=[0,60,90][i];
            return <button className="c3-choice" key={t} aria-pressed={angle===t} onClick={()=>turn(t)}>{label}</button>;
          })}
        </div>
      </figure>
      <div>
        <p>定力 <Tex math="\overrightharpoon{F}"/> 所做的<b>功</b>等於力與位移 <Tex math="\overrightharpoon{s}"/> 的內積。沿位移方向看，只要把拉力的水平分量乘上位移大小。</p>
        <Tex display math="W=\overrightharpoon{F}\cdot\overrightharpoon{s}"/>
        <Tex display math={'=('+ink(green,4)+'\\cos '+a+'^\\circ)\\times '+ink(indigo,3)}/>
        <Tex display math={eq+Number((3*force).toFixed(2))+'\\,\\mathrm{J}'}/>
        <p className="dp-note">{a===90?'拉力與位移垂直，水平分量為 0，這個力沒有做功。':a===0?'拉力全部沿著位移方向，做功 12 焦耳。':
          '水平分量'+(exact(a)?'是':'約為')+show(force)+' 牛頓，做功'+(exact(a)?'':'約')+show(force*3)+' 焦耳。'}</p>
      </div>
    </div>
  </details>;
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
      report('內積的數值相同，但你求的是另一個方向的有向投影。題目要沿哪個向量？');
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
  return <PracticeCard num={2} title="由內積反求有向投影" solved={done('inverse')&&done('base')}>
    <p>已知 <Tex math="|\overrightharpoon{u}|=6"/>、<Tex math="|\overrightharpoon{v}|=4"/>，且 <Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=-18"/>。求 <Tex math="\overrightharpoon{v}"/> 在 <Tex math="\overrightharpoon{u}"/> 方向上的有向投影。</p>
    <Fill id="inverse" label="有向投影" math="p=" answer={answers[1][0]}
      hint={n=>n===3?'投影長是 3。內積為負，有向投影帶什麼符號？':n===-4.5?'除以 4 得到的是另一方向的有向投影。這次沿哪個方向？':'用基準向量的長度乘上 p，結果應是 −18。可以直接輸入算式。'}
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
  const signs=crossed||(s.picks.signs?.[0]===-3&&s.picks.signs[1]===3);
  return <section id="exploration" className="space-y-6 pm">
    <Horizontal/>
    <div className="pm-lead pm-intro space-y-3">
      <h2 className="c3-heading">用數線描述垂足的位置</h2>
      <p>圖 1 找到了點 B 在直線 OA 上的正射影 H。現在固定這條直線，讓 B 移動。怎麼用一個數來描述 H 的位置？</p>
    </div>
    {!started&&<ReadThrough onReach={()=>start(true)}/>}
    <ReadingBeat visible={started} className="pm-middle">
      <AlongOA complete={signs}/>
      {signs&&!done('shadow')&&<ReadThrough onReach={()=>solve('shadow')}/>}
    </ReadingBeat>
    <ReadingBeat visible={crossed} className="pm-next space-y-6">
      <BaseProduct/>
      <After ids="read">
        <Compose/>
        <After ids="compose">
          <WorkingBack/>
          <After ids="inverse base"><Notes>
            <dt>有向投影</dt><dd>以非零向量 <Tex math="\overrightharpoon{u}"/> 的方向為正向，<Tex math="\overrightharpoon{v}"/> 在這個方向上的有向投影是純量 <Tex math="p=(\overrightharpoon{u}\cdot\overrightharpoon{v})/|\overrightharpoon{u}|"/>，投影長是 <Tex math="|p|"/>。</dd>
            <dt>內積</dt><dd>基準長乘上有向投影。兩向量都非零時，<Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>。交換兩向量，內積相同。</dd>
            <dt>垂直判定</dt><dd>兩向量都非零時，內積為 0 與互相垂直等價。零向量與任何向量的內積都是 0。</dd>
          </Notes></After>
        </After>
      </After>
    </ReadingBeat>
  </section>;
}
