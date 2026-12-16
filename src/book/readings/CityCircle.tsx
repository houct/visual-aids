import { useState, type PointerEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { Tex } from '../components/MathFormula';

import { Term } from '../components/Term';
import { Routes, Around, ThreeCircles, MysteryCity } from './StreetLabs';

const ticks = Array.from({length:11},(_,i)=>i-5);
const unit = 30;
const bound = (n:number)=>Math.min(5,Math.max(-5,n));

function Grid() {
  return <>
    {ticks.map(n=><path key={n} d={`M-155 ${n*unit}H155 M${n*unit} -155V155`} stroke={n===0?'#87a59a':'#c6dbd3'} strokeWidth={n===0?1.6:1}/>)}
    {ticks.filter(n=>n%2===0&&n!==0).map(n=><g key={n} fontSize="13" fill="#4c685f" textAnchor="middle">
      <text x={n*unit} y={170}>{n}</text><text x="-168" y={4-n*unit}>{n}</text>
    </g>)}
    <g fontFamily="Georgia,serif" fontSize="16" fontStyle="italic" fill="#39574d">
      <text x="163" y="5">x</text><text x="-4" y="-163">y</text>
    </g>
  </>;
}

function Station() {
  return <g><circle r="7" fill="#163e46" stroke="white" strokeWidth="2"/><text x="-21" y="19" fill="#163e46" fontFamily="Georgia" fontStyle="italic">O</text></g>;
}

function Walk() {
  const [[x,y],setPoint]=useState([2,2]);
  const [street,setStreet]=useState(true);
  const dx=Math.abs(x),dy=Math.abs(y);
  const squared=x*x+y*y;
  const direct=Number(Math.sqrt(squared).toFixed(2));
  function choose(e:PointerEvent<SVGSVGElement>){
    const screen = e.currentTarget.getScreenCTM();
    if (!screen) return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(screen.inverse());
    setPoint([bound(Math.round(p.x/unit)),bound(Math.round(-p.y/unit))]);
  }
  return <figure className="ra-panel">
    <div className="ra-lab">
      <svg className="ra-grid ra-pick" viewBox="-180 -180 360 360" role="img" aria-label={`車站在原點，目的地在（${x}，${y}）。可在圖上選路口，或用坐標調整。`}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);choose(e)}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))choose(e)}}>
        {ticks.slice(1).flatMap(i=>ticks.slice(1).map(j=>
          <rect key={i+','+j} x={i*unit-26} y={j*unit-26} width="22" height="22" rx="3" fill={(i*i+3*j)%7===0?'#c6e1c5':'#e2eee7'}/>))}
        <Grid/>
        <path d={`M0 0 H${x*unit} V${-y*unit}`} fill="none" stroke="#087464" strokeWidth={street?5:2} strokeLinejoin="round" strokeDasharray={street?undefined:'5 4'}/>
        {(!street||x*y!==0)&&<line x2={x*unit} y2={-y*unit} stroke="#c05023" strokeWidth={street?2:4} strokeDasharray={street?'5 4':undefined}/>}
        <Station/>
        <circle cx={x*unit} cy={-y*unit} r="8" stroke="white" strokeWidth="2.5" fill="#df5429"/>
        <text x={x*unit+(x>0?-20:9)} y={-y*unit+(y===5?20:-10)} fontFamily="Georgia" fontStyle="italic" fontWeight="bold" fill="#a03a18">P</text>
      </svg>
      <div className="ra-controls">
        <div className="ra-control-title">拖動橘點 P，或點選路口</div>
        <div className="ra-toggle">
          <button aria-pressed={street} onClick={()=>setStreet(true)}>沿街走</button>
          <button aria-pressed={!street} onClick={()=>setStreet(false)}>走直線</button>
        </div>
        <div aria-live="polite" className="ra-reading">
          <small>{street?'最短街道距離':'兩點的直線距離'}</small>
          <strong>{!street&&!Number.isInteger(direct)?'≈ ':''}{street?dx+dy:direct} <small>格</small></strong>
          <Tex math={street?'|'+x+'|+|'+y+'|='+dx+'+'+dy:
            '\\sqrt{('+x+')^2+('+y+')^2}=\\sqrt{'+squared+'}'}/>
        </div>
        {['x','y'].map((axis,i)=><label key={axis}>{axis}
          <input aria-label={'目的地 '+axis+' 坐標'} type="range" min="-5" max="5" value={i?y:x}
            onChange={e=>setPoint(i?[x,+e.target.value]:[+e.target.value,y])}/><output>{i?y:x}</output>
        </label>)}
        <button className="ra-reset" onClick={()=>{setPoint([2,2]);setStreet(true)}}><RotateCcw size={14}/>回到 (2, 2)</button>
      </div>
    </div>
    <figcaption>圖 1　實線是選定的走法。把橘點拖到車站左邊，算式裡的負號怎麼了？</figcaption>
  </figure>
}

