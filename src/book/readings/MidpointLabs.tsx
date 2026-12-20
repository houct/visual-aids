import {Tex} from '../components/MathFormula';
import {Panel} from './PolyGraph';
import {useSaved} from './ReadingMemory';
import {Options,fmt,lengthOf,minus,plus,times} from './VectorTools';
import {coords,numberText,type Point} from './plane';
import {Grip,Labels,Line,Paper,Shape,Slider,along,area,blue,first,ink,kind,mid,midNames,mids,names,rectangle,rust,tenth,type Quad} from './MidpointBoard';

const shapes:Quad[]=[first,[[1,1],[11,1],[5,3.5],[3,7]],[[1,1],[9,1],[11,7],[3,7]]];

export function FreeQuad(){
  const [q,set]=useSaved<Quad>('mp-free',first);
  const [active,select]=useSaved('mp-handle',0);
  const [show,mark]=useSaved('mp-diagonals',false);
  const m=mids(q),type=kind(q),special=type==='三點共線'||type==='邊界交叉';
  function move(i:number,[x,y]:Point){
    const next:Quad=[...q];
    next[i]=[tenth(x,0,12),tenth(y,0,8)];
    if(q.some((u,j)=>j!==i&&lengthOf(minus(u,next[i]))<1.1))return;
    set(next);select(i);
  }
  return <Panel n={1} title="把外框拉歪" name="vr-lab mp-lab mp-free" reset={()=>{set(first);select(0);mark(false)}}
    caption="拖曳橘圈，或聚焦後用方向鍵移動，按住 Shift 可走大格。P、Q、R、S 始終平分各自的邊。">
    <div className="vr-split">
      <Paper label="拖動外框的四個頂點，觀察四邊中點">
        <Shape points={q}/><Shape points={m} inner/>
        {show&&<><Line a={q[0]} b={q[2]} color={blue} dash/><Line a={q[1]} b={q[3]} color={rust} dash/></>}
        <Labels marks={[...names(q),...midNames(m)]}/>
        {q.map((p,i)=><Grip key={i} p={p} name={'ABCD'[i]} move={v=>move(i,v)}/>)}
      </Paper>
      <div className="vr-stack">
        <Options label="換一個外框" names={['不規則','凹進去','平行四邊形']} choice={shapes.indexOf(q)} select={i=>{set(shapes[i]);select(0)}}/>
        <label><input type="checkbox" checked={show} onChange={e=>mark(e.target.checked)}/>畫出兩條對角線</label>
        <div className="mp-pairs">
          <span>P → Q　S → R</span><b>{coords(minus(m[1],m[0]))}</b>
          <span>Q → R　P → S</span><b>{coords(minus(m[2],m[1]))}</b>
        </div>
      </div>
    </div>
    <div className="vr-note" aria-live="polite"><b>{type}　{'ABCD'[active]} {coords(q[active])}</b>
      {special?'這個外框不在本篇的討論範圍內。兩組向量的等式仍成立，但不能照常解讀面積。試著把頂點拉開。':
        type==='凹四邊形'?'外框向內凹了。觀察綠色四邊形，有哪一組對邊不再平行嗎？':'每組箭頭都有相同的位移。試著只動 A，哪一組的數字不會變？'}</div>
  </Panel>;
}

function useExample(key:string){
  const [source]=useSaved<Quad>('mp-free',first);
  const [q,set]=useSaved<Quad>(key,first);
  const valid=kind(source)==='凸四邊形';
  return {q,set,source,valid};
}

export function HalfArrows(){
  const {q,set,source}=useExample('mp-proof');
  const [pair,pick]=useSaved('mp-pair',0);
  const [percent,slide]=useSaved('mp-slide',0);
  const m=mids(q);
  const [u,v]=[q[pair],q[pair+2]],center=mid(u,v);
  const starts=pair?[m[1],m[0]]:[m[0],m[3]],t=percent/100;
  const [a,b]=[along(starts[0],u,t),along(starts[1],center,t)];
  const half=times(minus(v,u),.5),color=pair?rust:blue;
  const diagonal=pair?'BD':'AC';
  return <Panel n={2} title="兩支箭頭，接成一條對角線" name="vr-lab mp-lab mp-arrows"
    reset={()=>{set(first);pick(0);slide(0)}} caption="平移只改變起點。把第一支箭頭移到對角線起點，第二支移到對角線中點。">
    <div className="vr-split">
      <Paper label={'平移兩支等長同向的箭頭，拼成 '+diagonal}>
        <Shape points={q}/><Shape points={m} inner/>
        <Line a={u} b={v} dash color={color}/>
        <Labels marks={[...names(q),...midNames(m)]}/>
        <Line a={a} b={plus(a,half)} arrow color={color}/>
        <Line a={b} b={plus(b,half)} arrow color={color}/>
      </Paper>
      <div className="vr-stack">
        <Options label="選對角線" names={['沿 AC','沿 BD']} choice={pair} select={i=>{pick(i);slide(0)}}/>
        <Slider label="平移" value={percent} min={0} max={100} step={1} unit="%" set={slide}/>
        <button className="geo-primary" onClick={()=>slide(t===1?0:100)}>{t===1?'回到兩條對邊':'拼到對角線上'}</button>
        <button onClick={()=>{set(source);slide(0)}}>帶入圖 1 的外框</button>
      </div>
    </div>
    <div className="mp-identity" aria-live="polite">
      <Tex math={pair?'\\overrightarrow{QR}=\\overrightarrow{PS}=\\tfrac12\\overrightarrow{BD}':
        '\\overrightarrow{PQ}=\\overrightarrow{SR}=\\tfrac12\\overrightarrow{AC}'}/>
      <span>{t===1?'首尾相接，恰好走完 '+diagonal+'。':'兩支箭頭的位移都是 '+coords(half)+'。'}</span>
    </div>
  </Panel>;
}

