import { plane, ink, blue, teal, gold, rose, grey, view, label, fmt, rad, type Panel, type Drawing } from './drawing';

function trace(which: Panel, v: number, ready: boolean) {
  if (which==='example') {
    const {grid,pt,line,disk,right}=plane(240,174,22);
    return view(<>{grid(2)}{pt(-2,1,'C',blue,-14,-8)}{pt(1,5,'A',teal,15,-3)}
      {!!v && <>{disk(-2,1,5)}{line(-2,1,1,1,gold,true)}{line(1,1,1,5,gold,true)}
        {line(-2,1,1,5,teal)}{right(1,1,90)}{label(207,173,'3',gold)}{label(277,114,'4',gold)}</>}</>,
      v?'斜邊 CA 就是半徑。':'先找橫、縱座標的差。');
  }
  const {grid,disk,line,pt,X,Y} = plane(176,119,32);
  const a=rad(v), x=1+3*Math.cos(a), y=-1+3*Math.sin(a);
  if(which==='transfer') return view(<>{grid()}{disk(1,-1,3,blue,v?'#d5eee6':'none')}
    {pt(1,-1,'C',ink,-14,1)}{pt(4,-1,'P',teal,16,-6)}{line(1,-1,4,-1,teal,true)}</>,
    v?'含內部和邊界，中心也在範圍內。':'只有圓周，中心不在集合內。');
  if(which==='variant') return view(<>{grid()}{disk(1,-1,3)}{line(1,-1,1+v,-1,teal)}
    {pt(1,-1,'C',ink,-14,17)}{pt(1+v,-1,'P',gold,8,-11)}</>,
    `CP² = ${v*v}　·　${v===3?'圓上':v>3?'圓外':'圓內'}`);
  return view(<>{grid()}
    {v>=360 ? disk(1,-1,3) : v>0 && <path d={`M${X(4)} ${Y(-1)} A96 96 0 ${v>180?1:0} 0 ${X(x)} ${Y(y)}`}
      stroke={blue} strokeWidth="3.6" strokeLinecap="round" fill="none"/>}
    {line(1,-1,x,y,teal,true)}{pt(1,-1,'C',ink,-14,21)}
    <g transform={`translate(${X(x)} ${Y(y)}) rotate(34)`}>
      <path d="M0 0 L-5 -12 V-39 H5 V-12Z" fill="#f8ca65" stroke="#844f18" strokeWidth="1.5"/>
      <path d="M0 0 L-2 -5 H2Z" fill={ink}/><path d="M-5 -34 H5" stroke="#f6efe3" strokeWidth="4"/>
    </g>{label(X(x)-14,Y(y)-5,'P',gold)}
    {label(352,39,'繩長 3',teal)}
  </>,ready ? `P 約在 (${fmt(x)}, ${fmt(y)})，CP = 3` : '以 C 為固定端，P 是筆尖。');
}

// Two congruent strips of area 3x. Rotate the second one around the cut corner.
function puzzle(v:number) {
  return view(<g>
    <rect x="75" y="105" width="130" height="130" rx="3" fill="#e3e2fa" stroke={blue} strokeWidth="2"/>
    {label(140,177,'x²',blue,24)}
    <rect x="205" y="105" width="58" height="130" fill="#fae4b7" stroke={gold} strokeWidth="2"/>
    {label(234,177,'3x',gold,17)}
    <g className="c3-piece" style={{transform: v ? 'translate(75px,105px) rotate(-90deg)' : 'translate(263px,105px)'}}>
      <rect width="58" height="130" fill="#fae4b7" stroke={gold} strokeWidth="2"/>
      {label(29,72,'3x',gold,17)}
    </g>
    {!!v && <><rect x="205" y="47" width="58" height="58" fill={v===2?'#b6e4d5':'none'} stroke={teal} strokeWidth="2" strokeDasharray={v===2?'':'5 4'}/>
      {label(234,82,v===2?'9':'?',teal,20)}{label(234,35,'3',teal)}{label(277,81,'3',teal)}</>}
    {label(140,257,'x',ink)}{label(v?234:263,257,v?'3':'6',gold)}{label(59,173,'x')}
    {v===2 && label(344,164,'(x + 3)²',teal,19)}
  </g>,['把 6x 分成兩片 3x。','轉動一片，空出一個小正方形。','補進 3 × 3，邊長變成 x + 3。'][v]);
}