function Boundary() {
  const [radius,setRadius]=useState(4);
  const [plane,setPlane]=useState(false);
  const [compare,setCompare]=useState(false);
  const d=radius*unit;
  return <figure className="ra-panel">
    <div className="ra-lab">
      <svg className="ra-grid" viewBox="-180 -180 360 360" role="img" aria-label={`距車站 ${radius} 格的${plane?"菱形邊界":4*radius+" 個路口"}`}>
        <Grid/>
        {compare&&<circle r={d} fill="none" stroke="#c05023" strokeWidth="2.5" strokeDasharray="5 4"/>}
        {plane&&<polygon points={`0,-${d} ${d},0 0,${d} -${d},0`} fill="none" stroke="#067562" strokeWidth="4"/>}
        <Station/>
        {ticks.flatMap(x=>ticks.map(y=>Math.abs(x)+Math.abs(y)===radius&&
          <circle key={x+','+y} cx={x*unit} cy={-y*unit} r={plane?4:6} fill="#067562" stroke="white" strokeWidth="1.5"/>))}
      </svg>
      <div className="ra-controls">
        <div className="ra-toggle">
          <button aria-pressed={!plane} onClick={()=>setPlane(false)}>只看路口</button>
          <button aria-pressed={plane} onClick={()=>setPlane(true)}>整個平面</button>
        </div>
        <label>半徑<input aria-label="半徑" type="range" min="1" max="5" value={radius} onChange={e=>setRadius(+e.target.value)}/><output>{radius}</output></label>
        <div className="ra-reading" aria-live="polite">
          <Tex math={'|x|+|y|='+radius}/>
          <strong>{plane?'整條菱形邊界':4*radius+' 個路口'}</strong>
          <small>{plane?'同一邊上相鄰綠點之間的每個位置也符合條件。':'綠點到車站的最短路程都是 '+radius+' 格。'}</small>
        </div>
        <label><input type="checkbox" checked={compare} onChange={e=>setCompare(e.target.checked)}/>疊上直線距離的圓</label>
      </div>
    </div>
    <figcaption>圖 3　綠色標出街道距離相同的點。打開比較，看看橘色虛線圓與綠色邊界在哪幾個地方相遇。</figcaption>
  </figure>
}

