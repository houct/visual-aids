import type {ReactNode} from 'react';
import './insight.css';

export type Experiment = { value?:number; change:(value:number)=>void; teacher:boolean };
const ink='var(--ink)', blue='var(--guide)', green='var(--match)', orange='var(--warm)';
const format=(n:number)=>String(+n.toFixed(6)).replace('-','−');

function Note({title,children}:{title:string;children:ReactNode}){
  return <section className="book-insight" aria-label={title}>
    <h4>{title}</h4>
    {children}
  </section>;
}

function Options({items,selected,choose}:{items:string[];selected?:number;choose:(i:number)=>void}){
  return <div className="ri-controls">{items.map((item,i)=>
    <button key={item} type="button" aria-pressed={selected===i} onClick={()=>choose(i)}>{item}</button>
  )}</div>;
}

// A binary tree stores the reader's chosen trail. Every endpoint is an exact
// integer number of millionths, including on the final displayed subdivision.
function Between({value,change,teacher}:Experiment){
  const node=value??(teacher?5:1);
  const depth=Math.floor(Math.log2(node));
  const width=10000/2**depth;
  const left=-1620000+(node-2**depth)*width;
  const a=format(left/1e6), b=format((left+width)/1e6), mid=format((left+width/2)/1e6);
  return <Note title="兩塊路牌靠得再近，中間還有位置嗎？">
    <p>綠牌標出中點。任選半段放大，還能再平分嗎？</p>
    <svg viewBox="0 0 320 97" role="img" aria-label={a+' 和 '+b+' 的中點是 '+mid}>
      <path d="M12 58H308 M44 49v18 M276 49v18" stroke={ink} strokeWidth="2"/>
      <text x="44" y="87" textAnchor="middle">{a}</text>
      <text x="276" y="87" textAnchor="middle">{b}</text>
      <g key={node} className="ri-enter">
        <path d="M44 49v-7H276v7 M160 32v27" fill="none" stroke={green} strokeWidth="2"/>
        <rect x="110" width="100" y="2" height="30" rx="6" fill={green}/>
        <text x="160" y="23" textAnchor="middle" style={{fill:'white'}}>{mid}</text>
        <circle cx="160" cy="58" r="5" fill={green}/>
      </g>
    </svg>
    <div className="ri-controls">
      <button type="button" disabled={depth===4} onClick={()=>change(node*2)}>放大左半</button>
      <button type="button" disabled={depth===4} onClick={()=>change(node*2+1)}>放大右半</button>
      <button type="button" disabled={!depth} onClick={()=>change(1)}>回到起點</button>
    </div>
    <div role="status">
      {depth>0&&<p>{a} ＜ {mid} ＜ {b}。這段長 {width/1000} 公尺。</p>}
      {depth>=2&&<p className="ri-answer ri-enter">把兩端相加再除以 2，總能找到嚴格介於兩端的數。圖只放大四次，取中點可以一直做下去。</p>}
    </div>
  </Note>;
}

function RecoverDigits({value,change,teacher}:Experiment){
  const picked=value??(teacher?1:undefined);
  const fractions=[[27,99],[25,90],[27,90]];
  const tips=[
    '兩位一起重複了。目標中的 2 只出現一次。',
    '100x 和 10x 都以 .777… 結尾。相減得 90x = 27 − 2，所以 x = 25/90 = 5/18。',
    '27 ÷ 90 已經除盡。相減時，別忘了下排的整數部分也要減。',
  ];
  const digits=picked===undefined?'':String(Math.floor(1e6*fractions[picked][0]/fractions[picked][1]));
  const mismatch=[...digits].findIndex((d,i)=>d!=='277777'[i]);
  return <Note title="小數點後的 2，要不要一起重複？">
    <p>要拼出 0.277777…，你會用哪個分數？選一個，看看除回來的數字。</p>
    <Options items={fractions.map(pair=>pair.join('/'))} selected={picked} choose={change}/>
    <div className="ri-rows" aria-live="polite">
      <div>目標　0.<span className="ri-digits">{[...'277777'].map((d,i)=><span key={i} className={i?'ri-mark':''}>{d}</span>)}</span>…</div>
      <div key={picked} className="ri-enter">試算　0.<span className="ri-digits">
        {[...(digits||'□□□□□□')].map((d,i)=><span key={i} className={mismatch===i?'ri-miss':digits&&mismatch<0&&i>0?'ri-mark':''}>{d}</span>)}
      </span>…</div>
    </div>
    <div role="status">{picked!==undefined&&<p className={picked===1?'ri-answer':''}>
      {mismatch>=0&&<>第 {mismatch+1} 位開始不同。</>}{tips[picked]}
    </p>}</div>
  </Note>;
}

