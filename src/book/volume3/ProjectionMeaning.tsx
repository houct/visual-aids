import { useEffect, useId, useState } from 'react';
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
function Angle({o,a,r}:{o:Point;a:number;r:number}){
  if(!a)return null;
  const [x,y]=polar(o,a/2,r+17);
  return <g className="pm-theta">
    <path d={'M'+o+'h'+r+'A'+r+' '+r+' 0 0 0 '+polar(o,a,r)+'Z'} fill="#6157be" opacity=".07"/>
    <path d={'M'+(o[0]+r)+' '+o[1]+'A'+r+' '+r+' 0 0 0 '+polar(o,a,r)} stroke={indigo} fill="none" strokeWidth="1.6"/>
    {a>=28&&<text className="dp-letter" x={x} y={y+5} fill={indigo}>θ</text>}
  </g>;
}

// All three marks are constructed in the current base's coordinates. The two
// given arrows stay fixed, including when the projection falls behind O.
function Drop({o,unit,a,ontoB=false,lit=false}:{o:Point;unit:number;a:number;ontoB?:boolean;lit?:boolean}){
  const mask=useId();
  const {foot,p}=shadowOf(a,ontoB);
  const [x,y]=screen(o,unit,foot);
  const from=ontoB?polar(o,0,4*unit):polar(o,a,6*unit);
  const dir=ontoB?a:0;
  const length=p*unit;
  const side=ontoB?1:-1;
  const size=Math.min(9,Math.abs(length)*.65,Math.hypot(from[0]-x,from[1]-y)*.6);
  const corner=length>0?-size:size;
  const drop='M'+from+'L'+[x,y];
  const nearO=Math.abs(length)<22;
  const offset=nearO?Math.sign(p)*13:0;
  return <g fill={ochre} pointerEvents="none">
    <defs>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="280">
        <path className="pm-trace" d={drop} stroke="white" strokeWidth="6" pathLength="1" strokeDasharray="1 1"/>
      </mask>
    </defs>
    <path className="pm-drop" d={drop} mask={'url(#'+mask+')'} stroke={ochre} strokeWidth="2.1" strokeDasharray="5 4"/>
    <g className="pm-foot">
      {size>2&&<path transform={'translate('+x+' '+y+') rotate('+-dir+')'} d={'M0 '+side*size+'h'+corner+'v'+(-side*size)} fill="none" stroke={ochre} strokeWidth="1.5"/>}
      <circle cx={x} cy={y} r={lit?6:4.2} stroke="#fffefa" strokeWidth="1.2"/>
      {a===90?<text className="dp-letter" x={o[0]-15} y={o[1]+23}>O, {ontoB?'K':'H'}</text>:
        <text className="dp-letter" x={ontoB?x+(p<0?17:-17):x+offset} y={ontoB?y+(p<0?14:-8):y+21}>{ontoB?'K':'H'}</text>}
    </g>
    {length!==0&&<g transform={'translate('+o.join(' ')+') rotate('+-dir+')'}>
      <g transform={'translate(0 '+(ontoB?-10:34)+')'}>
        <g className="pm-measure">
          <path d={'M0 0H'+length} stroke={ochre} strokeWidth={lit?6:3.6} strokeLinecap="round"/>
          {Math.abs(length)>12&&<path d={'M'+length+' 0l'+(-Math.sign(length)*10)+' -5v10Z'}/>}
        </g>
      </g>
    </g>}
  </g>;
}

