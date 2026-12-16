import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Undo2 } from 'lucide-react';
import { Tex } from '../components/MathFormula';

const moves = [
  {dx:1,dy:0,word:'東',Icon:ArrowRight}, {dx:0,dy:1,word:'北',Icon:ArrowUp},
  {dx:-1,dy:0,word:'西',Icon:ArrowLeft}, {dx:0,dy:-1,word:'南',Icon:ArrowDown},
];
const plot = (x:number,y:number) => [36+54*x,196-54*y];

export function Routes() {
  const [path,setPath]=useState([[0,0]]);
  const [solutions,setSolutions]=useState<string[]>([]);
  const [hint,setHint]=useState(false);
  const [x,y]=path[path.length-1];
  const walked=path.length-1;
  const left=Math.abs(3-x)+Math.abs(2-y);
  const arrived=left===0;
  const canMove=(u:number,v:number)=>!arrived && Math.abs(x-u)+Math.abs(y-v)===1 && u>=0&&v>=0&&u<=4&&v<=3;
  function go(u:number,v:number){
    if (!canMove(u,v)) return;
    const next=[...path,[u,v]];
    setPath(next);
    if (u===3&&v===2&&walked===4) {
      const code=next.slice(1).map(([px],i)=>px>next[i][0]?'東':'北').join('');
      if (!solutions.includes(code)) setSolutions([...solutions,code]);
    }
  }
  return <figure className="ra-panel ra-route">
    <div className="ra-lab">
      <svg viewBox="0 0 288 228" role="img" aria-label={`從車站走到 (${x}, ${y})，目標是 (3, 2)`}>
        {Array.from({length:12},(_,i)=><rect key={i} x={43+i%4*54} y={41+Math.floor(i/4)*54} width="40" height="40" rx="6" fill={i%5===1?'#cee4c6':'#e2ede8'}/>)}
        {Array.from({length:5},(_,i)=><path key={i} d={`M${36+54*i} 34v162`+(i<4?`M36 ${34+54*i}h216`:'')} stroke="#afc5bc" strokeWidth="2"/>)}
        {hint&&<path d="M36 196V142H144V88H198" stroke="#b46122" strokeDasharray="5 5" strokeWidth="4" fill="none"/>}
        <polyline points={path.map(([u,v])=>plot(u,v).join(',')).join(' ')} stroke="#117363" strokeWidth="5" strokeLinejoin="round" fill="none"/>
        <g fontSize="13" fontWeight="600" fill="#324744">
          <text x="20" y="220">車站</text><text x="198" y="61" textAnchor="middle">終點 (3, 2)</text>
        </g>
        <circle cx="198" cy="88" r="10" stroke="#ce5824" strokeWidth="3" fill="#ffe0be"/>
        {Array.from({length:20},(_,i)=>{
          const u=i%5,v=Math.floor(i/5),ok=canMove(u,v);
          return <g key={i} transform={'translate('+plot(u,v)+')'} onClick={()=>go(u,v)} style={{cursor:ok?'pointer':'default'}}>
            {ok&&<circle r="12" stroke="#007259" strokeDasharray="3 2" fill="none"/>}
            <circle r={u===x&&v===y?7:3} fill={u===x&&v===y?'#cf5429':ok?'#007259':'#7a978c'}/>
            <circle r="23" fill="transparent"/>
          </g>;
        })}
      </svg>
      <div className="ra-controls">
        <div className="ra-reading" aria-live="polite">
          <b>已走 {walked} 格　最短還要 {left} 格</b>
          <small>{arrived?walked===5?'剛好 5 格！換個順序再走一次。':'抵達了。試試不往西或往南走。':
            walked+left>5?'這條路至少會多走 '+(walked+left-5)+' 格。':'點虛線圈，或按方向鍵走一格。'}</small>
        </div>
        <div className="ra-presets">{moves.map(({dx,dy,word,Icon})=><button key={word} aria-label={'向'+word+'走'} disabled={!canMove(x+dx,y+dy)} onClick={()=>go(x+dx,y+dy)}><Icon size={17}/>{word}</button>)}</div>
        <div className="ra-pager">
          <button disabled={!walked} onClick={()=>setPath(path.slice(0,-1))}><Undo2/>退一步</button>
          <button onClick={()=>setPath([[0,0]])}>重新走</button>
        </div>
        <button className="ra-text-btn" aria-pressed={hint} onClick={()=>setHint(!hint)}>{hint?'收起示範':'看一條最短路線'}</button>
      </div>
    </div>
    <figcaption>圖 2　已找到 {solutions.length} 種最短走法。{solutions.length===10?'十種都找到了！':solutions.length?'同一條路只算一次。':'試試改變轉彎的位置。'}
      {!!solutions.length&&<div className="ra-solutions">{solutions.map(code=><span key={code}>{code}</span>)}</div>}
    </figcaption>
  </figure>;
}

