import { useState } from 'react';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow,DragPoint,green,indigo,ochre } from './VectorPlane';
import { ReadThrough, ReadingBeat, useLink } from './VectorReading';
import { Playback, quiet, useScene } from './ProjectionScenes';
import { Feedback } from './OperationFeedback';
import { type Point,signed,pair } from './vectorModel';
import { dot } from './products';
import { After,Choose,EndOfReading,Fill,Notes,useProduct } from './ProductTasks';

const target:Point=[1,3];
const xy=([a,b]:Point):Point=>[93+a*46,191-b*46];
const origin=xy([0,0]),end=xy(target);
const basisInk='#82456e';
const candidates=[-1,0,1,2,3];

function FindFoot(){
  const {s,done,solve,tone,change}=useProduct();
  const {link,active}=useLink();
  const [error,report]=useState('');
  const ok=done('foot'),n=ok?2:s.values.h??1;
  const h:Point=[n,n],rest:Point=[1-n,3-n];
  const [x,y]=xy(h);
  const test=dot(rest,[1,1]);
  function move(value:number){
    if(ok)return;
    report('');change('h',Math.max(-1,Math.min(3,Math.round(value))));
  }
  function drag(el:SVGSVGElement,x:number,y:number){
    const p=new DOMPoint(x,y).matrixTransform(el.getScreenCTM()!.inverse());
    move(((p.x-93)+(191-p.y))/92);
  }
  function check(){
    if(test===0){report('');solve('foot');}
    else {
      tone(false);
      report(n===1?'橙箭頭確實鉛直向上。這裡要看的是它和斜線的夾角，有 90° 嗎？':
        test>0?'內積為正，第二段沿斜線向右上的投影量也為正。試著把 H 往右上方移。':
        '內積為負，第二段又往回走了。第一段是不是走得太遠了？');
    }
  }
  return <div className="dp-pair dp-split">
    <div className="space-y-3">
      <h2 className="c3-heading">在斜線上找轉彎處</h2>
      <p>在 3-2.1，我們找出垂足 H，再從 O 畫箭頭指向 H。上一課又學會用內積判斷垂直。現在只給坐標，能不能算出 H 在哪裡？</p>
      <p>從 O 到 B 的位移是 <Tex math="(1,3)"/>。這次先沿著直線 <Tex math="y=x"/> 走，轉一個直角，再走到 B。該在哪裡轉彎？</p>
      <p>移動轉彎處 H。<button {...link('u')}>第一段 <Tex math="\overrightharpoon{OH}"/></button> 沿斜線走，<button {...link('y')}>第二段 <Tex math="\overrightharpoon{HB}"/></button> 接到 B。</p>
      <p>斜線的方向向量可取 <Tex math="(1,1)"/>。要讓第二段與斜線垂直，它和 <Tex math="(1,1)"/> 的內積就要等於 0。</p>
    </div>
    <figure className="vi-plane" data-panel="main">
      <b>圖 1　{ok?'從垂足看兩段位移':'沿斜線找垂足'}</b>
      <p className="vi-instruction">{ok?'看 H 處的直角。從 O 到 H，再從 H 到 B。':'拖曳 H，或點選斜線上的格點。每格為 1 單位。'}</p>
      <svg viewBox="0 0 330 278" className={ok?'':'dp-touch'} role={ok?'img':'slider'} tabIndex={ok?undefined:0}
        aria-label={ok?'正射影 OH 即平行分量 '+pair(h)+'，垂直分量 HB '+pair(rest):'H '+pair(h)+'，向量 HB '+pair(rest)} aria-valuemin={ok?undefined:-1} aria-valuemax={ok?undefined:3} aria-valuenow={ok?undefined:n}
        onPointerDown={e=>{if(ok)return;e.currentTarget.setPointerCapture(e.pointerId);drag(e.currentTarget,e.clientX,e.clientY);}}
        onPointerMove={e=>{if(!ok&&e.currentTarget.hasPointerCapture(e.pointerId))drag(e.currentTarget,e.clientX,e.clientY);}}
        onKeyDown={e=>{
          if(ok||!e.key.startsWith('Arrow'))return;
          e.preventDefault();move(n+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1));
        }}>
        {[-1,0,1,2,3,4].map(i=><path key={i} d={'M20 '+(191-46*i)+'H300 M'+(93+46*i)+' 7V249'} stroke={i?'#e5e1da':'#aba99f'}/>)}
        <path d="M35 249L267 17" stroke={indigo} strokeWidth="1.8" strokeDasharray="6 4"/>
        {candidates.map(i=><circle key={i} cx={93+i*46} cy={191-i*46} r="4" fill={indigo}/>)}
        <Arrow start={origin} end={end} color={green} wide={n===0||active==='v'}/>
        <Arrow start={origin} end={[x,y]} color={indigo} wide={active==='u'}/>
        <Arrow start={[x,y]} end={end} color={ochre} wide={active==='y'}/>
        <text x={n===0?64:n<0?107:72} y={n<0?208:182}>{n===0?'O, H':'O'}</text><text x="124" y="38" fill={green}>B</text>
        {n!==0&&<text className="dp-letter" x={x+22} y={ok?y+2:y+16} fill={indigo}>H</text>}
        {error&&n===1&&<g className="dp-turn-angle">
          <path d="M139 145V119A26 26 0 0 1 157.38 126.62Z" fill="#b4571422" stroke={ochre} strokeWidth="1.6"/>
          <text x="163" y="106" fill={ochre}>45°</text>
        </g>}
        {ok&&<path className="dp-right-angle" d={'M'+(x-9)+' '+(y+9)+'l-9 -9 9 -9'} fill="none" stroke={ochre} strokeWidth="2"/>}
        {!ok&&<DragPoint at={[x,y]} color={indigo} hint={s.values.h===undefined}/>}
      </svg>
      <div className="dp-readout vi-readout" aria-live="polite">
        <span className="dp-blue"><Tex math={'H=('+h+')'}/></span><span className="dp-orange"><Tex math={'\\overrightharpoon{HB}=('+rest+')'}/></span>
      </div>
      {ok?<p className="dp-note">H 是 B 的正射影。<span className="dp-blue"><Tex math="\overrightharpoon{OH}=(2,2)"/></span> 是整段位移的正射影。</p>:<>
        <div className="dp-line" role="group" aria-label="選擇 H 的橫坐標"><span style={{width:'100%',textAlign:'center'}}>H 的橫坐標</span>{candidates.map(i=>
          <button key={i} aria-pressed={n===i} className="c3-choice" onClick={()=>move(i)}>{signed(i)}</button>)}</div>
        <div className="dp-line"><button className="c3-next" onClick={check}>核對垂足</button></div>
      </>}
      {error&&<Feedback><Tex math={'(1,1)\\cdot('+rest+')='+test}/>{'。'}{n===0?'H 與 O 重合，第二段就跟原向量一樣。':''}{error}</Feedback>}
    </figure>
    <After ids="foot">
      <h3>先驗證直角</h3>
      <p>取 <Tex math="H=(2,2)"/>，第二段是 <Tex math="(1,3)-(2,2)=(-1,1)"/>。算一算它和斜線方向向量的內積。</p>
      <Tex display math="\textcolor{#b45714}{(-1,1)}\cdot(1,1)=-1+1=0"/>
      <p>所以 H 就是垂足。點 B 投影到 H，起點 O 仍在 O，藍箭頭 <Tex math="\overrightharpoon{OH}"/> 就是 <Tex math="\overrightharpoon{OB}"/> 在這條斜線上的<b>正射影</b>。</p>
      <h3>把兩段接回去</h3>
      <p>回想向量的加法。先走<button {...link('u')}>藍色的平行分量</button>，再走<button {...link('y')}>橙色的垂直分量</button>，合起來就是原來的位移。</p>
      <div className="dp-join" role="group" aria-label="向量 OB 等於平行分量 OH 加上垂直分量 HB">
        <button {...link('v')}><Tex math="\overrightharpoon{OB}"/><Tex math="(1,3)"/></button>
        <span aria-hidden="true"><span>＝</span><span>＝</span></span>
        <button {...link('u')}><Tex math="\overrightharpoon{OH}"/><Tex math="(2,2)"/><small>平行分量</small></button>
        <span aria-hidden="true"><span>＋</span><span>＋</span></span>
        <button {...link('y')}><Tex math="\overrightharpoon{HB}"/><Tex math="(-1,1)"/><small>垂直分量</small></button>
      </div>
      <p>坐標 <Tex math="(1,3)"/> 裡的水平分量 1、鉛直分量 3 是兩個數。這裡沿斜線和垂直斜線分出的兩個分量，則各是一個向量。</p>
    </After>
  </div>;
}
function safeBase(v:number){return v===2||v===-1?v:1;}

