import { blue, gold, grey, ink, label, rose, teal, fmt, view } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from './visuals';

const scale = (i:number, n=10) => 40+360*i/n;
function ruler(n:number, tick:(i:number)=>string) {
  return <g>
    {line(28,163,412,163,ink)}
    {seq(n+1).map(i=><g key={i}>
      {line(scale(i,n),153,scale(i,n),174,ink,1.5)}
      {label(scale(i,n),197,tick(i),grey,14)}
    </g>)}
  </g>;
}

export function landingDiagram(solved:boolean) {
  const end=scale(7);
  const result=solved?'−2.3':'？';
  return view(<>
    {center(30,'從 −3 往右走 7 格',ink,21)}
    {line(scale(0),78,end,78,blue,3)}
    <path d={'M'+(end-12)+' 70 l12 8 -12 8'} fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round"/>
    {seq(7).map(i=><g key={i}>
      {label(scale(i+.5),117,String(i+1),blue,21)}
      <path d={'M'+scale(i)+' 159 q18 -54 36 0'} fill="none" stroke={blue} strokeWidth="3"/>
    </g>)}
    {line(24,166,416,166,ink,3)}
    {seq(11).map(i=><g key={i}>{line(scale(i),157,scale(i),177,ink,2)}</g>)}
    {dot(scale(0),166,gold)}{dot(end,166,solved?teal:blue)}
    {label(scale(0),208,'−3',gold,25)}
    {label(scale(2),208,'−2.8',grey,21)}
    {label(scale(5),208,'−2.5',grey,21)}
    {label(end,208,result,solved?teal:blue,25)}
    {label(scale(10),208,'−2',ink,25)}
    {center(269,'−3 + 7 × 0.1 = '+result,solved?teal:ink,24)}
  </>,solved?'往右走 0.7，停在 −2.3。':'每條弧線跨一格。');
}

function division(q:number,n:number,show:boolean) {
  let r=1;
  const digits:number[]=[], remainders=[1];
  for(let i=0;i<n && r!==0;i++){
    digits.push(Math.floor(10*r/q));
    r=10*r%q;
    remainders.push(r);
  }
  const k=digits.length;
  const end=remainders.findIndex((value,i)=>remainders.indexOf(value)<i);
  const repeated=end>0, first=remainders.indexOf(remainders[end]);
  const X=(i:number)=>78+i*35;
  return stage('1 ÷ '+q, <>
    {label(16,89,'商',blue,16,'start')}
    {label(16,148,'餘數',ink,15,'start')}
    {line(58,107,414,107,'#c1c6d6')}
    {label(X(0),89,'0.',grey,20)}
    {seq(k+1).map(i=><g key={i}>
      {i>0 && label(X(i),89,String(digits[i-1]),blue,21)}
      {repeated && (i===first||i===end) && box(X(i)-14,119,28,42,teal,.1,6)}
      {label(X(i),147,String(remainders[i]),remainders[end]===remainders[i]?teal:ink,19)}
    </g>)}
    {repeated && line(X(first+1)-10,61,X(end)+10,61,blue,3)}
    {center(220,`${remainders[k-1]} × 10 = ${q} × ${digits[k-1]} + ${r}`,gold,20)}
  </>,r===0?'餘數為零，除法結束':repeated?'相同餘數再現，後續步驟相同':'下一步，把餘數乘 10',
  `商寫到 0.${digits.join('')}，餘數 ${r}。`,show);
}