const corners=[[0,1],[1,0],[0,-1],[-1,0],[0,1]];
export function Around() {
  const [r,setR]=useState(4);
  const [quarter,setQuarter]=useState(1);
  const [show,setShow]=useState(false);
  const scale=18*r;
  const [x,y]=corners[quarter];
  const points=corners.map(([u,v])=>[u*scale,-v*scale].join(','));
  return <figure className="ra-panel ra-around">
    <div className="ra-lab">
      <svg viewBox="-130 -125 260 250" role="img" aria-label={`半徑 ${r}，沿菱形走過 ${quarter} 段，長度 ${2*r*quarter}`}>
        <defs><pattern id="unit-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#cddfd6"/></pattern></defs>
        <rect x="-108" y="-108" width="216" height="216" fill="url(#unit-grid)"/>
        <path d={`M${-scale} 0H${scale}`} stroke="#a9511f" strokeWidth="2" strokeDasharray="4 3"/>
        <polygon points={points.join(' ')} fill="#5fae8e" fillOpacity=".08" stroke="#93b8ac" strokeWidth="2"/>
        <polyline points={points.slice(0,quarter+1).join(' ')} fill="none" stroke="#007464" strokeWidth="4" strokeLinejoin="round"/>
        <path d={`M0 ${-scale}h${scale}v${scale}`} fill="none" stroke="#087463" strokeDasharray="3 3" strokeWidth="1.5"/>
        <g fill="#095b50" fontSize="12" textAnchor="middle">
          <text x={scale/2} y={-scale-7}>{r}</text><text x={scale+11} y={-scale/2+4}>{r}</text>
          <text x="0" y={scale+19} fill="#88401c">直徑 {2*r} 格</text>
        </g>
        <circle r="3.5" fill="#213540"/>
        <circle cx={x*scale} cy={-y*scale} r="6" fill="#e15d2c" stroke="white" strokeWidth="2"/>
      </svg>
      <div className="ra-controls">
        <label>半徑<input aria-label="量周長的半徑" type="range" min="1" max="5" value={r} onChange={e=>setR(+e.target.value)}/><output>{r}</output></label>
        <div className="ra-reading" aria-live="polite">
          <small>{quarter===0?'從北端開始':'第 '+quarter+' 邊，共 4 邊'}</small>
          <strong>{quarter===4?'周長':'已走'} {2*r*quarter} 格</strong>
          <Tex math={quarter+' \\times ('+r+'+'+r+')='+2*r*quarter}/>
          {quarter===4&&<b>周長 ÷ 直徑 = {8*r} ÷ {2*r} = 4</b>}
        </div>
        <div className="ra-pager">
          <button disabled={quarter===0} onClick={()=>setQuarter(quarter-1)}>退一邊</button>
          <button onClick={()=>setQuarter((quarter+1)%5)}>{quarter===4?'重新測量':'再走一邊'}</button>
        </div>
        <button className="ra-text-btn" aria-expanded={show} onClick={()=>{setShow(!show);if(!show)setQuarter(4)}}>{show?'收起對照':'比較直線量法'}</button>
        {show&&<small>同一個菱形用直線量，一邊是 <Tex math={r+'\\sqrt 2'}/> 格，周長約 {(4*r*Math.SQRT2).toFixed(2)} 格。</small>}
      </div>
    </div>
    <figcaption>圖 4　綠線描出已量過的邊。虛線標出第一邊的水平和鉛直變化量，兩者相加就是這一邊的街道長度。</figcaption>
  </figure>;
}

const samples=[[4,0],[2,2],[3,4],[4,4]];
const names=['直線距離','曼哈頓距離','切比雪夫距離'];
const measure=(x:number,y:number)=>[Math.hypot(x,y),Math.abs(x)+Math.abs(y),Math.max(Math.abs(x),Math.abs(y))];
const format=(d:number)=>Number.isInteger(d)?String(d):'約 '+d.toFixed(2);

