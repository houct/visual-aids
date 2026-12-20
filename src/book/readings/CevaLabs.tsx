import {useSaved} from './ReadingMemory';
import {Options} from './VectorTools';
import {Panel} from './PolyGraph';
import {Diagram, Handle, Paper, Segment, blue, fraction, gcd, green, ink, offBoard, orange, ratio, triangle, type Pair} from './CevaBoard';

const base:Pair=[8,6];
const examples:Pair[]=[[9,6],[6,6],[6,3]];
const index=(list:Pair[],[i,j]:Pair)=>list.findIndex(p=>p[0]===i&&p[1]===j);
const lab='vr-lab cv-lab ';
function Slide({label,value,set,min=3,max=9,show}:{label:string;value:number;set:(v:number)=>void;min?:number;max?:number;show:string}){
  return <label className="cv-slide">
    <span>{label}</span>
    <input type="range" aria-label={label} min={min} max={max} value={value}
      aria-valuetext={show} onChange={e=>set(e.target.valueAsNumber)}/>
    <output>{show}</output>
  </label>;
}
function Controls({pair:[i,j],set}:{pair:Pair;set:(p:Pair)=>void}){
  return <div className="cv-slides">
    <Slide label="BD : DC" value={i} set={x=>set([x,j])} show={ratio(i,12-i)}/>
    <Slide label="CE : EA" value={j} set={y=>set([i,y])} show={ratio(j,12-j)}/>
  </div>;
}

export function FindPoint(){
  const [round,pick]=useSaved('cv-round',0);
  const [value,move]=useSaved('cv-guess',7);
  const [hint,guide]=useSaved('cv-hint',false);
  const rounds:Pair[]=[base,[6,4],[9,6]];
  const pair=rounds[round];
  const model=triangle(pair);
  const target=12*model.m/(model.m+model.n),ok=value===target;
  const change=(r:number)=>{pick(r);move(7);guide(false)};
  return <Panel name={lab+'cv-search'} n={1} title="把 CF 對準 P" reset={()=>change(0)}
    caption="AB 分成 12 等份。拖曳 F，或用方向鍵逐格移動。每一題的交點都在刻度上。">
    <div className="cv-split">
      <Diagram mode="try" model={model} label={'在 AB 上尋找 F，目前 AF 長 '+value} guess={value} move={move} hint={hint&&!ok}/>
      <div className="vr-stack">
        <Options names={['第一題','第二題','第三題']} label="更換題目" choice={round} select={change}/>
        <div className="cv-given">BD : DC ＝ {ratio(pair[0],12-pair[0])}<br/>CE : EA ＝ {ratio(pair[1],12-pair[1])}</div>
        <Slide label="AF 長" value={value} set={move} min={1} max={11} show={String(value)}/>
        <div className="cv-read" data-success={ok} role="status">
          <b>{ok?'三線共點！':value>target?'CF 從 P 的右方經過':'CF 從 P 的左方經過'}</b>
          <span>AF : FB ＝ {ratio(value,12-value)}</span>
        </div>
        {ok?<button className="geo-primary" onClick={()=>change((round+1)%3)}>{round===2?'回第一題':'換下一題'}</button>:
          <button aria-pressed={hint} onClick={()=>guide(!hint)}>{hint?'收起提示':'提示，延長 CP'}</button>}
      </div>
    </div>
  </Panel>;
}