function trail(v:number, zoom:boolean, show:boolean) {
  const tick=(i:number)=>((zoom?-170+i:-200+10*i)/100).toFixed(zoom?2:1).replace('-','−');
  const x=scale(v);
  const position=tick(v);
  const equation=`${tick(0)} + ${v} × ${zoom?'0.01':'0.1'} = ${position}`;
  if(zoom) {
    const start=scale(3), end=scale(4);
    const metres=v*10;
    return stage('放大圖 1 的一格（100 公尺）',<>
      <path d={`M${start} 69 H${end} L400 163 H40 Z`} fill="#047857" fillOpacity=".08"/>
      {line(start,69,40,163,teal,1.5,true)}{line(end,69,400,163,teal,1.5,true)}
      {line(40,69,400,69,grey,1.6)}
      {seq(11).map(i=><g key={i}>{line(scale(i),63,scale(i),75,grey,1.4)}</g>)}
      {line(start,69,end,69,teal,5)}
      {[0,3,4,10].map(i=><g key={i}>
        {label(scale(i),58,((i-20)/10).toFixed(1).replace('-','−'),i===3?gold:i===4?teal:grey,14)}
      </g>)}
      {dot(start,69,gold)}
      {label(185,119,'分成 10 小格',teal,16)}
      {ruler(10,i=>i%2===0?tick(i):'')}
      {line(40,163,x,163,blue,4)}
      {dot(40,163,gold)}{dot(x,163,blue)}
      {center(234,`從 −1.70 出發，往東走了 ${metres} 公尺`,blue,16)}
    </>,equation,`你在 ${position} 公里處，離山屋還有 ${1700-metres} 公尺。`);
  }

  const signposts=[3,6];
  const marker=Math.min(381,Math.max(59,x));
  const sign=signposts.includes(v)?`，到達 ${position} 公里的路牌`:'';
  const description=`你在 ${position} 公里處${sign}。兩塊路牌分別在 −1.7 和 −1.4 公里處，山屋在東邊的原點。`;
  const scene=stage('步道位置（公里）',<>
    {label(20,30,'← 西',grey,15,'start')}{label(420,30,'往東回山屋 →',teal,15,'end')}
    <g strokeLinejoin="round">
      <path d="M30 153L96 108L128 127L219 77L274 109L299 94L410 153Z" fill="#dce8e6"/>
      <path d="M186 96L219 77L249 95L230 92L222 101L210 91Z" fill="#fffefb"/>
      <path d="M28 155Q98 107 191 137T338 130L410 155Z" fill="#bed9cc"/>
      {[65,88,317,336,365,383].map((u,i)=><path key={u} transform={`translate(${u} 154) scale(${i%2 ? .7 : 1})`}
        fill={teal} opacity=".7" d="M0 -44L-10 -23H-5L-15 -6H-2V0H2V-6H15L5 -23H10Z"/>)}
    </g>
    {ruler(10,tick)}
    {line(x,81,x,163,blue,1.6,true)}
    {signposts.map(i=><g key={i} transform={`translate(${scale(i)} 0)`}>
      {line(0,120,0,163,gold,3)}
      <path d="M-34 103H26L38 117L26 131H-34Z" fill="#fff8eb" stroke={gold} strokeWidth="1.8"/>
      {label(0,123,tick(i),gold,16)}
      <circle cx="0" cy="163" r={v===i?10:6} fill="#fff8eb" stroke={gold} strokeWidth="2.5"/>
    </g>)}
    {v>0 && line(40,163,x,163,blue,3)}
    <rect x={marker-51} y="45" width="102" height="30" rx="15" fill={blue}/>
    <path d={`M${x-6} 73 h12 l-6 8 Z`} fill={blue}/>
    <text x={marker} y="66" fill="white" fontWeight="700" fontSize="16" textAnchor="middle">你在 {position}</text>
    {dot(x,163,blue)}
    {center(234,`離山屋還有 ${2000-100*v} 公尺`,blue,16)}
  </>,equation,`從起點往東走了 ${100*v} 公尺${sign}。`,show);
  return show?scene:{...scene,read:description};
}

