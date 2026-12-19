import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeftRight, RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow, DragPoint, green, indigo, ochre } from './VectorPlane';
import { ReadThrough, ReadingBeat, useLink } from './VectorReading';
import { Playback, quiet, useScene } from './ProjectionScenes';
import { After, Collect, EndOfReading, Fill, Notes, useProduct } from './ProductTasks';
import { Feedback } from './OperationFeedback';
import { shadowOf } from './products';
import type { Point } from './vectorModel';
import './projectionMeaning.css';

const show=(n:number)=>String(Number(n.toFixed(2))).replace('-','−');
const number=(n:number)=>n<0?'('+show(n)+')':show(n);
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
            <path d={'M0 0H'+(length-6)} stroke={ochre} strokeWidth={active==='y'||active==='shadow'?7:4}/>
            <path d={'M'+length+' 0l-14 -7v14Z'}/>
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
      <p className="book-prose">點 B 在直線 OA 上的<b>正射影</b>就是垂足 H。</p>
      <p className="book-prose">再看整段位移。起點 O 已經在直線上，投影後仍在 O，終點 B 則落在 H。把這兩點連起來，就得到<button {...link('shadow')}>從 O 指向 H 的橙箭頭</button>。</p>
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
        <text className="dp-letter" x={ontoB?x+(p<0?22:-18):x+offset} y={ontoB?y+(p<0?20:-12):y+21}>{label}</text>}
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
  const nearA=!ontoB&&Math.abs(p-len)*unit<(drag?21:31);
  const aAbove=nearA||ontoB&&a>142;
  const collinear=a===0||a===180;
  const six=polar(polar(O,a,107),a+(a<90?90:-90),17);
  return <>
    {drag&&<path d="M36 176A144 144 0 0 1 324 176" className="dp-guide"/>}
    <path d={'M'+polar(O,dir,ontoB?-Math.max(len*unit+12,45):-170)+'L'+polar(O,dir,ontoB?158:170)} className="dp-guide"/>
    {!drag&&<path d={'M'+O+'L'+(ontoB?B:A)} stroke={ontoB?green:indigo} strokeWidth="13" strokeLinecap="round" opacity=".12"/>}
    <Arrow start={O} end={B} color={green} wide={lit==='v'}/>
    <Arrow start={O} end={A} color={indigo} wide={lit==='u'}/>
    <text className="dp-letter" x={B[0]+(a>90?-16:16)} y={B[1]-9} fill={green}>B</text>
    <text className="dp-letter" x={A[0]+(nearA?16:0)} y={aAbove?159:198} fill={indigo}>A</text>
    {!collinear&&<text className="dp-letter" x={six[0]} y={six[1]+5} fill={green}>6</text>}
    {a!==90&&<text className="dp-letter" x={ontoB?162:Math.abs(p)<1?180-Math.sign(p)*12:180} y="198">O</text>}
    <Angle o={O} a={a} compare={compare} numbered={drag} scaling={scaling||ontoB}/>
  </>;
}


// H is a point. Its coordinate is a signed number, while the span measures distance.
function FootScale({p,lit,hide,span=true}:{p:number;lit:string;hide:boolean;span?:boolean}){
  const x=O[0]+p*unit;
  const tick=hide?'？':show(p);
  const middle=Math.abs(p)===3;
  return <g className="pm-ruler" aria-hidden="true">
    <path d={'M'+x+' 199V223'} stroke={ochre} strokeDasharray="3 3" strokeWidth={lit==='foot'||lit==='y'?2.5:1.5}/>
    <path d="M22 223H338" stroke="#85818a" strokeWidth="1.4"/>
    {Array.from({length:13},(_,i)=>{
      const px=O[0]+(i-6)*unit;
      return <path key={i} d={'M'+px+' 217v'+(i%3?9:13)} stroke="#76737b" strokeWidth={i%3?1.2:1.7}/>;
    })}
    {span&&<path className="pm-distance" d={'M180 217v12m0 -6H'+x+'m0 -6v12'} stroke={lit==='route'?'#343249':'#767283'} strokeWidth={lit==='route'?5.5:3.3}/>}
    {[-6,0,6].map(n=><text key={n} x={180+n*unit} y="248" fill={p===n?ochre:'#565260'}>{show(n)}</text>)}
    <circle className="pm-coordinate" cx={x} cy="223" r={lit==='y'?7:5} fill={ochre} stroke="#fffefa" strokeWidth="1.2"/>
    {middle&&<text x={x} y="248" fill={ochre}>{tick}</text>}
  </g>;
}