const measureSteps=[
  ['one',2100],['join',1200,true],['two',2400],['grow',1350,true],['long',2400],
] as const;

// The blue copy of OH keeps its slope. The purple
// copies on the parallel line count how many reference vectors fit beside it.
function BasisRuler({open}:{open:boolean}){
  const {s,change,done}=useProduct();
  const {active,link}=useLink();
  const seen=done('read')||s.floor===1||s.values.base!==undefined||!!s.values.measured;
  const scene=useScene(measureSteps,seen||quiet(),()=>change('measured',1));
  const {beat,final,fraction}=scene;
  const base=final?safeBase(s.values.base??(s.values.measured?2:1)):beat==='long'?2:1;
  const growing=beat==='grow';
  const second=beat==='join'||beat==='two'||final&&base!==2;
  const u:Point=[base,base];
  const start:Point=[126,203];
  const mark=(n:number):Point=>[start[0]+n*68,start[1]-n*68];
  const span=growing?1+fraction:Math.abs(base);
  const note=beat==='one'?'紫箭頭長 √2，只走到一半。':
    beat==='join'?'平移一支相同的紫箭頭，接到第一支的終點。':
    growing?'把基準長加倍，藍箭頭不動。':
    base===1?'沿基準方向走兩次，就到 H。':
    base===2?'基準長加倍，走一次就到 H。':'紫箭頭指向左下方。從 O 到 H 要逆著它走兩次。';
  const showK=!growing&&beat!=='one'&&beat!=='join';
  function select(n:number){
    if(!final)scene.finish();
    change('base',n);
  }
  const intro=base===1?'選向右上方的':base===2?'改用較長的':'改用指向左下方的';
  const size=base===2?'2':'';
  const signedLength=base<0?'-':'';
  return <section className="dp-pair dp-measuring">
    <div className="space-y-3">
      <h2 className="c3-heading">同一段位移，是幾個基準長？</h2>
      <p>把圖 1 中的<button {...link('u')}>藍箭頭</button>單獨拿出來。它向右 2 格、向上 2 格，投影長是多少？</p>
      <Tex display math="|\overrightharpoon{OH}|=\sqrt{2^2+2^2}=2\sqrt{2}"/>
      <div className="dp-description" data-changing={growing}>
        {growing&&<p>沿原來的正向，把紫箭頭拉長到兩倍。H 的位置和投影長都不變。</p>}
        <div className="space-y-3">
          <p>{intro}<button {...link('basis')}>紫箭頭 <Tex math={'\\overrightharpoon{u}=('+u+')'}/></button> 作基準。它的長度是 <Tex math={size+'\\sqrt{2}'}/>，投影量 <Tex math={'p='+signedLength+'2\\sqrt{2}'}/>。</p>
          <p>{base===1?'兩支這樣的紫箭頭首尾相接，恰好和藍箭頭一樣長，方向也相同。':
            base===2?'一支紫箭頭就和藍箭頭一樣長，方向也相同。':'兩支紫箭頭接起來，長度和藍箭頭相同，方向相反。'}</p>
          <Tex display math={'\\textcolor{#4947be}{\\overrightharpoon{OH}}='+2/base+'\\,\\textcolor{#82456e}{\\overrightharpoon{u}}'}/>
        </div>
      </div>
      <p>一般把正射影寫成 <Tex math="k\overrightharpoon{u}"/>，其中的倍數 <Tex math="k"/> 就叫作<b>投影係數</b>。</p>
    </div>
    <section ref={scene.ref} className="dp-ruler" data-beat={beat} aria-label="用不同基準量同一支藍箭頭">
      <svg viewBox="0 0 332 232" role="img" aria-label={'正射影 OH 固定為 (2, 2)。'+note}>
        <path d="M79 186L239 26" className="dp-guide"/>
        <path d="M92 174L126 203 M228 38L262 67" stroke="#a9a4af" strokeDasharray="4 4"/>
        <g {...link('u')}>
          <Arrow start={[92,174]} end={[228,38]} color={indigo} wide={active==='u'}/>
          <text x="75" y="181">O</text><text x="234" y="25" fill={indigo}>H</text>
          <text x="122" y="91" fill={indigo}>(2, 2)</text>
        </g>
        <g {...link('basis')}>
          <Arrow start={base<0?mark(1):start} end={base<0?start:mark(span)} color={basisInk} wide={active==='basis'}/>
          {second&&<Arrow color={basisInk} wide={active==='basis'} start={base<0?mark(2):mark(beat==='join'?fraction:1)}
            end={base<0?mark(1):mark(beat==='join'?1+fraction:2)}/>}
          {!growing&&<text x="219" y="183" fill={basisInk}>{pair(u)}</text>}
        </g>
      </svg>
      <div className="dp-line dp-units" role="group" aria-label="選擇基準向量">
        {(open?[1,2,-1]:[1,2]).map(m=><button key={m} className="c3-choice" aria-pressed={!growing&&m===base}
          onClick={()=>select(m)}>{pair([m,m])}</button>)}
      </div>
      <div className="dp-factor" aria-live="polite">
        <p className="dp-note">{note}</p>
        <div className="dp-factor-eq">{showK&&<Tex display math={'\\textcolor{#4947be}{(2,2)}='+2/base+'\\,\\textcolor{'+basisInk+'}{('+u+')}\\quad k='+2/base}/> }</div>
        <div className="dp-projections">
          <span>投影量 <Tex math={base<0?'p=-2\\sqrt{2}':'p=2\\sqrt{2}'}/></span>
          <span>投影長 <Tex math="|p|=2\sqrt{2}"/></span>
        </div>
      </div>
      <Playback scene={scene} label="重看基準加倍" skip="看完整比較"/>
    </section>
    <div className="space-y-3">
      <h3>投影量和投影係數各在量什麼？</h3>
      <p>沿著斜線，用單位長量出<b>投影量</b>，用基準長量出<b>投影係數</b>。兩者都以紫箭頭所指的方向為正向。</p>
      <div className="dp-tally" data-moving={growing}>
        <Tex display math={'\\underbrace{'+2/base+'}_{\\text{投影係數}}\\times\\underbrace{'+size+'\\sqrt2}_{\\text{基準長}}=\\underbrace{'+signedLength+'2\\sqrt2}_{\\text{投影量}}'}/>
      </div>
      <p>投影係數乘上基準長，就得到投影量。比較下方兩個同向的基準，基準長加倍，投影量不變，係數就減半。</p>
      <div className="dp-length-pair">
        <div><Tex math="\overrightharpoon{u}"/><Tex math="k\times|\overrightharpoon{u}|"/><Tex math="=p"/></div>
        {[1,2].map(n=><button key={n} className="c3-link" aria-pressed={base===n&&!growing} onClick={()=>select(n)}>
          <Tex math={'('+n+','+n+')'}/><Tex math={n===1?'2\\times\\sqrt2':'1\\times 2\\sqrt2'}/><Tex math="=2\sqrt2"/>
        </button>)}
      </div>
    </div>
  </section>;
}