function completeSquare(which:Panel,v:number,ready:boolean) {
  if(which==='variant') return puzzle(v);
  if(which==='transfer') return view(<>
    <path d="M48 184H393l-10 -6m10 6 -10 6" stroke={grey} fill="none" strokeWidth="2"/>
    <path d="M200 184H383" stroke={teal} strokeWidth="6"/>
    {label(290,146,'平方和可取的範圍',teal)}
    <circle cx="200" cy="184" r="6" fill={teal}/>{label(200,210,'0')}
    <circle cx={v?115:200} cy="184" r="9" fill="none" stroke={rose} strokeWidth="3"/>
    {label(v?115:200,105,v?'−1':'最小值 0',rose,20)}
    <path d={v?'M115 116V165':'M200 116V165'} stroke={rose} strokeDasharray="4 4" />
  </>,v?'−1 在平方和能到達的範圍外。':'把兩個平方同時降到 0。');
  if(which==='example') return view(<>
    {label(220,52,'移項後，兩邊要補一樣的量',ink,18)}
    <g>
      {[-4,9,4].map((n,i)=><g key={i}><rect x={48+i*118} y="91" width="94" height="62" rx="7" fill={['#ebe8de','#e4e4ff','#ffedc7'][i]}/>
        {label(95+118*i,130,i && !v?'?':(i?'+':'')+fmt(n),[ink,blue,gold][i],23)}
        {label(95+118*i,182,['原常數移項','補 x 的角','補 y 的角'][i],grey,14)}</g>)}
    </g>
    {!!v && label(220,246,'−4 + 9 + 4 = 9',teal,22)}
  </>,v?'右邊的 9 是半徑平方。':'先把等式右邊的帳算清楚。');
  const {grid,disk,X,Y,pt}=plane(160,120,34);
  const q=5-v;
  return view(<>{grid(2)}
    {q>0 && disk(2,-1,Math.sqrt(q))}
    <path d={`M${X(2)-9} ${Y(-1)}h18m-9 -9v18`} stroke={grey} strokeWidth="1.7"/>
    {Math.abs(q)<1e-6 && pt(2,-1,'唯一的點',teal,0,-18)}
    {ready && label(327,40,q>0?'圓周':q<0?'沒有實數點':'單點',q<0?rose:teal)}
  </>,ready?`5 − F = ${fmt(q)}　·　${q<0?'平方和不能為負':q===0?'兩個平方同時為零':'半徑約 '+fmt(Math.sqrt(q))}`:'先看固定的十字與圓周。');
}