export function CityCircle({titles}:{titles:readonly string[]}) {
  return <>
    <section tabIndex={-1}>
      <h2><span>01</span>{titles[0]}</h2>
      <p>車站在原點 <Tex math="O"/>。朋友在東邊兩格、北邊兩格的路口 <Tex math="P(2,2)"/> 等你。鳥能斜飛過去，你得沿街走。你們各要走多遠？</p>
      <Walk/>
      <p>鳥飛直線，依畢氏定理只要飛 <Tex math="\sqrt{2^2+2^2}=2\sqrt2"/> 格，約 2.83 格。你走過的路至少要補足東西向兩格、南北向兩格的位移，最短路程就是四格。</p>
      <p>如果朋友改到 (−2, 2)，你往西走兩格，橫坐標變成 −2，走過的長度仍是 2。用<Term id="絕對值"/>，四個方向就能共用一條算式。</p>
      <blockquote><strong>曼哈頓距離</strong>　只准水平或鉛直移動時，從原點到 <Tex math="(x,y)"/> 的最短路程是 <Tex math="|x|+|y|"/>，也叫計程車距離。</blockquote>
      <p>如果車站搬到 <Tex math="(a,b)"/> 呢？把車站想成新的原點，東西向和南北向的位移分別是 <Tex math="x-a"/>、<Tex math="y-b"/>。於是最短路程是 <Tex math="|x-a|+|y-b|"/>。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>02</span>{titles[1]}</h2>
      <p>換個路口，這次要到 (3, 2)。先往東再往北，五格就到了。如果第一步先往北，還能五格走完嗎？</p>
      <Routes/>
      <p>五步之內到達，三步必須往東、兩步往北。多踏一步向西，就得多走一步向東補回來。<strong>最短的距離只有一個，走法卻有許多種。</strong></p>
      <details><summary>最短走法共有幾種？</summary>
        <p>在五個位置中，挑兩個寫「北」，其他三個就只能寫「東」。先挑有五種選擇，再挑剩四種。先挑第 1 格再挑第 3 格，和先挑第 3 格再挑第 1 格，走的都是「北東北東東」。每條路都數了兩次，所以要除以 2。</p>
        <Tex display math="\binom{5}{2}=\frac{5\times4}{2}=10"/>
        <p>這就是第二冊會學的組合。若改到 (−3, 2)，只要把東換成西，十條路一條都不會少。</p>
      </details>
    </section>
    <section tabIndex={-1}>
      <h2><span>03</span>{titles[2]}</h2>
      <p>回到最初的約定。要找出所有離車站四格遠的路口，先站在 (0, 4)。向右一格時，往下走幾格才會和車站保持一樣遠？</p>
      <Boundary/>
      <p>第一象限連同兩軸上，<Tex math="x+y=4"/>。從 (0, 4) 經過 (1, 3)、(2, 2)、(3, 1)，最後到 (4, 0)。每往右一格就得往下一格。</p>
      <p><strong>只在路口碰面</strong>，坐標必須是整數，所以只有一圈分開的點。若把規則推廣到整個平面，任何位置都可以轉直角，(1.5, 2.5) 也合格。把這條線段沿兩軸鏡射，就得到菱形邊界。它也是轉了 45° 的正方形。</p>
      <details><summary>半徑換成 10 格，會有幾個路口？</summary><p>沿著菱形順時針走。每邊算起點、不算終點，四個角就不會重複。半徑為正整數 <Tex math="r"/> 時，每邊數到 <Tex math="r"/> 個路口，合計 <Tex math="4r"/> 個。半徑 10 格就是 40 個。</p></details>
    </section>
    <section tabIndex={-1}>
      <h2><span>04</span>{titles[3]}</h2>
      <p>假如這個菱形就是城市裡的圓，我們該用什麼尺量它的周長？試著用<strong>同一套街道距離</strong>，先量一邊，再繞完一圈。</p>
      <Around/>
      <p>從北端 <Tex math="(0,r)"/> 到東端 <Tex math="(r,0)"/>，水平和鉛直各改變 <Tex math="r"/>，這一邊就長 <Tex math="2r"/>。就算沿邊多選幾個點分段測量，兩個方向都沒有折返，分段相加仍是 <Tex math="2r"/>。</p>
      <p>任何兩個邊界點都能經過中心相連，最短距離至多 <Tex math="2r"/>。東西兩端剛好相距 <Tex math="2r"/>，所以這就是直徑。</p>
      <Tex display math="\frac{\text{周長}}{\text{直徑}}=\frac{4\times 2r}{2r}=4"/>
      <blockquote><strong>π 還是原來的 π。</strong> 歐氏圓用直線距離量，周長與直徑之比是 π。換成曼哈頓距離，圓的形狀和測量周長的方式都換了，比值才會是 4。</blockquote>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>如果像西洋棋的國王，每一步也能斜走一格呢？從原點去 (3, 4)，先斜走三步，再向北一步，只要四步。因為每步向北最多一格，不可能再少了。</p>
      <p>把這個規則推廣到平面，取兩個方向位移量中較大的那個，就是<strong>切比雪夫距離</strong>。先猜猜看，(4, 4) 在哪一種圓的邊界上？</p>
      <ThreeCircles/>
      <p>要讓兩個數中較大的等於 4，兩者都不能超過 4，至少一個要恰好是 4。畫出來正好是與坐標軸平行的正方形邊界。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>06</span>{titles[5]}</h2>
      <p>新城市的地圖說，(4, 0) 距離車站四格。這能判斷它用的是哪種距離嗎？如果只能再問一個路口的距離，你會挑哪裡？</p>
      <MysteryCity/>
      <details><summary>提示　試試看不在坐標軸上的路口</summary><p>沿著坐標軸往前，三種規則都能直接走。想讓三個答案不同，讓東西和南北方向都有位移。</p></details>
      <details><summary>看一個能分辨三種規則的例子</summary><p>問 (3, 4) 就可以了。直線距離是 5、曼哈頓距離是 7、切比雪夫距離是 4。如果只問「是不是距離四格」，一次只有兩種回答，還不足以保證分出三種規則。</p></details>
      <blockquote><strong>帶走一個觀念</strong>　畫圓的規則始終是「到中心一樣遠」。改變「多遠」的量法，就能看見不同的圓。</blockquote>
    </section>
  </>;
}
