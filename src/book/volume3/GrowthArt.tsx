import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

const {log2,log10}=Math;
const ticks=(n:number)=>seq(n+1);
// Explicit plotting intervals keep logarithms on the positive side of their boundary.
export function plane(left:number,right:number,low:number,high:number,square=false) {
  const L=square?129:52,R=square?311:400;
  const x=(v:number)=>L+(R-L)*(v-left)/(right-left);
  const y=(v:number)=>232-182*(v-low)/(high-low);
  const axes=(xs:number[],ys:number[])=><>
    {ys.map(n=><g key={n}>{line(L,y(n),R,y(n),n?grey:ink,n?0.6:1.3,!!n)}
      {label(L-9,y(n)+5,fmt(n),grey,14,'end')}</g>)}
    {xs.map(n=><g key={n}>{line(x(n),50,x(n),232,n?grey:ink,n?0.5:1.3,!!n)}
      {label(x(n),251,fmt(n),grey,14)}</g>)}
  </>;
  const curve=(f:(t:number)=>number,c=teal,a=left,b=right)=><polyline fill="none" stroke={c} strokeWidth="3"
    points={ticks(160).map(i=>{const t=a+(b-a)*i/160;return x(t)+','+y(f(t));}).join(' ')}/>;
  const mark=(t:number,n:number,c=gold)=><>{line(x(t),232,x(t),y(n),c,1.4,true)}{dot(x(t),y(n),c)}</>;
  return {x,y,axes,curve,mark};
}
const table=(v:number,top:string,bottom:string,xs:number[],f:(n:number)=>string)=><>
  {label(53,110,top,blue,15)}{label(53,190,bottom,teal,15)}
  {xs.map((t,i)=>{
    const w=324/xs.length,x=94+(i+.5)*w;
    return <g key={i}>
      {t===v&&box(x-w/2,71,w,146,gold,.09,8)}
      {label(x,110,fmt(t),blue,16)}{line(x,125,x,157,grey,1.5)}
      {label(x,190,f(t),teal,15)}
    </g>;
  })}
</>;

const interpolate:Illustration=(v,alt,show)=>{
  const g=plane(alt?-2:0,alt?1:2,0,alt?4:16),f=(t:number)=>4**t;
  const xs=alt?[-2,-1,0,1]:[0,.5,1,1.5,2];
  return stage('橫軸時間（秒）　縱軸面積',<>
    {g.axes(xs,alt?[0,1,2,3,4]:[0,4,8,12,16])}
    {show&&g.curve(f)}
    {xs.filter(Number.isInteger).map(t=><g key={t}>{dot(g.x(t),g.y(f(t)),blue,true)}</g>)}
    {show&&g.mark(v,f(v))}
  </>,`${fmt(v)} 秒　面積約 ${fmt(f(v))}`,`每半秒乘 2，現在約為 ${fmt(f(v))}。`,show);
};
const direction:Illustration=(v,alt,show)=>{
  const g=alt?plane(-1,2,0,4):plane(-3,3,0,8);
  return stage(alt?`底數 a = ${fmt(v)}`:'底數 2 和 0.5',alt?<>{g.axes([-1,0,1,2],ticks(4))}
    {g.curve(x=>v**x)}{dot(g.x(0),g.y(1),blue)}{g.mark(2,v**2)}</>:<>
    {g.axes(ticks(6).map(i=>i-3),[0,2,4,6,8])}
    {g.curve(x=>2**x)}{g.curve(x=>.5**x,blue)}
    {g.mark(v,2**v,teal)}{g.mark(v,.5**v,blue)}
  </>,alt?`輸入 2　輸出 ${fmt(v**2)}`:`綠 ${2**v}　藍 ${.5**v}`,
  alt?v===1?'此時是常數函數。':v<1?'向右遞減。':'向右遞增。':'兩個讀值的乘積是 1。',show);
};
const meet:Illustration=(v,alt,show)=>{
  const g=alt?plane(0,5,0,1):plane(0,4,0,256);
  const f=(x:number)=>alt?.5**x:4**x,b=(x:number)=>alt?.125:8*2**x;
  return stage(alt?'每次減半　／　固定八分之一':'資料量（份）與天數',<>
    {g.axes(ticks(alt?5:4),alt?[0,.25,.5,.75,1]:[0,64,128,192,256])}
    {g.curve(b,blue)}
    {show&&<>{g.curve(f)}{g.mark(v,b(v),blue)}{dot(g.x(v),g.y(f(v)),teal,f(v)===b(v))}</>}
  </>,`綠 ${f(v)}　藍 ${b(v)}`,f(v)===b(v)?'兩個值恰好相等。':f(v)>b(v)?'綠點在上方。':'綠點在下方。',show);
};

