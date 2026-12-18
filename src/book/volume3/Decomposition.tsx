import { useState } from 'react';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { Feedback } from './OperationFeedback';
import { type Point,signed,pair } from './vectorModel';
import { dot,projection } from './products';
import { After,Choose,EndOfReading,Fill,Notes,useProduct } from './ProductTasks';

const target:Point=[1,3];
const xy=([a,b]:Point):Point=>[93+a*46,191-b*46];
const origin=xy([0,0]),end=xy(target);
const candidates=[-1,0,1,2,3];

function FindFoot(){
  const {s,done,solve,tone,change}=useProduct();
  const [error,report]=useState('');
  const ok=done('foot'),n=ok?2:s.values.h??1;
  const base=safeBase(ok?s.values.base:1);
  const u:Point=[base,base],h:Point=[n,n],rest:Point=[1-n,3-n];
  const [x,y]=xy(h);
  const test=dot(rest,u);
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
    else {tone(false);report(test>0?'剩下的一段仍朝右上方前進。試把 H 往右上方移。':'剩下的一段已往回走。試把 H 往原點移近一格。');}
  }
  const foot=projection(target,u)!;
  return <div className="dp-pair">
    <div className="space-y-3">
      <h2 className="c3-heading">在斜線上找轉彎處</h2>
      <p>把 <Tex math="\overrightharpoon{OB}=(1,3)"/> 分成兩段。第一段沿直線 <Tex math="y=x"/> 走到 H，第二段從 H 走到 B，而且要與這條直線垂直。</p>
      <p>先用 <Tex math="\overrightharpoon{u}=(1,1)"/> 代表直線的方向。移動 H，讓橙色的第二段與斜線成直角。</p>
      <p>判斷時可用上一課的辦法。兩個非零向量互相垂直時，內積是 0。</p>
    </div>
    <figure className="vi-plane" data-panel="main">
      <b>圖 1　沿斜線與垂直斜線的兩段位移</b>
      <p className="vi-instruction">{ok?'改用同一直線上的另一個方向向量，比較下方的係數。':'拖曳 H，或點選斜線上的格點。每格為 1 單位。'}</p>
      <svg viewBox="0 0 330 264" className={ok?'':'dp-touch'} role={ok?'img':'slider'} tabIndex={ok?undefined:0}
        aria-label={'H '+pair(h)+'，HB '+pair(rest)} aria-valuemin={ok?undefined:-1} aria-valuemax={ok?undefined:3} aria-valuenow={ok?undefined:n}
        onPointerDown={e=>{if(ok)return;e.currentTarget.setPointerCapture(e.pointerId);drag(e.currentTarget,e.clientX,e.clientY);}}
        onPointerMove={e=>{if(!ok&&e.currentTarget.hasPointerCapture(e.pointerId))drag(e.currentTarget,e.clientX,e.clientY);}}
        onKeyDown={e=>{
          if(ok||!e.key.startsWith('Arrow'))return;
          e.preventDefault();move(n+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1));
        }}>
        {[-1,0,1,2,3,4].map(i=><path key={i} d={'M20 '+(191-46*i)+'H300 M'+(93+46*i)+' 7V249'} stroke={i?'#e5e1da':'#aba99f'}/>)}
        <path d="M35 249L267 17" stroke={indigo} strokeWidth="1.8" strokeDasharray="6 4"/>
        {candidates.map(i=><circle key={i} cx={93+i*46} cy={191-i*46} r="4" fill={indigo}/>)}
        <Arrow start={origin} end={end} color={green} wide={n===0}/>
        <Arrow start={origin} end={[x,y]} color={indigo}/>
        <Arrow start={[x,y]} end={end} color={ochre}/>
        <text x="72" y="182">O</text><text x="124" y="38" fill={green}>B</text>
        <text x={x+20} y={y+16} fill={indigo}>H</text>
        {test===0&&<path d={'M'+(x-9)+' '+(y+9)+'l-9 -9 9 -9'} fill="none" stroke={ochre} strokeWidth="2"/>}
        {!ok&&<circle cx={x} cy={y} r="14" className="dp-grip"/>}
      </svg>
      <div className="dp-readout vi-readout" aria-live="polite">
        <span className="dp-blue">H {pair(h)}</span><span className="dp-orange">第二段 {pair(rest)}</span>
      </div>
      {ok?<div className="space-y-2">
        <div className="dp-line" role="group" aria-label="選擇基準向量">{[1,2,-1].map(m=>
          <button key={m} className="c3-choice" aria-pressed={base===m} onClick={()=>change('base',m)}>{pair([m,m])}</button>)}</div>
        <div aria-live="polite">
          <Tex display math={'\\overrightharpoon{OH}=\\textcolor{#087a68}{'+2/base+'}('+u+')=('+foot+')'}/>
          <p className="dp-note">{base===1?'沿基準向量走兩次。':base===2?'基準向量加倍，沿同一方向走一次就到 H。':'基準方向反過來，係數也要變號才能走到 H。'}</p>
        </div>
      </div>:<>
        <div className="dp-line" role="group" aria-label="選擇 H 的橫坐標"><span style={{width:'100%',textAlign:'center'}}>H 的橫坐標</span>{candidates.map(i=>
          <button key={i} aria-pressed={n===i} className="c3-choice" onClick={()=>move(i)}>{signed(i)}</button>)}</div>
        <div className="dp-line"><button className="c3-next" onClick={check}>核對垂足</button></div>
      </>}
      {error&&<Feedback>第二段與基準的內積是 {signed(test)}。{error}</Feedback>}
    </figure>
    <After ids="foot">
      <h3>把兩段接回去</h3>
      <p>取 <Tex math="H=(2,2)"/>，第二段是 <Tex math="(-1,1)"/>。內積 <Tex math="(1,1)\cdot(-1,1)=0"/>，確認 H 是垂足。</p>
      <Tex display math="(1,3)=\textcolor{#4947be}{(2,2)}+\textcolor{#b45714}{(-1,1)}"/>
      <p>藍色的第一段就是 <Tex math="\overrightharpoon{OB}"/> 在這條直線上的<b>正射影向量</b>。換一個長度或反轉基準方向，係數會變，垂足與這支向量都不變。</p>
    </After>
  </div>;
}
function safeBase(v:number){return v===2||v===-1?v:1;}