function Product({pair:[i,j],outside=false,show=true}:{pair:Pair;outside?:boolean;show?:boolean}){
  const {m,n}=triangle([i,j]);
  const parallel=outside&&m===n;
  const values=[fraction(i,12-i),fraction(j,12-j),parallel?'—':fraction(m,n),
    parallel?'—':show?fraction(i*j*m,(12-i)*(12-j)*n):'？'];
  return <div className="cv-product" aria-live="polite">
    {['BD / DC','CE / EA',outside?'AF′ / F′B':'AF / FB','長度比乘積'].map((title,k)=>
      <div key={title}><span>{title}</span><b>{values[k]}</b></div>)}
  </div>;
}
export function Ratios(){
  const [pair,set]=useSaved<Pair>('cv-pair',base);
  const [show,check]=useSaved('cv-multiply',false);
  const [tilt,change]=useSaved('cv-tilt',false);
  const model=triangle(pair,false,tilt);
  return <Panel name={lab+'cv-ratios'} n={2} title="讓 F 自動跟著 P 走" reset={()=>{set(base);change(false);check(false)}}
    caption="拖曳藍圈 D、E，或移動滑桿。每條邊都分成 12 等份，三個比都化為最簡分數。">
    <div className="cv-split">
      <Diagram mode="ceva" model={model} label="AD、BE 交於 P，延長 CP 得 F" pair={pair} change={set}/>
      <div className="vr-stack">
        <Controls pair={pair} set={set}/>
        <button onClick={()=>change(!tilt)}>{tilt?'換回原三角形':'換個三角形'}</button>
        <button className="geo-primary" onClick={()=>check(!show)}>{show?'隱藏乘積':'核對乘積'}</button>
      </div>
    </div>
    <Product pair={pair} show={show}/>
    <div className="cv-note">{show?'再動一個點。哪兩個比改變了？它們的乘積怎麼了？':'先把前兩個比相乘，猜猜第三個比和這個數有什麼關係。'}</div>
  </Panel>;
}

const areas=[
  ['BD / DC','AP','B','C','PAB','PAC','z','y'],
  ['CE / EA','BP','C','A','PBC','PBA','x','z'],
  ['AF / FB','CP','A','B','PCA','PCB','y','x'],
];
export function AreaProof(){
  const [step,pick]=useSaved('cv-areas',0);
  const [heights,draw]=useSaved('cv-heights',true);
  const [pair,set]=useSaved<Pair>('cv-area-pair',[4,6]);
  const [previous]=useSaved<Pair>('cv-pair',base);
  const model=triangle(pair),{m,n,k}=model;
  const [label,baseName,b,c,num,den,top,bottom]=areas[step];
  const [u,v]=[[k,m],[n,k],[m,n]][step];
  return <Panel name={lab+'cv-area'} n={3} title="同一條底，兩個高度"
    reset={()=>{pick(0);draw(true);set([4,6])}}
    caption="粗綠線是共同的底。兩條虛垂線量出藍、橘兩個頂點到這條底所在直線的距離。">
    <Options label="比較哪個比" choice={step} select={pick} names={areas.map(a=>a[0])}/>
    <div className="cv-split">
      <Diagram mode="area" model={model} label={'以 '+baseName+' 為底，比較 '+num+' 和 '+den} pairIndex={step} heights={heights}/>
      <div className="vr-stack">
        <div className="cv-read" role="status">
          <b>共同的底　{baseName}</b>
          <span>{b}、{c} 到直線 {baseName} 的距離比</span>
          <div className="cv-eq">
            <span>[{num}]</span> / <span>[{den}]</span> ＝ {top} / {bottom}
          </div>
          <span>＝ {label} ＝ {fraction(u,v)}</span>
        </div>
        <label><input type="checkbox" checked={heights} onChange={e=>draw(e.target.checked)}/>畫出兩條高</label>
        <button onClick={()=>set(previous)}>帶入圖 2 的分點</button>
      </div>
    </div>
    <div className="cv-strip" aria-label="三個面積比">
      {['z / y','x / z','y / x'].map((s,i)=><b key={s} data-current={i===step}>{s}</b>)}
    </div>
  </Panel>;
}

