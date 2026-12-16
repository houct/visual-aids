import { useState } from 'react';
import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { blanksOf, type Endpoints, type Exercise, type IntegerSet } from '../chapter3/types';
import { Text } from '../chapter3/Text';
import { InlineMathPad } from '../components/InlineMathPad';
import { Tex } from '../components/MathFormula';
import { SubReveal } from '../components/TextbookLayout';
import { Band } from './IntervalLab';
import { Axis, Measure, track } from './StationLab';
import { center, line, seq } from './visuals';

const bracket=(side:number,closed?:boolean)=>closed===undefined?'?':side===0?closed?'[':'(':closed?']':')';

export function IntervalRule() {
  const [left,setLeft]=useState(true),[right,setRight]=useState(true);
  const name=left?right?'閉區間':'左閉右開區間':right?'左開右閉區間':'開區間';
  return <div className="interval-rule space-y-4">
    <p className="book-prose"><Text s="回到車站。離 2 最多 3 公里，從 −1 到 5 都算。按下面的左、右端點，看看括號怎麼變。兩端都包含叫做[[閉區間]]，兩端都不含叫做[[開區間]]。"/></p>
    <div className="interval-notation">
      <div role="group" aria-label="分別切換左右端點" className="interval-ends">
        <button type="button" aria-pressed={left} aria-label="包含左端 −1" onClick={()=>setLeft(!left)}>左端 −1</button>
        <span>車站 2</span>
        <button type="button" aria-pressed={right} aria-label="包含右端 5" onClick={()=>setRight(!right)}>右端 5</button>
      </div>
      <div aria-live="polite">{name}　<b>{bracket(0,left)}−1, 5{bracket(1,right)}</b>
        <span>−1 {left?'≤':'<'} x {right?'≤':'<'} 5</span>
      </div>
    </div>
    <p className="book-prose">每端分開讀。實心用方括號，空心用圓括號。只有一端包含，就是半開半閉區間。</p>
    <table>
      <caption>中心是 <Tex math="a"/>，距離和 <Tex math="r>0"/> 比較</caption>
      <thead><tr><th>距離條件</th><th>解的範圍</th></tr></thead>
      <tbody>
        <tr><th scope="row"><Tex math="|x-a|<r"/></th><td><Tex math="a-r<x<a+r"/></td></tr>
        <tr><th scope="row"><Tex math="|x-a|\le r"/></th><td><Tex math="a-r\le x\le a+r"/></td></tr>
        <tr><th scope="row"><Tex math="|x-a|>r"/></th><td><Tex math="x<a-r"/> 或 <Tex math="x>a+r"/></td></tr>
        <tr><th scope="row"><Tex math="|x-a|\ge r"/></th><td><Tex math="x\le a-r"/> 或 <Tex math="x\ge a+r"/></td></tr>
      </tbody>
    </table>
  </div>;
}

function limitHint(value:number|null,bounds:number[],index:number) {
  if(value===null)return '請檢查算式和括號是否完整，再按確認。';
  const same=(n:number)=>Math.abs(n-value)<1e-9;
  if(same(bounds[index]))return null;
  const [lo,hi]=bounds;
  const center=(hi+lo)/2, radius=(hi-lo)/2;
  if(same(bounds[1-index]))return index?'這是已填過的下限。上限在中心的右邊。':'你找到的是上限。先找中心左邊的下限。';
  if(same(center))return '你填的是中心。還要從這裡往'+(index?'右':'左')+'量出距離。';
  if(same(radius)||same(-radius))return '這是移動的距離或座標差。要填的是移動之後的位置。';
  if(center===12){
    if(bounds.some(n=>same(n*10)||same(n*100)))return '請直接填毫米數，不必把小數放大成整數。';
    return '用 12 '+(index?'+':'−')+' 0.3，注意小數點的位置。';
  }
  if(same(1-radius)||same(1+radius))return '先讓 x + 1 等於 0，中心是 1 還是 −1？';
  return '以 −1 為中心，往'+(index?'右':'左')+'移動 3 格，再代回檢查距離。';
}