const missing=99;
const compareSteps=[['60',1550],['to90',720,true],['90',1650],['to120',720,true],['120',1750]] as const;
function ProjectionCheck({complete,angle,scene,onSelect}:{complete:boolean;angle:number;scene:ReturnType<typeof useScene>;onSelect:()=>void}){
  const focus=angle;
  const comparing=!scene.final;
  const rowAngle=comparing||complete&&[60,90,120].includes(angle)?angle:120;
  const rowP=shadowOf(rowAngle).p;
  const {s,pick,change,tone}=useProduct();
  const pair=complete?[-3,3]:s.picks.signs??[missing,missing];
  function select(i:number,value:number){
    const next=[...pair];
    next[i]=value;
    onSelect();
    change('angle',120);
    pick('signs',next);
    if(next[0]===-3&&next[1]===3&&!quiet())scene.start();
    if(!next.includes(missing))tone(next[0]===-3&&next[1]===3);
  }
  return <section ref={scene.ref} className="pm-check" data-beat={scene.beat}>
    <p>{complete?'以水平向右為正向，比較下列三種夾角。':'夾角變成 120° 時，H 在數線上的讀數是多少？它離 O 多遠？'}</p>
    <svg className="pm-pocket" viewBox="0 178 360 77" aria-hidden="true">
      <text x="27" y="198">{rowAngle}°</text>
      {Math.abs(rowP)>.85&&<text x={180+rowP*unit} y="195" fill={ochre}>H</text>}
      <text x="180" y="195">{rowP===0?'O, H':'O'}</text>
      <FootScale p={rowP} lit="" hide={!complete}/>
    </svg>
    <table aria-label={complete?'比較三種夾角的正射影、投影量和投影長':'比較 60° 和 120° 時的投影量和投影長'}>
      <thead><tr><th scope="col">夾角</th><th scope="col">{complete?<>正射影<Tex math={vector('OH')}/></>:'H 的位置'}</th><th scope="col">投影量<Tex math="p"/></th><th scope="col">投影長<Tex math="|p|"/></th></tr></thead>
      <tbody>
        <tr aria-current={focus===60}><th scope="row">60°</th><td>{complete?<HorizontalShadow x={3}/>: 'O 右方 3 格'}</td><td>3</td><td>3</td></tr>
        {complete&&<tr aria-current={focus===90}><th scope="row">90°</th><td><HorizontalShadow x={0}/></td><td>0</td><td>0</td></tr>}
        <tr aria-current={focus===120}><th scope="row">120°</th><td>{complete?<HorizontalShadow x={-3}/>: 'O 左方 3 格'}</td>{pair.map((v,i)=><td key={i}>
          <select aria-label={'120° 的'+(i?'投影長':'投影量')} value={v} disabled={complete}
            onChange={e=>select(i,Number(e.target.value))}>
            <option value={missing} disabled>？</option>
            <option value={3}>3</option><option value={0}>0</option><option value={-3}>−3</option>
          </select>
        </td>)}</tr>
      </tbody>
    </table>
    {complete?<div className="space-y-2">
      <p className="c3-solution">以 O 為原點，向右為 <Tex math="x"/> 軸正向。正射影沿橫軸，所以它的坐標是 <Tex math="(p,0)"/>。</p>
      <div className="pm-scan" aria-live="polite">
        {scene.final?'比較 60° 和 120°，箭頭反向，投影量變號，投影長都是 3。':scene.beat.startsWith('to')?'看著垂足 H，箭頭和線段一起改變。':focus===60?'60° 時，橙箭頭向右，讀數是 3，長度也是 3。':focus===90?'90° 時，H 與 O 重合。正射影是零向量，兩個讀數都是 0。':'120° 時，橙箭頭向左，讀數是 −3，長度仍是 3。'}
      </div>
      <Playback scene={{...scene,replay:()=>{onSelect();scene.replay();}}} label="重看三種夾角" skip="看完整對照"/>
    </div>:
      angle===120&&!pair.includes(missing)&&<Feedback>{pair.includes(0)?'H 和 O 重合時才會是 0。現在兩點相距幾格？':
        pair[1]<0?'投影長是 O 和 H 之間的距離。距離可以是負數嗎？':
        '從 O 朝 A 是正向。120° 時，從 O 到 H 是朝哪個方向走？'}</Feedback>}
  </section>;
}

function HorizontalShadow({x}:{x:number}){
  return <span className="pm-vector-cell">
    <svg viewBox="0 0 88 30" aria-hidden="true">
      <path d="M4 11H84" stroke="#ddd9d2" strokeWidth="1.4"/>
      <Arrow start={[44,11]} end={[44+x*12,11]} color={ochre}/>
      {x!==0&&<path d={'M44 21v8m0 -4h'+x*12+'m0 -4v8'} stroke="#767283" strokeWidth="2.5" fill="none"/>}
    </svg>
    <Tex math={'('+x+',0)'}/>
  </span>;
}

