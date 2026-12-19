import { useState } from 'react';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow,DragPoint,green,indigo,ochre } from './VectorPlane';
import { ReadThrough, ReadingBeat, useLink } from './VectorReading';
import { Feedback } from './OperationFeedback';
import { type Point,signed,pair } from './vectorModel';
import { dot,projection } from './products';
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
    else {tone(false);report(test>0?'內積為正，第二段在基準方向上的投影量也為正。第一段沿斜線走得夠遠嗎？':'內積為負，第二段在基準方向上的投影量也為負。第一段會不會走得太遠？');}
  }
  const foot=projection(target,u)!;
  return <div className="dp-pair dp-split">
    <div className="space-y-3">
      <h2 className="c3-heading">在斜線上找轉彎處</h2>
      <p>從 O 到 B 的位移是 <Tex math="(1,3)"/>。這次先沿著直線 <Tex math="y=x"/> 走，轉一個直角，再走到 B。該在哪裡轉彎？</p>
      <p>移動轉彎處 H。<button {...link('u')}>第一段 <Tex math="\overrightharpoon{OH}"/></button> 留在斜線上，<button {...link('y')}>第二段 <Tex math="\overrightharpoon{HB}"/></button> 的方向會跟著變。</p>
      <p>{ok?'圖中選用的方向向量是':'這條斜線的一個方向向量是'} <Tex math={'\\overrightharpoon{u}=('+u+')'}/>。要檢查第二段是否垂直，只要看它和 <Tex math="\overrightharpoon{u}"/> 的內積是否為 0。</p>
    </div>
    <figure className="vi-plane" data-panel="main">
      <b>圖 1　沿斜線與垂直斜線的兩段位移</b>
      <p className="vi-instruction">{ok?'改變紫紅色的基準向量，觀察正射影、投影量和投影長。':'拖曳 H，或點選斜線上的格點。每格為 1 單位。'}</p>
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
        <Arrow start={origin} end={end} color={green} wide={n===0}/>
        <Arrow start={origin} end={[x,y]} color={indigo} wide={active==='u'}/>
        <Arrow start={[x,y]} end={end} color={ochre} wide={active==='y'}/>
        <text x={n===0?64:n<0?107:72} y={n<0?208:182}>{n===0?'O, H':'O'}</text><text x="124" y="38" fill={green}>B</text>
        {n!==0&&<text className="dp-letter" x={x+22} y={ok?y+2:y+16} fill={indigo}>H</text>}
        {ok&&<g className="dp-unit-arrow" key={base}>
          <Arrow start={[110,208]} end={[110+46*base,208-46*base]} color={basisInk}/>
          <g transform={'translate('+(122+46*base)+' '+(221-46*base)+')'} fill={basisInk}>
            <text>u</text><path d="M-7 -12h14l-4 -3" stroke={basisInk} fill="none"/>
          </g>
        </g>}
        {ok&&<path className="dp-right-angle" d={'M'+(x-9)+' '+(y+9)+'l-9 -9 9 -9'} fill="none" stroke={ochre} strokeWidth="2"/>}
        {!ok&&<DragPoint at={[x,y]} color={indigo} hint={s.values.h===undefined}/>}
      </svg>
      <div className="dp-readout vi-readout" aria-live="polite">
        <span className="dp-blue"><Tex math={(ok?'\\overrightharpoon{OH}':'H')+'=('+h+')'}/></span><span className="dp-orange"><Tex math={'\\overrightharpoon{HB}=('+rest+')'}/></span>
      </div>
      {ok?<div className="space-y-2">
        <div className="dp-line dp-units" role="group" aria-label="選擇基準向量">{[1,2,-1].map(m=>
          <button key={m} className="c3-choice" aria-pressed={base===m} onClick={()=>change('base',m)}>{pair([m,m])}</button>)}</div>
        <div aria-live="polite" className="dp-factor">
          <Tex display math={'\\textcolor{#4947be}{\\overrightharpoon{OH}}='+2/base+'\\,\\textcolor{'+basisInk+'}{('+u+')}=\\textcolor{#4947be}{('+foot+')}'} />
          <div className="dp-projections">
            <span>投影量 <Tex math={base<0?'p=-2\\sqrt{2}':'p=2\\sqrt{2}'}/></span>
            <span>投影長 <Tex math="|p|=2\sqrt{2}"/></span>
          </div>
          <p className="dp-note">{base===1?'沿基準向量走兩次，就到達 H。':base===2?'基準長加倍，走一次就到 H。投影量不變。':'正向反過來，投影量變號。藍箭頭仍從 O 指向 H，投影長不變。'}</p>
        </div>
      </div>:<>
        <div className="dp-line" role="group" aria-label="選擇 H 的橫坐標"><span style={{width:'100%',textAlign:'center'}}>H 的橫坐標</span>{candidates.map(i=>
          <button key={i} aria-pressed={n===i} className="c3-choice" onClick={()=>move(i)}>{signed(i)}</button>)}</div>
        <div className="dp-line"><button className="c3-next" onClick={check}>核對垂足</button></div>
      </>}
      {error&&<Feedback><Tex math={'(1,1)\\cdot('+rest+')='+test}/>{'。'}{n===0?'H 與 O 重合，第二段就跟原向量一樣。':''}{error}</Feedback>}
    </figure>
    <After ids="foot">
      <h3>先驗證直角，再把兩段接回去</h3>
      <p>取 <Tex math="H=(2,2)"/>，第二段是 <Tex math="(1,3)-(2,2)=(-1,1)"/>。用目前的基準向量來驗算。
        <Tex display math={'\\textcolor{'+basisInk+'}{('+u+')}\\cdot\\textcolor{#b45714}{(-1,1)}=0'}/>所以第二段與斜線垂直，H 正是垂足。</p>
      <p>把 <Tex math="\overrightharpoon{OB}"/> 分解成兩個向量。<button {...link('u')}>平行分量 <Tex math="\overrightharpoon{OH}"/></button> 就是它在基準向量上的<b>正射影</b>，剩下的<button {...link('y')}>垂直分量 <Tex math="\overrightharpoon{HB}"/></button> 與基準向量垂直。</p>
      <Tex display math="(1,3)=\underbrace{\textcolor{#4947be}{(2,2)}}_{\text{平行分量}}+\underbrace{\textcolor{#b45714}{(-1,1)}}_{\text{垂直分量}}"/>
      <h3>正射影是基準向量的幾倍？</h3>
      <p>把正射影寫成 <Tex math="\overrightharpoon{OH}=k\overrightharpoon{u}"/>，其中的倍數 <Tex math="k"/> 稱為<b>投影係數</b>。</p>
      <p>目前的基準向量是 <Tex math={'('+u+')'}/>，所以 <Tex math={'k='+2/base}/>。{base===-1?'要從 O 走到 H，得逆著基準向量走，因此係數和投影量都是負的。':'從 O 到 H 與基準向量同向，因此係數和投影量都是正的。'}</p>
      <p>把係數乘上基準向量，得到正射影。把係數乘上基準向量的<b>長度</b>，得到投影量。</p>
      <Tex display math={'p=k|\\overrightharpoon{u}|='+2/base+'\\times'+(base===2?'2':'')+'\\sqrt{2}='+(base<0?'-':'')+'2\\sqrt{2}'}/>
    </After>
  </div>;
}
function safeBase(v:number){return v===2||v===-1?v:1;}