type Submit={pass:()=>void;missed:()=>void};
function ChooseEnds({bounds,answer,pass,missed}:Submit & {bounds:number[];answer:Endpoints}) {
  const [selection,setSelection]=useState<(boolean|undefined)[]>([undefined,undefined]);
  const [feedback,setFeedback]=useState('');
  const [left,right]=selection;
  const check=()=>{
    if(left===answer.left&&right===answer.right){pass();return;}
    const side=left===answer.left?'右端':right===answer.right?'左端':'左右兩端';
    const question=bounds[0]===11.7?'剛好相差 0.3 毫米，符合「最多」嗎？':
      '距離剛好是 3，原式的符號「'+(answer.left?'≤':'<')+'」有包含等於嗎？';
    setFeedback('再檢查'+side+'。'+question);
    missed();
  };
  return <div className="interval-picker space-y-2">
    <p>分別決定兩端算不算。</p>
    <div className="interval-pair">
      {['左端','右端'].map((side,i)=><div key={side} role="group" aria-label={side}>
        <strong>{side} {fmt(bounds[i])}</strong>
        {[true,false].map(closed=><button key={String(closed)} type="button" aria-pressed={selection[i]===closed}
          onClick={()=>{setFeedback('');setSelection(selection.map((v,j)=>i===j?closed:v));}}>
          {closed?'● 含':'○ 不含'}　{bracket(i,closed)}
        </button>)}
      </div>)}
    </div>
    <div className="interval-submit">
      <b aria-live="polite">{bracket(0,left)}{fmt(bounds[0])}, {fmt(bounds[1])}{bracket(1,right)}</b>
      <button className="interval-confirm" type="button" disabled={left===undefined||right===undefined} onClick={check}>確認區間</button>
    </div>
    {feedback&&<p role="status" className="text-base text-amber-900">{feedback}</p>}
  </div>;
}

function ChooseIntegers({answer,pass,missed}:Submit & {answer:IntegerSet}) {
  const [picked,setPicked]=useState<number[]>([]);
  const [feedback,setFeedback]=useState('');
  const check=()=>{
    const extra=picked.find(x=>!answer.values.includes(x));
    const missing=answer.values.filter(x=>!picked.includes(x));
    if(extra===undefined&&!missing.length){pass();return;}
    setFeedback(extra!==undefined?'檢查 '+fmt(extra)+'，它離 1 只有 '+Math.abs(extra-1)+'，有滿 4 嗎？':
      missing.some(x=>Math.abs(x-1)===4)?'還漏了界限。離 1 剛好 4 的點，兩邊都選到了嗎？':'左側還有整數符合。沿著射線檢查到 −5。');
    missed();
  };
  return <div className="space-y-2">
    <div className="interval-integers" role="group" aria-label="所有整數解">
      {seq(11).map(i=>i-5).map(x=><button type="button" key={x} aria-pressed={picked.includes(x)} onClick={()=>{
        setFeedback('');
        setPicked(picked.includes(x)?picked.filter(n=>n!==x):[...picked,x]);
      }}>{fmt(x)}</button>)}
    </div>
    <div className="interval-submit">
      <b aria-live="polite">已選 {picked.length} 個</b>
      <button type="button" className="interval-confirm" disabled={!picked.length} onClick={check}>確認整數解</button>
    </div>
    {feedback&&<p role="status" className="text-base text-amber-900">{feedback}</p>}
  </div>;
}

type Props={exercise:Exercise;complete:number;teacher:boolean;advance:(n:number)=>void;missed:()=>void};
export function IntervalWork({exercise,complete,teacher,advance,missed}:Props) {
  const [retry,setRetry]=useState<{index:number;message:string}|null>(null);
  const blanks=blanksOf(exercise);
  const step=teacher?blanks.length:complete;
  const answer=blanks[blanks.length-1][1];
  const bounds=blanks.flatMap(b=>typeof b[1]==='number'?[b[1]]:[]);
  const pass=()=>advance(blanks.length);
  return <div className="space-y-3">
    {typeof answer==='object'&&(answer.kind==='integers'?
      step===0&&<ChooseIntegers {...{answer,pass,missed}}/>:<>
        <div className="station-pair">
          {bounds.map((n,i)=><div key={i}>
            <span style={{visibility:i===step?'hidden':'visible'}}>{blanks[i][0]}</span>
            {i>step?<span className="station-pending">待填</span>:
              <InlineMathPad answers={[String(n)]} display={<Tex math={String(n)}/>} solved={step>i}
                numberCheck={{label:blanks[i][0],check:v=>limitHint(v,bounds,i)}}
                onSolved={()=>advance(i+1)} onWrong={message=>{setRetry({index:i,message:message??blanks[i][2]});missed();}}/>}
          </div>)}
        </div>
        {retry?.index===step&&<p role="status" className="text-base leading-relaxed text-amber-900">{retry.message}</p>}
        {step===2&&<ChooseEnds {...{bounds,answer,pass,missed}}/>}
      </>)}
    <SubReveal visible={step===blanks.length} className="c3-solution"><Text s={exercise[2]}/></SubReveal>
  </div>;
}

