import { blue, fmt, gold, grey, label, rad, teal } from '../chapter3/drawing';
import { dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

const {PI:pi,cos,sin}=Math;
const tau=2*pi;
export function chart(end:number,mid=0,span=1,left=55){
  const x=(t:number)=>left+(408-left)*t/end;
  const y=(v:number)=>145-78*(v-mid)/span;
  const axes=(ticks:string[],vertical=true)=><>
    {[mid+span,mid,mid-span].map(v=><g key={v}>
      {line(left,y(v),408,y(v),v===mid?'#919aa5':'#d4d3ce',1.4,v!==mid)}
      {vertical&&label(left-10,y(v)+5,fmt(v),grey,14,'end')}
    </g>)}
    {ticks.map((s,i)=>{
      const a=x(end*i/(ticks.length-1));
      return <g key={i}>{line(a,62,a,229,'#d8d6cf',1)}{label(a,248,s,grey,14)}</g>;
    })}
  </>;
  const wave=(f:(t:number)=>number,c=teal,limit=end,dashed=false)=>{
    const points=seq(145).map(i=>{
      const t=i*limit/144;
      return x(t)+','+y(f(t));
    }).join(' ');
    return <polyline points={points} stroke={c} strokeWidth={dashed?2:3} strokeDasharray={dashed?'5 4':undefined} strokeLinejoin="round" fill="none"/>;
  };
  const marker=(t:number,v:number,c=gold)=><>{line(x(t),y(v),x(t),229,c,1.5,true)}{dot(x(t),y(v),c)}</>;
  return {x,y,axes,wave,marker};
}

const angles=['0','π/2','π','3π/2','2π'];
function wheel(t:number,minutes=false,dual=false,second?:number){
  const g=chart(12,0,1,204),a=t*pi/6;
  const X=99+78*cos(a),Y=145-78*sin(a);
  const height=(z:number)=>sin(z*pi/6);
  return <>
    {g.axes(minutes?['0','3','6','9','12']:angles,false)}
    {minutes&&<>
      {line(59,236,99,145)}{line(139,236,99,145)}{line(30,239,168,239,grey,3)}
    </>}
    <circle cx="99" cy="145" r="78" fill="#f2f1e7" stroke={grey} strokeWidth="2"/>
    {minutes&&seq(12).map(i=><g key={i}>
      {line(99,145,99+78*cos(a+i*pi/6),145-78*sin(a+i*pi/6),'#cdcac0',1.5)}
      {dot(99+78*cos(a+i*pi/6),145-78*sin(a+i*pi/6),grey,true)}
    </g>)}
    {line(21,145,177,145,grey,1)}
    {line(99,67,99,223,grey,1)}
    {line(99,145,X,Y,blue,2.5)}
    {line(X,Y,g.x(t),Y,teal,1.5,true)}
    {dot(X,Y,gold)}
    {g.wave(height,teal,t)}
    {dual&&<>{g.wave(z=>cos(z*pi/6),blue,t)}{dot(g.x(t),g.y(cos(a)),blue)}</>}
    {second!==undefined&&dot(g.x(second),g.y(height(second)),blue)}
    {g.marker(t,height(t))}
  </>;
}

const sine:Illustration=(v,alt,show)=>{
  if(!alt)return stage('單位圓的高度　→　正弦波',wheel(v),`第 ${v} 格　高度 ≈ ${fmt(sin(v*pi/6))}`,'橫軸是轉過的弧度。',show);
  const g=chart(24),f=(t:number)=>sin(t*pi/6);
  return stage('連續轉兩圈',<>
    {g.axes(['0','π','2π','3π','4π'])}{g.wave(f,teal,v)}
    {dot(g.x(3),g.y(1),blue)}
    {g.marker(v,f(v))}
  </>,`第 ${v} 格　高度 ≈ ${fmt(f(v))}`,`離第 3 格相隔 ${Math.abs(v-3)} 格。`,show);
};
const phase:Illustration=(v,alt,show)=>{
  const g=chart(tau);
  return stage(alt?'藍線不動，綠線向左移':'綠色記高度，藍色記左右位置',alt?<>
    {g.axes(angles)}{g.wave(t=>sin(t+v*pi/6))}{g.wave(cos,blue,tau,true)}
  </>:wheel(v,false,true),alt?`綠線向左移 ${v} 格`:`正弦 ≈ ${fmt(sin(v*pi/6))}　餘弦 ≈ ${fmt(cos(v*pi/6))}`,
    alt?(v===3?'兩條線重合。':'比較兩個波峰的位置。'):'一整圈分成 12 格。',show);
};
const period:Illustration=(v,alt,show)=>{
  const g=chart(tau,alt?3:0,alt?4:1);
  return stage(alt?'中線固定在 3':'從 0 到 2π',<>
    {g.axes(angles)}{g.wave(t=>alt?3+sin(2*t):sin(t),grey,tau,true)}
    {show&&g.wave(t=>alt?3+v*sin(2*t):sin(v*t))}
    {show&&seq(alt?2:v).map(i=><g key={i}>{dot(g.x((pi/2+tau*i)/(alt?2:v)),g.y(alt?3+v:1),gold)}</g>)}
  </>,alt?`最低 ${3-v}　最高 ${3+v}`:`完成 ${v} 個週期`,alt?`波峰到波谷相差 ${2*v}。`:'橫軸單位為弧度。',show);
};
const tangent:Illustration=(v,alt,show)=>{
  const a=rad(v),undef=v===90,t=Math.tan(a);
  const X=111+76*cos(a),Y=145-76*sin(a);
  const g=chart(180,0,3,242);
  const reach=Math.min(98/Math.abs(sin(a)),96/Math.abs(cos(a)));
  const dx=reach*cos(a),dy=reach*sin(a);
  const off=Math.abs(t)>98/76;
  const endY=t>0?49:241;
  return stage('左圖看斜率，右圖看正切',<>
    {line(14,145,213,145)}{line(111,47,111,243,grey,1)}
    <circle cx="111" cy="145" r="76" fill="none" stroke="#c7c3ba" strokeWidth="2"/>
    {line(187,47,187,243,teal,2.3)}
    {line(111-dx,145+dy,111+dx,145-dy,blue,2.7)}
    {dot(X,Y,blue)}
    {alt&&dot(222-X,290-Y,gold)}
    {!undef&&(off?<path d={`M181 ${endY+Math.sign(t)*9} L187 ${endY} L193 ${endY+Math.sign(t)*9}`} stroke={gold} strokeWidth="3" fill="none"/>:dot(187,145-76*t,gold))}
    {g.axes(['0°','90°','180°'])}
    {line(g.x(90),59,g.x(90),227,gold,2,true)}
    {[0,180].map((base,i)=><polyline key={base} points={seq(73).map(j=>{
      const deg=base+(i?-j:j);
      return g.x(deg)+','+g.y(Math.tan(rad(deg)));
    }).join(' ')} stroke={teal} strokeWidth="3" fill="none"/>)}
    {!undef&&Math.abs(t)<=3&&dot(g.x(v),g.y(t),gold)}
  </>,undef?'90°　正切無定義':`${v}°　正切 ≈ ${fmt(t)}`,
    alt?`${v}° 和 ${v+180}° 共用一條直線。`:undef?'直線和 x = 1 平行。':off?'交點在左圖畫面外。':'交點高度等於斜率。',show);
};

const ferris:Illustration=(v,alt,show)=>stage('左看座艙，右看時間（分）',<>
  {wheel(v,true,false,alt?1:undefined)}
  {show&&[22,12,2].map((h,i)=><g key={h}>{label(423,72+78*i,String(h),grey,14)}</g>)}
</>,
  `第 ${v} 分鐘　離地約 ${fmt(12+10*sin(v*pi/6))} 公尺`,
  alt?'藍點保留第 1 分鐘的高度。':'一整圈需要 12 分鐘。',show);
const tide:Illustration=(v,alt,show)=>{
  const g=chart(24,3,2),T=alt?v:12,f=(t:number)=>3+2*cos(t*tau/T);
  return stage('潮位（公尺）與時間（小時）',<>
    {g.axes(['0','4','8','12','16','20','24'])}{g.wave(f,teal,alt?24:v)}
    {alt?seq(Math.floor(24/T)+1).map(i=><g key={i}>{dot(g.x(T*i),g.y(5),gold)}</g>):g.marker(v,f(v))}
  </>,alt?`週期 ${v} 小時`:`${v} 時　潮位約 ${fmt(f(v))} 公尺`,alt?'橙點標出每一次滿潮。':'中線高度 3 公尺。',show);
};
const lights:Illustration=(v,alt,show)=>{
  const g=chart(16,50,30),f=(t:number)=>50+30*cos(t*pi/4);
  return stage('亮度與錄影時間（秒）',<>
    {g.axes(['0','4','8','12','16'])}{g.wave(t=>f(t+(alt?2:0)),grey,16,true)}
    {g.wave(t=>f(t+v))}{dot(g.x(0),g.y(f(v)),gold)}
  </>,`延後 ${v} 秒　起始亮度 ≈ ${fmt(f(v))}`,alt?'虛線表示延後 2 秒的紀錄。':'虛線表示原來的紀錄。',show);
};
export const waveArt={
  'ⅢA·1-2.1':sine,'ⅢA·1-2.2':phase,'ⅢA·1-2.3':period,'ⅢA·1-2.4':tangent,
  'ⅢB·1-2.1':ferris,'ⅢB·1-2.2':tide,'ⅢB·1-2.3':lights,
};
