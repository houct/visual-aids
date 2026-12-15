import { plane, ink, blue, teal, gold, rose, grey, view, label, fmt, rad, type Panel, type Drawing } from './drawing';

type Frame = ReturnType<typeof plane>;

// Work in a frame centred at C. The normal points from C towards the positive offset.
// Keep both intersections in the same coordinate system as the projection H.
function section(g: Frame, r:number, distance:number, angle:number, show:boolean, chord=false, far=false) {
  const {line,disk,pt,normal,right}=g;
  const u=Math.cos(rad(angle)), w=Math.sin(rad(angle)), d=Math.abs(distance);
  const x=distance*u, y=distance*w, half=Math.sqrt(Math.max(0,r*r-d*d));
  const ax=x-w*half, ay=y+u*half, bx=x+w*half, by=y-u*half;
  const sign=distance<0?-1:1;
  return <>
    {disk(0,0,r,blue,'#e5e7fb66')}
    {normal(u,w,distance,gold)}
    {show && <>
      {line(0,0,x,y,teal,true)}
      {d>0.45 && right(x,y,angle+90,sign)}
      {d<r && <>
        {chord && <>{line(0,0,ax,ay,blue)}{line(0,0,bx,by,blue)}
          {line(ax,ay,bx,by,teal,false,4)}</>}
        {pt(ax,ay,chord?'A':'',teal,-14,16)}
        {pt(bx,by,chord?'B':'',teal,14,16)}
      </>}
      {d>0.01 && pt(x,y,d===r?'T':'H',d===r?rose:teal,14,18)}
      {far && <>{line(-r*u,-r*w,x,y,rose,true)}{pt(-r*u,-r*w,'遠',rose,-16,-8)}
        {d>r && <>{line(r*u,r*w,x,y,teal,false,5)}{pt(r*u,r*w,'近',teal,0,-16)}</>}</>}
    </>}
    {pt(0,0,'C',ink,-13,18)}
  </>;
}

function crossing(which:Panel,v:number,ready:boolean) {
  if(which==='example'){
    const g=plane(190,162,34);
    return view(<>{section(g,3,2,Math.atan2(4,3)*180/Math.PI,!!v)}
      {label(85,55,'r = 3',blue)}</>, v?'垂足 H 在圓內，兩側各有一個交點。':'先找圓心到斜線的垂距。');
  }
  if(which==='transfer'){
    const {grid,pt,normal}=plane(220,150,37);
    return view(<>{grid()}{normal(0,1,0,blue)}{!!v&&normal(1,0,0,gold)}
      {pt(0,0,'唯一的點',rose,51,-10)}</>,v?'兩條不同的直線都只交於原點。':'半徑為零，沒有一般的圓周。');
  }
  const g=plane(215,150,34), moving=which==='main';
  const d=moving?Math.abs(v):2;
  return view(<>{moving && <>{g.grid()}
      <rect x={g.X(v)-8} y="6" width="16" height="288" rx="2" fill="#727888" opacity=".22" />
      {g.line(v-0.14,4.2,v-0.14,-4.2,'white',true,1.6)}
    </>}{section(g,3,moving?v:2,moving?0:v,ready)}
    {label(67,32,'r = 3',blue)}</>,ready ? `d = ${fmt(d)}　·　${d<3?'相割，兩個交點':d===3?'相切，一個交點':'相離，沒有交點'}` : '道路穿過公園的圓心。');
}

function bridge(which:Panel,v:number,ready:boolean) {
  const ex=which==='example', final=which==='transfer';
  const r=ex?10:5, d=ex?6:which==='variant'?(v?-3:3):final?(v?0:3):v;
  const g=plane(220,150,ex?12:24);
  const half=Math.sqrt(r*r-d*d);
  const show=ex?!!v:ready;
  return view(<>
    {!ex && <>
      {g.disk(0,0,r,blue,'#c7edf6')}
      {half>0 && <g transform={`translate(220 ${g.Y(d)})`}>
        <rect x={-half*24} y="-7" width={half*48} height="14" rx="2" fill="#eaba71" stroke="#a66b37"/>
        {Array.from({length:2*Math.floor(half*3)+1},(_,i)=>
          <path key={i} d={`M${(i-Math.floor(half*3))*8} -7v14`} stroke="#965628" opacity=".65"/>)}
      </g>}
    </>}
    {section(g,r,d,90,show,true)}
    {show && d!==0 && label(193,150-d*(ex?6:12)+5,fmt(Math.abs(d)),teal)}
    {final && !v && g.line(-4,-3,4,-3,grey,true)}
    {label(55,36,'r = '+r,blue)}
    {show && half>0 && label(370,253,'半弦 '+fmt(half),teal)}
  </>,!show?'從池心向橋作垂線。':half===0?'兩端合成切點，沒有弦。'
    :`垂距 ${fmt(Math.abs(d))}　·　弦長 ${fmt(2*half)}${d===0?'（直徑）':''}`);
}