export function ShortMirror({value,change,teacher}:Experiment){
  const start=value??(teacher?3:5);
  const hits=start<=3;
  return <Note title="把鏡子剪短，光還能走原來的最短路嗎？">
    <p>A 在 (1, 2)，B 在 (7, 4)。鏡子右端固定在 7。把左端盡量往右推，仍要接住拉直的光路。</p>
    <svg viewBox="0 0 320 290" role="img" aria-label={'鏡子從 '+start+' 到 7。直線 AB′ '+(hits?'通過鏡面':'錯過鏡面')}>
      <path d="M16 146H304 M72 82V146 M264 18V274" stroke="#a3b4cc" strokeDasharray="4 4" fill="none"/>
      <path d="M72 82L264 274" stroke={blue} strokeWidth="2.5" strokeDasharray="6 4"/>
      <path d={'M'+(40+32*start)+' 146H264'} stroke={green} strokeWidth="8" strokeLinecap="round"/>
      {[0,1,2,3,4,5,6,7].map(i=><g key={i} transform={'translate('+(40+i*32)+' 146)'}>
        <path d="M0 -4v8" stroke={ink}/><text y="23" textAnchor="middle">{i}</text>
      </g>)}
      {hits&&<path className="ri-trace" pathLength="1" d="M72 82L136 146L264 18" fill="none" stroke={orange} strokeWidth="3"/>}
      <circle cx={40+32*start} cy="146" r="7" fill={green} stroke="white" strokeWidth="2"/>
      <circle cx="136" cy="146" r="4" fill={orange}/>
      <g fill={ink}><circle cx="72" cy="82" r="4"/><circle cx="264" cy="18" r="4"/><circle cx="264" cy="274" r="4"/></g>
      <text x="54" y="75">A</text><text x="278" y="25">B</text><text x="278" y="274">B′</text>
      <text x="130" y="128">Q</text>
    </svg>
    <label>鏡子左端　{start}
      <input aria-label="鏡子左端" type="range" min="0" max="6" value={start} onChange={e=>change(+e.target.value)}/>
    </label>
    <p role="status" className={start===3?'ri-answer ri-enter':''}>
      {!hits?'交點落在鏡子左邊。把左端往左移，看看何時剛好接住。':start<3?'接住了，左端還能再往右。':'剛好！A 到鏡面下降 2，整段下降 6，水平也只走了全程的三分之一。所以交點在 1 + (7 − 1) ÷ 3 = 3。'}
    </p>
  </Note>;
}

// With an intercept fitted separately, the slope error contributes 2(b−1.5)².
// Compare actual squared areas, even when the signed residuals cancel.
function SquaredErrors({value,change,teacher}:Experiment){
  const b=value??(teacher?1.5:0);
  const errors=[b-2,1,1-b];
  const total=errors.reduce((sum,e)=>sum+e**2,0);
  return <Note title="殘差加起來都是零，哪一條線更好？">
    <p>直線始終穿過平均點。把每筆殘差的長度當邊長，試著讓三個正方形的總面積最小。</p>
    <svg viewBox="0 0 324 130" role="img" aria-label={'三筆殘差 '+errors.map(format).join('、')+'，平方和 '+total}>
      {errors.map((e,i)=>{
        const side=Math.abs(e)*34;
        return <g key={i} transform={'translate('+(54+i*108)+' 0)'}>
          <text y="17" textAnchor="middle">殘差 {format(e)}</text>
          <path d="M-42 97H42" stroke="#b1c0d3"/>
          <rect x={-side/2} y={97-side} width={side} height={side} rx="2" fill={e<0?orange:blue} fillOpacity=".16" stroke={e<0?orange:blue} strokeWidth="2"/>
          <text y="119" textAnchor="middle">面積 {e*e}</text>
        </g>;
      })}
    </svg>
    <label>斜率 {b}
      <input type="range" aria-label="通過平均點的斜率" min="0" max="3" step=".5" value={b} onChange={e=>change(+e.target.value)}/>
    </label>
    <div className="ri-pairs" role="status"><span>殘差和 0</span><strong>平方和 {total}</strong></div>
    <p className={b===1.5?'ri-answer ri-enter':''}>{b===1.5?'最小值是 1.5。中間那筆是 1，兩旁合計 −1。把 −1 平分成兩個 −0.5，平方和最小。':'中間那筆始終差 1。觀察兩旁，能不能讓兩筆殘差一樣大？'}</p>
  </Note>;
}