export function ThreeCircles() {
  const [[x,y],setP]=useState(samples[1]);
  const distances=measure(x,y);
  return <figure className="ra-panel ra-three">
    <div className="ra-control-title">同一個點 P，離原點有多遠？</div>
    <div className="ra-presets">{samples.map(p=><button key={p.join()} aria-pressed={p[0]===x&&p[1]===y} onClick={()=>setP(p)}>({p.join(', ')})</button>)}</div>
    <div className="ra-shapes" aria-live="polite">
      {names.map((name,i)=>{
        const d=distances[i],ink=['#3b5e9c','#087463','#aa4b1c'][i];
        return <div key={name} style={{color:ink}}>
          <svg viewBox="-55 -55 110 110" role="img" aria-label={name+'的半徑 4 邊界'}>
            <path d="M-50 0H50 M0 -50V50" stroke="#b6c9c6"/>
            <g stroke={ink} strokeWidth="1.8" fill={ink} fillOpacity=".08">
              {i===0?<circle r="40"/>:i===1?<path d="M0-40L40 0L0 40L-40 0Z"/>:<rect x="-40" y="-40" width="80" height="80"/>}
            </g>
            <path d={i===0?`M0 0L${10*x} ${-10*y}`:i===1?`M0 0H${10*x}V${-10*y}`:`M0 0L${10*Math.min(x,y)} ${-10*Math.min(x,y)}L${10*x} ${-10*y}`} stroke={ink} strokeDasharray="2 1" fill="none"/>
            <circle cx={10*x} cy={-10*y} r="3.8" stroke="white" fill="#c53e22"/>
          </svg>
          <b>{name}</b>
          <Tex math={['\\sqrt{x^2+y^2}','|x|+|y|','\\max(|x|,|y|)'][i]}/>
          <span>{format(d)} 格</span>
          <strong>{d===4?'在邊界上':d>4?'在外面':'在裡面'}</strong>
        </div>;
      })}
    </div>
    <figcaption>圖 5　三個「圓」的半徑都是 4。橘點的位置沒有變，變的是允許的走法。</figcaption>
  </figure>;
}

const queries=[[0,3],[3,4],[-2,2],[1,0]];
export function MysteryCity(){
  const [city,setCity]=useState(0);
  const [point,setPoint]=useState<number[]|null>(null);
  const [guess,setGuess]=useState(-1);
  const secret=[2,0,1][city];
  const [x,y]=point??[4,0];
  const distances=measure(x,y);
  const ambiguous=distances[0]===distances[1];
  const solved=guess===secret;
  return <div className="ra-panel ra-mystery">
    <div className="ra-control-title">城市 {['甲','乙','丙'][city]}　選一個路口，向地圖問距離</div>
    <div className="ra-presets">{queries.map(q=>
      <button key={q.join()} aria-label={'詢問路口 '+q.join(', ')} aria-pressed={point===q}
        disabled={!!point} onClick={()=>setPoint(q)}>({q.join(', ').replace('-','−')})</button>)}</div>
    <div className="ra-reading" aria-live="polite">
      <b>從車站到 ({x}, {y}) 的距離是 {format(distances[secret])} 格。</b>
      <small>{!point?'這是已知的線索。你還可以問一次。':ambiguous?'這個路口也在坐標軸上，三種量法的結果相同。再試一個路口。':
        guess<0?'計算三種距離，哪個和地圖的答案相同？':solved?
          '找到了！'+names.map((s,i)=>s+'是 '+format(distances[i])+' 格').join('，')+'。':
          '用'+names[guess]+'算會得到 '+format(distances[guess])+' 格，和地圖不符。換一個規則試試。'}</small>
    </div>
    {point&&!ambiguous&&<div className="ra-presets">{names.map((name,i)=>
      <button key={name} disabled={solved} aria-pressed={guess===i} onClick={()=>setGuess(i)}>{name}</button>)}</div>}
    {point&&<button className="ra-text-btn" onClick={()=>{
      if(solved) setCity((city+1)%3);
      setPoint(null); setGuess(-1);
    }}>{solved?'換一座城市':'重新選路口'}</button>}
  </div>;
}