function diameter(which:Panel,v:number,ready:boolean) {
  if(which==='variant'){
    const area=9+v*v;
    return view(<>
      {label(222,35,'用面積檢查畢氏關係',ink,18)}
      {[area,area,36].map((n,i)=>{
        const w=17*Math.sqrt(n), x=[80,210,354][i];
        return <g key={i}><rect x={x-w/2} y={200-w} width={w} height={w} stroke={[blue,gold,teal][i]} strokeWidth="2"
          fill={['#e6e3fc','#f9e7c5','#d2f1e3'][i]}/>
          {label(x,205-w/2,String(n),ink,18)}{label(x,225,['PA²','PB²','AB²'][i])}</g>;
      })}
      {label(145,167,'+',grey,20)}{label(281,167,area===18?'=':area<18?'<':'>',teal,20)}
      {label(220,275,'每個小正方形的面積 = 3² + '+v+'²',ink)}
    </>,`高度 ${v}　·　平方和 ${2*area}　·　AB² = 36`);
  }
  if(which==='example'){
    const {grid,line,pt,disk}=plane(176,217,27);
    return view(<>{grid(2)}{!!v && disk(1,3,Math.sqrt(13))}
      {line(-2,1,4,5,teal)}{pt(-2,1,'A',ink,-12,-10)}{pt(4,5,'B',ink,13,-8)}
      {!!v && pt(1,3,'M',gold,12,20)}</>,v?'直徑的中點就是圓心。':'先連接兩端點。');
  }
  const {disk,line,pt,right,X,Y}=plane(220,150,38);
  if(which==='transfer') return view(<>{disk(0,0,3)}{line(-3,0,3,0,grey,true)}
    {[-3,3].map(x=><g key={x}><circle cx={X(x)} cy={Y(0)} r="7" stroke={rose} strokeWidth="3" fill={v?'#fffefb':rose}/>
      {label(X(x)+Math.sign(x)*21,155,x<0?'A':'B',rose)}</g>)}
    {!!v && <>{line(-3,0,0,-3,gold)}{line(3,0,0,-3,gold)}{right(0,-3,45)}{pt(0,-3,'P',teal,18,10)}</>}
  </>,v?'空心端點不取，上下兩段弧都保留。':'直徑式的解包含兩端點。');
  const a=rad(v), x=3*Math.cos(a),y=3*Math.sin(a),end=v===0||v===180;
  return view(<>{disk(0,0,3,teal)}{line(-3,0,3,0,grey)}
    {line(-3,0,x,y,blue)}{line(3,0,x,y,gold)}
    {ready&&!end&&right(x,y,v/2+180)}
    {pt(-3,0,'A',blue,-18,4)}{pt(3,0,'B',gold,18,4)}
    {pt(x,y,'P',ink,0,-12)}
    {ready && !end && label(220,218,`${fmt(18+18*Math.cos(a))} + ${fmt(18-18*Math.cos(a))} = 36`,teal,17)}
  </>,end?'P 和端點重合，夾角沒有定義。':ready?'∠APB = 90°　·　PA² + PB² = AB²':'A、B 是固定的兩端點。');
}

function circum(which:Panel,v:number,ready:boolean) {
  if(which==='example'){
    const {grid,pt,disk,normal,line}=plane(146,243,30);
    return view(<>{grid(2)}{line(0,0,4,0,grey)}{line(4,0,4,6,grey)}
      {!!v && <>{disk(2,3,Math.sqrt(13))}{normal(1,0,2,gold,true)}{normal(0,1,3,teal,true)}{pt(2,3,'C',ink,-14,-9)}</>}
      {pt(0,0)}{pt(4,0)}{pt(4,6)}</>,v?'中垂線給出 x = 2、y = 3。':'先看兩條互相垂直的邊。');
  }
  const variant=which==='variant', final=which==='transfer';
  const {grid,line,pt,disk,normal}=variant?plane(175,150,15):plane(136,211,21);
  const y=variant ? (v===0?0:(v*v-9)/(2*v)) : final ? v*3 : v;
  const valid=!variant||v!==0;
  return view(<>{grid(variant?4:2)}
    {valid && disk(3,y,Math.hypot(3,y),blue)}
    {variant ? <>{normal(3,v,(9+v*v)/2,gold,true)}{normal(3,-v,(27-v*v)/2,teal,true)}</> : normal(1,0,3,gold,true)}
    {valid && <>{line(0,0,3,y,blue,true)}{line(6,0,3,y,blue,true)}
      {!final && line(variant?3:0,variant?v:4,3,y,teal)}
      {pt(3,y,'C',blue,16,-10)}</>}
    {pt(0,0,'A',ink,-16,-8)}{pt(6,0,'B',ink,17,-8)}
    {!final && pt(variant?3:0,variant?v:4,'D',teal,-14,-8)}
  </>,variant?valid?`圓心約為 (3, ${fmt(y)})`:'兩條中垂線平行，找不到圓心。'
    :final?`圓心 (3, ${y})　·　都能通過 A 和 B`:ready?`CA² = CB² = ${fmt(9+y*y)}　·　CD² = ${fmt(9+(4-y)**2)}`:'A、B 等距，D 還要另查。');
}

export function circleArt(id: string, panel:Panel, v:number, ready:boolean): Drawing {
  return [trace,completeSquare,diameter,circum][Number(id)-1](panel,v,ready);
}