function BlueLabels({value,change,teacher}:Experiment){
  const mask=value??(teacher?5:0);
  const cells=[24,6,14,56];
  const sum=cells.reduce((s,n,i)=>s+(mask&(1<<i)?n:0),0);
  const group=['甲倉藍標','甲倉其他','乙倉藍標','乙倉其他'];
  return <Note title="只收到「藍標」這條線索，哪些包裹還有可能？">
    <p>甲倉改為 30 件，乙倉改為 70 件。藍標率仍是甲 80%、乙 20%。把可能被抽中的組別全選出來。</p>
    <div className="ri-grid">
      {cells.map((n,i)=><button key={i} type="button" aria-pressed={!!(mask&(1<<i))}
        onClick={()=>change(mask^(1<<i))}>{group[i]}<br/>{n} 件</button>)}
    </div>
    <div className="ri-strip" aria-hidden="true">{cells.map((n,i)=><span key={i} style={{
      width:n+'%',background:i%2?'#bfc7d4':i===0?blue:'#0e80a2',opacity:(mask&(1<<i))?1:.14,
    }}/>)}</div>
    <div role="status">
      <p>留下 <strong>{sum}</strong> 件{mask===5?'，其中甲倉有 24 件。':'。'}</p>
      {mask===5?<p className="ri-answer ri-enter">這次是 24/38 = 12/19，超過一半。甲倉的藍標率仍是 24/30，兩個問題的分母不同。</p>:
        !!mask&&<p>{mask&10?'已知是藍標。再按一下，排除沒有藍標的那組。':'知道標籤，還不知道倉庫。另一倉有沒有符合條件的包裹？'}</p>}
    </div>
  </Note>;
}

const angles=['π/3','2π/3','4π/3','5π/3'];
function QuarterTurn({value,change,teacher}:Experiment){
  const selected=value??(teacher?1:undefined);
  const theta=[60,120,240,300][selected??0];
  const x=Math.cos(theta*Math.PI/180);
  const y=Math.sin(theta*Math.PI/180);
  const turned=selected!==undefined;
  // The second point is (-sin θ, cos θ). Positive y is up on the page.
  const px=92+64*x, py=85-64*y, qx=92-64*y, qy=85-64*x;
  return <Note title="把 P 逆時針轉 90°">
    <p>轉過後的點叫 Q。選一個起始角，讓 Q 的高度是 −1/2。</p>
    <Options items={angles} selected={selected} choose={change}/>
    <svg viewBox="0 0 320 170" role="img" aria-label={turned?'P 的橫坐標和 Q 的高度都是 '+format(x):'單位圓及起始點 P'}>
      <path d="M12 85H172M92 7V163" stroke="#acb8cc"/>
      <circle cx="92" cy="85" r="64" stroke={blue} fill="none" strokeWidth="1.6"/>
      <path d={'M92 85L'+px+' '+py+'V85'} fill="none" stroke={ink} strokeDasharray="4 3"/>
      <path d={'M92 85H'+px} stroke={orange} strokeWidth="5"/>
      <circle cx={px} cy={py} r="4" fill={orange}/>
      <text x={px+Math.sign(x)*12} y={py+4} textAnchor="middle">P</text>
      <text x="188" y="48">原來的橫坐標</text>
      <text x="188" y="70" style={{fill:orange,fontWeight:700}}>{x>0?'1/2':'−1/2'}</text>
      {turned&&<g key={theta}>
        <g className="ri-spin">
          <path d={'M92 85H'+px} stroke={green} strokeWidth="5"/>
          <path d={'M92 85L'+px+' '+py+'V85'} stroke={green} fill="none" strokeWidth="1.7"/>
          <circle cx={px} cy={py} r="4" fill={green}/>
        </g>
        <g className="ri-enter">
          <text x={qx-Math.sign(y)*12} y={qy+5} textAnchor="middle">Q</text>
          <text x="188" y="108">轉過後的高度</text>
          <text x="188" y="130" style={{fill:green,fontWeight:700}}>{x>0?'1/2':'−1/2'}</text>
        </g>
      </g>}
    </svg>
    <div role="status">{turned&&<p className={x<0?'ri-answer':''}>
      {x<0?'找到了。P 在左半圓，Q 就在下半圓。再找一個不同的起始角。':'P 在右半圓，水平位移朝右，轉完就朝上。試試左半圓的點。'}
    </p>}</div>
  </Note>;
}