const inversePower:Illustration=(v,alt,show)=>{
  const valid=v>0,g=plane(-1,8,-3,3);
  return stage(alt?'從真數反查以 2 為底的對數':'乘 2 往右，除以 2 往左',alt?<>{g.axes([-1,0,1,2,4,6,8],[-3,0,3])}
    {box(g.x(-1),50,g.x(0)-g.x(-1),182,gold,.08)}
    {g.curve(log2,teal,1/8,8)}
    {valid?g.mark(v,log2(v)):dot(g.x(v),g.y(0),gold,true)}
  </>:table(v,'次數','結果',[-3,-2,-1,0,1,2,3,4],n=>show?String(2**n):n<0?'？':String(2**n)),
    alt?valid?'對數約 '+fmt(log2(v)):'真數必須大於 0':`2 的 ${fmt(v)} 次方為 ${2**v}`,
    alt?valid?'橙點在對數曲線上。':'空心記號只標輸入，沒有對應值。':'從下排找結果，再向上讀次數。',show);
};
const laws:Illustration=(v,alt,show)=>{
  const x=(t:number)=>48+t*55;
  return stage(alt?'以 2 為底　／　比較和與積':'翻倍次數相加',alt?<>{[4+v,4*v].map((n,i)=><g key={i}>
    {label(103,101+88*i,'4 '+(i?'×':'＋')+' '+v+' = '+n,ink,17)}
    {line(182,96+88*i,182+32*log2(n),96+88*i,i?blue:teal,10)}
    {label(192+32*log2(n),102+88*i,fmt(log2(n)),ink,16,'start')}
  </g>)}</>:<>
    {line(x(0),182,x(6),182)}
    {ticks(6).map(i=><g key={i}>{label(x(i),209,String(i),grey,15)}{label(x(i),236,String(2**i)+' 倍',teal,14)}</g>)}
    {line(x(0),121,x(2),121,blue,7)}{label(x(1),99,'先走 2 格',blue,16)}
    {line(x(2),121,x(2),182,grey,1,true)}
    {line(x(2),157,x(2+v),157,gold,7)}{dot(x(2+v),157,gold)}
  </>,alt?'橫條長度表示對數值':`合計 ${2+v} 次，放大到 ${2**(2+v)} 倍`,
  alt?'上排取和的對數，下排取積的對數。':'負的次數代表往回走。',show);
};
const changeBase:Illustration=(v,alt,show)=>{
  const g=plane(0,2,0,9),f=(t:number)=>3**t;
  return stage(alt?`用底數 ${v} 測量指數`:'時間（小時）與成長倍率',alt?<>
    {[3,5].map((n,i)=>{
      const d=log10(n)/log10(v),h=102+88*i;
      return <g key={n}>{label(72,h+5,n+' 倍',ink,17)}
        {line(113,h,113+93*d,h,i?teal:blue,10)}{label(123+93*d,h+5,fmt(d),ink,16,'start')}</g>;
    })}
  </>:<>
    {g.axes([0,.5,1,1.5,2],[0,1,3,5,7,9])}
    {line(g.x(0),g.y(5),g.x(2),g.y(5),gold,2,true)}
    {show&&<>{g.curve(f)}{g.mark(v,f(v))}</>}
  </>,alt?'兩段之比約 '+(log10(5)/log10(3)).toFixed(3):`目前約 ${fmt(f(v))} 倍`,
  alt?'綠條長度除以藍條長度。':f(v)>5?'已超過 5 倍。':'還沒到 5 倍。',show);
};
const reflection:Illustration=(v,alt,show)=>{
  const g=plane(-2,4,-2,4,true),a=alt?.5:2,w=a**v;
  return stage(`底數 ${a}　／　關於 y = x 對稱`,<>
    {g.axes([-2,0,2,4],[-2,0,2,4])}
    {line(g.x(-2),g.y(-2),g.x(4),g.y(4),gold,2,true)}
    {g.curve(t=>a**t,blue,-2,alt?4:2)}
    {dot(g.x(v),g.y(w),blue)}
    {show&&<>{g.curve(t=>log2(t)/log2(a),teal,alt?1/16:.25,4)}
      {line(g.x(v),g.y(w),g.x(w),g.y(v),grey,2,true)}{dot(g.x(w),g.y(v),teal)}</>}
  </>,`(${fmt(v)}, ${fmt(w)})　↔　(${fmt(w)}, ${fmt(v)})`,'藍點與綠點交換兩個坐標。',show);
};
const shift:Illustration=(v,alt,show)=>{
  const g=plane(-4,5,-3,4),f=(t:number)=>log2(alt?v-t:t-v);
  return stage(alt?'真數為 h − x':'真數為 x − h',<>
    {g.axes(ticks(9).map(i=>i-4),[-3,-2,-1,0,1,2,3,4])}
    {line(g.x(v),50,g.x(v),232,gold,2,true)}
    {g.curve(f,teal,alt?-4:v+.125,alt?v-.125:5)}
    {dot(g.x(alt?v-1:v+1),g.y(0))}
  </>,`邊界 x = ${fmt(v)}　零點 x = ${fmt(alt?v-1:v+1)}`,alt?'只允許 x 小於邊界。':'只允許 x 大於邊界。',show);
};
const threshold:Illustration=(v,alt,show)=>{
  const g=plane(1,10,-4,4),f=(t:number)=>(alt?-1:1)*log2(t-1),limit=alt?-2:2;
  return stage(alt?'底數 0.5　／　門檻 −2':'底數 2　／　門檻 2',<>
    {g.axes(ticks(9).map(i=>i+1),[-4,-2,0,2,4])}
    {line(g.x(1),g.y(limit),g.x(10),g.y(limit),gold,2,true)}
    {show&&seq(9).map(i=><g key={i}>{dot(g.x(i+2),g.y(f(i+2)),i+2===v?gold:teal,i+2!==v)}</g>)}
    {v===1&&line(g.x(v),50,g.x(v),232,gold,2,true)}
  </>,v===1?'真數為 0，沒有讀數':`第 ${v} 分鐘　讀數約 ${fmt(f(v))}`,
    v===1?'不在定義域內。':f(v)===limit?'恰好等於門檻。':f(v)>limit?'超過門檻。':'低於門檻。',show);
};

export const growthArt={
  'ⅢA·2-1.1':interpolate,'ⅢA·2-1.2':direction,'ⅢA·2-1.3':meet,
  'ⅢA·2-2.1':inversePower,'ⅢA·2-2.2':laws,'ⅢA·2-2.3':changeBase,
  'ⅢA·2-3.1':reflection,'ⅢA·2-3.2':shift,'ⅢA·2-3.3':threshold,
};
