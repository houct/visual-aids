import { useEffect,useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { PracticeCard,ExampleCard } from '../components/LessonBlocks';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { useLink } from './VectorReading';
import { useVisibleStage } from './useVisibleStage';
import { After,Choose,Collect,EndOfReading,Fill,Notes,useProduct } from './ProductTasks';
import { type Point } from './vectorModel';

const O:Point=[170,173];
const pretty=(n:number)=>String(Number(n.toFixed(2))).replace('-','−');
const snap=(angle:number)=>Math.min(180,Math.max(0,Math.round(angle)));
function Shadow(){
  const {s,change}=useProduct();
  const {link,active}=useLink();
  const angle=s.values.angle??60,L=s.values.length??2;
  const t=angle*Math.PI/180, d=6*Math.cos(t), x=170+22*d, y=173-132*Math.sin(t);
  const exact=angle%60===0||angle===90;
  const value=(n:number)=>(exact?'＝':' ≈ ')+pretty(n);
  const side=angle===90?'H 與 O 重合，投影縮成一點。':(angle===0||angle===180?'B 與 H 重合，':'')+(angle<90?'H 在 O 右側，投影為正。':'H 在 O 左側，投影為負。');
  function move(svg:SVGSVGElement,cx:number,cy:number){
    const p=new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM()!.inverse());
    if(Math.hypot(p.x-170,p.y-173)<8)return;
    change('angle',snap(Math.atan2(Math.max(0,173-p.y),p.x-170)*180/Math.PI));
  }
  return <div className="dp-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">沿著一個方向看位移</h2>
      <p className="book-prose">從 O 直走到 B，共走了 6 個單位。若只看沿著 <button {...link('u')}>OA 方向</button>的進退，該量哪一段？</p>
      <p>從 B 向<b>直線 OA</b> 作垂線，垂足記作 H。點 H 就是 B 在這條直線上的<b>正射影</b>。若 B 本來就在直線上，H 就是 B。</p>
      <p className="book-prose">以 O 為起點，向右為正，向左為負。從 O 走到 H 的<button {...link('y')}>帶正負號的位移量</button>，就是 <Tex math="\overrightharpoon{OB}"/> 沿 <Tex math="\overrightharpoon{OA}"/> 的<b>有向投影</b>，記作 <Tex math="p"/>。</p>
    </div>
    <figure className="vi-plane" data-panel="main">
      <b>圖 1　垂足與有向投影</b>
      <p className="vi-instruction">沿半圓拖曳 B，或點選角度。觀察 H 怎麼移動。</p>
      <svg viewBox="0 0 340 226" className="dp-touch" role="slider" tabIndex={0} aria-label="兩向量的夾角"
        aria-valuemin={0} aria-valuemax={180} aria-valuenow={angle} aria-valuetext={angle+' 度，'+side}
        onKeyDown={e=>{
          if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(e.key))return;
          e.preventDefault();change('angle',e.key==='Home'?0:e.key==='End'?180:snap(angle+(['ArrowLeft','ArrowUp'].includes(e.key)?1:-1)));
        }}
        onPointerDown={e=>{
          if((e.target as Element).closest('[data-link]'))return;
          e.currentTarget.setPointerCapture(e.pointerId);move(e.currentTarget,e.clientX,e.clientY);
        }}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e.currentTarget,e.clientX,e.clientY);}}>
        <path d="M38 173A132 132 0 0 1 302 173" className="dp-guide"/>
        <path d="M8 173H332" stroke="#aaa59b"/>
        <g {...link('u')}><Arrow start={O} end={[170+22*L,173]} color={indigo} wide={active==='u'||angle===0}/></g>
        <path d={'M'+x+' '+y+'V173'} stroke={ochre} strokeWidth="2" strokeDasharray="4 4"/>
        {Math.abs(y-173)>10&&<path d={'M'+x+' 164h'+(x>170?-9:9)+'v9'} fill="none" stroke={ochre}/>}
        <g opacity={angle===0?.78:1}><Arrow start={O} end={[x,y]} color={green}/></g>
        <circle cx={x} cy={y} r="13" className="dp-grip"/>
        <text x={x+(x>=170?16:-16)} y={y-11} fill={green}>B</text>
        <text x={170+22*L} y="195" fill={indigo}>A</text>
        <text x="170" y="195">O</text>
        <g {...link('y')} fill={ochre}>
          <path d={'M170 204H'+x} stroke={ochre} strokeWidth={active==='y'?7:4} strokeLinecap="round"/>
          <circle cx={x} cy="173" r="4" pointerEvents="none"/>
          <text x={x} y="222">H</text>
        </g>
      </svg>
      <div className="dp-line" role="group" aria-label="指定角度">{[0,60,90,120,180].map(n=>
        <button className="c3-choice" key={n} aria-pressed={angle===n} onClick={()=>change('angle',n)}>{n}°</button>)}</div>
      <div className="vi-readout dp-readout">
        <span>夾角 {angle}°</span><span className="dp-orange">p {value(d)}</span><span>內積 {value(L*d)}</span>
      </div>
      <p className="dp-note">{side}</p>
      <div className="dp-line">OA 長度{[2,4].map(n=><button className="c3-choice" key={n}
        aria-label={'OA 長度 '+n} aria-pressed={L===n} onClick={()=>change('length',n)}>{n}</button>)}</div>
    </figure>
    <div className="space-y-3">
      <h3>從投影到內積</h3>
      <p>兩個非零向量移到共同起點後，取 <Tex math="0^\circ"/> 到 <Tex math="180^\circ"/> 之間的角，稱為<b>夾角</b>。設夾角為 <Tex math="\theta"/>，由餘弦的意義得</p>
      <Tex display math="p=|\overrightharpoon{OB}|\cos\theta"/>
      <p>把<b>基準向量的長度</b>乘上這個有向投影，所得的數稱為兩向量的<b>內積</b>，用中間的點「⋅」表示。</p>
      <Tex display math="\overrightharpoon{OA}\cdot\overrightharpoon{OB}=|\overrightharpoon{OA}|\,p"/>
      <p className="dp-result">圖中　{L} × (6 cos {angle}°) {value(L*d)}</p>
    </div>
  </div>;
}

