import { Tex } from '../components/MathFormula';
import { PracticeCard } from '../components/LessonBlocks';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { type Point,signed } from './vectorModel';
import { bounds,parallelCases } from './products';
import { After,Choose,Collect,EndOfReading,Fill,Notes,useProduct } from './ProductTasks';

const scenarios=[
  {name:'同向',p:5},{name:'銳角',p:3},{name:'直角',p:0},
  {name:'鈍角',p:-3},{name:'反向',p:-5},{name:'零向量',p:0},
];
function CompareLengths(){
  const {s,change}=useProduct();
  const i=s.values.case??1,{name,p}=scenarios[i];
  const zero=i===5,length=zero?0:5,y=Math.sqrt(length**2-p**2);
  const end:Point=[168+p*25,143-y*25];
  const equal=Math.abs(p)===length;
  return <figure className="vi-plane" data-panel="main">
    <b>圖 1　比較投影長與原長</b>
    <p className="vi-instruction">固定藍向量 (3, 0)。選一種情形，比較下方的兩個長度。</p>
    <svg viewBox="0 0 336 203" role="img" aria-label={name+'，有向投影 '+p+'，原長 '+length}>
      <path d="M10 143H325" stroke="#bbb9b1"/>
      <path className="dp-guide" d="M43 143A125 125 0 0 1 293 143"/>
      <Arrow start={[168,143]} end={[243,143]} color={indigo} wide={i===0}/>
      <path d={'M'+end+'V143'} stroke={ochre} strokeDasharray="5 4" strokeWidth="2"/>
      <Arrow start={[168,143]} end={end} color={green}/>
      <path d={'M168 163H'+end[0]} stroke={ochre} strokeWidth="4" strokeLinecap="round"/>
      <text x={end[0]+(i===2?20:0)} y={zero?90:i===2?25:end[1]-13} fill={green}>{zero?'B 與 O 重合':'B'}</text>
      <text x="247" y="132" fill={indigo}>A</text>
      <text x="157" y="133">O</text>
      <text x={end[0]} y="188" fill={ochre}>p = {signed(p)}</text>
    </svg>
    <div className="dp-line dp-cases" role="group" aria-label="改變第二個向量">{scenarios.map((c,j)=>
      <button key={j} className="c3-choice" aria-pressed={i===j} onClick={()=>change('case',j)}>{c.name}</button>)}</div>
    <div className="dp-meter">
      <span>投影長</span><div><i style={{width:Math.abs(p)*20+'%',background:ochre}}/></div><b>{Math.abs(p)}</b>
      <span>原長</span><div><i style={{width:length*20+'%',background:green}}/></div><b>{length}</b>
    </div>
    <div className="vi-readout" aria-live="polite">
      <Tex math={'|'+3*p+'|'+(equal?'=':'<')+'3\\times'+length+'='+3*length}/>
    </div>
    <p className="dp-note">{zero?'內積與長度乘積都是 0，不必討論夾角。':equal?
      (p<0?'內積是 −15。取絕對值後，仍達到 15。':'內積是 15，投影保留了全部長度。'):
      '投影長小於原長，內積的絕對值也小於長度乘積。'}</p>
  </figure>;
}
export function Inequality(){
  const {done,answers}=useProduct();
  return <section id="exploration" className="space-y-6">
    <div className="dp-pair">
      <div className="space-y-3">
        <h2 className="c3-heading">投影會比原向量長嗎？</h2>
        <p>先看兩個非零向量。把 <Tex math="\overrightharpoon{v}"/> 分成沿 <Tex math="\overrightharpoon{u}"/> 所在直線的一段和垂直的一段。前一段的長度就是有向投影的絕對值 <Tex math="|p|"/>。</p>
        <p>若有垂直方向的位移，投影只是一條直角邊，短於斜邊。若垂直方向的位移為 0，投影就和原向量一樣長。</p>
        <Tex display math="|p|\le |\overrightharpoon{v}|"/>
      </div>
      <CompareLengths/>
      <div className="space-y-3">
        <h3>把長度的比較換成內積</h3>
        <p>兩邊同乘基準長 <Tex math="|\overrightharpoon{u}|"/>。由於內積是基準長乘上有向投影，便得到</p>
        <Tex display math="|\overrightharpoon{u}\cdot\overrightharpoon{v}|=|\overrightharpoon{u}|\,|p|\le |\overrightharpoon{u}|\,|\overrightharpoon{v}|"/>
        <p>同向和反向都能讓投影保留全部長度。反向時內積為負，取絕對值後仍使等號成立。</p>
      </div>
    </div>
    <div className="c3-rule space-y-2">
      <h3>柯西不等式</h3>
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
              hints={['平行且非零，投影會縮成一點嗎？','題目求內積本身，留意反向的符號。','']}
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
    <p className="vi-instruction">沿圓周拖動 P。藍箭頭標出 (3, 4) 的方向，橙色虛線從 P 連到垂足。</p>
    <svg viewBox="0 0 322 284" role="slider" className="dp-touch" tabIndex={0} aria-label="圓周上的位置"
      aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round((angle*180/Math.PI%360+360)%360)}
      aria-valuetext={'P 在 '+fmt(2*Math.cos(angle))+'，'+fmt(2*Math.sin(angle))}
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
      {!extremal&&<path d={'M161 148L'+pos} stroke={ochre} strokeWidth="4" strokeLinecap="round"/>}
      <Arrow start={[161,148]} end={[x,y]} color={green}/>
      <circle cx={x} cy={y} r="13" className="dp-grip"/>
      <text x={x+(x>=161?19:-19)} y={y+5} fill={green}>P</text>
      {!extremal&&<circle cx={pos[0]} cy={pos[1]} r="4.5" fill={ochre}/>}
      <text className="dp-letter" x="146" y="145">O</text>
    </svg>
    <div className="dp-line" role="group" aria-label="選擇圓周上的方向">
      {['向右','同向','垂直','反向'].map((label,i)=>{
        const t=[0,axis,axis+Math.PI/2,axis+Math.PI][i];
        return <button key={label} className="c3-choice" aria-pressed={Math.cos(t-angle)>.999999} onClick={()=>set(t)}>{label}</button>;
      })}
    </div>
    <div className="dp-rail"><i style={{left:(value/max+1)*50+'%'}}/><span>−10</span><span>0</span><span>10</span></div>
    <div className="vi-readout dp-readout">
      <span>P ({fmt(2*Math.cos(angle))}, {fmt(2*Math.sin(angle))})</span><span>3x ＋ 4y {extremal||Math.abs(value)<1e-9||angle===0?'＝':'≈'} {fmt(value)}</span>
    </div>
    <p className="dp-note">{extremal?(value>0?'同向時取到上界。':'反向時取到下界。'):'圓的半徑不變，內積隨方向改變。'}坐標顯示到小數第二位。</p>
  </figure>;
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
        <p>兩向量的長度分別是 5 和 2。由柯西不等式，<Tex math="|3x+4y|\le 5\times 2"/>。把絕對值拆開，得到</p>
        <Tex display math="-10\le 3x+4y\le 10"/>
      </div>
      <Circle/>
      <div className="space-y-3">
        <h3>兩個界限都能取到嗎？</h3>
        <p>要取到 10，向量須與 (3, 4) 同向。先除以 5 得到長度為 1 的向量，再乘上 2。</p>
        <Tex display math="(x,y)=\tfrac25(3,4)=(\tfrac65,\tfrac85)"/>
        <p>把兩個分量都變號就反向，得到 <Tex math="(-\tfrac65,-\tfrac85)"/>。兩點都在圓上，代回原式分別得到 10 和 −10。</p>
      </div>
    </div>
    <div className="c3-rule"><b>上界與最大值</b>　不等式給出上界。還要找出一組符合所有條件的數，使原式恰好等於上界，才能確定它是最大值。下界也要這樣檢查。</div>
    <EndOfReading/>
    <After ids="read">
      <PracticeCard num={1} title="求最大值和取等點" solved={done('witness')}>
        <p>在同一個圓 <Tex math="x^2+y^2=4"/> 上，求 <Tex math="5x+12y"/> 的最大值。</p>
        <Fill id="cap" label="最大值" math="\max(5x+12y)=" answer={answers[0][0]}
          hint={n=>n===13?'係數向量長 13。圓的半徑是 1 嗎？':n===52?'半徑的平方是 4，向量本身多長？':'可以輸入算式。把兩個向量的長度相乘。'}
          solution="兩個長度相乘是 13 × 2 ＝ 26。接著檢查能否取到。"/>
        <After ids="cap">
          <p>在哪一點取到這個值？</p>
          <Choose id="witness" label="取等點" answer={2} items={['(5/13,12/13)','(-10/13,-24/13)','(10/13,24/13)'].map(m=><Tex key={m} math={m}/>)}
            hints={['方向正確，但這個向量的長度只有 1。','方向相反，這一點取到的是最小值。','']}
            solution={<Tex math="(x,y)=\tfrac2{13}(5,12)"/>}/>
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
            <p>在第一象限的圓弧上（含兩端點），<Tex math="-3x-4y"/> 真正的最大值是多少？</p>
            <details className="dp-detail"><summary>需要提示時，從兩個端點開始</summary>
              <p>先比較 (1, 0) 與 (0, 1)。再利用 <Tex math="(x+y)^2=1+2xy\ge 1"/>，試著把 <Tex math="-3x-4y"/> 和 <Tex math="-3(x+y)"/> 比大小。</p>
            </details>
            <Fill id="actual" label="限制下的最大值" math="\max(-3x-4y)=" answer={answers[1][0]}
              hint={n=>n===0?'要取到 0，兩個分量都得是 0。原點在圓上嗎？':n===-4?'在 (0,1) 可得 −4。再試另一端 (1,0)。':'x、y 非負，所以 x＋y 至少是 1。乘上 −3 時注意不等號方向。'}
              solution={<>因為 <Tex math="(x+y)^2=1+2xy\ge1"/> 且兩數非負，所以 <Tex math="x+y\ge1"/>。又 <Tex math="y\ge0"/>，因此
                <Tex display math="-3x-4y=-3(x+y)-y\le-3"/>
                取 <Tex math="(1,0)"/> 時兩個不等式同時取等號，最大值就是 −3。</>}/>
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