function Corner({value,change,teacher}:Experiment){
  const i=value??(teacher?3:0);
  const h=[1,.5,.1,.01][i];
  const rows=[
    {title:'拋物線　s = t²',left:4-h,right:4+h},
    {title:'折線　s = |t − 2|',left:-1,right:1},
  ];
  return <Note title="拍照時間越來越近，就一定有瞬間速度嗎？">
    <p>一台提早拍，一台延後拍。選擇各自提早或延後幾秒，再和第 2 秒相比。兩側的平均速度會靠攏嗎？</p>
    <div className="ri-times"><Options items={['1 秒','0.5 秒','0.1 秒','0.01 秒']} selected={i} choose={change}/></div>
    <div className="ri-pairs"><span>左側　{format(2-h)} 秒</span><span>右側　{format(2+h)} 秒</span></div>
    {rows.map(({title,left,right},j)=><div className="ri-track" key={title}>
      <div>{title}</div>
      <div className="ri-pairs"><strong>左 {format(left)}</strong><strong>右 {format(right)}</strong></div>
      <svg viewBox="0 0 310 34" role="img" aria-label={title+'，左右速度差 '+format(right-left)+' 公尺每秒'}>
        <path d="M39 15H271 M155 8v14" stroke="#a5b3ce" strokeWidth="2"/>
        <path d={'M'+(155-116*(j?1:h))+' 15H'+(155+116*(j?1:h))} stroke={blue} strokeWidth="3"/>
        <circle cx={155-116*(j?1:h)} cy="15" r="6" fill={blue}/>
        <circle cx={155+116*(j?1:h)} cy="15" r="5" fill={orange}/>
        <text x="26" y="20" textAnchor="end">{j?'−1':'3'}</text>
        <text x="284" y="20">{j?'1':'5'}</text>
        <text x="155" y="34" textAnchor="middle">{j?'0':'4'}</text>
      </svg>
    </div>)}
    <div role="status">
      {i<2?<p>兩條數線的單位都是公尺／秒。試試更短的時間差。</p>:
        <p className="ri-answer ri-enter">拋物線的兩側都趨近 4。折線的差商是 |h|/h，從左邊來一直是 −1，從右邊來一直是 1。因此折線在第 2 秒沒有導數。</p>}
    </div>
  </Note>;
}

function CombineBounds({value,change,teacher}:Experiment){
  const t=value??(teacher ? .25 : .75);
  const price=1+t;
  const bound=6+2*t;
  return <Note title="甲工作每小時賺 125 元，怎麼證明已賺到最多？">
    <p>以百元計，利潤是 1.25x + y。把兩個不等式各乘上一個比重再相加，讓左邊恰好等於利潤。</p>
    <div className="ri-rows">
      <div>工時　{1-t} × (x + y) ≤ {format(6*(1-t))}</div>
      <div>耗材　{t} × (2x + y) ≤ {format(8*t)}</div>
    </div>
    <div className="ri-strip" aria-hidden="true">
      <span style={{width:(1-t)*100+'%',background:blue}}/>
      <span style={{width:t*100+'%',background:green}}/>
    </div>
    <label>耗材式占 {t*100}%
      <input type="range" aria-label="耗材式比重" aria-valuetext={t*100+'%'} min="0" max="1" step=".05" value={t} onChange={e=>change(+e.target.value)}/>
    </label>
    <div role="status">
      <div className="ri-pairs"><strong>相加得　{price===1?'':format(price)}x + y ≤ {format(bound)}</strong></div>
      {price===1.25?<p className="ri-answer ri-enter">所有可行班表的利潤都不超過 6.5 百元。排 (2, 4) 時兩條限制都取等，剛好賺 6.5 百元。兩個比重都大於零，只有這個交點能取等。</p>:
        <p>現在 x 的係數{price>1.25?'太大，少取一點耗材式。':'太小，多取一點耗材式。'}兩個比重加起來是 1，y 的係數一直不變。</p>}
    </div>
  </Note>;
}

const activities: Record<string, (props:Experiment)=>ReactNode>={
  '1-1.1':Between, '1-1.3':RecoverDigits, 'Ⅱ·2-2.3':SquaredErrors,
  'ⅢA·1-2.2':QuarterTurn, 'ⅣA·3-2.2':BlueLabels, '甲上·2-1.1':Corner, '乙下·3-3.1':CombineBounds,
};

export function Reasoning({code,...props}:Experiment & {code:string}){
  const Activity=activities[code];
  return Activity?<Activity {...props}/>:null;
}