function AlongOA(){
  const {s,change,done}=useProduct();
  const {link,active}=useLink();
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLElement>();
  const [run,replay]=useState(0);
  const [mode,setMode]=useState<'wait'|'draw'|'still'>(()=>quiet()||done('shadow')||s.values.angle!==undefined?'still':'wait');
  useEffect(()=>{
    if(mode==='wait'&&visible)setMode('draw');
    else if(passed&&mode!=='still')setMode('still');
  },[mode,visible,passed]);
  const a=s.values.angle??60;
  const {foot,p}=shadowOf(a);
  const o:Point=[180,176],unit=24;
  const b=polar(o,a,6*unit),h=screen(o,unit,foot);
  const equality=exact(a)?'=':'\\approx';
  function move(n:number){setMode('still');change('angle',clamp(n));}
  function drag(svg:SVGSVGElement,cx:number,cy:number){
    const pt=new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM()!.inverse());
    if(Math.hypot(pt.x-o[0],pt.y-o[1])<10)return;
    move(Math.atan2(Math.max(0,o[1]-pt.y),pt.x-o[0])*180/Math.PI);
  }
  return <div className="dp-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">從位移看正射影</h2>
      <p className="book-prose">從 O 走到 B，位移的大小是 6。若只看沿著 <button {...link('u')}>O 到 A 的方向</button>前進了多少，可以把 B 投影到直線 OA 上。</p>
      <p className="book-prose">從 B 向直線 OA 作垂線，垂足 H 就是點 B 在這條直線上的<b>正射影</b>。若 B 已在直線上，H 就是 B。</p>
      <p className="book-prose">以 O 為起點，朝 A 的方向為正。從 O 到 H 的<button {...link('y')}>帶正負號的位移量</button>，稱為 <Tex math="\overrightharpoon{OB}"/> 在 <Tex math="\overrightharpoon{OA}"/> 方向上的<b>有向投影</b>，記作 <Tex math="p"/>。</p>
    </div>
    <figure ref={ref} data-panel="main" className="vi-plane pm-fig" data-phase={mode}>
      <div className="vi-toolbar"><b>圖 1　垂足與有向投影</b>
        {!quiet()&&<button className="c3-link" onClick={()=>{bringIntoView();replay(n=>n+1);setMode('draw');}}><RotateCcw size={15}/>重播作圖</button>}
      </div>
      <p className="vi-instruction">沿半圓拖曳 B，看 H 經過 O 時，投影怎麼變。</p>
      <svg className="dp-touch" viewBox="0 0 360 243" role="slider" aria-label="兩向量的夾角" tabIndex={0}
        aria-valuemin={0} aria-valuemax={180} aria-valuenow={a} aria-valuetext={a+' 度，有向投影 '+show(p)}
        onKeyDown={e=>{
          if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
          e.preventDefault();move(e.key==='Home'?0:e.key==='End'?180:a+(['ArrowLeft','ArrowUp'].includes(e.key)?1:-1));
        }}
        onPointerDown={e=>{
          if((e.target as Element).closest('[data-link]'))return;
          e.currentTarget.setPointerCapture(e.pointerId);drag(e.currentTarget,e.clientX,e.clientY);
        }}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e.currentTarget,e.clientX,e.clientY);}}>
        <path d="M36 176A144 144 0 0 1 324 176" className="dp-guide"/>
        <path d="M10 176H350" stroke="#a6a39b"/>
        <g {...link('u')}><Arrow start={o} end={[276,176]} color={indigo} wide={a===0||active==='u'}/></g>
        <Arrow start={o} end={b} color={green}/>
        <text x={b[0]+(b[0]>=180?17:-17)} y={b[1]-10} fill={green}>B</text>
        <text className="dp-letter" x="276" y={Math.abs(h[0]-276)<22?159:198} fill={indigo}>A</text>
        {a!==90&&<text x={Math.abs(p)<1?180-Math.sign(p)*12:180} y="198">O</text>}
        <g key={run}>
          <Drop o={o} unit={unit} a={a} lit={active==='y'}/>
          <Angle o={o} a={a} r={32}/>
          {a===120&&<g className="pm-theta">
            <path d="M152 176 A28 28 0 0 1 166 151.75" stroke={ochre} fill="none" strokeWidth="1.5"/>
            <text x="139" y="156" fill={ochre}>60°</text>
          </g>}
        </g>
        <path {...link('y')} d={'M180 210H'+h[0]} stroke="transparent" strokeWidth="17"/>
        <DragPoint at={b} color={green} hint={mode==='draw'}/>
      </svg>
      <div className="dp-line" role="group" aria-label="比較夾角">{[0,60,90,120,180].map(n=>
        <button className="c3-choice" key={n} aria-pressed={a===n} onClick={()=>move(n)}>{n}°</button>)}</div>
      <div key={run} className="pm-result">
        <div className="vi-readout dp-readout">
          <span>夾角 θ＝{a}°</span><span className="dp-orange">p {exact(a)?'＝':'≈'} {show(p)}</span>
          <span>投影長 {exact(a)?'＝':'≈'} {show(Math.abs(p))}</span>
        </div>
        <p className="dp-note">{a===120?'三角形內的銳角是 60°。從 OA 看向 OB，夾角 θ 是 120°。':a===90?'H 與 O 重合，沿 OA 方向的位移為 0。':(a===0||a===180?'B 與 H 重合。':'')+(a<90?'H 在 O 的右側，往正向走。':'H 在 O 的左側，往反向走。')}</p>
      </div>
    </figure>
    <div className="space-y-3">
      <h3>投影的正負與夾角</h3>
      <p>把兩個非零向量移到共同起點，兩支箭頭所夾的角取 0° 到 180°，稱為兩向量的<b>夾角</b>。圖 1 中的夾角是 <Tex math="\theta=\angle AOB"/>。</p>
      <p>以 OA 的正向為橫軸正向，B 的橫坐標就是 <Tex math="p"/>。由餘弦的定義，</p>
      <Tex display math="p=|\overrightharpoon{OB}|\cos\theta"/>
      <div className="pm-calc"><Tex display math={'p=6\\cos '+a+'^\\circ'+equality+Number(p.toFixed(2))}/></div>
      <p>比較 60° 和 120°。兩次的投影線段都長 3，但 120° 時 H 落在反向，所以 <Tex math="p=-3"/>。<b>投影長</b>一律取 <Tex math="|p|"/>。</p>
    </div>
  </div>;
}