export function Decomposition(){
  const {done,answers,s}=useProduct();
  const [derive,show]=useState(()=>done('read')||s.floor===1);
  return <section id="exploration" className="space-y-6">
    <FindFoot/>
    <After ids="foot">
      {!derive&&<ReadThrough onReach={()=>show(true)}/>}
      <ReadingBeat visible={derive} className="dp-derive space-y-4">
        <h2 className="c3-heading">從垂直條件求係數</h2>
        <p>把原向量記作 <Tex math="\overrightharpoon{v}"/>，選定非零的基準向量 <Tex math="\overrightharpoon{u}"/>。從原向量中減去平行分量，就得到垂直分量。</p>
        <Tex display math="\overrightharpoon{v}=\underbrace{\textcolor{#4947be}{k\overrightharpoon{u}}}_{\text{平行分量}}+\underbrace{\textcolor{#b45714}{(\overrightharpoon{v}-k\overrightharpoon{u})}}_{\text{垂直分量}}"/>
        <p>橙色的垂直分量與基準垂直，或恰好是零向量。在這兩種情況下，內積都等於 0。</p>
        <Tex display math="\overrightharpoon{u}\cdot\textcolor{#b45714}{(\overrightharpoon{v}-k\overrightharpoon{u})}=0"/>
        <div className="dp-algebra">
          <span>分配律</span><Tex math="\overrightharpoon{u}\cdot\overrightharpoon{v}-k(\overrightharpoon{u}\cdot\overrightharpoon{u})=0"/>
          <span>整理</span><Tex math="k|\overrightharpoon{u}|^2=\overrightharpoon{u}\cdot\overrightharpoon{v}"/>
        </div>
        <p>這裡用到 <Tex math="\overrightharpoon{u}\cdot\overrightharpoon{u}=|\overrightharpoon{u}|^2"/>。基準長不為 0，可以把兩邊同除以它的平方。</p>
        <div className="c3-rule space-y-2">
          <Tex display math="k=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{|\overrightharpoon{u}|^2}"/>
          <p>將<b>投影係數</b> <Tex math="k"/> 乘回基準向量，得到<b>正射影</b> <Tex math="k\overrightharpoon{u}"/>。</p>
        </div>
        <details className="dp-detail">
          <summary>投影量 p 和投影係數 k 有什麼不同？</summary>
          <p>以基準向量的方向為正向，投影量 <Tex math="p"/> 表示走了多少單位，係數 <Tex math="k"/> 表示走了幾個基準長。同向時兩者都為正，反向時都為負，正射影是零向量時兩者都為 0。</p>
          <Tex display math="p=\frac{\overrightharpoon{u}\cdot\overrightharpoon{v}}{|\overrightharpoon{u}|},\qquad k=\frac{p}{|\overrightharpoon{u}|}"/>
        </details>
        <EndOfReading/>
      </ReadingBeat>
      <After ids="read">
        <PracticeCard num={1} title="由內積求投影係數" solved={done('factor')}>
          <p>把 <Tex math="\overrightharpoon{v}=(-2,3)"/> 投影到 <Tex math="\overrightharpoon{u}=(2,1)"/> 所在的直線上。若正射影為 <Tex math="k\overrightharpoon{u}"/>，求 k。可以直接輸入算式。</p>
          <Fill id="factor" label="投影係數" math="k=" answer={answers[0][0]} display="-\tfrac15"
            hint={n=>n===-1?'這是內積。還要除以基準向量的長度平方。':n!==null&&n>0?'計算 (−2) × 2 ＋ 3 × 1，注意符號。':'分母是基準向量的水平分量與鉛直分量的平方和。'}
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
            <dt>平行分量</dt><dd>以非零向量 <Tex math="\overrightharpoon{u}"/> 為基準，求出係數 <Tex math="k=(\overrightharpoon{u}\cdot\overrightharpoon{v})/|\overrightharpoon{u}|^2"/>，正射影為 <Tex math="k\overrightharpoon{u}"/>。</dd>
            <dt>垂直分量</dt><dd>垂直分量為 <Tex math="\overrightharpoon{v}-k\overrightharpoon{u}"/>。確認兩個分量相加回到原向量，且垂直分量和基準的內積為 0。</dd>
          </Notes></After>
        </After>
      </After>
    </After>
  </section>;
}
