import { useEffect,useRef,useState } from 'react';
import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { Feedback } from './OperationFeedback';
import { type Point,signed } from './vectorModel';
import { arcSamples,arcValue,bounds,parallelCases } from './products';
import { After,Choose,Collect,EndOfReading,Fill,Notes,useProduct } from './ProductTasks';

const scenarios=[
  {name:'同向',p:5},{name:'銳角',p:3},{name:'直角',p:0},
  {name:'鈍角',p:-3},{name:'反向',p:-5},{name:'零向量',p:0},
];
const angleOf=(i:number)=>Math.acos(scenarios[i].p/5);
function useProjectionMotion(i:number){
  const zero=i===5;
  const [angle,rotate]=useState(angleOf(i));
  const current=useRef(angle);
  useEffect(()=>{
    const start=current.current,end=angleOf(i);
    if(start===end)return;
    if(zero||matchMedia('(prefers-reduced-motion: reduce)').matches){
      current.current=end;rotate(end);return;
    }
    let frame=0;
    const began=performance.now();
    const tick=(now:number)=>{
      const t=Math.min(1,Math.max(0,(now-began)/740));
      current.current=t===1?end:start+(end-start)*t*t*(3-2*t);
      rotate(current.current);
      if(t<1)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[i,zero]);
  const moving=angle!==angleOf(i)&&!zero;
  return {moving,x:moving?5*Math.cos(angle):scenarios[i].p};
}
function CompareLengths({i,x,moving}:{i:number;x:number;moving:boolean}){
  const {change}=useProduct();
  const {name,p}=scenarios[i];
  const zero=i===5,length=zero?0:5;
  const end:Point=[168+x*25,150-Math.sqrt(Math.max(0,length**2-x**2))*25];
  const equal=Math.abs(p)===length;
  const line=3*p;
  const high=3*length;
  return <figure className="vi-plane dp-range" data-panel="main" data-moving={moving} data-case={i}>
    <b>圖 1　投影長與原長</b>
    <p className="vi-instruction">以 O 到 A 為正向，基準長為 3。H 是垂足。{!moving&&p===0?'H 與 O 重合，正射影是零向量。':<>下方橙箭頭表示正射影 <Tex math="\overrightharpoon{OH}"/>。</>}</p>
    <svg viewBox="0 0 336 208" role="img" aria-label={moving?'綠箭頭轉動中，橙箭頭表示正射影 OH':name+'，正射影 OH '+(p===0?'是零向量':p>0?'向右':'向左')+'，投影量 '+signed(p)+'，投影長 '+Math.abs(p)+'，原長 '+length}>
      <path d="M10 150H325" stroke="#bbb9b1"/>
      {!zero&&<path className="dp-guide" d="M43 150A125 125 0 0 1 293 150"/>}
      <path d={'M168 150L'+end+'V150Z'} fill={green} opacity=".06"/>
      <Arrow start={[168,150]} end={[243,150]} color={indigo} wide={x>4.9}/>
      {!zero&&<path d={'M'+end+'V150'} stroke={ochre} strokeDasharray="5 4" strokeWidth="2"/>}
      {!moving&&Math.abs(x)===3&&<path d={'M'+end[0]+' 141h'+(-Math.sign(x)*9)+'v9'} stroke={ochre} strokeWidth="1.6" fill="none"/>}
      <Arrow start={[168,150]} end={end} color={green}/>
      {!moving&&!zero&&p===0&&<path d="M168 140h10v10" stroke={ochre} strokeWidth="1.6" fill="none"/>}
      <Arrow start={[168,173]} end={[end[0],173]} color={ochre}/>
      {!moving&&<>
        <text x={end[0]+(p===0?20:0)} y={zero?92:p===0?31:end[1]-13} fill={green}>{zero?'B 與 O 重合':equal?'B, H':'B'}</text>
        <text x={p===3?265:247} y={p===5?135:141} fill={indigo}>{p===3?'A, H':'A'}</text>
        <text x={p===0?140:p<0?183:151} y="138">{p===0?'O, H':'O'}</text>
        {Math.abs(p)===3&&<>
          <text x={p===3?191:145} y="91" fill={green}>5</text>
          <text x={end[0]+Math.sign(p)*14} y="105" fill={ochre}>4</text>
        </>}
        {p===-3&&<text x="76" y="139" fill={ochre}>H</text>}
        <text className="dp-projection-number" x="168" y="199" fill={ochre}>投影量 p ＝ {signed(p)}</text>
      </>}
    </svg>
    <div className="dp-line dp-cases" role="group" aria-label="改變第二個向量">{scenarios.map((c,j)=>
      <button key={j} className="c3-choice" aria-pressed={i===j} onClick={()=>change('case',j)}>{c.name}</button>)}</div>
    <div className="dp-meter">
      <span>投影長 |p|</span><div><i style={{width:Math.abs(x)*20+'%',background:ochre}}/></div><b>{moving?'':Math.abs(p)}</b>
      <span>原長</span><div><i style={{width:length*20+'%',background:green}}/></div><b>{length}</b>
    </div>
    <div className="dp-both" aria-live="polite">
      <span>內積</span><Tex math={moving?'3p':'3\\times'+(p<0?'('+p+')':p)+'='+line}/>
      <span>取絕對值</span><Tex math={moving?'|3p|\\le 3\\times 5':'|'+line+'|'+(line<0?'='+Math.abs(line):'')+(equal?'=':'<')+'3\\times'+length+'='+high}/>
    </div>
    <p className="dp-note">{moving?'綠箭頭轉動時，注意下方的投影長。':zero?'正射影也是零向量，兩邊都是 0，不必討論夾角。':equal?
      (p<0?'反向時內積為 −15。取絕對值後，仍達到 15。':'同向時保留全部長度，內積為 15。'):
      p===0?'正射影是零向量，投影長為 0。內積的絕對值 0 小於 15。':
      '垂直方向還有 4 格。投影長 3 小於原長 5。'}</p>
  </figure>;
}
export function Inequality(){
  const {done,answers,s,change}=useProduct();
  const index=s.values.case??1;
  const {moving,x}=useProjectionMotion(index);
  const {p,name}=scenarios[index];
  const length=index===5?0:5;
  const exact=Math.abs(p)===length;
  return <section id="exploration" className="space-y-6">
    <div className="dp-pair dp-cauchy">
      <div className="space-y-3">
        <h2 className="c3-heading">從垂直分解看投影長</h2>
        <p>上一課把一個向量分成互相垂直的兩段。圖 1 把基準放在水平方向。先看<button className="dp-ref" onClick={()=>change('case',1)}>銳角</button>的情形，長 5 的綠箭頭可以拆成向右 3 格、向上 4 格。</p>
        <p>把 B 換到左邊的對稱位置，夾角變成<button className="dp-ref" onClick={()=>change('case',3)}>鈍角</button>。正射影 <Tex math="\overrightharpoon{OH}"/> 改為向左，<b>投影量</b> <Tex math="p"/> 從 3 變成 −3。兩次都走了 3 格，所以<b>投影長</b> <Tex math="|p|"/> 不變。</p>
        <div className="dp-current"><span>{moving?'轉動中':name}</span>
          <Tex math={moving?'\\textcolor{#b45714}{|p|}\\le\\textcolor{#087a68}{5}':'\\textcolor{#b45714}{|p|=|'+p+'|}'+(exact?'=':'<')+'\\textcolor{#087a68}{'+length+'}'}/>
        </div>
      </div>
      <CompareLengths i={index} x={x} moving={moving}/>
      <div className="space-y-3">
        <h3>什麼時候投影長等於原長？</h3>
        <p>綠箭頭長 5，垂直分量愈短，投影長就愈接近 5。一般來說，把非零向量 <Tex math="\overrightharpoon{v}"/> 分解成相對於非零向量 <Tex math="\overrightharpoon{u}"/> 的平行分量與垂直分量。設投影量為 <Tex math="p"/>，則平行分量的長度是 <Tex math="|p|"/>。把垂直分量的長度記為 <Tex math="h"/>，由畢氏定理得</p>
        <Tex display math="\textcolor{#b45714}{|p|}^2+h^2=\textcolor{#087a68}{|\overrightharpoon{v}|}^2"/>
        <p>由於 <Tex math="h^2\ge0"/>，投影長不會超過原長。要保留全部長度，必須讓 <Tex math="h=0"/>，也就是兩向量<b>同向或反向</b>。</p>
        <h3>把長度的比較換成內積</h3>
        <p>在圖中，基準長是 3。把投影長和原長都乘以 3，就能比較內積的絕對值與兩向量的長度乘積。</p>
        <Tex display math="\textcolor{#b45714}{|p|}\le\textcolor{#087a68}{|\overrightharpoon{v}|}"/>
        <Tex display math="|\overrightharpoon{u}|\textcolor{#b45714}{|p|}\le|\overrightharpoon{u}|\textcolor{#087a68}{|\overrightharpoon{v}|}"/>
        <p>左邊正是 <Tex math="|\overrightharpoon{u}\cdot\overrightharpoon{v}|"/>。反向雖然得到負的內積，取絕對值後仍能達到等號。</p>
      </div>
    </div>
    <div className="c3-rule space-y-2">
      <h3>柯西不等式</h3>
      <Tex display math="|\overrightharpoon{u}\cdot\overrightharpoon{v}|\le|\overrightharpoon{u}|\,|\overrightharpoon{v}|"/>
      <p>設 <Tex math="\overrightharpoon{u}=(a,b)"/>、<Tex math="\overrightharpoon{v}=(c,d)"/>。將兩邊平方，以坐標表示便是</p>
      <Tex display math="(ac+bd)^2\le(a^2+b^2)(c^2+d^2)"/>
      <p><b>等號成立</b>恰在兩個非零向量平行，或至少一個是零向量時。後一種情況，兩邊都等於 0。</p>
    </div>
    <details className="dp-detail">
      <summary>用代數再證一次</summary>
      <p>將右式減去左式，展開後消去兩個相同的平方項。</p>
      <Tex display math="(a^2+b^2)(c^2+d^2)-(ac+bd)^2"/>
      <Tex display math="=a^2d^2-2abcd+b^2c^2"/>
      <Tex display math="=(ad-bc)^2\ge 0"/>
      <p>因此可用 <Tex math="ad=bc"/> 檢查等號，過程中也不用除以任何分量。</p>
    </details>
    <EndOfReading/>
    <After ids="read">
      <PracticeCard num={1} title="找出所有等號情形" solved={done('equal')}>
        <p>固定第一個向量 <Tex math="(2,3)"/>。選出所有讓柯西不等式取等號的第二個向量。</p>
        <Collect id="equal" label="取等號的向量" answers={answers[0]} items={parallelCases.map(p=><Tex key={String(p)} math={'('+p+')'}/>)}
          hint={i=>i===1?'兩個向量一樣長，分量卻對調了。方向平行嗎？':i===4?'垂直時內積為 0。長度乘積也為 0 嗎？':'再檢查負倍數與零倍數，兩邊各是多少？'}
          solution="分別是原向量的 2 倍、−1 倍、0 倍。同向、反向和零向量都符合。"/>
      </PracticeCard>
      <After ids="equal">
        <PracticeCard num={2} title="獨立檢核　等號與內積的正負" solved={done('sign')}>
          <p>已知 <Tex math="(2,3)"/> 與 <Tex math="(-4,k)"/> 使柯西不等式取等號，求 k，再求它們的內積。</p>
          <Fill id="parallel" label="平行時的 k" math="k=" answer={answers[1][0]}
            hint={n=>n===6?'橫坐標變成負兩倍，縱坐標要乘哪個數？':'兩向量都非零，先由 2 變到 −4 決定倍數。'}
            solution="兩個分量都乘上 −2，所以第二個向量是 (−4, −6)。"/>
          <After ids="parallel">
            <Choose id="sign" label="內積的值" items={['0','26','−26']} answer={2}
              hints={['平行且非零，投影長會等於 0 嗎？','題目求內積本身，留意反向的符號。','']}
              solution={<Tex math="2(-4)+3(-6)=-26"/>}/>
          </After>
        </PracticeCard>
        <After ids="sign"><Notes>
          <dt>界限</dt><dd>內積的絕對值不超過兩個長度的乘積。</dd>
          <dt>等號</dt><dd>兩向量非零時須平行，同向取正的上界，反向取負的下界。有零向量時上、下界都是 0。</dd>
        </Notes></After>
      </After>
    </After>
  </section>;
}

const axis=Math.atan2(4,3);
const point=(r:number,t:number):Point=>[161+r*Math.cos(t),148-r*Math.sin(t)];
const fmt=(n:number)=>signed(Number(n.toFixed(2)));
function Circle(){
  const {s,change}=useProduct();
  const angle=s.values.turn??0;
  const max=bounds([3,4],2);
  const [x,y]=point(107,angle);
  const value=max*Math.cos(angle-axis);
  const pos=point(107*value/max,axis);
  const extremal=Math.abs(Math.abs(value)-max)<1e-8;
  const normal=Math.abs(value)<1e-9;
  // Put the label across the diameter from P, away from the perpendicular PH.
  const side=Math.sin(angle-axis)>0?1:-1;
  const relation=extremal||normal||angle===0?'＝':'≈';
  function set(t:number){
    const delta=Math.cos(t-axis);
    change('turn',Math.abs(delta)>.998?(delta>0?axis:axis+Math.PI):t);
  }
  function turn(svg:SVGSVGElement,cx:number,cy:number){
    const p=new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM()!.inverse());
    if(Math.hypot(p.x-161,p.y-148)>15)set(Math.atan2(148-p.y,p.x-161));
  }
  return <figure className="vi-plane" data-panel="main">
    <b>圖 1　圓上的點與內積</b>
    <p className="vi-instruction">以藍箭頭為正向。拖動 P，觀察正射影 <Tex math="\overrightharpoon{OH}"/>。下方數線標出內積。</p>
    <svg viewBox="0 0 322 284" role="slider" className="dp-touch" tabIndex={0} aria-label="圓周上的位置"
      aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round((angle*180/Math.PI%360+360)%360)}
      aria-valuetext={'P 在 '+fmt(2*Math.cos(angle))+'，'+fmt(2*Math.sin(angle))+'，正射影 OH '+(normal?'是零向量':value>0?'與藍箭頭同向':'與藍箭頭反向')+'，投影量 '+fmt(value/5)+'，投影長 '+fmt(Math.abs(value/5))+'，內積 '+fmt(value)}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);turn(e.currentTarget,e.clientX,e.clientY);}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))turn(e.currentTarget,e.clientX,e.clientY);}}
      onKeyDown={e=>{
        if(!e.key.startsWith('Arrow'))return;
        e.preventDefault();set(angle+(['ArrowLeft','ArrowUp'].includes(e.key)?1:-1)*Math.PI/36);
      }}>
      <path d="M14 148H307M161 20V270" stroke="#b9b5ad"/>
      <circle cx="161" cy="148" r="107" fill="none" stroke="#9e9b93" strokeWidth="1.6"/>
      <path d={'M'+point(-141,axis)+'L'+point(143,axis)} className="dp-guide"/>
      <Arrow start={[161,148]} end={point(143,axis)} color={indigo}/>
      <text x="265" y="22" fill={indigo}>(3, 4) 的方向</text>
      <path d={'M'+pos+'L'+x+','+y} stroke={ochre} strokeDasharray="4 4" strokeWidth="2"/>
      {!extremal&&<Arrow start={[161,148]} end={pos} color={ochre}/>}
      <Arrow start={[161,148]} end={[x,y]} color={green}/>
      <circle cx={x} cy={y} r="13" className="dp-grip"/>
      <text className="dp-letter" x={x+(x>=161?22:-22)} y={y+5} fill={green}>{extremal?'P, H':'P'}</text>
      {!extremal&&!normal&&<text className="dp-letter" x={pos[0]+side*15} y={pos[1]+5+side*12} fill={ochre}>H</text>}
      {!extremal&&Math.abs(value)>.8&&Math.abs(value)<9.8&&
        <path transform={'translate('+pos+') rotate(-53.13) scale('+(-Math.sign(value))+' '+Math.sign(Math.sin(axis-angle))+')'}
          d="M0 8h8V0" fill="none" stroke={ochre} strokeWidth="1.5"/>}
      <text className="dp-letter" x={normal?132:Math.abs(value)<2&&side<0?182:143} y="153">{normal?'O, H':'O'}</text>
    </svg>
    <div className="dp-line" role="group" aria-label="選擇圓周上的方向">
      {['向右','同向','垂直','反向'].map((label,i)=>{
        const t=[0,axis,axis+Math.PI/2,axis+Math.PI][i];
        return <button key={label} className="c3-choice" aria-pressed={Math.cos(t-angle)>.999999} onClick={()=>set(t)}>{label}</button>;
      })}
    </div>
    <div className="dp-rail"><i style={{left:(value/max+1)*50+'%'}}/><span>−10</span><span>0</span><span>10</span></div>
    <div className="vi-readout dp-readout dp-circle-values">
      <span>P ({fmt(2*Math.cos(angle))}, {fmt(2*Math.sin(angle))})</span>
      <span className="dp-p">投影量 p {relation} {fmt(value/5)}</span>
      <span>投影長 |p| {relation} {fmt(Math.abs(value/5))}</span>
      <span>3x ＋ 4y ＝ 5p {relation} {fmt(value)}</span>
    </div>
    <p className="dp-note">{extremal?(value>0?'同向時，H 與 P 重合，投影量為 2。':'反向時，H 與 P 重合，投影量為 −2。'):normal?'H 與 O 重合，正射影是零向量。':'橙箭頭從 O 指向垂足 H。'}讀數最多顯示到小數第二位。</p>
  </figure>;
}
// A correct direction alone does not put the endpoint on the circle.
function Witness(){
  const {done,s,pick,tone,solve,answers}=useProduct();
  const ok=done('witness');
  const [err,report]=useState('');
  const [num,den]=ok?[2,13]:s.picks.scale??[0,0];
  const ratio=num&&den?num/den:0;
  function choose(n:number,d:number){
    report('');pick('scale',[n,d]);
  }
  function check(){
    const [,x,y]=answers[0];
    if(Math.abs(5*ratio-x)<1e-9&&Math.abs(12*ratio-y)<1e-9){
      solve('witness');report('');return;
    }
    tone(false);
    report(ratio<0?'乘負數會反向。要取到正的上界，點應在哪一側？':
      ratio===1/13?'方向正確，長度只有 1。題目的圓有多大的半徑？':
      ratio===13/2?'你把兩個長度對調了。原長 13，要乘多少才會變成 2？':
      '原來的長度是 13。乘上這個分數以後，長度等於半徑 2 嗎？');
  }
  return <div className="dp-question dp-witness" data-question="witness">
    <p>向量 <Tex math="(5,12)"/> 要乘上哪個分數，才能保持同向，讓終點落在半徑為 2 的圓上？</p>
    <p className="vi-instruction">{ok?'用這個倍數，方向與長度都符合條件。':'先選分子，再選正分母。點已填的數可以改選。'}</p>
    <div className="dp-bank">{[1,2,4,13,-2].map(n=>
      <button key={n} className="c3-choice" disabled={!!ratio||(n<0&&!!num)} onClick={()=>num?choose(num,n):choose(n,den)}>{signed(n)}</button>)}</div>
    <div className="dp-ratio">
      <Tex math="(x,y)="/>
      <span>{[num,den].map((n,i)=><button key={i} disabled={ok||!n} aria-label={(i?'分母':'分子')+(n||'空格')}
        onClick={()=>i?choose(num,0):choose(0,den)}>{n?signed(n):'？'}</button>)}</span>
      <Tex math="(5,12)"/>
    </div>
    <div className="dp-length" aria-live="polite">{!!ratio&&
      <Tex math={'|\\overrightharpoon{OP}|=\\frac{'+Math.abs(num)+'}{'+den+'}\\times 13'+(13*Math.abs(num)%den===0?'='+Math.abs(num)*13/den:'=\\frac{'+13*Math.abs(num)+'}{'+den+'}')}/>}</div>
    {ok?<div className="c3-solution">
      <Tex math="(x,y)=\left(\frac{10}{13},\frac{24}{13}\right)"/> 時，長度是 2，方向也對。因此 26 確實是最大值。
    </div>:<button className="c3-next" disabled={!ratio} onClick={check}>核對取等點</button>}
    {err&&<Feedback>{err}</Feedback>}
  </div>;
}