function Swap(){
  const {s,change,teacher}=useProduct();
  const a=s.values.compareAngle??60;
  const ontoB=s.values.ontoB===1;
  const [switched,mark]=useState(0);
  const o:Point=[165,187],unit=26;
  const A=polar(o,0,4*unit),B=polar(o,a,6*unit);
  const base=ontoB?'OB':'OA', point=ontoB?'A':'B',foot=ontoB?'K':'H';
  const z=shadowOf(a,ontoB);
  const dir=ontoB?a:0;
  const heading=ontoB?green:indigo;
  const seen=teacher||s.values.ontoB!==undefined;
  function swap(){change('ontoB',ontoB?0:1);mark(n=>n+1);}
  return <figure className="vi-plane pm-fig pm-swap" data-panel="swap" data-base={base}>
    <b>圖 2　交換投影方向</b>
    <p className="vi-instruction">從 {point} 向直線 <strong style={{color:heading}}>{base}</strong> 作垂線，垂足為 {foot}。</p>
    <svg viewBox="0 0 330 266" role="img" aria-label={point+' 投影到直線 '+base+'，夾角 '+a+' 度，有向投影 '+show(z.p)+'，內積 '+show(z.product)}>
      <path d={'M'+polar(o,dir,ontoB?-76:-127)+'L'+polar(o,dir,ontoB?174:137)} className="dp-guide"/>
      <path d={'M'+o+'L'+(ontoB?B:A)} stroke={heading} strokeWidth="14" strokeLinecap="round" opacity=".12"/>
      <Arrow start={o} end={A} color={indigo}/>
      <Arrow start={o} end={B} color={green}/>
      <text className="dp-letter" x="286" y="192" fill={indigo}>A</text>
      <text x={B[0]+(a===120?-17:17)} y={B[1]-6} fill={green}>B</text>
      <text className="dp-letter" x="208" y="208" fill={indigo}>4</text>
      <text className="dp-letter" x={165+(B[0]-165)*.65+(a===120?18:-18)} y={187+(B[1]-187)*.65} fill={green}>6</text>
      {a!==90&&<text className="dp-letter" x="151" y="208">O</text>}
      <Angle o={o} a={a} r={22}/>
      <g key={a+'-'+switched} className={switched?'pm-switch':''}>
        <Drop o={o} unit={unit} a={a} ontoB={ontoB}/>
      </g>
    </svg>
    <div className="pm-tools">
      <button className="c3-next" onClick={swap}><ArrowLeftRight size={16}/>交換投影方向</button>
      <div className="dp-line" role="group" aria-label="固定夾角">{[60,90,120].map(n=>
        <button key={n} className="c3-choice" aria-pressed={a===n} onClick={()=>change('compareAngle',n)}>{n}°</button>)}</div>
    </div>
    <div className="pm-rows" aria-live="polite" aria-atomic="true">
      {[false,true].map(b=>{
        const v=shadowOf(a,b),active=ontoB===b;
        const baseColor=b?green:indigo,movingColor=b?indigo:green;
        return <div className="pm-row" data-current={active} key={String(b)}>
          <span style={{color:baseColor}}>沿 {b?'OB':'OA'}{(active||seen)&&<small>p＝{show(v.p)}</small>}</span>
          {active||seen?<div className={active&&switched?'pm-animate':''} key={switched+'-'+a}>
            <Tex math={'\\textcolor{'+baseColor+'}{'+v.base+'}\\times(\\textcolor{'+movingColor+'}{'+v.moving+'}\\cos '+a+'^\\circ)'}/>
            <Tex math={'='+v.base+'\\times\\textcolor{'+ochre+'}{'+number(v.p)+'}='+v.product}/>
          </div>:<span className="pm-wait">交換後，對照兩個算式。</span>}
        </div>;
      })}
    </div>
  </figure>;
}