export function Meaning(){
  const {done,answers}=useProduct();
  return <section id="exploration" className="space-y-6">
    <Shadow/>
    <div className="c3-rule space-y-2">
      <p>設兩個非零向量為 <Tex math="\overrightharpoon{u}"/>、<Tex math="\overrightharpoon{v}"/>，夾角為 <Tex math="\theta"/>。</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,|\overrightharpoon{v}|\cos\theta"/>
      <p>內積是<b>純量</b>，也就是一個數。交換兩向量，長度的乘積和夾角都不變，內積也不變。</p>
    </div>
    <p>夾角小於 90° 時內積為正，大於 90° 時為負，恰為 90° 時是 0。另規定<b>零向量</b>與任何向量的內積為 0，此時沒有夾角。</p>
    <EndOfReading/>
    <After ids="read">
      <ExampleCard num={1} title="選出投影的算式" problem={<>兩向量長度分別為 4、6，夾角為 120°。把長 6 的向量投影到長 4 的向量方向，如何求有向投影？</>} solution={
        <Choose id="project" label="有向投影" answer={2}
          items={['4\\cos120^\\circ','6|\\cos120^\\circ|','6\\cos120^\\circ'].map(m=><Tex key={m} math={m}/>)}
          hints={['要投影的是哪一支箭頭？','絕對值只留下長度。垂足在正向還是反向？','']}
          solution={<>有向投影 <Tex math="p=6(-\tfrac12)=-3"/>，投影線段的長度是 3。</>}/>
      }/>
      <After ids="project">
        <PracticeCard num={1} title="由投影求內積" solved={done('product')}>
          <p>沿用上例，基準長 4，有向投影為 −3。求兩向量的內積。</p>
          <Fill id="product" label="內積" math="\overrightharpoon{u}\cdot\overrightharpoon{v}=" answer={answers[0][0]}
            hint={n=>n===12?'鈍角的餘弦是負數。':n===-18?'6 已經用來求有向投影。基準向量多長？':'有向投影還要乘上基準向量的長度。'}
            solution={<Tex math="4\times(-3)=-12"/>}/>
        </PracticeCard>
        <After ids="product">
          <PracticeCard num={2} title="獨立檢核　改變基準" solved={done('base')}>
            <p>固定非零向量 <Tex math="\overrightharpoon{v}"/>，將非零基準向量 <Tex math="\overrightharpoon{u}"/> 改成 <Tex math="2\overrightharpoon{u}"/>。原內積不為 0，選出所有不變的量。</p>
            <Collect id="base" label="不變的量" items={['垂足位置','兩向量的內積','有向投影','基準長度']} answers={answers[1]}
              hint={i=>i===1?'垂足沒移動，但乘上去的長度改變了。':i===3?'新基準是原來的兩倍。':'直線與正方向都沒有變。再看垂足及其帶正負號的距離。'}
              solution="基準所在的直線與正方向都不變，垂足與有向投影相同。內積變成原來的兩倍。"/>
          </PracticeCard>
          <After ids="base"><Notes>
            <dt>有向投影</dt><dd>沿指定方向量進退，<Tex math="p=|\overrightharpoon{v}|\cos\theta"/>。投影線段長為 <Tex math="|p|"/>。</dd>
            <dt>內積</dt><dd>基準長乘上有向投影，<Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}=|\overrightharpoon{u}|\,p"/>。</dd>
            <dt>垂直判定</dt><dd>兩向量都非零時，內積為 0 與互相垂直等價。</dd>
          </Notes></After>
        </After>
      </After>
    </After>
  </section>;
}