function ReverseBasis({open}:{open:boolean}){
  const {pick,s,change,tone}=useProduct();
  const choice=s.picks.reverse?.[0];
  function answer(i:number){
    pick('reverse',[i]);
    tone(i===1);
    if(i===1)change('base',-1);
  }
  return <section className="dp-reverse space-y-3">
    <h3>如果只把正向反過來呢？</h3>
    <p>固定 O、B 和斜線，把基準向量從 <Tex math="(1,1)"/> 換成 <Tex math="(-1,-1)"/>。正射影與投影量各會怎麼變？</p>
    <div className="dp-before-after">{[1,-1].map(n=>
      <div key={n}>
        <svg viewBox="0 0 150 112" role="img" aria-label={'基準向量 '+pair([n,n])+'，O 和 B 固定'+(n===1||open?'，正射影 OH 向右上方':'')}>
          <path d="M34 105L133 6" className="dp-guide"/>
          <Arrow start={[44,95]} end={[72,11]} color={green}/>
          <text x="58" y="16" fill={green}>B</text>
          <text x="30" y="96">O</text>
          {(open||n===1)&&<>
            <path d="M72 11L100 39" stroke={ochre} strokeDasharray="3 3" strokeWidth="1.6"/>
            <Arrow start={[44,95]} end={[100,39]} color={indigo}/>
            <text x="116" y="42" fill={indigo}>H</text>
          </>}
          <Arrow start={n===1?[69,102]:[97,74]} end={n===1?[97,74]:[69,102]} color={basisInk}/>
        </svg>
        <Tex math={'\\overrightharpoon{u}=('+n+','+n+')'}/>
      </div>)}
    </div>
    <div className="dp-line" role="group" aria-label="反轉基準方向">
      {['只有正射影反向','只有投影量變號','兩者都改變'].map((item,i)=>
        <button key={i} className="c3-choice" disabled={open} aria-pressed={open?i===1:i===choice} onClick={()=>answer(i)}>{item}</button>)}
    </div>
    {!open&&choice!==undefined&&<Feedback>從 B 向同一條斜線作垂線，垂足 H 會移動嗎？再想一想，從 O 到 H 現在是順著正向，還是逆著正向？</Feedback>}
    {open&&<div className="space-y-3">
      <p className="c3-solution">垂足仍是 H，正射影仍為 <Tex math="(2,2)"/>。從 O 到 H 改成逆著正向走，投影量變號，投影長不變。這時係數也變成負的。</p>
      <Tex display math="\textcolor{#4947be}{(2,2)}=(-2)\,\textcolor{#82456e}{(-1,-1)}"/>
      <Tex display math="p=(-2)\times\sqrt2=-2\sqrt2"/>
      <p>回想 3-2.1 從 60° 轉到 120° 時，移動的是 B，H 跟著換邊，正射影反向了。這次只換正向，藍箭頭始終從 O 指向 H。兩次的投影量都變號，原因卻不同。</p>
    </div>}
  </section>;
}