function InnerProduct(){
  const {s}=useProduct();
  const a=s.values.compareAngle??60;
  const ontoB=s.values.ontoB===1;
  const {base,moving,p,product}=shadowOf(a,ontoB);
  return <>
    <div className="dp-pair">
      <div className="space-y-3">
        <h2 className="c3-heading">從有向投影到內積</h2>
        <p>剛才只用到 <Tex math="\overrightharpoon{OA}"/> 的方向。把 OA 拉長，垂足 H 仍在原處。有時候，我們還需要考慮這支箭頭的長度。</p>
        <p>例如用固定的力推箱子，這個力所做的功等於<b>力的大小</b>乘上<b>位移在施力方向上的有向投影</b>。同樣往前推 3 公尺，推力加倍，做的功也加倍。</p>
        <p>把投影所沿的向量稱為<b>基準向量</b>。用它的長度乘上另一個向量在這個方向的有向投影，得到的數稱為兩向量的<b>內積</b>。</p>
        <Tex display math={ontoB?String.raw`\overrightharpoon{OB}\cdot\overrightharpoon{OA}=|\overrightharpoon{OB}|\,p`:String.raw`\overrightharpoon{OA}\cdot\overrightharpoon{OB}=|\overrightharpoon{OA}|\,p`}/>
        <p>中間的點讀作「內積」。圖 2 固定兩支箭頭的長度，<Tex math="|\overrightharpoon{OA}|=4"/>、<Tex math="|\overrightharpoon{OB}|=6"/>。交換基準時，兩支箭頭都留在原位。</p>
      </div>
      <Swap/>
      <div className="space-y-3">
        <h3>同一對向量，兩種算法</h3>
        <p>現在沿 <b style={{color:ontoB?green:indigo}}>{ontoB?'OB':'OA'}</b> 的方向，基準長 {base}。把長 {moving} 的向量投影到這個方向，得到</p>
        <Tex display math={'p='+moving+'\\cos '+a+'^\\circ='+p}/>
        <p>所以內積是 <Tex math={base+'\\times'+number(p)+'='+product}/>。{a===90?'這時兩向量互相垂直，兩次投影都為 0。':s.values.ontoB===undefined?'試著交換圖 2 的投影方向，比較兩次的有向投影和內積。':'沿 OA 投影得到 '+show(shadowOf(a).p)+'，沿 OB 投影得到 '+show(shadowOf(a,true).p)+'。兩次內積都是 '+show(product)+'。'}</p>
        <p>把兩次的乘法寫在一起，就看出為什麼結果相同。</p>
        <Tex display math="4(6\cos\theta)=6(4\cos\theta)"/>
      </div>
    </div>
    <div className="c3-rule space-y-2">
      <p>一般而言，設兩個非零向量 <Tex math="\overrightharpoon{u}"/>、<Tex math="\overrightharpoon{v}"/> 的夾角為 <Tex math="\theta"/>，則</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>
      <p>內積是一個數，稱為<b>純量</b>。交換兩向量，內積不變，這就是<b>內積的交換律</b>。</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=\overrightharpoon{v}\cdot\overrightharpoon{u}"/>
    </div>
    <p>兩向量都非零時，夾角小於 90°，內積為正。大於 90°，內積為負。恰為 90°，內積為 0。</p>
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
  const crossed=done('shadow')||s.floor===1;
  return <section id="exploration" className="space-y-6 pm">
    <AlongOA/>
    {!done('shadow')&&<ReadThrough onReach={()=>solve('shadow')}/>}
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