function Compare(){
  const {done}=useProduct();
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLElement>();
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [step,set]=useState(()=>done('read')||reduced()?2:0);
  const [auto,play]=useState(step===0);
  useEffect(()=>{if(passed&&auto)set(2);},[passed,auto]);
  useEffect(()=>{
    if(!auto||!visible||step===2)return;
    const timer=setTimeout(()=>set(step+1),step===0?5200:4800);
    return ()=>clearTimeout(timer);
  },[auto,step,visible]);
  return <div className="dp-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">同一段 AB，兩種算法</h2>
      <p>已知 <Tex math="\overrightharpoon{u}=\overrightharpoon{OA}=(a,b)"/>、<Tex math="\overrightharpoon{v}=\overrightharpoon{OB}=(c,d)"/>。還記得差向量嗎？從 B 指向 A 的向量就是 <Tex math="\overrightharpoon{u}-\overrightharpoon{v}"/>。</p>
      <p>兩個端點之間的距離平方，可以從夾角算，也可以直接從坐標算。比較兩式，就能找出內積。</p>
    </div>
    <figure ref={ref} className="vi-plane" data-panel="main" data-step={step}>
      <div className="vi-toolbar"><b>圖 1　差向量的長度</b>{!reduced()&&<button className="c3-link" onClick={()=>{bringIntoView();set(0);play(true);}}><RotateCcw size={15}/>重播推導</button>}</div>
      <svg viewBox="0 0 330 205" role="img" aria-label="從 O 到 A 及 B，差向量從 B 到 A">
        <path d="M16 170H315M56 194V8" stroke="#c8c3bb" fill="none"/>
        <Arrow start={[56,170]} end={[262,133]} color={indigo}/>
        <Arrow start={[56,170]} end={[113,36]} color={ochre}/>
        <Arrow start={[113,36]} end={[262,133]} color={green}/>
        <g className="dp-soft" opacity={step===1?.16:1}><path d="M102 162A47 47 0 0 0 74 127" stroke={indigo} fill="none"/><text x="102" y="134" fill={indigo}>θ</text></g>
        <g className="dp-soft" opacity={step===0?0:1} fill={ochre}>
          <path d="M113 36H262V133M252 36V46H262" stroke={ochre} strokeDasharray="5 3" fill="none"/>
          <path d="M182 32l8 4-8 4 M258 80l4 8 4-8" fill="none" stroke={ochre} strokeWidth="2"/>
          <text x="188" y="27">a − c</text><text x="299" y="88">b − d</text>
        </g>
        <text x="40" y="189">O</text><text x="262" y="156">A (a, b)</text><text x="111" y="22">B (c, d)</text>
      </svg>
      <div className="dp-line">{['餘弦定理','坐標差','比較兩式'].map((item,i)=>
        <button className="c3-choice" key={item} aria-pressed={step===i} onClick={()=>{play(false);set(i);}}>{item}</button>)}</div>
      <div className="dp-proof">
        <Tex display math="|\overrightharpoon{u}-\overrightharpoon{v}|^2"/>
        <div className="dp-soft" data-lit={step!==1}><Tex display math="=|\overrightharpoon{u}|^2+|\overrightharpoon{v}|^2-\textcolor{#087a68}{2\overrightharpoon{u}\cdot\overrightharpoon{v}}"/></div>
        <div className="dp-soft" data-lit={step===1}>{step===0?
          <Tex display math="\textcolor{#087a68}{\overrightharpoon{u}\cdot\overrightharpoon{v}}=|\overrightharpoon{u}||\overrightharpoon{v}|\cos\theta"/>:
          <Tex display math="=\textcolor{#a34810}{(a-c)^2+(b-d)^2}"/>}</div>
        <div className="dp-soft" data-lit={step===2}>{step===0?
          <span>夾角 θ 的對邊就是 AB。</span>:
          <Tex display math="=a^2+b^2+c^2+d^2-\textcolor{#087a68}{2(ac+bd)}"/>}</div>
      </div>
      <p className="dp-note">{['先用餘弦定理，把長度和夾角換成內積。','沿橙色虛線讀出兩個分量，再平方相加。','兩式有相同的平方項，對照綠色的部分。'][step]}</p>
    </figure>
    <div className="space-y-3">
      <h3>比較減去的部分</h3>
      <p>由餘弦定理，兩邊長平方和要減去 <Tex math="2|\overrightharpoon{u}||\overrightharpoon{v}|\cos\theta"/>。依照定義，這就是兩倍內積。</p>
      <p>沿虛線從 B 走到 A，水平分量為 <Tex math="a-c"/>，鉛直分量為 <Tex math="b-d"/>。圖中向下走，所以 <Tex math="b-d"/> 是負數。</p>
      <p>展開兩個分量的平方，四個平方項剛好是兩邊長的平方和。兩個交叉項合起來是 <Tex math="-2(ac+bd)"/>。</p>
      <p>兩式左邊相同，消去共同的平方項，再除以 −2，就得到內積的<b>坐標表示</b>。</p>
    </div>
  </div>;
}