const readingSteps=[['onLine',1550],['lower',950,true],['position',2100],['distance',2000]] as const;
function AlongOA({complete}:{complete:boolean}){
  const {a,len,change}=useExample();
  const {s,pick}=useProduct();
  const {link,active}=useLink();
  const [dragging,draggingNow]=useState(false);
  const comparison=useScene(compareSteps,true,()=>{});
  const scene=useScene(readingSteps,complete||s.values.angle!==undefined||!!s.values.sawScale||quiet(),()=>change('sawScale',1));
  const {beat,final}=scene;
  const shift=beat==='onLine'?0:beat==='lower'?scene.fraction:1;
  const read=shift===1;
  const measure=final||beat==='distance';
  // The comparison is a temporary view. Do not overwrite the learner's angle.
  const chosen=useMotion(a,dragging||!comparison.final?0:900);
  const angle=Math.round(comparison.final?chosen:comparison.beat==='to90'?60+30*comparison.fraction:
    comparison.beat==='to120'?90+30*comparison.fraction:Number(comparison.beat));
  const base=useMotion(len,650);
  const {p}=shadowOf(angle);
  const b=polar(O,angle,6*unit);
  const conceal=!complete&&(angle===120||a===120);
  const equality=exact(angle)?'=':'\\approx';
  const location=angle===90?'H 與 O 重合':angle<90?'H 在 O 的右方':'H 在 O 的左方';
  const observation=angle===90?'H 與 O 重合，正射影是零向量，投影量和投影長都是 0。':
    (angle===0||angle===180?'B 在直線上，H 就是 B。':'')+location+'，'+(angle<90?'投影量為正。':'投影量為負。');
  function move(n:number){
    if(!final)scene.finish();
    if(!comparison.final)comparison.finish();
    const [at,guess]=s.picks.signK??[];
    if(at!==undefined&&clamp(n)!==at&&guess!==Math.sign(shadowOf(at,true).p))pick('signK',[]);
    change('angle',clamp(n));
  }
  function drag(svg:SVGSVGElement,cx:number,cy:number){
    const pt=new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM()!.inverse());
    if(Math.hypot(pt.x-O[0],pt.y-O[1])<10)return;
    move(Math.atan2(Math.max(0,O[1]-pt.y),pt.x-O[0])*180/Math.PI);
  }
  return <div className="dp-pair pm-sign">
    <div className="space-y-3">
      <p>圖 2 的藍箭頭 <Tex math={vector('OA')}/> 固定向右。以 O 為原點，向右為正，把直線 OA 畫成每格 1 單位的數線。</p>
      <p>讓長為 6 的綠箭頭 <Tex math={vector('OB')}/> 繞 O 轉動。兩個非零向量從同一點出發，取 0° 到 180° 的角作為<b>夾角</b>。這裡記作 <Tex math="\theta=\angle AOB"/>。</p>
      <p>夾角為 60° 時，H 在 O 的右方 3 格。對照 <b>120°</b> 的情形，看看 H 移到了哪裡。</p>
    </div>
    <figure ref={scene.ref} className="pm-art" data-panel="angle" data-beat={beat}>
      <svg className="dp-touch" viewBox="0 0 360 268" role="slider" aria-label="兩向量的夾角" tabIndex={0}
        aria-valuemin={0} aria-valuemax={180} aria-valuenow={angle}
        aria-valuetext={angle+' 度，'+location+(conceal?'':'，正射影'+(p===0?'是零向量':p>0?'向右':'向左')+(read?'，投影量 '+show(p):'')+(measure?'，投影長 '+show(Math.abs(p)):''))}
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
        <Drop a={angle} len={base} ontoB={false} lit={active==='foot'} measure={false}/>
        {read&&<g transform="translate(0 10)"><FootScale p={p} lit={active} hide={conceal} span={measure}/></g>}
        {shift>0&&<path d={'M180 176h'+p*unit} stroke={ochre} strokeWidth={active==='shadow'?8:6} opacity={active==='shadow' ? .42 : .14}/>}
        <g className="pm-shadow" transform={'translate(180 '+(176+35*shift)+') scale(.75)'} aria-hidden="true">
          <Arrow start={[0,0]} end={[p*unit/.75,0]} color={ochre} wide={active==='shadow'}/>
        </g>
        <DragPoint at={b} color={green} hint={!dragging}/>
      </svg>
      <figcaption>圖 2　{final?<>拖曳 B，觀察<button {...link('foot')}>垂足 H</button></>:beat==='onLine'?'橙箭頭從 O 指向 H':beat==='lower'?'向下平移，向量不變':beat==='position'?'在數線上讀出 H 的位置':'灰線段量出 O 到 H 的距離'}　θ ＝ {angle}°</figcaption>
      <div className="pm-angles" role="group" aria-label="比較夾角">{[0,60,90,120,180].map(n=>
        <button key={n} aria-pressed={(comparison.final?a:angle)===n} onClick={()=>move(n)}>{n}°</button>)}</div>
      <div className="dp-readout pm-triad">
        <button {...link('shadow')}>正射影<span>{p===0?'零向量':<><Tex math={vector('OH')}/>{p>0?' 向右':' 向左'}</>}</span></button>
        <button {...link('y')} style={{visibility:read?'visible':'hidden'}}>投影量<span>p {conceal?'＝ ？':(exact(angle)?'＝ ':'≈ ')+show(p)}</span></button>
        <button {...link('route')} style={{visibility:measure?'visible':'hidden'}}>投影長<span>|p| {conceal?'＝ ？':(exact(angle)?'＝ ':'≈ ')+show(Math.abs(p))}</span></button>
      </div>
      {comparison.final?<Playback scene={scene} label="重看箭頭與數線" skip="看完整圖解"/>:
        <div className="vi-actions"><button className="c3-link" onClick={comparison.finish}>回到所選夾角</button></div>}
    </figure>
    <div className="space-y-3">
      <h3>同一個 H，怎麼看出向量、讀數和長度？</h3>
      <p className="book-prose">從 O 指向<button {...link('foot')}>垂足 H</button> 的<button {...link('shadow')}>橙箭頭 <Tex math={vector('OH')}/></button>，就是 <Tex math={vector('OB')}/> 在 <Tex math={vector('OA')}/> 上的<b>正射影</b>，也稱為<b>投影</b>。把橙箭頭往下平移，向量不變。</p>
      <p className="book-prose">沿虛線往下看。以 O 到 A 為正向，H 在數線上的讀數稱為<button {...link('y')}>投影量 <Tex math="p"/></button>。它是<b>純量</b>。H 在 O 的右方時為正，在左方時為負，與 O 重合時為 0。</p>
      <p className="book-prose">正射影的長度叫作<button {...link('route')}>投影長</button>。數線上的灰線段標出 O 到 H 的距離，所以 <Tex math={'|'+vector('OH')+'|=|p|'}/>。</p>
      <ProjectionCheck complete={complete} angle={comparison.final?a:angle} scene={comparison} onSelect={()=>{if(!final)scene.finish();}}/>
      <ReadingBeat visible={complete} className="space-y-3 pt-2">
        <h3>用夾角求投影量</h3>
        <p className="book-prose">把這條數線當作橫軸。B 和 H 的橫坐標相同，所以 <Tex math="p"/> 就是 <Tex math={vector('OB')}/> 的水平分量。由餘弦的定義，</p>
        <Tex display math="\textcolor{#a34810}{p}=\textcolor{#087a68}{|\overrightharpoon{OB}|}\cos\theta"/>
        <div className="pm-calc" data-lit={active==='y'}>
          <Tex display math={'p=\\textcolor{#087a68}{6}\\cos '+angle+'^\\circ'+equality+'\\textcolor{#a34810}{'+Number(p.toFixed(2))+'}'}/>
        </div>
        <p className="book-prose">{angle===120?<>直角三角形內的銳角是 <button {...link('acute')}><Tex math="\angle BOH=60^\circ"/></button>。上式用的是兩向量的夾角 <Tex math="\angle AOB=120^\circ"/>，餘弦值為負，和 H 在 O 的左方相符。</>:observation}</p>
        <h3>只改變其中一支箭頭的長度</h3>
        <p>固定夾角，若把綠箭頭縮短一半，<Tex math="6\cos\theta"/> 就變成 <Tex math="3\cos\theta"/>，投影量也減半。換成把藍箭頭縮短一半呢？</p>
        <div className="pm-scale">
          <div className="pm-comparison" aria-label="比較同一夾角下的投影量">
            {[4,2].map(n=><div key={n} aria-current={len===n}>
              <svg viewBox="0 0 114 26" aria-hidden="true"><Arrow start={[6,13]} end={[6+unit*n,13]} color={indigo}/></svg>
              <Tex math={'|'+vector('OA')+'|='+n}/>
              <Tex math={'p'+equality+Number(p.toFixed(2))}/>
            </div>)}
          </div>
          <button className="c3-link" onClick={()=>change('shortOA',len===4?1:0)}>{len===4?'把藍箭頭縮短一半':'還原藍箭頭的長度'}</button>
        </div>
        <p>{angle===60&&<>當藍箭頭長 2 時，H 在 A 的右方 1 格。垂足落在<b>直線 OA</b> 上，也可以在線段 OA 以外。</>}藍箭頭從長 4 變成長 2，數線的正向沒變，H 也沒動。只看 <Tex math="p"/>，分不出藍箭頭有多長。{angle===90?'此時兩支箭頭垂直，無論怎麼縮短，投影量都是 0。':''}</p>
      </ReadingBeat>
    </div>
  </div>;
}