const quotientSteps=[['distance',2500],['copies',2600],['substitute',2300]] as const;
function Quotients(){
  const {done,s,change}=useProduct();
  const scene=useScene(quotientSteps,done('read')||s.floor===1||!!s.values.quotients||quiet(),()=>change('quotients',1));
  return <section className="space-y-3 dp-derive">
    <h2 className="c3-heading">分母為什麼是基準長的平方？</h2>
    <p>把原向量記作 <Tex math="\overrightharpoon{v}"/>，選定非零的基準向量 <Tex math="\overrightharpoon{u}"/>。先回到內積的意義。</p>
    <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,p"/>
    <section className="dp-divisions" ref={scene.ref} data-beat={scene.beat} aria-label="先算投影量，再算投影係數">
      <div data-focus={scene.beat==='distance'}>
        <p>除以基準長，求出投影量。</p>
        <Tex display math="\textcolor{#a34810}{p}=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{\textcolor{#82456e}{|\overrightharpoon{u}|}}"/>
      </div>
      <div data-focus={scene.beat==='copies'}>
        <p>由 <Tex math="p=k|\overrightharpoon{u}|"/>，再除以基準長，求出係數。</p>
        <Tex display math="k=\frac{\textcolor{#a34810}{p}}{\textcolor{#82456e}{|\overrightharpoon{u}|}}"/>
      </div>
      <div data-focus={scene.beat==='substitute'}>
        <p>代入投影量，兩個基準長相乘。</p>
        <Tex display math="k=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{\textcolor{#82456e}{|\overrightharpoon{u}|}}\times\frac{1}{\textcolor{#82456e}{|\overrightharpoon{u}|}}"/>
      </div>
      <div className="c3-rule" data-focus={scene.final}>
        <Tex display math="k=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{\textcolor{#82456e}{|\overrightharpoon{u}|^2}}"/>
        <p>把係數乘回基準<b>向量</b>，得到正射影 <Tex math="k\overrightharpoon{u}"/>。</p>
      </div>
      <Playback scene={scene} label="重看兩次除法"/>
    </section>
    <details className="dp-detail">
      <summary>用垂直條件驗證</summary>
      <p>扣掉平行分量，剩下的垂直分量與基準向量的內積必為 0。若剩下的是零向量，這個等式也成立。</p>
      <Tex display math="\overrightharpoon{v}=\underbrace{\textcolor{#4947be}{k\overrightharpoon{u}}}_{\text{平行分量}}+\underbrace{\textcolor{#b45714}{(\overrightharpoon{v}-k\overrightharpoon{u})}}_{\text{垂直分量}}"/>
      <Tex display math="\overrightharpoon{u}\cdot\textcolor{#b45714}{(\overrightharpoon{v}-k\overrightharpoon{u})}=0"/>
      <div className="dp-algebra">
        <span>分配律</span><Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}-k(\overrightharpoon{u}\cdot\overrightharpoon{u})=0"/>
        <span>整理</span><Tex math="k|\overrightharpoon{u}|^2=\overrightharpoon{u}\cdot\overrightharpoon{v}"/>
      </div>
      <p>這裡用到 <Tex math="\overrightharpoon{u}\cdot\overrightharpoon{u}=|\overrightharpoon{u}|^2"/>。基準長不為 0，兩邊同除以它的平方，就得到相同的係數公式。</p>
    </details>
    <EndOfReading/>
  </section>;
}