export function BoltExample({step}:{step:number}) {
  const [originalAt,setOriginalAt]=useState(-1);
  const stage=step===originalAt?0:step;
  const note=['每小格 0.1 毫米，從 12 往左找下限。','回到 12，再向右量相同的距離。','兩個界限找到了。端點該畫空心還是實心？','相差剛好 0.3 毫米也合格。'][stage];
  return <figure data-panel="example" className="interval-figure">
    <svg viewBox="0 0 440 219" role="img" aria-label={'直徑 12 ± 0.3 毫米。'+['','下限 11.7。','下限 11.7，上限 12.3。','[11.7,12.3]。'][stage]+note}>
      {center(32,'12 ± 0.3 毫米',ink,23)}
      {line(220,45,220,130,blue,2,true)}
      {line(25,130,415,130,ink)}
      {seq(11).map(i=><g key={i}>
        {line(40+36*i,121,40+36*i,139,grey,1.6)}
        {(i%5===0||(i===2&&stage>=1)||(i===8&&stage>=2))&&label(40+36*i,161,fmt(11.5+i/10),i===5?blue:grey,18)}
      </g>)}
      {[112,328].map((x,i)=>stage>i&&<g key={x}>
        <Measure from={220} to={x} y={96}/>
        {label((220+x)/2,83,i?'+0.3':'−0.3',gold,19)}
        {stage<3&&line(x,116,x,142,blue,4)}
      </g>)}
      {stage===3&&<Band left={112} right={328} y={130} includeLeft/>}
      {center(205,['下限和上限在哪裡？','12 − 0.3 = 11.7','下限 11.7　　上限 12.3','11.7 ≤ x ≤ 12.3'][stage],stage===3?teal:ink,21)}
    </svg>
    <figcaption><b>1-2.2 · 圖 3</b>　{note}</figcaption>
    <button type="button" className="c3-link" style={{visibility:step?'visible':'hidden'}} onClick={()=>setOriginalAt(stage?step:-1)}>
      {stage?'看原尺':'看已找到的界限'}
    </button>
  </figure>;
}

export function HalfOpen() {
  const [closed,setClosed]=useState(true);
  const [x,setX]=useState(7);
  const actual=x>7&&x<=11;
  const candidate=closed?Math.abs(x-9)<=2:Math.abs(x-9)<2;
  const condition='|x − 9| '+(closed?'≤':'<')+' 2';
  const verdict=(ok:boolean)=>ok?'接受':'排除';
  const result=actual===candidate?'兩種判斷相同，再試試端點。':actual?'漏掉了 '+x:'多收了 '+x;
  return <figure data-panel="transfer" className="interval-figure">
    <svg role="img" viewBox="0 0 440 290" aria-label={'x = '+x+'。儀器'+verdict(actual)+'。'+condition+' '+verdict(candidate)+'。'+result}
      {...track(6,12,setX)}>
      {line(40+(x-6)*60,48,40+(x-6)*60,200,blue,2,true)}
      {[actual,candidate].map((value,i)=><g key={i} transform={'translate(0 '+i*118+')'}>
        {label(24,31,i?condition:'儀器　(7, 11]',ink,20,'start')}
        {label(416,31,'x = '+x+'　'+verdict(value),value?teal:gold,19,'end')}
        <Axis min={6} max={12} y={78}/>
        <Band left={100} right={340} y={78} includeLeft={i?closed:false} includeRight={i?closed:true}/>
        <path d={'M'+(40+(x-6)*60)+' 65l-8 -13h16Z'} fill={blue}/>
      </g>)}
      {center(272,result,actual===candidate?grey:gold,21)}
    </svg>
    <figcaption><b>1-2.2 · 圖 4</b>　拖動藍色指標比較兩條數線。切換距離條件，再檢查兩端。</figcaption>
    <div className="interval-controls">
      <label aria-live="polite">測試值 {x}　·　{result}
        <input type="range" min={6} max={12} step={1} value={x} onChange={e=>setX(Number(e.target.value))}/>
      </label>
      <button type="button" className="c3-link" onClick={()=>{setClosed(!closed);setX(closed?11:7);}}>
        {closed?'改用不到 2，檢查 11':'改用最多 2，檢查 7'}
      </button>
    </div>
  </figure>;
}