export function Decomposition(){
  const {done,answers}=useProduct();
  return <section id="exploration" className="space-y-6">
    <FindFoot/>
    <After ids="foot">
      <h2 className="c3-heading">不用畫圖，如何求第一段？</h2>
      <p>設原向量是 <Tex math="\overrightharpoon{v}"/>，基準 <Tex math="\overrightharpoon{u}\ne\overrightharpoon{0}"/>。把第一段寫成 <Tex math="k\overrightharpoon{u}"/>，剩下的一段就是 <Tex math="\overrightharpoon{v}-k\overrightharpoon{u}"/>。</p>
      <p>剩下的一段沿著垂直方向，或恰為零向量。兩種情形與基準的內積都是 0。</p>
      <Tex display math="\overrightharpoon{u}\cdot(\overrightharpoon{v}-k\overrightharpoon{u})=0"/>
      <p>用上一課的分配律展開，提出係數 k，得到</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}-k(\overrightharpoon{u}\cdot\overrightharpoon{u})=0"/>
      <p>基準向量和自己做內積，恰好是兩個分量的平方和，也就是長度平方。</p>
      <Tex display math="\overrightharpoon{u}\cdot\overrightharpoon{v}-k|\overrightharpoon{u}|^2=0"/>
      <div className="c3-rule space-y-2">
        <Tex display math="k=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{|\overrightharpoon{u}|^2}"/>
        <p><b>係數</b> k 是一個數，乘回基準向量才得到<b>正射影向量</b> <Tex math="k\overrightharpoon{u}"/>。用原向量減去它，就得到垂直方向的部分。</p>
      </div>
      <EndOfReading/>
      <After ids="read">
        <PracticeCard num={1} title="投影落在反方向" solved={done('factor')}>
          <p>把 <Tex math="\overrightharpoon{v}=(-2,3)"/> 投影到 <Tex math="\overrightharpoon{u}=(2,1)"/> 所在的直線上。若投影向量為 <Tex math="k\overrightharpoon{u}"/>，求 k。可以直接輸入算式。</p>
          <Fill id="factor" label="投影係數" math="k=" answer={answers[0][0]} display="-\tfrac15"
            hint={n=>n===-1?'這是內積。還要除以基準向量的長度平方。':n!==null&&n>0?'計算 (−2) × 2 ＋ 3 × 1，注意符號。':'分母用基準向量兩個分量的平方和。'}
            solution={<><Tex math="k=(-4+3)/5=-\tfrac15"/>，正射影向量為 <Tex math="(-\tfrac25,-\tfrac15)"/>，方向和基準相反。</>}/>
        </PracticeCard>
        <After ids="factor">
          <PracticeCard num={2} title="獨立檢核　兩段都要符合條件" solved={done('split')}>
            <p>把 <Tex math="(5,0)"/> 分解。第一段沿 <Tex math="(1,2)"/> 所在的直線，第二段垂直於這條直線。哪一組符合？</p>
            <Choose id="split" label="垂直分解" answer={1}
              items={['(2,4)+(3,-4)','(1,2)+(4,-2)','(4,-2)+(1,2)'].map(m=><Tex key={m} math={m}/>)}
              hints={['兩段的和正確。再算第二段與 (1,2) 的內積。','','兩段的角色對調了。哪一段與 (1,2) 平行？']}
              solution="第一段是 (1, 2)，第二段是 (4, −2)。兩段相加得到 (5, 0)，而且 4 − 4 ＝ 0。"/>
          </PracticeCard>
          <After ids="split"><Notes>
            <dt>沿直線</dt><dd>以非零向量 <Tex math="\overrightharpoon{u}"/> 為基準，求出係數 <Tex math="k=(\overrightharpoon{u}\cdot\overrightharpoon{v})/|\overrightharpoon{u}|^2"/>，第一段為 <Tex math="k\overrightharpoon{u}"/>。</dd>
            <dt>垂直分解</dt><dd>第二段為 <Tex math="\overrightharpoon{v}-k\overrightharpoon{u}"/>。確認兩段相加回到原向量，且第二段和基準的內積為 0。</dd>
          </Notes></After>
        </After>
      </After>
    </After>
  </section>;
}
