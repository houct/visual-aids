import {frame,series,graph,bars,chain,box,line,dot,center,label,fmt,seq,blue,grey,teal,gold,ink} from './graphics';

export function limits(id:string,t:number,b:boolean,show:boolean){
  if(id==='1-1.1'||id==='1-1.3'){
    const jump=id==='1-1.3',n=jump?16:12,w=jump?23:31;
    const y=(v:number)=>jump?148-92*v:224-158*v;
    const a=(k:number)=>jump?(-1)**k/(b?1:k):b?(k-1)%2:1/k;
    return frame(jump?(b?'固定跳幅 ±1':'交錯的 1/n'):(b?'0 和 1 交替出現':'目標距離小於 1/'+t),<>
      {!jump&&box(30,y(b?.2:1/t),380,y(0)-y(b?.2:1/t),teal,.13)}
      {line(30,y(0),410,y(0))}
      {series(n,i=>{
        const x=42+i*w,k=i+1;
        return <g opacity={(jump||b)&&k>t?.17:1}>
          {jump&&!b&&line(x,y(1/k),x,y(-1/k),grey,1.5)}
          {dot(x,y(a(k)),!jump&&!b&&k>t?teal:k===t?gold:blue)}
          {label(x,253,String(k),grey,12)}
        </g>
      })}
    </>,jump?'第 '+t+' 項約 '+fmt(a(t))+'　兩界距離 '+fmt(2/(b?1:t)):b?'第 '+t+' 項是 '+a(t):'第 '+t+' 項仍在邊界上',show)
  }
  if(id==='1-1.2')return frame(b?'藍段是橘段的幾倍？':'第 '+t+' 次的總長',b?
    <>{series(5,i=><g>{box(40,58+39*i,65*t/(i+1),12,blue,.6)}{box(40,72+39*i,65/(i+1),9,gold,.6)}{label(362,73+39*i,'n = '+(i+1))}</g>)}</>:
    <>{box(40,104,120*(2+1/t),70,blue,.2)}{box(280+120/t,104,120*(1-1/t),70,gold,.3)}
      {center(215,fmt(2+1/t)+' + '+fmt(1-1/t),ink)}</>,b?'固定為 '+t+' 倍':'合計 3',show)
  if(id==='1-2.1'){
    const n=b?10**t:t,v=(k:number)=>(1+1/k)**k;
    return frame('一年分 '+n+' 次計息',b?<>{center(103,'上一次　'+v(n/10).toFixed(7),grey)}
      {center(190,'這一次　'+v(n).toFixed(7),blue,24)}</>:bars(seq(n).map(i=>(1+1/n)**(i+1)),3,n-1,1),
      '年末約 '+v(n).toFixed(6)+' 元',show);
  }
  if(id==='1-2.2'){
    const sum=(i:number)=>(1-(-.5)**i)/1.5;
    return frame(b?'正走、折返，每步縮半':'每次取餘下的一半',b?
      series(t,i=><>{line(48+344*sum(i),58+23*i,48+344*sum(i+1),81+23*i,i%2?gold:blue,4)}{dot(48+344*sum(i+1),81+23*i,teal)}</>):
      <>{box(38,87,364,110,grey,.08)}{series(t,i=>box(402-364/2**i,87,364/2**(i+1),110,i%2?gold:blue,.32))}</>,
      b?'停在 '+sum(t).toFixed(5):'還剩 1/'+2**t,show);
  }
  if(id==='1-2.3')return frame('0.'+(b?'27':'9').repeat(t),<>
    {series(t,i=><>{box(44+i*60,82,51,63,i%2?teal:blue,.12,6)}{label(69+i*60,121,b?'27':'9',ink,22)}</>)}
    {box(40,190,360,32,grey,.05)}
    {box(40,190,360*(b?27/99:1)*(1-(b?100:10)**-t),32,blue,.28)}
  </>,b?'末組貢獻 27 ÷ '+100**t:'距離 1 還剩 1/'+10**t,show)
  if(id==='1-3.1')return frame(b?'並聯　先各自運算':'先加 2，再平方',b?
    <>{chain(String(t+2),'和 '+(t+2+t*t),String(t*t))}{center(222,'差 '+(t+2-t*t)+'　積 '+(t+2)*t*t)}</>:
    chain(String(t),String(t+2),String((t+2)**2)),b?'左 f(x)　右 g(x)':'若先平方再加 2，得到 '+(t*t+2),show)
  if(id==='1-3.2'){
    const g=graph(b?-1:-4,b?10:4,-1,10,b);
    return frame(b?'交換輸入和輸出':'水平線穿過幾個點？',b?
      g.area(g.plot(x=>x*x,blue,0,3),g.seg(0,0,10,10,grey,true),g.plot(Math.sqrt,gold,0,9),g.at(t,t*t),g.at(t*t,t,gold)):
      g.area(g.plot(x=>x*x),g.seg(-4,t,4,t,gold),g.at(Math.sqrt(t),t),g.at(-Math.sqrt(t),t)),
      b?'('+t+', '+t*t+') ↔ ('+t*t+', '+t+')':'輸入約為 ±'+fmt(Math.sqrt(t)),show)
  }
  if(id==='1-3.3'){
    const g=graph(-1.4,1.4,-2.4,2.4),f=(x:number)=>b?t*x*x:x**t;
    return frame(b?'拋物線與弦':'冪次 '+t,g.area(g.plot(f),b&&g.seg(-1,t,1,t,gold),g.at(-1,f(-1),teal),g.at(1,f(1),gold)),
      b?t===0?'與弦重合':t>0?'曲線在弦下':'曲線在弦上':'f(−1) = '+f(-1)+'　f(1) = 1',show)
  }
  if(id==='1-4.1'){
    const g=graph(-1,3,-1,6),h=b?2+t:2;
    return frame('在 x = 1 左右觀察',g.area(g.seg(-1,0,1,2,blue),g.seg(1,h,3,h+2,teal),g.at(1,2,blue,true),g.at(1,h,teal,true),g.at(1,b?2:t,gold)),
      '左極限 2　右極限 '+h+'　點值 '+(b?2:t),show);
  }
  if(id==='1-4.2'){
    const g=graph(0,4,-5,7),f=(x:number)=>1/(x-2);
    return frame(b?'1 ÷ (x − 2)':'(x² − 4) ÷ (x − 2)',g.area(b?<>{g.plot(f,blue,0,1.93)}{g.plot(f,blue,2.07,4)}</>:<>{g.seg(0,2,4,6,blue)}{g.at(2,4,teal,true)}</>,
      g.seg(t,-5,t,7,gold,true),t!==2&&g.at(t,b?f(t):t+2,gold)),t===2?'x = 2　原式沒有定義':'商為 '+fmt(b?f(t):t+2),show);
  }
  if(id==='1-4.3'){
    const g=graph(-6,6,-6,6),f=(x:number)=>x*Math.sin(x*4);
    return frame(b?'絕對值函數，在零處重填':'上下界隨範圍縮小',g.area(g.plot(Math.abs,teal),
      b?<>{g.at(0,0,teal,true)}{g.at(0,t,gold)}</>:<>{g.plot(x=>-Math.abs(x),teal)}{g.plot(f,blue,-t,t)}{g.seg(-t,-t,t,-t,gold,true)}{g.seg(-t,t,t,t,gold,true)}</>),
      b?'點值 '+fmt(t)+'　左右極限 0':'偏差不超過 '+t,show)
  }
  const f=(x:number)=>x**3+x-1,g=graph(0,1,-1.25,1.25);
  let l=0,r=1;
  for(let i=0;i<t;i++){const m=(l+r)/2;if(f(m)<0)l=m;else r=m}
  const z=t/10;
  return frame(b?'從 −1 跳到 1':'二分夾根　x³ + x − 1',b?
    g.area(g.seg(0,-1,z,-1,blue),g.at(z,-1,blue,true),g.seg(z,1,1,1,blue),g.at(z,1,blue)):
    g.area(box(g.X(l),50,(r-l)*g.sx,190,gold,.14),g.plot(f),g.at(l,f(l)),g.at(r,f(r),teal)),
    b?'跳躍處 x = '+z:'保留區間 ['+l+', '+r+']',show)
}