function RestrictedArc(){
  const {done,s,pick,solve,tone,answers}=useProduct();
  const ok=done('actual');
  const [index,sign,...tried]=ok?[0,2,...arcSamples.keys()]:s.picks.actual??[-1,-1];
  const [err,report]=useState('');
  const point=arcSamples[index];
  const value=point?arcValue(point):undefined;
  const rel=['\\le','=', '\\ge'];
  function select(i:number,j:number){
    if(ok)return;
    report('');
    if(i>=0&&!tried.includes(i))tried.push(i);
    pick('actual',[i,j,...tried]);
  }
  function check(){
    if(value===answers[1][0]&&sign===2){report('');solve('actual');return;}
    tone(false);
    report(value!==answers[1][0]?'再比較兩個端點。負數中，哪個離 0 比較近？':
      sign===1?'兩端點的和是 1。試把 (3/5, 4/5) 的分量相加，也等於 1 嗎？':
      '注意 xy 非負。把 x＋y 平方，和 1 比較看看。');
  }
  return <div className="dp-question dp-arc" data-question="actual">
    <p>改在允許的圓弧上找。點選綠色圓弧上的點，畫面會記下每次代入的值。選出四點中使原式最大的那一點。</p>
    <div className="dp-arc-test">
      <svg viewBox="0 0 232 216" role="img" aria-label="單位圓上第一象限的圓弧含兩端點。原來的取等點在第三象限。">
        <circle cx="115" cy="104" r="84" className="dp-guide"/>
        <path d="M9 104H220 M115 8V201" stroke="#aaa798"/>
        <path d="M199 104A84 84 0 0 0 115 20" stroke={green} strokeWidth="4" fill="none"/>
        <path d="M115 104L64.6 171.2" stroke={ochre} strokeDasharray="4 3"/>
        <path d="M60 166.6l9.2 9.2m0 -9.2l-9.2 9.2" stroke={ochre} strokeWidth="2.6"/>
        <text x="46" y="196" fill={ochre}>取不到 5</text>
        <text x="98" y="97">O</text><text x="222" y="99">x</text><text x="97" y="15">y</text>
        {arcSamples.map(([x,y],i)=><g key={i} transform={'translate('+(115+x*84)+','+(104-y*84)+')'} onClick={()=>select(i,sign)}>
          <circle r="11" fill="transparent"/>
          <circle
          stroke={i===index?indigo:green} strokeWidth="2.5" r={i===index?7:4.5} fill={i===index?indigo:'#fffefa'}/></g>)}
      </svg>
      <div className="dp-options" role="group" aria-label="候選點">
        {['(1,0)','(4/5,3/5)','(3/5,4/5)','(0,1)'].map((v,i)=>
          <button key={v} className="c3-choice" aria-pressed={i===index} disabled={ok} onClick={()=>select(i,sign)}>
            <Tex math={v}/><span className="dp-sample">{tried.includes(i)?fmt(arcValue(arcSamples[i])):'　'}</span>
          </button>)}
        <div className="dp-result" aria-live="polite"><Tex math={'-3x-4y='+(value===undefined?'\\square':fmt(value))}/></div>
      </div>
    </div>
    <p>只比較四個點，還無法確定整段圓弧的最大值。為了和端點的值比較，把原式改寫成</p>
    <Tex display math="-3x-4y=-3(x+y)-y"/>
    <p>已知 <Tex math="y\ge0"/>。若能判斷 <Tex math="x+y"/> 和 1 的大小，就能估計第一項。圓弧上每一點都符合哪個關係？</p>
    <div className="dp-line" role="group" aria-label="整段圓弧都成立的關係">
      <Tex math="x+y"/>{rel.map((r,j)=><button key={r} className="c3-choice" disabled={ok}
        aria-pressed={sign===j} onClick={()=>select(index,j)}><Tex math={r}/></button>)}<Tex math="1"/>
    </div>
    {!ok&&<details className="dp-detail"><summary>提示　從平方看大小</summary>
      <p><Tex math="(x+y)^2=x^2+y^2+2xy"/>，而且兩個坐標都非負。</p>
    </details>}
    {!ok&&<button className="c3-next" disabled={!point||sign<0} onClick={check}>核對最大值與理由</button>}
    {err&&<Feedback>{err}</Feedback>}
    {ok&&<div className="c3-solution">因為 <Tex math="(x+y)^2=1+2xy\ge1"/> 且兩數非負，所以 <Tex math="x+y\ge1"/>。同乘負數時，不等號要反向。
      <Tex display math="-3(x+y)-y\le-3-y\le-3"/>
      當 <Tex math="(x,y)=(1,0)"/>，兩個等號同時成立，最大值是 −3。</div>}
  </div>;
}