const vector=(label:string)=>'\\overrightharpoon{'+label+'}';
const ink=(color:string,n:string|number)=>'\\textcolor{'+color+'}{'+n+'}';
const relation=(a:number)=>exact(a)?'=':'\\approx';
const cosine=(a:number,n:number,color:string)=>ink(color,n)+'\\cos '+a+'^\\circ';

// Save the phase independently for each of the two explanations in figure 3.
const buildScene=[['projection',2500],['unit',2400],['toTwo',900,true],['addTwo',2700],['double',2300],['toFour',900,true],['addFour',2900]] as const;
const swapScene=[['alongA',2400],['drawK',1800,true],['alongB',2800],['baseB',1700],['multiplyB',2200]] as const;

function BaseProduct(){
  const {a,len,change}=useExample();
  const {s,done}=useProduct();
  const {active,link}=useLink();
  const seen=done('read')||s.floor===1||s.values.ontoB!==undefined||!!s.values.scaled||quiet();
  const scene=useScene(len===2?buildScene.slice(0,4):buildScene,seen,()=>change('scaled',1));
  const {beat,final,fraction}=scene;
  const manual=useMotion(len,720);
  const length=final?manual:beat==='addFour'?4:beat==='toFour'?2+2*fraction:
    beat==='double'||beat==='addTwo'?2:beat==='toTwo'?1+fraction:1;
  const moving=final?manual!==len:beat==='toTwo'||beat==='toFour';
  const adding=beat==='addTwo'||beat==='addFour';
  const hasBase=beat!=='projection'&&!adding&&!moving;
  const {p,product}=shadowOf(a,false,length);
  const note=beat==='projection'?'先固定綠箭頭和夾角，從 H 的位置讀出投影量 p。':
    beat==='unit'?'藍箭頭長 1，這一段取一次投影量 p。':
    moving?'沿原方向改變藍箭頭的長度，H 留在原處。':
    beat==='addTwo'?'兩段各長 1，把兩段對應的數加起來。':
    beat==='addFour'?'再接一段長 2 的位移，兩段各取兩次 p。':
    p===0?'兩支箭頭垂直，每段都取 0，相加仍是 0。':
    length===2?'兩個 p 相加，寫成 2 乘以 p。':'合起來長 4，總共取了四次 p。';
  // Never add rounded readings. For arbitrary angles the sum stays in terms of p.
  const part=length===4?2:1;
  const term=ink(ochre,exact(a)?number(part*p):part===1?'p':'2p');
  // On a direct jump or a reload, the learner may never have seen the two-unit subtotal.
  const sum=final&&length===4?Array(4).fill(ink(ochre,'p')).join('+')+'='+ink(indigo,4)+ink(ochre,'p'):
    exact(a)?term+'+'+term+'='+Number(product.toFixed(2)):term+'+'+term+'='+length+'p';
  return <>
    <div className="dp-pair pm-build">
      <div className="space-y-3">
        <h2 className="c3-heading">怎樣把兩支箭頭的長度都算進去？</h2>
        <p>綠箭頭加倍，投影量就加倍。我們希望找到一個數，讓藍箭頭加倍時，這個數也跟著加倍。</p>
        <p className="book-prose">以藍箭頭 <Tex math={vector('OA')}/> 為基準，把它的長度 <button {...link('u')}><Tex math={'|'+vector('OA')+'|'}/></button> 簡稱為<b>基準長</b>。</p>
        <p className="book-prose">把藍箭頭看成幾段首尾相接的位移。約定每走 1 單位，就記一次綠箭頭在這個方向上的<button {...link('y')}>投影量 <Tex math="p"/></button>。走完全程，把各段記下的數相加。</p>
      </div>
      <figure ref={scene.ref} className="pm-art pm-weight" data-panel="weight" data-beat={beat} data-paused={scene.stopped&&!final}>
        <svg viewBox="0 0 360 260" role="img" aria-label={'沿 OA 方向，基準長 '+show(length)+'，投影量 '+show(p)}>
          <Given a={a} len={length} lit={active} scaling/>
          <Drop a={a} len={length} ontoB={false} lit={active==='y'||beat==='projection'}/>
          <g stroke={indigo} fill="none" strokeWidth={active==='u'?2.5:1.5}>
            {Array.from({length:Math.ceil(length)},(_,i)=>
              <rect className="pm-unit" key={i} x={180+i*unit+1} y="220" width={Math.max(0,Math.min(1,length-i)*unit-2)} height="15" rx="2"
                fill={indigo} stroke="none" opacity={adding&&i>=part ? .32 : .14}/>)}
            <path d={'M180 222v12m0 -6h'+length*unit+'m0 -6v12'}/>
            {[1,2,3].filter(n=>n<length).map(n=><path key={n} d={'M'+(180+n*unit)+' 225v6'}/>)}
          </g>
          {!moving&&(adding?[0,1].map(i=><text key={i} x={180+(i+.5)*part*unit} y="250" fill={indigo}>{part}</text>):
            <text x={180+length*unit/2} y="250" fill={indigo}>{length}</text>)}
        </svg>
        <figcaption>圖 3（甲）　以 O 到 A 為正向，夾角 {a}°</figcaption>
        <p className="pm-narration" aria-live="polite">{note}</p>
        <div className="pm-building" data-moving={moving}>
          <span className="pm-constant" data-lit={active==='y'}>
            <Tex math={ink(ochre,'p')+'='+cosine(a,6,green)+relation(a)+ink(ochre,Number(p.toFixed(2)))}/>
          </span>
          <div className="pm-addition" aria-live="polite">
            {!moving&&(adding||final||beat==='double')&&<Tex key={length} math={sum}/>}
          </div>
          <div className="pm-times">
            {hasBase&&<>
              <span className="pm-factor" data-lit={active==='u'}><Tex math={ink(indigo,length)+'\\times'}/></span>
              <Tex math={ink(ochre,exact(a)?number(p):'p')}/>
              <span className="pm-result"><Tex math={relation(a)+Number(product.toFixed(2))}/></span>
            </>}
          </div>
        </div>
        <Playback scene={scene}>
          <button className="c3-link" onClick={()=>change('shortOA',len===4?1:0)}>
            <ArrowLeftRight size={16}/>改看基準長 {len===4?2:4}
          </button>
        </Playback>
      </figure>
      <ReadingBeat visible={seen||final} className={'pm-factor-text space-y-3'+(final?'':' pm-replaying')}>
        <p>基準長是 2，兩段合起來取 <Tex math="p+p=2p"/>。再把兩段長 2 的位移接起來，就取 <Tex math="2p+2p=4p"/>。</p>
        {p===0&&<p>目前夾角為 90°，每一段都取 0。回想 120° 時，<Tex math="p=-3"/>，走兩段就取 <Tex math="(-3)+(-3)=-6"/>。</p>}
        <p>基準長也可能是半個單位。若希望這個數跟基準長成正比，半個單位就取 <Tex math="\frac12 p"/>。一般來說，計算方式是</p>
        <Tex display math={ink(indigo,'\\text{基準長}')+'\\times'+ink(ochre,'\\text{投影量}')}/>
        <p>現在，藍箭頭加倍會使第一個因數加倍，綠箭頭加倍會使第二個因數加倍。如果改選綠箭頭作為基準呢？</p>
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
  const projected=!b||!['alongA','drawK','judge'].includes(beat);
  const multiplied=!b||beat==='multiplyB'||beat==='complete';
  const projection=cosine(a,v.moving,b?indigo:green);
  const factor=exact(a)?ink(ochre,number(v.p)):'('+projection+')';
  return <button className="pm-row" disabled={beat!=='complete'} aria-pressed={active} onClick={choose}
    aria-label={'沿 '+base+(projected?'，投影量 '+show(v.p):'')+(multiplied?'，乘積 '+show(v.product):'')}>
    <span style={{color:baseInk}}>沿 <Tex math={vector(base)}/></span>
    <span>
      {projected&&<span className="pm-val"><small>投影量</small><Tex math={projection+relation(a)+ink(ochre,Number(v.p.toFixed(2)))}/></span>}
      {(multiplied||beat==='baseB')&&<span className="pm-product"><small>乘積</small>
        <span><Tex math={ink(baseInk,v.base)+'\\times'+factor}/>{multiplied&&<Tex className="pm-total" math={relation(a)+Number(v.product.toFixed(2))}/>}</span>
      </span>}
    </span>
  </button>;
}

