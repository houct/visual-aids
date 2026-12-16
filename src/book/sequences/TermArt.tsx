import { blue, fmt, gold, grey, ink, label, teal, view } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from '../foundations/visuals';

const jade = '#148575', amber = '#d57926', violet = '#6257bf';
function tile(size:number, fill:string) {
  const w=size-3, r=size/7;
  return <>
    <rect y="3" width={w} height={w} rx={r} fill="#372e49"/>
    <rect width={w} height={w} rx={r} fill={fill}/>
    <path d={`M4 3 H${w-4}`} stroke="white" strokeWidth="1.6" opacity=".46" strokeLinecap="round"/>
    <circle cx={w/2} cy={w/2+1} r={w*.21} fill="#151428" opacity=".24"/>
    <circle cx={w/2} cy={w/2-1} r={w*.21} fill="white" opacity=".28"/>
  </>;
}

export function blocks(n:number, gap=0, split=false) {
  const size=split?29:Math.min(54,190/n);
  const edge=n*size;
  return <g transform={`translate(${221-edge/2-gap/2} ${143-edge/2-gap/2})`}>
    {seq(n*n).map(i=>{
      const x=i%n, y=Math.floor(i/n), bottom=y===n-1, right=x===n-1;
      const fill=bottom?amber:right?(split?jade:amber):violet;
      return <g key={i} className="c3-piece" style={{transform:`translate(${x*size+(right&&!bottom?gap:0)}px,${y*size+(bottom?gap:0)}px)`}}>
        {tile(size,fill)}
      </g>;
    })}
    {split && <>
      {label(edge+gap+34,edge/2-8,'5 塊',teal,17)}
      {label(-35,edge+gap-size/2+5,'6 塊',gold,17)}
    </>}
  </g>;
}

function rings(v:number, alt:boolean, show:boolean) {
  if(alt) return stage('把右下角留給下排',blocks(6,v*6,true),'橫排 6 塊　＋　直排 5 塊','下排含轉角，右排少一塊。');
  return view(<>
    {center(27,`第 ${v} 圈`,ink,19)}
    {blocks(v)}
    {show ? <>
      {label(133,276,`新加 ${2*v-1} 塊`,gold,18)}
      {line(220,260,220,280,'#d7d3ca',1)}
      {label(307,276,`共 ${v*v} 塊`,blue,18)}
    </> : center(276,'下一圈要再拿幾塊？',gold,17)}
  </>,show?`第 ${v} 圈加 ${2*v-1} 塊，鋪成 ${v} × ${v}。`:'三乘三的正方形，右排和下排是新加的積木。');
}

// Each column is one term. Only the integer positions are defined.
function discrete(values:number[], title:string, note:string) {
  const lo=Math.min(0,...values), hi=Math.max(0,...values);
  const y=(a:number)=>198-(a-lo)*119/(hi-lo);
  return stage(title,<>
    {line(37,y(0),410,y(0),grey,1.5)}
    {label(21,y(0)+5,'0',grey)}
    {values.map((a,i)=>{
      const x=66+i*78,c=a<0?gold:blue;
      return <g key={i}>
        {line(x,y(0),x,y(a),c,3)}
        {dot(x,y(a),c)}{label(x,y(a)+(a<0?23:-13),fmt(a),c,17)}
        {label(x,251,`第 ${i+1} 項`,grey,14)}
      </g>;
    })}
  </>,note,values.map(fmt).join('，'));
}

function seats(v:number,alt:boolean,show:boolean) {
  if(alt)return discrete(seq(5).map(i=>8+i*v),'從 8 出發，每次走一樣多',`每走一步，變化量為 ${fmt(v)}`);
  return stage('從舞臺往後看',<>
    {line(113,47,327,47,grey,3)}
    {seq(v).map(i=>{
      const n=8+3*i,y=71+i*26;
      return <g key={i}>
        {label(32,y+4,`第${i+1}排`,grey,14)}
        {seq(n).map(j=><rect key={j} x={62+j*12.1} y={y-6} width="9" height="12" rx="3" fill={i&&j>=n-3?amber:violet}/>)}
        {label(404,y+5,String(n),ink,16)}
      </g>;
    })}
  </>,`8 ＋ ${v-1} × 3 ＝ ${8+3*(v-1)}`,`${v} 排之間有 ${v-1} 個間隔。`,show);
}

function folds(v:number,alt:boolean,show:boolean) {
  if(alt)return discrete(seq(5).map(i=>i?v**i:1),'從 1 出發，每次乘同一個數',`每步倍率　${fmt(v)}`);
  const n=2**(v-1),h=Math.min(18,148/n);
  return stage(`對摺 ${v-1} 次`,<>
    {seq(n).map(i=><rect key={i} x="99" y={220-(i+1)*h} width="242" height={h-1} rx={(h-1)/2} fill={i<n/2?violet:jade}/>)}
    {line(73,224,367,224,grey,1)}
    {label(220,249,`第 ${v} 項`,grey)}
  </>,`共 ${n} 層`,`對摺 ${v-1} 次，紙疊有 ${n} 層。`,show);
}

function middle(v:number,alt:boolean,show:boolean) {
  if(!alt) return stage('每天收集的印章',<>
    {label(140,58,'小安　每天多 2 枚',blue)}
    {label(304,58,'小晴　每天翻倍',teal)}
    {seq(v).map(i=>{
      const y=85+i*37;
      return <g key={i}>
        {label(44,y+5,`第 ${i+1} 天`,grey,14)}
        {[2+2*i,2**(i+1)].map((n,j)=><g key={j}>
          {seq(n).map(k=><circle key={k} cx={89+156*j+8*(k%16)} cy={y-4+9*Math.floor(k/16)} r="3.5" fill={j?jade:violet}/>)}
          {label(219+169*j,y+5,String(n),j?teal:blue,16)}
        </g>)}
      </g>;
    })}
  </>,`第 ${v} 天相差 ${2**v-2*v} 枚`,`小安 ${2*v} 枚，小晴 ${2**v} 枚。`,show);
  return stage('兩端固定，中間可以換',<>
    {[2,v,8].map((n,i)=><g key={i}>
      {box(39+i*145,112,72,52,i===1?gold:blue,.09,10)}
      {label(75+i*145,146,fmt(n),i===1?gold:blue,24)}
    </g>)}
    {[v-2,8-v].map((d,i)=>{
      const x=147+i*145;
      return <g key={i}>
        <path d={`M${x-51} 108 q51 -45 102 0 m-10 -1 l10 1 -3 -9`} stroke={blue} fill="none" strokeWidth="2"/>
        {label(x,73,'差 '+fmt(d),blue,17)}
        {label(x,202,'比 '+(i?(v?'8 ÷ ('+fmt(v)+')':'無法相除'):fmt(v/2)),teal,16)}
      </g>;
    })}
  </>,v===5?'兩段差都是 3':Math.abs(v)===4?`兩段比都是 ${fmt(v/2)}`:'比較左右兩段',`中項 ${fmt(v)}，兩段差為 ${fmt(v-2)}、${fmt(8-v)}。`);
}

export const termArt = [rings,seats,folds,middle];