export function Extrema(){
  const {done,answers}=useProduct();
  return <section id="exploration" className="space-y-6">
    <div className="dp-pair">
      <div className="space-y-3">
        <h2 className="c3-heading">把一次式看成內積</h2>
        <p>已知 <Tex math="x^2+y^2=4"/>，求 <Tex math="3x+4y"/> 的最大值和最小值。</p>
        <p>設 <Tex math="P=(x,y)"/>。條件說明 P 在以 O 為圓心、半徑為 2 的圓上。把 3 和 4 排成向量，原式就成了</p>
        <Tex display math="(3,4)\cdot(x,y)=3x+4y"/>
        <p>基準向量 <Tex math="(3,4)"/> 的長度是 5。從 P 向它所在的直線作垂線，垂足為 H。<Tex math="\overrightharpoon{OP}"/> 的正射影是 <Tex math="\overrightharpoon{OH}"/>，投影量記作 <b className="dp-p">p</b>。於是</p>
        <Tex display math="3x+4y=\textcolor{#4443bf}{5}\,\textcolor{#b45714}{p}"/>
      </div>
      <Circle/>
      <div className="space-y-3">
        <p>垂足 H 在直徑上，投影長 <Tex math="|p|"/> 不超過半徑 2，所以投影量滿足 <Tex math="-2\le p\le2"/>。各項同乘 5，得到</p>
        <Tex display math="-10\le 3x+4y\le 10"/>
        <p>也可以直接用上一課的柯西不等式。兩向量的長度乘積是 <Tex math="5\times 2=10"/>，所以 <Tex math="|3x+4y|\le10"/>。</p>
        <h3>兩個界限都能取到嗎？</h3>
        <p>要取到 10，必須有 <Tex math="p=2"/>。這時垂足就在 P，<Tex math="\overrightharpoon{OP}"/> 與 <Tex math="(3,4)"/> 同向。把 <Tex math="(3,4)"/> 除以 5 得到長度為 1 的向量，再乘上 2。</p>
        <Tex display math="(x,y)=\tfrac25(3,4)=(\tfrac65,\tfrac85)"/>
        <p>把兩個分量都變號就反向，得到 <Tex math="(-\tfrac65,-\tfrac85)"/>。兩點都在圓上，代回原式分別得到 10 和 −10。</p>
      </div>
    </div>
    <div className="c3-rule"><b>上界與最大值</b>　不等式給出上界。還要找出一組符合所有條件的數，使原式恰好等於上界，才能確定它是最大值。下界也要這樣檢查。</div>
    <EndOfReading/>
    <After ids="read">
      <PracticeCard num={1} title="先求上界，再找取等點" solved={done('witness')}>
        <p>在同一個圓 <Tex math="x^2+y^2=4"/> 上，求 <Tex math="5x+12y"/> 的最大值。</p>
        <Fill id="cap" label="上界" math="5x+12y\le" answer={answers[0][0]}
          hint={n=>n===13?'係數向量長 13。圓的半徑是 1 嗎？':n===52?'半徑的平方是 4，向量本身多長？':'可以輸入算式。把兩個向量的長度相乘。'}
          solution="兩個長度相乘是 13 × 2 ＝ 26。接著檢查能否取到。"/>
        <After ids="cap">
          <Witness/>
        </After>
      </PracticeCard>
      <After ids="witness">
        <h3>如果只准走一段圓弧</h3>
        <PracticeCard num={2} title="獨立檢核　限制改變了" solved={done('actual')}>
          <p>現在 <Tex math="x^2+y^2=1"/>，且 <Tex math="x,y\ge0"/>。柯西不等式給出 <Tex math="-3x-4y\le 5"/>。哪個判斷正確？</p>
          <Choose id="region" label="上界是否能取到" answer={0}
            items={['取不到 5，所需的兩個分量都是負的','取得到 5，只要在單位圓上','取不到 5，因為圓上沒有長度為 1 的向量']}
            hints={['','要取到正的上界，須與 (−3, −4) 同向。','由原點到單位圓的每條半徑有多長？']}
            solution={<><Tex math="(-\tfrac35,-\tfrac45)"/> 在第三象限，不符合限制。</>}/>
          <After ids="region">
            <RestrictedArc/>
          </After>
        </PracticeCard>
        <After ids="actual"><Notes>
          <dt>先找界限</dt><dd>把一次式寫成內積。兩向量的長度乘積給出上界，取負號給出下界。</dd>
          <dt>再找取等點</dt><dd>檢查方向、長度與額外條件。若無法取到界限，需要利用限制重新估計。</dd>
        </Notes></After>
      </After>
    </After>
  </section>;
}