function InnerProduct(){
  const {a,len,change}=useExample();
  const {s,done,pick,tone}=useProduct();
  const {active,link}=useLink();
  const ready=done('read')||s.floor===1||s.values.ontoB!==undefined;
  // Keep the original student decision across replays. A wrong guess applies
  // only to the diagram on which it was made.
  const [attemptAngle,guess]=s.picks.signK??[];
  const answered=attemptAngle!==undefined&&guess===Math.sign(shadowOf(attemptAngle,true).p);
  const blocked=!ready&&!answered;
  const scene=useScene(swapScene,ready,()=>change('ontoB',1),
    blocked?swapScene.findIndex(([name])=>name==='alongB'):undefined,quiet()||!!s.values.sawK||attemptAngle!==undefined);
  const {beat,final}=scene;
  const [trace,setTrace]=useState(false);
  const ontoB=final?s.values.ontoB!==0:beat!=='alongA';
  useEffect(()=>{
    if(scene.waiting&&!s.values.sawK)change('sawK',1);
    if(!final)setTrace(false);
  },[scene.waiting,final,s.values.sawK,change]);
  const base=ontoB?'OB':'OA',other=ontoB?'OA':'OB';
  const rotation=useMotion(ontoB?a:0,final?700:0);
  const bearing=beat==='drawK'?a*Math.min(1,scene.fraction*1.6):rotation;
  const {p,product}=shadowOf(a,ontoB,len);
  const point=ontoB?'A':'B',foot=ontoB?'K':'H';
  const baseColor=ontoB?green:indigo;
  const side=p===0?foot+' 和 O 重合，投影量是 0。':
    ontoB&&a===120?'K 在右下方。從 O 走向 K，恰好逆著綠箭頭，所以投影量為負。':
    p<0?'從 O 到 '+foot+' 和從 O 到 '+base[1]+' 的方向相反，投影量為負。':
      '從 O 到 '+foot+' 和從 O 到 '+base[1]+' 的方向相同，投影量為正。';
  const explanation=beat==='alongA'?'先保留沿藍箭頭方向算出的乘積。兩支箭頭都不動。':
    beat==='drawK'?a===0||a===180?'A 在直線 OB 上，垂足 K 就是 A。':'從 A 向直線 OB 作垂線，垂足是 K。':
    scene.waiting?'以 O 到 B 為正向，投影量是正、是負，還是 0？':
    beat==='baseB'||beat==='multiplyB'?'沿綠箭頭讀出投影量，再乘上綠箭頭的長度 6。':side;
  const hint=guess===0?'只有 K 和 O 重合，投影量才會是 0。再看垂足的位置。':
    a===90?'兩支箭頭互相垂直，垂足 K 和哪一點重合？':
    a===0||a===180?'K 就在 A。從 O 看，A 和 B 在同一側嗎？':
    '正向由綠箭頭決定。從 O 走向 K，會順著綠箭頭走，還是往反方向走？';
  function judge(n:number){
    pick('signK',[a,n]);
    tone(n===Math.sign(p));
  }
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
        <p className="book-prose">以 {direction(false)} 為正向時，B 的垂足是 H，<Tex math={vector('OB')}/> 的正射影為 <Tex math={vector('OH')}/>。改以 {direction(true)} 為正向時，A 的垂足是 K，<Tex math={vector('OA')}/> 的正射影為 <Tex math={vector('OK')}/>。</p>
        <p>數線的原點仍在 O。看著圓圈裡的小箭頭，正向從沿著藍箭頭改為沿著綠箭頭。</p>
      </div>
      <figure ref={scene.ref} className="pm-art pm-swap" data-panel="swap" data-base={base} data-beat={final?'compare':beat} data-paused={!final&&!scene.waiting&&scene.stopped}>
        <svg viewBox="0 0 360 252" role="img" aria-label={'OA 長 '+len+'，OB 長 6，夾角 '+a+' 度。把 '+point+' 投影到直線 '+base+'，垂足是 '+foot+'。'+explanation}>
          <Given a={a} len={len} ontoB={ontoB} lit={active||(beat==='baseB'?'v':'')}/>
          <g aria-hidden="true">
            <g transform={'translate('+O+') rotate('+-bearing+')'} className="pm-direction">
              <path d="M-28 0H24" fill="none" stroke={baseColor} strokeDasharray="3 3" strokeWidth="1.8"/>
              <circle cx="35" cy="0" r="9" stroke={baseColor} fill="#fff" strokeWidth="1.6"/>
              <path d="M32 -4l5 4-5 4" fill="none" stroke={baseColor} strokeWidth="2.5"/>
            </g>
          </g>
          {[false,true].map(b=><g key={String(b)} aria-hidden={b!==ontoB}
            className={b!==ontoB?'pm-out':beat==='drawK'||(final&&trace)?'pm-switch':''}>
            <Drop a={a} len={len} ontoB={b} lit={beat==='alongB'} measure={!b||(!scene.waiting&&beat!=='drawK')}/>
          </g>)}
          {ontoB&&!scene.waiting&&beat!=='drawK'&&<g className="pm-axis" aria-hidden="true">
            <g transform={'translate('+O+') rotate('+-a+')'}>
              {Array.from({length:len+6},(_,i)=>i-len).filter(n=>n!==0&&Math.abs(n-p)>.2).map(n=>
                <path key={n} d={'M'+(n*unit)+' -5v10'} stroke={n<0?ochre:green} strokeWidth="1.5"/>)}
            </g>
          </g>}
        </svg>
        <figcaption>圖 3（乙）　夾角 {a}°　<span style={{color:indigo}}><Tex math={'|'+vector('OA')+'|='+len}/></span><span style={{color:green}}><Tex math={'|'+vector('OB')+'|=6'}/></span></figcaption>
        <p className="pm-narration" aria-live="polite">{explanation}</p>
        <div className="pm-rows" role="group" aria-label="對照兩種算法">
          <ProductRow b={false} a={a} len={len} active={!ontoB} beat={beat} choose={()=>choose(false)}/>
          {scene.waiting?<div className="pm-judge" role="group" aria-label="判斷沿 OB 方向的投影量">
            <span>沿 <Tex math={vector('OB')}/></span>
            {[1,0,-1].map((n,i)=><button key={n} className="c3-choice"
              aria-pressed={attemptAngle===a&&guess===n} onClick={()=>judge(n)}>{['正數','0','負數'][i]}</button>)}
          </div>:<ProductRow b a={a} len={len} active={ontoB} beat={beat} choose={()=>choose(true)}/>}
        </div>
        {scene.waiting&&attemptAngle===a&&<Feedback>{hint}</Feedback>}
        <div className="pm-recall">
          {final&&<p className="dp-note">點上、下兩列算式，對照 H 和 K 的位置。</p>}
        </div>
        <Playback scene={scene}>
          <button className="c3-link" onClick={()=>choose(!ontoB)}><ArrowLeftRight size={16}/>交換投影方向</button>
        </Playback>
      </figure>
      <ReadingBeat visible={ready||final} className={'pm-reason space-y-3'+(final?'':' pm-replaying')}>
        <h3>兩個乘積為什麼相同？</h3>
        <p>{a===90?'兩支箭頭互相垂直，兩次的投影量和兩個乘積都是 0。':
          <>交換基準向量，這裡的投影量變了，兩個乘積卻{exact(a)?'都是':'都約為'} {show(product)}。</>}</p>
        <Tex display math={ink(indigo,len)+'('+ink(green,6)+'\\cos\\theta)='+ink(indigo,len)+'\\times'+ink(green,6)+'\\times\\cos\\theta'}/>
        <Tex display math={ink(green,6)+'('+ink(indigo,len)+'\\cos\\theta)='+ink(green,6)+'\\times'+ink(indigo,len)+'\\times\\cos\\theta'}/>
        <p>換個方向投影，夾角 <Tex math="\theta"/> 沒變。兩個長度只交換了相乘的順序，乘積當然相同。</p>
      </ReadingBeat>
    </div>
    <ReadingBeat visible={ready||final} className="pm-definition space-y-4">
      <h2 className="c3-heading">內積的意義</h2>
      <p>把一個非零向量的長度，乘上另一個向量在這個方向上的投影量，得到的數稱為兩向量的<b>內積</b>。算式中間的點讀作「內積」。</p>
      <div className={final?'pm-example':'pm-example pm-replaying'}>
        <p>圖 3（乙）目前以 <Tex math={vector(base)}/> 的方向為正向，<Tex math="p"/> 是 <Tex math={vector(other)}/> 在這個方向上的投影量。</p>
        <Tex display math={vector(base)+'\\cdot'+vector(other)+'=\\underbrace{'+ink(baseColor,'|'+vector(base)+'|')+'}_{\\text{基準長}}\\times\\underbrace{'+ink(ochre,'p')+'}_{\\text{投影量}}'}/>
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
        <figcaption>圖 4　{a===90?'拉力的正射影是零向量':'橙箭頭表示拉力在位移方向上的正射影'}</figcaption>
        <div className="vi-actions" role="group" aria-label="拉力方向">
          {['水平拉','斜向上拉','鉛直拉'].map((label,i)=>{
            const t=[0,60,90][i];
            return <button className="c3-choice" key={t} aria-pressed={angle===t} onClick={()=>turn(t)}>{label}</button>;
          })}
        </div>
      </figure>
      <div>
        <p>定力 <Tex math="\overrightharpoon{F}"/> 所做的<b>功</b>等於力與位移 <Tex math="\overrightharpoon{s}"/> 的內積。箱子向右移動，拉力在位移方向上的投影量就是拉力的水平分量。</p>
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
      report('內積的數值相同，但你求的是另一個方向的投影量。題目要沿哪個向量？');
    else if(base!==5)report('先找出題目指定的正向。作為基準的向量有多長？');
    else if(c.len===5)report('長 5 的向量已經是基準。要投影的是哪一支向量？');
    else report('60° 是直角三角形內的銳角。兩支箭頭的夾角是 120°，投影量應該是正還是負？');
  }
  return <PracticeCard num={1} title="選定基準，列出內積算式" solved={ok}>
    <p>已知 <Tex math="|\overrightharpoon{u}|=8"/>、<Tex math="|\overrightharpoon{v}|=5"/>，夾角為 120°。先求 <Tex math="\overrightharpoon{u}"/> 在 <b><Tex math="\overrightharpoon{v}"/> 方向上</b>的投影量，再求兩向量的內積。</p>
    <div className="dp-question" data-question="compose">
      <div className="pm-inputs">
        <label>基準長<select value={base} disabled={ok} onChange={e=>{pick('compose',[Number(e.target.value),index]);report('');}}>
          <option value={0} disabled>選長度</option><option>8</option><option>5</option>
        </select></label>
        <span>×</span>
        <label>投影量<select value={index} disabled={ok} onChange={e=>{pick('compose',[base,Number(e.target.value)]);report('');}}>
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
      {ok&&<p className="c3-solution">沿著 <Tex math="\overrightharpoon{v}"/> 投影，基準長為 5。投影量是 −4，所以內積為 −20。</p>}
    </div>
  </PracticeCard>;
}