function position(m:number,n:number){
  if(m===n)return 'DE ∥ AB，沒有交點';
  return 'F′ 在 '+(m<n?'A 的左側':'B 的右側');
}
export function Transversal(){
  const [choice,pick]=useSaved('cv-cut',0);
  const [heights,show]=useSaved('cv-perp',false);
  const pair=examples[choice],model=triangle(pair,true);
  const {m,n}=model,l=(12-pair[0])*pair[1],g=gcd(gcd(m,n),l);
  return <Panel n={4} name={lab+'cv-line'} title="延長 DE，會碰到哪一側？" reset={()=>{pick(0);show(false)}}
    caption="橘線通過 D、E。試著切換三組分點，觀察橘線與底邊所在直線的交點。">
    <div className="cv-split">
      <Diagram mode="line" label={'直線 DE 與 AB。'+position(m,n)} model={model} heights={heights}/>
      <div className="vr-stack">
        <Options label="分點組合" names={['第一組','第二組','第三組']} choice={choice} select={pick}/>
        <div className="cv-read" role="status">
          <b>{position(m,n)}</b>
          {heights?<span>三頂點到 DE 的距離<br/>h<sub>A</sub> : h<sub>B</sub> : h<sub>C</sub> ＝ {m/g} : {n/g} : {l/g}</span>:
            <span>{m===n?'此時 F′ 不存在，最後一個比無法填寫。':'看 A、B、C 到橘線的距離。哪兩個頂點在橘線同一側？'}</span>}
        </div>
        <button className="geo-primary" onClick={()=>show(!heights)}>{heights?'收起垂線':'畫出三條垂線'}</button>
      </div>
    </div>
    <Product pair={pair} outside/>
  </Panel>;
}

function DirectedArrow({a,b,y,label}:{a:number;b:number;y:number;label:string}){
  const d=Math.sign(b-a),color=d<0?orange:green;
  return <g fill={color}>
    {d!==0&&<>
      <Segment a={[a,y]} b={[b-8*d,y]} color={color} w={3}/>
      <path d={'M'+b+' '+y+'l'+(-10*d)+' -5v10Z'}/>
    </>}
    <text x={Math.max(45,Math.min(335,(a+b)/2))} y={y-12} className="cv-value">{label}</text>
  </g>;
}
export function SignLab(){
  const [t,set]=useSaved('cv-sign',4);
  const x=140+t*100/12;
  const mode=t===0||t===12?'落在端點':t<0?'A 的左側':t>12?'B 的右側':'兩點之間';
  return <Panel n={5} name={lab+'cv-sign'} title="沿著數線讀正負" reset={()=>set(4)}
    caption="以 A 為 0、B 為 1，向右為正。拖曳藍圈 T。兩支箭頭各自從第一個字母指向第二個字母。">
    <div className="cv-split">
      <Paper height={194} label={'有向比。T 在 '+mode+'，坐標 '+fraction(t,12)}>
        <Segment a={[20,100]} b={[360,100]} color={ink}/>
        <path d="M367 100l-12 -5v10Z" fill={ink}/>
        {[-1,0,1,2].map(v=><g key={v}>
          <path d={'M'+(140+100*v)+' 94v12'} stroke={ink} strokeWidth="2"/>
          <text x={140+100*v} y="129" fill={ink}>{['−1','A (0)','B (1)','2'][v+1]}</text>
        </g>)}
        <Segment a={[x,58]} b={[x,173]} dash color="#8497b7" w={1.5}/>
        <DirectedArrow a={140} b={x} y={45} label={'AT = '+fraction(t,12)}/>
        <DirectedArrow a={x} b={240} y={173} label={'TB = '+fraction(12-t,12)}/>
        <circle cx={x} cy="100" r="5" fill={blue}/>
        <text x={x} y="80" fill={blue}>T</text>
        <Handle a={[140,100]} b={[240,100]} min={-12} max={24} name="T" value={t} set={set}/>
      </Paper>
      <div className="vr-stack">
        <Options label="切換分點位置" names={['A 左側','內分','B 右側']} choice={[-6,4,18].indexOf(t)} select={i=>set([-6,4,18][i])}/>
        <Slide label="坐標 t" value={t} min={-12} max={24} set={set} show={fraction(t,12)}/>
        <div className="cv-read" role="status">
          <b>{mode}　有向比 {fraction(t,12-t)}</b>
          <span>{t===12?'分母是 0，不能相除。':t===0?'分子是 0，端點不列入兩定理。':t<0?'AT 向左，TB 向右，分子為負。':t>12?'AT 向右，TB 向左，分母為負。':'兩支箭頭都向右，比值為正。'}</span>
        </div>
      </div>
    </div>
  </Panel>;
}