function contact(which:Panel,v:number,ready:boolean) {
  const {disk,line,normal,pt,right,X,Y}=plane(211,150,23);
  if(which==='transfer')return view(<>{disk(0,0,5)}{pt(0,0,'O',ink,-14,15)}
    {pt(3,3,'P',rose,-12,20)}{line(0,0,3,3,rose,true)}
    {!!v&&normal(3,3,25,gold)}{label(76,36,'r = 5',blue)}</>,
    v?'這條候選線經過 P 嗎？':'OP² = 18，P 在圓內。');
  const ex=which==='example', tilt=which==='variant';
  const a=ex?Math.atan2(4,3)*180/Math.PI:tilt?0:v;
  const n=tilt?v:a, u=Math.cos(rad(n)),w=Math.sin(rad(n)), x=5*Math.cos(rad(a)), y=5*Math.sin(rad(a));
  const d=x*u+y*w;
  return view(<>{disk(0,0,5)}{line(0,0,x,y,blue)}
    {!ex && <g transform={`translate(${X(x)} ${Y(y)}) rotate(${-90-n})`}>
      <rect x="-212" y="0" width="424" height="22" rx="3" fill="#f4cd78" fillOpacity=".45" stroke="#bf7829"/>
      {Array.from({length:37},(_,i)=>
        <path key={i} d={`M${(i-18)*11.5} 0v${i%2?5:10}`} stroke="#a96121" strokeWidth="1.4"/>)}
    </g>}
    {(!ex || v===1) && normal(u,w,d,gold)}
    {tilt && v!==0 && <>
      {line(0,0,d*u,d*w,teal,true)}{right(d*u,d*w,n+90)}
      {pt(d*u,d*w,'H',teal,-15,-9)}{pt(2*d*u-x,2*d*w-y,'',rose)}
    </>}
    {(!tilt||v===0)&&ready&&(!ex||v===1)&&right(x,y,a+90)}
    {pt(0,0,'C',ink,-16,18)}{pt(x,y,'T',gold,15,-10)}
    {ex && <>{line(0,0,3,0,grey,true)}{line(3,0,3,4,grey,true)}
      {label(250,172,'3')}{label(294,109,'4')}</>}
  </>,tilt ? `垂距約 ${fmt(d)}　·　${v===0?'相切':'偏轉後又多了一個交點'}`
    :ex?v?'切線的係數來自半徑的方向。':'從 C 到 T，向右 3、向上 4。'
    :`T 約在 (${fmt(x)}, ${fmt(y)})${ready && Math.abs(y)<1e-7?'　·　切線鉛直':''}`);
}

function rails(which:Panel,v:number,ready:boolean) {
  const vertical=which==='variant', ex=which==='example', final=which==='transfer';
  if(vertical){
    const g=plane(160,181,32);
    return view(<>{g.grid()}{g.disk(2,1,3)}{g.pt(2,1,'C',blue,-13,-8)}{g.normal(1,0,v,gold)}
      {g.line(2,1,v,1,teal,true)}</>,`圓心到直線的距離 ${fmt(Math.abs(v-2))}　·　半徑 3`);
  }
  const g=plane(220,150,41);
  const a=Math.atan2(4,3)*180/Math.PI;
  if(ex||final) return view(<>
    {(!final||!!v) && g.disk(0,0,2)}
    {g.pt(0,0,'C',ink,-16,14)}
    {(!ex||!!v) && <>{g.normal(3,4,10,gold)}{g.normal(3,4,-10,gold)}
      {label(88,251,final?'k = 7':'k = 1',gold)}{label(349,54,final?'k = 27':'k = 21',gold)}</>}
    {g.normal(3,4,0,grey,true)}
    {!!v && <>{g.line(-1.2,-1.6,1.2,1.6,teal)}{g.pt(-1.2,-1.6)}{g.pt(1.2,1.6)}</>}
  </>,final?v?'跨越整個直徑，間距為 4。':'中線和兩條切線平行。':v?'從中心向兩側各走 2。':'通過圓心的平行線上，k = 11。');
  return view(<>{section(g,2,v/5,a,ready)}
    {ready && v!==10 && g.normal(3,4,10,grey,true)}
    {label(82,40,'3x + 4y = '+fmt(v),gold)}</>,
    ready ? `垂距 ${fmt(Math.abs(v/5))}　·　${Math.abs(v)===10?'相切':Math.abs(v)>10?'相離':'相割'}` : '直尺保持固定的方向。');
}

