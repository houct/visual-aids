import { useEffect,useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { PracticeCard,ExampleCard } from '../components/LessonBlocks';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { useVisibleStage } from './useVisibleStage';
import { After,Choose,Collect,EndOfReading,Fill,Notes,useProduct } from './ProductTasks';

const u='\\overrightharpoon{u}',v='\\overrightharpoon{v}';
const uv=u+'\\cdot'+v;
const squares='a^2+b^2+c^2+d^2';
const lengths='|'+u+'|^2+|'+v+'|^2';
const greenMath=(s:string)=>'\\textcolor{#087a68}{'+s+'}';

function Compare(){
  const {done,s}=useProduct();
  const {ref,visible,passed,bringIntoView}=useVisibleStage<HTMLElement>();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [step,set]=useState(()=>done('read')||s.floor===1||reduced?2:0);
  const [auto,play]=useState(step===0);
  const [cancelled,cancel]=useState(false);
  function select(n:number){
    play(false);set(n);cancel(false);
  }
  useEffect(()=>{
    if(!auto||step===2)return;
    if(passed){set(2);return;}
    if(!visible)return;
    const timer=window.setTimeout(()=>set(step+1),step===0?7200:7500);
    return ()=>window.clearTimeout(timer);
  },[auto,step,visible,passed]);
  return <div className="dp-pair dp-coords" data-method={step}>
    <div className="space-y-3">
      <h2 className="c3-heading">只知道坐標，怎麼求內積？</h2>
      <p>上一課從長度和夾角求內積。若只知道兩支箭頭的起點和終點，還得先求出夾角嗎？</p>
      <div className="dp-givens">
        <Tex math="\textcolor{#4947be}{\overrightharpoon{u}=\overrightharpoon{OA}=(a,b)}"/>
        <Tex math="\textcolor{#a34810}{\overrightharpoon{v}=\overrightharpoon{OB}=(c,d)}"/>
      </div>
      <p>把兩個終點連起來。從 B 走到 A，得到綠色的差向量 <Tex math={greenMath('\\overrightharpoon{BA}='+u+'-'+v)}/>。它的<b>長度平方</b>可以用兩種方式求出。</p>
    </div>
    <figure ref={ref} className="vi-plane" data-panel="main" data-step={step}>
      <div className="vi-toolbar"><b>圖 1　同一段 AB</b>
        {!reduced&&<button className="c3-link" onClick={()=>{
          if(step===2){bringIntoView();cancel(false);set(0);play(true);}
          else play(!auto);
        }}>{step===2?<><RotateCcw size={15}/>重播推導</>:auto?'暫停':'繼續播放'}</button>}
      </div>
      <svg viewBox="0 0 330 205" role="img" aria-label="兩向量的夾角為 θ。差向量從 B 指向 A，水平分量 a 減 c，鉛直分量 b 減 d">
        <path d="M16 170H315M56 194V8" stroke="#c8c3bb" fill="none"/>
        <path d="M56 170L262 133L113 36Z" fill={green} opacity=".045"/>
        <Arrow start={[56,170]} end={[262,133]} color={indigo}/>
        <Arrow start={[56,170]} end={[113,36]} color={ochre}/>
        <Arrow start={[113,36]} end={[262,133]} color={green}/>
        <g fill={indigo}><text x="211" y="165">u</text><path d="M204 152h14l-4 -3" stroke={indigo} fill="none"/></g>
        <g fill={ochre}><text x="67" y="90">v</text><path d="M60 77h14l-4 -3" stroke={ochre} fill="none"/></g>
        <g className="dp-soft" opacity={step===1?.2:1}><path d="M102 162A47 47 0 0 0 74 127" stroke={indigo} fill="none"/><text x="102" y="134" fill={indigo}>θ</text></g>
        <g className="dp-soft" opacity={step===0?0:1} fill={ochre}>
          <path d="M113 36H262V133M252 36V46H262" stroke={ochre} strokeDasharray="5 3" fill="none"/>
          <path d="M182 32l8 4-8 4 M258 80l4 8 4-8" fill="none" stroke={ochre} strokeWidth="2"/>
          <text x="199" y="27">a − c</text><text x="299" y="88">b − d</text>
        </g>
        <text x="40" y="189">O</text><text x="262" y="156" fill={indigo}>A (a, b)</text><text x="111" y="22" fill={ochre}>B (c, d)</text>
      </svg>
      <div className="dp-line">{['餘弦定理','坐標差','比較兩式'].map((item,i)=>
        <button className="c3-choice" key={item} aria-pressed={step===i} onClick={()=>select(i)}>{item}</button>)}</div>
      <div className="dp-board" key={step} data-cancel={cancelled}>
        <Tex display math={greenMath('|'+u+'-'+v+'|^2')}/>
        {step===0?<><Tex display math={'='+lengths+'-2'+greenMath('|'+u+'||'+v+'|\\cos\\theta')}/>
          <div className="dp-substitute">把綠色乘積換成 <Tex math={greenMath(uv)}/></div>
          <Tex display math={'='+lengths+'-2'+greenMath(uv)}/></>:
        step===1?<><Tex display math="=\textcolor{#a34810}{(a-c)^2+(b-d)^2}"/>
          <Tex display math="=(a^2-2ac+c^2)+(b^2-2bd+d^2)"/>
          <Tex display math={'='+squares+'-2'+greenMath('(ac+bd)')}/></>:
        <>{[uv,'(ac+bd)'].map(term=><div key={term} className="dp-eq">
          <Tex math="="/><span className="dp-same"><Tex math={squares}/></span><Tex math={'-2'+greenMath(term)}/>
        </div>)}
          <div className="dp-eq">{cancelled?<Tex math={greenMath(uv+'=ac+bd')}/>:<Tex math={lengths+'='+squares}/>}</div></>}
      </div>
      <p className="dp-note">{step===0?'θ 的對邊是 AB，它的長度就是差向量的長度。':step===1?'兩個平方各有一個交叉項，把它們合併。':cancelled?'兩邊還有相同的因數 −2，同除以 −2。':'用坐標寫出兩邊長的平方和，兩式有哪些相同的項？'}</p>
      {step===2?<button className="c3-link dp-cancel" aria-pressed={cancelled} onClick={()=>cancel(!cancelled)}>{cancelled?'還原共同項':'消去共同項'}</button>:<div className="dp-cancel" aria-hidden="true"/>}
    </figure>
    <div className="space-y-3 dp-methods">
      <h3>兩種算法，哪裡用到內積？</h3>
      <p><button className="dp-ref" onClick={()=>{select(0);bringIntoView();}}>從夾角看</button>，餘弦定理裡的兩邊長乘上夾角餘弦，恰好就是內積。</p>
      <p><button className="dp-ref" onClick={()=>{select(1);bringIntoView();}}>從坐標看</button>，由 B 到 A 的兩個分量是 <Tex math="a-c"/> 和 <Tex math="b-d"/>。圖中向下走，第二個分量是負的。把兩個分量平方再相加，交叉項合起來是 <Tex math="-2(ac+bd)"/>。</p>
      <p><button className="dp-ref" onClick={()=>{select(2);bringIntoView();}}>對照兩式</button>，左邊都是同一段的長度平方，右邊都有 <Tex math={squares}/>。消去這四項，再同除以 <Tex math="-2"/>，便得到內積的<b>坐標表示</b>。</p>
    </div>
  </div>;
}

function LineAngle(){
  const [reverse,turn]=useState(false);
  return <div className="dp-turn">
    <svg viewBox="0 0 264 140" role="img" aria-label={reverse?'第二支箭頭反向後，向量夾角 45 度':'原來兩向量夾角 135 度，直線夾角 45 度'}>
      <path d="M8 70H256 M71 9L193 131" stroke="#a3a19b" strokeWidth="2"/>
      <path d={reverse?'M132 70H171A39 39 0 0 1 160 98Z':'M132 70H171A39 39 0 0 0 104 42Z'} fill={green} opacity=".12"/>
      <path d="M171 70A39 39 0 0 1 160 98" stroke={green} fill="none" strokeWidth="2"/>
      <Arrow start={[132,70]} end={[184,70]} color={indigo}/>
      <Arrow start={[132,70]} end={reverse?[184,122]:[80,18]} color={ochre}/>
      <text x={reverse?188:126} y={reverse?96:22} fill={green}>{reverse?45:135}°</text>
    </svg>
    <div className="space-y-2 text-center">
      <p className="dp-note" aria-live="polite">第二支箭頭 <Tex math={reverse?'(1,-1)':'(-1,1)'}/>，向量夾角 {reverse?45:135}°。</p>
      <button className="c3-choice" aria-pressed={reverse} onClick={()=>turn(!reverse)}>{reverse?'還原第二支箭頭':'反轉第二支箭頭'}</button>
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
      <p>內積是<b>對應分量的乘積之和</b>。兩個 <Tex math="x"/> 分量相乘得到 <Tex math="ac"/>，兩個 <Tex math="y"/> 分量相乘得到 <Tex math="bd"/>，再把兩項相加。若有零向量，兩邊都等於 0。</p>
    </div>
    <details className="dp-detail"><summary>O、A、B 在同一直線上，也能用嗎？</summary>
      <p>兩支箭頭同向，兩端的距離是兩長度之差的絕對值。反向時，距離是兩長度之和。平方後恰好對應 <Tex math="\cos 0^\circ=1"/> 和 <Tex math="\cos 180^\circ=-1"/>，比較兩式的結果不變。</p>
    </details>
    <EndOfReading/>
    <After ids="read">
      <ExampleCard num={1} title="把對應分量配成一對" problem={<>計算 <Tex math="(2,-3)\cdot(4,1)"/>。要把哪兩個乘積加起來？</>} solution={
        <Collect id="pairs" label="配對分量" answers={[0,3]} preview={buildDot} items={terms.map(x=><Tex key={x} math={x}/>)}
          hint={i=>i<0?'水平分量、鉛直分量各有一組乘積。':'這一對取自不同方向。請各選一組水平分量和一組鉛直分量。'}
          solution={<Tex math="2\times4+(-3)\times1=5"/>}/>
      }/>
      <After ids="pairs">
        <h3>由內積反求夾角</h3>
        <p>現在已經可以直接算出內積。回到上一課的定義，兩個向量<b>都非零</b>時，兩邊同除以長度的乘積，就能反求夾角餘弦。</p>
        <Tex display math="\cos\theta=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{|\overrightharpoon{u}|\,|\overrightharpoon{v}|}"/>
        <p>回到範例 1，<Tex math="(2,-3)"/> 與 <Tex math="(4,1)"/> 的內積是 5，長度分別是 <Tex math="\sqrt{13}"/> 與 <Tex math="\sqrt{17}"/>，所以 <Tex math="\cos\theta=5/\sqrt{221}"/>。用計算機的反餘弦鍵，角度模式下得到約 70.3°。</p>
        <p>若兩個非零向量的內積為 0，夾角餘弦就是 0，於是兩向量<b>互相垂直</b>。反過來也成立。</p>
        <PracticeCard num={1} title="由垂直求未知數" solved={done('normal')}>
          <p>若 <Tex math="(k,2)"/> 與 <Tex math="(1,3)"/> 垂直，求 <Tex math="k"/>。</p>
          <Fill id="normal" math="k=" label="未知數 k" answer={answers[0][0]} hint={n=>n===6?'兩個乘積相加要等於 0，檢查正負號。':'先把兩組對應分量的乘積相加。垂直時內積是多少？'} solution={<Tex math="k+2\times3=0,\quad k=-6"/>}/>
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
              <After ids="line"><LineAngle/></After>
            </After>
          </PracticeCard>
          <After ids="line">
            <h3>把內積分開算</h3>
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