// A separate number line preserves the whole distance when F′ is off the triangle canvas.
function EntireLine({m,n,showF}:{m:number;n:number;showF:boolean}){
  const t=m/(m-n),lo=Math.min(0,t),hi=Math.max(1,t);
  const x=(v:number)=>24+332*(v-lo)/(hi-lo);
  return <svg className="cv-entire" viewBox="0 0 380 74" role="img" aria-label={'縮小比例看整條線。F′ 的坐標是 '+fraction(m,m-n)}>
    <Segment a={[13,37]} b={[367,37]}/>
    {[0,1,t].map((v,i)=><g key={v} fill={i===2?orange:ink}>
      <circle cx={x(v)} cy="37" r="4.4"/><text x={x(v)} y="64">{['A','B','F′'][i]}</text>
    </g>)}
    {showF&&<>
      <circle cx={x(m/(m+n))} cy="37" r="4.2" fill={green}/>
      <text fill={green} x={x(m/(m+n))} y="23">F</text>
    </>}
  </svg>;
}

export function TwoPoints(){
  const [pair,set]=useSaved<Pair>('cv-paired',examples[0]);
  const [layer,select]=useSaved('cv-layer',0);
  const [previous]=useSaved<Pair>('cv-pair',base);
  const model=triangle(pair,true),{m,n,T}=model;
  const mode=(['both','ceva','line'] as const)[layer];
  const presets:Pair[]=[...examples,[8,4]];
  const far=T&&offBoard(T);
  return <Panel n={6} name={lab+'cv-both'} title="一組 D、E，兩個答案" reset={()=>{set(examples[0]);select(0)}}
    caption="藍圈可以拖曳。綠色三線交於 P，橘線通過 D、E。圖中的 F 和 F′ 都由同一組分點算出。">
    <Options label="顯示圖層" choice={layer} select={select} names={['一起看','只看共點','只看共線']}/>
    <div className="cv-split">
      <div className="cv-picture">
        <Diagram mode={mode} model={model} label={['共點與共線疊圖','西瓦定理','孟氏定理'][layer]+(layer===1?'':'。'+position(m,n))} pair={pair} change={set}/>
        <div className="cv-dual" role="status">
          {mode!=='line'&&<div><span>共點 F</span><b>有向比 {fraction(m,n)}</b></div>}
          {mode!=='ceva'&&<div data-line="true"><span>共線 F′</span><b>{T?'有向比 '+fraction(-m,n):'兩線平行'}</b></div>}
        </div>
      </div>
      <div className="vr-stack">
        <Controls pair={pair} set={set}/>
        <Options label="比較特殊位置" names={['左外分','兩中點','右外分','另組平行']} choice={index(presets,pair)} select={i=>{set(presets[i]);select(0)}}/>
        <button onClick={()=>{set(previous);select(0)}}>帶入圖 2 的分點</button>
      </div>
    </div>
    <div className="cv-read" role="status">
      <b>r ＝ {fraction(n,m)}　{mode==='ceva'?'F 將 AB 內分成 '+ratio(m,n):position(m,n)}</b>
      {mode==='ceva'?<span>選「一起看」，比較外分點 F′ 的位置。</span>:T?<span>
        取 A 為 0、B 為 1。{mode==='both'?'F 的坐標是 '+fraction(m,m+n)+'，':''}F′ 的坐標是 {fraction(m,m-n)}。
        {far?'交點超出圖面，下面的數線已等比例縮小。':''}
      </span>:<span>{mode==='both'?'F 在 AB 的中點。':''}沒有外分點能讓到 A、B 的距離相等。</span>}
      {far&&mode!=='ceva'&&<EntireLine m={m} n={n} showF={mode==='both'}/>}
    </div>
  </Panel>;
}