function WorkingBack(){
  const {done,answers}=useProduct();
  return <PracticeCard num={2} title="由內積反求投影量" solved={done('inverse')&&done('base')}>
    <p>已知 <Tex math="|\overrightharpoon{u}|=6"/>、<Tex math="|\overrightharpoon{v}|=4"/>，且 <Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=-18"/>。求 <Tex math="\overrightharpoon{v}"/> 在 <Tex math="\overrightharpoon{u}"/> 方向上的投影量。</p>
    <Fill id="inverse" label="投影量" math="p=" answer={answers[1][0]}
      hint={n=>n===3?'投影長是 3。內積為負，投影量帶什麼符號？':n===-4.5?'除以 4 得到的是另一方向的投影量。這次沿哪個方向？':'用基準向量的長度乘上 p，結果應是 −18。可以直接輸入算式。'}
      solution={<><Tex math="6p=-18"/>，所以 <Tex math="p=-18/6=-3"/>。</>}/>
    <After ids="inverse">
      <p>兩向量從同一點出發。保持 <Tex math="\overrightharpoon{v}"/> 不動，把基準 <Tex math="\overrightharpoon{u}"/> 改成 <Tex math="2\overrightharpoon{u}"/>。選出所有不變的量。</p>
      <Collect id="base" label="不變的量" items={['垂足位置','兩向量的內積','投影量','基準長度']} answers={answers[1].slice(1)}
        hint={i=>i===1?'垂足沒移動，但乘上去的長度改變了。':i===3?'新基準的長度是原來的兩倍。':'直線與正方向都沒有改變。再看垂足和投影量。'}
        solution="垂足不動，正射影也不變，投影量仍為 −3。基準長變成 12，內積就變成 12 × (−3) ＝ −36。"/>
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
      <p>圖 1 固定 B，轉動直線 OA。現在固定這條直線，讓 B 移動。除了畫箭頭，還能怎麼記錄 H 的位置？</p>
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
            <dt>正射影</dt><dd>H 是點 B 在直線 OA 上的正射影。從 O 指向 H 的向量 <Tex math={vector('OH')}/>，就是 <Tex math={vector('OB')}/> 在 <Tex math={vector('OA')}/> 上的正射影。</dd>
            <dt>投影量與投影長</dt><dd>以非零向量 <Tex math="\overrightharpoon{u}"/> 的方向為正向，<Tex math="\overrightharpoon{v}"/> 在這個方向上的投影量為 <Tex math="p=(\overrightharpoon{u}\cdot\overrightharpoon{v})/|\overrightharpoon{u}|"/>，投影長是 <Tex math="|p|"/>。</dd>
            <dt>內積</dt><dd>將基準向量的長度乘上另一向量在此方向上的投影量。兩向量都非零時，<Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>。交換兩向量，內積相同。</dd>
            <dt>垂直判定</dt><dd>兩向量都非零時，內積為 0 與互相垂直等價。零向量與任何向量的內積都是 0。</dd>
          </Notes></After>
        </After>
      </After>
    </ReadingBeat>
  </section>;
}