function outside(which:Panel,v:number,ready:boolean) {
  const ex=which==='example', transfer=which==='transfer';
  const x=ex?13:which==='main'?v:3, y=which==='variant'?v:transfer?4:0;
  const r=ex?5:3, s=Math.hypot(x,y);
  const {disk,pt,line,right,normal}=plane(ex?121:163,y?186:150,ex?20:32);
  const t=Math.sqrt(Math.max(0,s*s-r*r));
  const build=ex||transfer?!!v:ready;
  return view(<>
    {disk(0,0,r)}
    {build && !transfer && disk(x/2,y/2,s/2,gold,'none',true)}
    {line(0,0,x,y,grey,true,1.8)}
    {transfer && normal(1,0,3,teal)}
    {s===r && build && normal(1,0,r,teal)}
    {s>r && build && [-1,1].map(sign=>{
      const a=(x*r*r-sign*y*r*t)/(s*s), b=(y*r*r+sign*x*r*t)/(s*s);
      return <g key={sign}>
        {line(0,0,a,b,blue)}{line(x,y,a,b,teal)}
        {right(a,b,Math.atan2(-b,-a)*180/Math.PI,sign)}
        {pt(a,b,sign>0?'T':'U',teal,sign>0?-13:13,sign>0?-8:15)}
      </g>;
    })}
    {pt(0,0,'O',ink,-14,18)}{pt(x,y,'P',rose,15,-9)}
  </>,!build?'畫出 OP，找出直角應在的位置。':s>r?`兩條切線段等長，約 ${fmt(t)}`:s===r?'P 在圓上，只有一條切線。':'P 在圓內，沒有切線。');
}

// On x² + y² = 25, PQ² = 89 − 16x. The extremal feasible points have x = c.
// Screen coordinates reverse the y-axis. The feasible arc runs counterclockwise via (−5, 0).
function shore(c:number) {
  const g=plane(166,150,23);
  const y=Math.sqrt(25-c*c);
  const name=y===0?'一處':'兩處';
  const left=c===-5;
  return view(<>
    {g.disk(0,0,5,grey,'#dceffc80',true)}
    {g.poly([[-8,-7],[c,-7],[c,7],[-8,7]],teal,0.08)}
    {g.normal(1,0,c,teal)}
    {c===5 ? g.disk(0,0,5,blue) : !left &&
      <path d={`M${g.X(c)} ${g.Y(y)} A115 115 0 ${c>0?1:0} 0 ${g.X(c)} ${g.Y(-y)}`}
        fill="none" stroke={blue} strokeWidth="4"/>}
    {g.pt(0,0,'O',ink,-12,20)}
    {(y===0?[0]:[y,-y]).map(h=><g key={h}>
      {g.line(8,0,c,h,gold)}
      {g.pt(c,h,`(${fmt(c)}, ${fmt(h)})`,teal, c>3?-46:45,h>0?-8:h<0?14:-15)}
    </g>)}
    {g.pt(8,0,'P',rose,13,16)}
    {label(361,32,'x ≤ '+fmt(c),teal,17)}
    {label(361,278,left?'只剩一點':c===5?'整圈可行':'藍弧可行',blue)}
  </>,`最近的取水口有${name}，最短距離的平方為 ${89-16*c}。`);
}

function distance(which:Panel,v:number,ready:boolean) {
  if(which==='example'){
    const g=plane(185,187,23);
    return view(<>{section(g,3,5,Math.atan2(4,3)*180/Math.PI,!!v,false,true)}
      {label(85,42,'r = 3',blue)}</>,v?'沿垂直方向，從 5 分別減 3 和加 3。':'先量圓心到直線的距離。');
  }
  const g=plane(166,150,23);
  if(which==='transfer') return shore(v);
  if(which==='variant')return view(<>{section(g,5,v,0,true,false,true)}</>,
    `最近 ${Math.max(v-5,0)}　·　最遠 ${v+5}${v<5?'　·　道路與湖岸相交':''}`);
  return view(<>{g.disk(0,0,5,v===0?teal:blue,'#dceffc80')}
    {ready && <>{g.line(-5,0,v,0,gold,true)}{g.line(v,0,5,0,teal,false,4)}
      {g.pt(-5,0,v?'遠':'',gold,-16,-8)}{g.pt(5,0,v?'近':'',teal,0,22)}</>}
    {g.pt(0,0,'O',ink,-12,19)}{g.pt(v,0,'P',rose,6,-12)}
  </>,ready ? v===0?'圓心到整圈都一樣遠。':`最近 ${fmt(Math.abs(v-5))}　·　最遠 ${fmt(v+5)}`:'P 在圓外，離圓心 8。');
}

export function relationArt(id:string, panel:Panel, v:number, ready:boolean): Drawing {
  return [crossing,bridge,contact,rails,outside,distance][Number(id)-1](panel,v,ready);
}