const terms=['2\\times4','2\\times1','(-3)\\times4','(-3)\\times1'];
function buildDot([a,b]:number[]){
  const values=[8,2,-12,-3];
  return <div className="dp-draft" aria-live="polite">
    <Tex math={(terms[a]??'\\square')+'+'+(terms[b]??'\\square')}/>
    {b!==undefined&&<Tex math={'='+(values[a]+values[b])}/>}
  </div>;
}

export function Coordinates(){
  const {done,answers}=useProduct();
  return <section id="exploration" className="space-y-6">
    <Compare/>
    <div className="c3-rule"><Tex display math="(a,b)\cdot(c,d)=ac+bd"/>
      <p>把對應分量相乘，再把兩個乘積相加。同向或反向時，兩端距離分別是兩長度的差的絕對值或和，平方後仍符合上式。若有零向量，兩邊都是 0。</p>
    </div>
    <EndOfReading/>
    <After ids="read">
      <ExampleCard num={1} title="把對應分量配成一對" problem={<>計算 <Tex math="(2,-3)\cdot(4,1)"/>。要把哪兩個乘積加起來？</>} solution={
        <Collect id="pairs" label="配對分量" answers={[0,3]} preview={buildDot} items={terms.map(x=><Tex key={x} math={x}/>)}
          hint={i=>i<0?'兩個方向各有一個乘積。':'這一對取自不同方向。第一個數要與另一組的第一個數相乘。'}
          solution={<Tex math="2\times4+(-3)\times1=5"/>}/>
      }/>
      <After ids="pairs">
        <h3>由內積反求夾角</h3>
        <p>兩向量<b>都非零</b>，才能除以長度的乘積。</p>
        <Tex display math="\cos\theta=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{|\overrightharpoon{u}|\,|\overrightharpoon{v}|}"/>
        <p>回到範例 1，<Tex math="(2,-3)"/> 與 <Tex math="(4,1)"/> 的內積是 5，長度分別是 <Tex math="\sqrt{13}"/> 與 <Tex math="\sqrt{17}"/>，所以 <Tex math="\cos\theta=5/\sqrt{221}"/>。用計算機的反餘弦鍵，角度模式下得到約 70.3°。</p>
        <p>若兩個非零向量的內積為 0，夾角餘弦就是 0，於是兩向量<b>互相垂直</b>。反過來也成立。</p>
        <PracticeCard num={1} title="由垂直求未知數" solved={done('normal')}>
          <p>若 <Tex math="(k,2)"/> 與 <Tex math="(1,3)"/> 垂直，求 <Tex math="k"/>。</p>
          <Fill id="normal" math="k=" label="未知數 k" answer={answers[0][0]} hint={n=>n===6?'兩個乘積相加要等於 0，檢查正負號。':'先把兩個對應分量的乘積相加。垂直時內積是多少？'} solution={<Tex math="k+2\times3=0,\quad k=-6"/>}/>
        </PracticeCard>
        <After ids="normal">
          <PracticeCard num={2} title="獨立檢核　向量與直線的夾角" solved={done('line')}>
            <p>兩個方向向量是 <Tex math="(1,0)"/> 和 <Tex math="(-1,1)"/>。兩向量的夾角是多少？</p>
            <Choose id="angle" label="向量夾角" answer={1} items={['45°','135°','90°']} hints={['兩個水平分量一正一負。內積的符號對應哪一類角？','','兩個長度都不為 0，內積是 0 嗎？']}
              solution={<><Tex math="\cos\theta=-1/\sqrt{2}"/>，所以向量的夾角是 135°。</>}/>
            <After ids="angle">
              <p>用這兩個向量作為兩條直線的方向向量。兩直線相交時，取不大於 90° 的角作為夾角。這兩條直線的夾角是多少？</p>
              <Choose id="line" label="直線夾角" answer={2} items={['135°','90°','45°']} hints={['沿同一條直線反向走，直線會改變嗎？','兩個相鄰角互補，不一定相等。','']}
                solution="把第二個方向反過來，直線不變。較小的角是 180° − 135° ＝ 45°。"/>
            </After>
          </PracticeCard>
          <After ids="line">
            <h3>下一課會用到的運算性質</h3>
            <p>下一課要把一個向量拆成兩段。與這兩段的和做內積，也可以分別做內積再相加，這就是<b>內積的分配律</b>。</p>
            <Tex display math="\overrightharpoon{u}\cdot(\overrightharpoon{v}+\overrightharpoon{w})=\overrightharpoon{u}\cdot\overrightharpoon{v}+\overrightharpoon{u}\cdot\overrightharpoon{w}"/>
            <p>若兩個分量都乘 k，可以把共同的係數提出來。</p>
            <Tex display math="\overrightharpoon{u}\cdot(k\overrightharpoon{v})=k(\overrightharpoon{u}\cdot\overrightharpoon{v})"/>
            <details className="dp-detail">
              <summary>從分量看這兩個性質</summary>
              <p>沿用本課開頭的坐標，再設 <Tex math="\overrightharpoon{w}=(e,f)"/>。把乘積分別展開。</p>
              <Tex display math="a(c+e)+b(d+f)"/>
              <Tex display math="=(ac+bd)+(ae+bf)"/>
              <Tex display math="a(kc)+b(kd)=k(ac+bd)"/>
            </details>
            <Notes>
            <dt>內積</dt><dd><Tex math="(a,b)\cdot(c,d)=ac+bd"/>，特別地 <Tex math="\overrightharpoon{u}\cdot\overrightharpoon{u}=|\overrightharpoon{u}|^2"/>。</dd>
            <dt>夾角</dt><dd>兩向量非零時，內積除以長度的乘積得到夾角餘弦。求直線的較小夾角，取餘弦的絕對值。</dd>
          </Notes></After>
        </After>
      </After>
    </After>
  </section>;
}