export function numberArt(code:string,v:number,alt:boolean,show:boolean) {
  switch(code){
    case '1-1.1': return trail(v,alt,show);
    case '1-1.2': return division(alt?v:7,alt?9:v,show);
    case '1-1.3': {
      if(alt){
        const m=10**v, lo=Math.floor(Math.SQRT2*m)/m, hi=lo+1/m;
        const x=scale((Math.SQRT2-lo)*m,1);
        return stage('將這一小段放大到整把尺',<>
          {ruler(10,()=> '')}
          {line(40,163,400,163,teal,4)}{dot(x,163)}
          {label(x,120,'√2',blue,20)}
          {label(24,210,lo.toFixed(v),ink,16,'start')}{label(416,210,hi.toFixed(v),ink,16,'end')}
        </>,'這一段長 '+(1/m).toFixed(v),lo.toFixed(v)+' < √2 < '+hi.toFixed(v));
      }
      const a=v/100,size=a*110;
      return stage('斜邊移到正方形，對照面積 2',<>
        {box(38,84,110,110,blue)}
        {line(38,194,148,84,blue,3)}{label(93,217,'1')}{label(24,144,'1')}
        {label(77,129,'√2',blue,18)}
        {box(230,224-size,size,size,teal,.17)}
        <rect x="230" y={224-110*Math.SQRT2} width={110*Math.SQRT2} height={110*Math.SQRT2} fill="none" stroke={gold} strokeDasharray="5 3" strokeWidth="2.6"/>
        {label(310,149,a.toFixed(2)+'²',teal,22)}
        {label(310,247,'虛線為目標',gold,14)}
      </>,`${a.toFixed(2)}² = ${(a*a).toFixed(4)}`,a*a<2?'面積還不到 2。':'面積超過 2。',show);
    }
    case '1-2.1': {
      const x=scale(v+3);
      return stage(alt?'離車站 '+v+' 公里的所有位置':'車站在 2，列車往哪邊走？',<>
        {ruler(10,i=>fmt(i-3))}
        {line(220,84,220,154,grey,2,true)}
        {center(70,'車站',blue)}
        {line(alt?220-v*36:220,163,alt?220+v*36:x,163,gold,5)}
        {dot(220,163)}
        {alt?<>{dot(220-v*36,163,gold)}{dot(220+v*36,163,gold)}</>:<>
          {dot(x,163,gold)}{label(x,132,'列車',gold)}
        </>}
      </>,alt?`|x − 2| = ${v}`:`|${fmt(v)} − 2| = ${Math.abs(v-2)}`,
        alt?(v?`兩點為 ${2-v} 和 ${2+v}。`:'兩點重合在車站。'):`位置 ${v}，距離 ${Math.abs(v-2)} 公里。`,show);
    }
    case '1-2.2': {
      const outer=alt && v>=2, closed=!alt||v===3;
      const spec=alt?['','<','>','≥'][v]:'≤';
      return stage('|x − 20| '+spec+' 2',<>
        {ruler(10,i=>String(15+i))}
        {outer?<>{line(22,163,148,163,teal,5)}{line(292,163,418,163,teal,5)}
          <path d="M33 154l-12 9 12 9 M407 154l12 9 -12 9" stroke={teal} strokeWidth="3" fill="none"/></>:line(148,163,292,163,teal,5)}
        {dot(148,163,teal,!closed)}{dot(292,163,teal,!closed)}
        {alt?center(98,closed?'實心包含端點':'空心不含端點',gold):<>
          {line(scale(v-15),91,scale(v-15),150,blue,2,true)}
          {label(scale(v-15),81,fmt(v),blue,20)}
          {dot(scale(v-15),100)}
        </>}
      </>,alt?(outer?'兩側延伸':'中間這一段'):`偏差大小　${Math.abs(v-20)} 公分`,
        alt?'距離 '+spec+' 2':Math.abs(v-20)<=2?'符合規格。':'超出容許範圍。',show);
    }
    default: {
      const i=alt?4-v:v, p=3*i-2;
      return stage(alt?'從 B 往左走':'從 A 往右走',<>
        {ruler(4,j=>fmt(j*3-2))}
        {seq(4).map(j=><g key={j}>
          {box(scale(j,4),99,90,32,(alt?j>=i:j<i)?gold:grey,(alt?j>=i:j<i) ? .45 : .07)}
          {label(scale(j,4)+45,121,'3')}
        </g>)}
        {label(40,221,'A',blue)}{label(400,221,'B',blue)}
        {dot(scale(i,4),163,rose)}{label(scale(i,4),82,'P',rose,20)}
      </>,`${alt?'10 −':'−2 +'} ${v} × 3 = ${fmt(p)}`,`已走 ${v*3}，還剩 ${12-v*3}，P 在 ${p}。`,show);
    }
  }
}
