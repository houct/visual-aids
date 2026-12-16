import { blue, fmt, gold, grey, ink, label, rad, teal } from '../chapter3/drawing';
import { center, dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

const tau=2*Math.PI;
const polar=(r:number,t:number):[number,number]=>[r*Math.cos(t),-r*Math.sin(t)];
function arc(r:number,t:number,c=teal,w=4){
  const points=seq(101).map(i=>polar(r,t*i/100).join(',')).join(' ');
  return <polyline points={points} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none"/>;
}
function wedge(r:number,t:number,inner=0){
  const points=seq(61).map(i=>polar(r,t*i/60)).concat(seq(61).map(i=>polar(inner,t*(1-i/60))));
  return <polygon points={points.map(p=>p.join(',')).join(' ')} fill={teal} opacity=".14"/>;
}
function dial(r:number,t:number,door=false){
  const [x,y]=polar(r,t);
  return <>
    {!door&&<circle r={r} stroke="#c9c6ba" strokeWidth="1.7" fill="#f6f3eb"/>}
    {wedge(r,t)}
    {line(0,0,door?99:r,0,grey,2,true)}
    {line(0,0,...polar(door?99:r,t),blue,door?7:2.5)}
    {arc(r,t)}{dot(x,y,gold)}{dot(0,0,ink)}
  </>;
}

function compare(door:boolean):Illustration {
  return (v,alt,show)=>{
    const base=door?60:alt?6:3;
    const radius=!show?(door?90:6):alt?(door?90:6*v):v;
    const length=alt?(door?v:radius):door?v:6;
    const theta=length/radius;
    const k=door ? .95:alt?3.5:9;
    return stage(door?'從上方看門把的路徑':'兩個轉盤上的弧',<>
      {[base,radius].map((r,i)=>{
        const t=i?theta:door||alt?1:2, x=i?320:116, size=r*k;
        return <g key={i}>
          <g transform={`translate(${door?x-52:x} ${door?156:134})`}>
            {dial(size,show?t:0,door)}
            {show&&seq(Math.floor(t)).map(j=><g key={j}>{arcTick(size,j+1)}</g>)}
          </g>
          {label(x,235,`${alt&&!door?(i?'放大後':'原來'):(i?'乙':'甲')}　半徑 ${r}`,blue,16)}
          {show&&label(x,258,`弧長 ${fmt(i?length:door?60:6)}`,teal,16)}
        </g>;
      })}
    </>,'',`${alt&&!door?'放大後':'乙'}的弧長約為半徑的 ${fmt(theta)} 倍。`,show);
  };
}
function arcTick(r:number,t:number){
  const [x,y]=polar(r-5,t),[u,v]=polar(r+5,t);
  return line(x,y,u,v,gold,2);
}

const degrees:Illustration=(v,alt,show)=>{
  const t=rad(v);
  return stage(alt?'順時針為負，逆時針為正':'弧長是半徑的幾倍？',<>
    <g transform="translate(220 127)">
      {dial(alt?75:55,t)}
      {alt&&Math.abs(v)>=360&&arc(65,Math.sign(v)*tau,gold,2)}
    </g>
    {alt?center(235,`${v}°　／　${Math.trunc(v/360)} 整圈，餘 ${v%360}°`,blue,16):<>
      {line(46,222,394,222,grey,1)}
      {line(46,217,46+55*t,217,teal,5)}
      {seq(7).map(i=><g key={i}>{line(46+55*i,217,46+55*i,228,grey,1.4)}
        {label(46+55*i,246,String(i),grey,14)}</g>)}
    </>}
  </>,`${v}° ≈ ${fmt(t)} 弧度`,`轉過 ${v}°，約 ${fmt(t)} 個半徑長。`,show);
};
const sector:Illustration=(v,alt,show)=>{
  const r=alt?4:v,d=alt?v:90,t=rad(d);
  return stage(`半徑 ${r}　／　開角 ${d}°`,<>
    <g transform="translate(220 146)">
      {dial(12*r,t)}
      {!alt&&<circle r="24" stroke={gold} strokeDasharray="4 3" strokeWidth="2" fill="none"/>}
    </g>
  </>,`弧長 ≈ ${fmt(r*t)}　面積 ≈ ${fmt(r*r*t/2)}`,`扇形占整圓的 ${d}/360。`,show);
};
const clock:Illustration=(v,alt,show)=>{
  const ticks=alt?v:12,n=alt?3:v,t=tau*n/ticks;
  return stage(`整圈 ${ticks} 格`,<>
    <g transform="translate(220 147)">
      {dial(91,t)}
      {seq(ticks).map(i=><g key={i}>{arcTick(91,i*tau/ticks)}</g>)}
    </g>
  </>,`走過 ${n} 格，轉了 ${fmt(n*360/ticks)}°`,`轉過整圈的 ${n}/${ticks}。`,show);
};
const wiper:Illustration=(v,alt,show)=>{
  const inner=alt||!show?20:v, angle=alt?v:90,t=show?rad(angle):0,r=172,s=r*inner/60;
  const [x,y]=polar(r,t),[u,w]=polar(s,t);
  return stage('雨刷掃過的範圍',<>
    <g transform="translate(220 229)">
      {show?<>{wedge(r,t,s)}{arc(r,t)}{inner>0&&arc(s,t,gold,3)}</>:<>
        {line(0,0,0,-r,grey,2,true)}
        {label(22,-132,'90°',grey,16)}
        {label(s,28,'20',gold,16)}{label(r,28,'60 cm',blue,16)}
      </>}
      {line(0,0,u,w,grey,2,true)}{line(u,w,x,y,blue,7)}
      {show&&<>{line(0,0,s,0,grey,2,true)}{line(s,0,r,0,teal,3)}</>}
      {dot(0,0,ink)}{dot(u,w,gold)}
    </g>
  </>,`內半徑 ${inner}　外半徑 60　開角 ${angle}°`,`面積約 ${fmt((3600-inner**2)*t/2)} 平方公分。`,show);
};
export const arcArt = {
  'ⅢA·1-1.1':compare(false),'ⅢA·1-1.2':degrees,'ⅢA·1-1.3':sector,
  'ⅢB·1-1.1':compare(true),'ⅢB·1-1.2':clock,'ⅢB·1-1.3':wiper,
};