function coefficientHint(n:number|null){
  if(n===-1)return '這是內積。還要除以基準向量的長度平方。';
  if(n!==null&&Math.abs(Math.abs(n)-1/Math.sqrt(5))<.0001)
    return n<0?'你算出的是投影量。要換算成幾個基準長，還要再除以什麼？':'這是投影長。先用內積的正負判斷投影量的符號，再換算成幾個基準長。';
  if(n!==null&&n>0)return '計算 (−2) × 2 ＋ 3 × 1，注意符號。';
  return '分母是基準向量的水平分量與鉛直分量的平方和。';
}

export function Decomposition(){
  const {done,answers,s}=useProduct();
  // Readers who reached the old derivation keep their place and their chosen base.
  const review=done('read')||s.floor===1;
  const [previousReverse]=useState(()=>s.values.base===-1);
  const open=review||s.picks.reverse?.[0]===1||previousReverse;
  const [measure,start]=useState(()=>open||s.values.base!==undefined||!!s.values.measured||!!s.picks.reverse);
  const [derive,show]=useState(()=>review||!!s.values.quotients);
  return <section id="exploration" className="space-y-6">
    <FindFoot/>
    <After ids="foot">
      {!measure&&<ReadThrough onReach={()=>start(true)}/>}
      <ReadingBeat visible={measure} className="dp-scale-section space-y-6">
        <BasisRuler open={open}/>
        <ReverseBasis open={open}/>
        {open&&!derive&&<ReadThrough onReach={()=>show(true)}/>}
      </ReadingBeat>
      <ReadingBeat visible={open&&derive}>
        <Quotients/>
      </ReadingBeat>
      <After ids="read">
        <PracticeCard num={1} title="由內積求投影係數" solved={done('factor')}>
          <p>把 <Tex math="\overrightharpoon{v}=(-2,3)"/> 投影到 <Tex math="\overrightharpoon{u}=(2,1)"/> 所在的直線上。若正射影為 <Tex math="k\overrightharpoon{u}"/>，求 k。可以直接輸入算式。</p>
          <Fill id="factor" label="投影係數" math="k=" answer={answers[0][0]} display="-\tfrac15"
            hint={coefficientHint}
            solution={<><Tex math="k=(-4+3)/5=-\tfrac15"/>，正射影為 <Tex math="(-\tfrac25,-\tfrac15)"/>，方向和基準相反。</>}/>
        </PracticeCard>
        <After ids="factor">
          <PracticeCard num={2} title="獨立檢核　兩段都要符合條件" solved={done('split')}>
            <p>把 <Tex math="(5,0)"/> 分解。以 <Tex math="(1,2)"/> 為基準，先寫平行分量，再寫垂直分量。哪一組符合？</p>
            <Choose id="split" label="垂直分解" answer={1}
              items={['(2,4)+(3,-4)','(1,2)+(4,-2)','(4,-2)+(1,2)'].map(m=><Tex key={m} math={m}/>)}
              hints={['兩段的和正確。再算第二段與 (1,2) 的內積。','','兩段的角色對調了。哪一段與 (1,2) 平行？']}
              solution="平行分量是 (1, 2)，垂直分量是 (4, −2)。兩段相加得到 (5, 0)，而且 4 − 4 ＝ 0。"/>
          </PracticeCard>
          <After ids="split"><Notes>
            <dt>量與倍數</dt><dd>投影量 <Tex math="p=k|\overrightharpoon{u}|"/>，投影長為 <Tex math="|p|"/>。基準反向時，非零的投影量與係數都變號，正射影不變。</dd>
            <dt>平行分量</dt><dd>以非零向量 <Tex math="\overrightharpoon{u}"/> 為基準，求出係數 <Tex math="k=(\overrightharpoon{u}\cdot\overrightharpoon{v})/|\overrightharpoon{u}|^2"/>，正射影為 <Tex math="k\overrightharpoon{u}"/>。</dd>
            <dt>垂直分量</dt><dd>垂直分量為 <Tex math="\overrightharpoon{v}-k\overrightharpoon{u}"/>。確認兩個分量相加回到原向量，且垂直分量和基準的內積為 0。</dd>
          </Notes></After>
        </After>
      </After>
    </After>
  </section>;
}