const settings=[[5,60],[5,90],[6,60],[6,90]];
export function DiagonalLab(){
  const [[len,angle],set]=useSaved('mp-diagnose',settings[0]);
  const rad=angle*Math.PI/180,vector:Point=[len*Math.cos(rad),len*Math.sin(rad)];
  const o:Point=[6,3.6],q:Quad=[[3,3.6],minus(o,times(vector,.45)),[9,3.6],plus(o,times(vector,.55))];
  const m=mids(q),right=angle===90,equal=len===6;
  const result=right?(equal?'正方形':'矩形'):(equal?'菱形':'一般平行四邊形');
  const r=plus(o,times(vector,1/len));
  return <Panel n={3} title="只調整對角線，能拼出正方形嗎？" name="vr-lab mp-lab mp-types" reset={()=>set(settings[0])}
    caption="固定 AC 長 6。角度從 AC 的方向量到 BD 的方向。外框的兩條對角線不必互相平分。">
    <div className="vr-split">
      <Paper label={'由兩條對角線構造的中點四邊形是'+result}>
        <Shape points={q}/><Shape points={m} inner/>
        <Line a={q[0]} b={q[2]} color={blue} dash/><Line a={q[1]} b={q[3]} color={rust} dash/>
        <path d={right?'M6.45 3.6v.45H6':'M7 3.6A1 1 0 0 1 '+r} fill="none" stroke={ink} strokeWidth=".075"/>
        <Line a={m[0]} b={m[1]} color={blue} arrow/><Line a={m[1]} b={m[2]} color={rust} arrow/>
        <Labels marks={[...names(q),...midNames(m)]}/>
      </Paper>
      <div className="vr-stack">
        <div className="mp-sliders">
          <Slider label="BD 長" min={4} max={8} step={.5} value={len} set={v=>set([v,angle])}/>
          <Slider label="夾角" min={35} max={145} step={5} unit="°" value={angle} set={v=>set([len,v])}/>
        </div>
        <Options label="快速比較" names={['只垂直','只等長','兩者都有']} choice={settings.findIndex(s=>s[0]===len&&s[1]===angle)-1}
          select={i=>set(settings[i+1])}/>
        <div className="vr-note" aria-live="polite"><b>{result}</b>
          PQ 長 3，QR 長 {fmt(len/2)}。{right?'相鄰兩邊垂直。':'相鄰兩邊不垂直。'}{equal?'四邊等長。':'相鄰兩邊長度不同。'}
        </div>
      </div>
    </div>
  </Panel>;
}

export function CornerLab(){
  const {q,set,source,valid}=useExample('mp-area');
  const [stage,pick]=useSaved('mp-cut',0);
  const m=mids(q),total=area(q);
  return <Panel n={4} title="把四個角分成兩對" name="vr-lab mp-lab mp-area" reset={()=>{set(first);pick(0)}}
    caption="這個分割法使用凸四邊形。換成長方形，再試試圖 1 的凸外框。面積最多顯示到小數第三位。">
    <div className="vr-split">
      <Paper label={['沿 AC 分割，比較 B 和 D 兩個角','沿 BD 分割，比較 A 和 C 兩個角','四角共占一半，中央占另一半'][stage]}>
        <Shape points={q}/>
        {q.map((p,i)=>(stage===2||i%2!==stage)&&<polygon key={i} points={[p,m[i],m[(i+3)%4]].join(' ')}
          fill={i%2?blue:rust} fillOpacity=".43"/>)}
        <Shape points={m} inner/>
        {stage<2&&<Line a={q[stage]} b={q[stage+2]} dash color={stage?rust:blue}/>}
        <Labels marks={[...names(q),...midNames(m)]}/>
      </Paper>
      <div className="vr-stack">
        <Options label="選擇切法" names={['切 AC','切 BD','合起來']} choice={stage} select={pick}/>
        <div className="vr-note" aria-live="polite">
          <b>{['B、D 兩角','A、C 兩角','四角合計'][stage]}占外框的 {stage===2?'1/2':'1/4'}</b>
          {['看 B 這一角。BP 是 BA 的一半，BQ 也是 BC 的一半。','換看 A 這一角。AP 是 AB 的一半，AS 也是 AD 的一半。','藍色和橘色各占四分之一，綠色的部分還剩多少？'][stage]}
        </div>
        <div className="mp-actions">
          <button onClick={()=>set(rectangle)}>換長方形</button>
          <button disabled={!valid} onClick={()=>set(source)}>帶入圖 1</button>
        </div>
        {!valid&&<small>請先把圖 1 調成凸四邊形。</small>}
      </div>
    </div>
    <div className="mp-stats">
      <div>外框面積<b>{numberText(total)}</b></div><div>著色的角<b>{numberText(total/(stage===2?2:4))}</b></div>
      <div>中點四邊形<b>{stage===2?numberText(area(m)):'？'}</b></div>
    </div>
  </Panel>;
}
