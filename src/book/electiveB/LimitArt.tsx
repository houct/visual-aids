import { frame, graph, label, center, series, line, dot, blue, gold, grey, teal, box, fmt, tile } from '../electiveA/graphics';

export function drawLimits(id:string,v:number,b:boolean,show:boolean){
  switch(id){
    case '1-1.1': {
      const sum=1-2**(-v);
      return frame(b?'從第 1 項加到第 '+v+' 項':'每回分走剩下的一半',
        b? <>{series(v,i=><>{tile(92+128*(i%3),94+99*Math.floor(i/3),'1 / '+2**(i+1),i===v-1?gold:blue)}
          {i%3<2&&i<v-1&&label(156+128*(i%3),100+99*Math.floor(i/3),'+')}</>)}</>:
        <>{box(36,72,368,133,grey,.02)}
          {series(v,i=>box(36+368*(1-2**(-i)),72,368/2**(i+1),133,i===v-1?gold:blue,.28))}
          {center(237,'最後一片  1 / '+2**v,gold)}</>,
        '部分和 '+(sum*2**v)+' / '+2**v,show);
    }
    case '1-1.2':{
      const r=b?v:-.5, n=b?8:v, sums=[0];
      for(let i=0;i<n;i++)sums.push(sums[i]+r**i);
      const X=(s:number)=>42+s*352/(r===1?8:r>0?2:1);
      return frame('從 0 出發　公比 '+fmt(r),<>
        {series(n,i=><>{line(X(sums[i]),53+22*i,X(sums[i+1]),75+22*i,i%2?gold:blue,3)}
          {dot(X(sums[i+1]),75+22*i,i%2?gold:blue)}</>)}
        {line(42,242,394,242)}{label(42,262,'0')}{label(394,262,r===1?'8':r>0?'2':'1')}
      </>,'第 '+n+' 步　位置 '+sums[n],show);
    }
    case '1-1.3':
      return b?frame('把循環尾巴拆開',<>{label(42,156,'0.')}
        {series(1+v,i=>tile(86+56*i,150,i?'6':'1',i?gold:blue,47))}
        {center(227,'前段 0.1　＋　尾段 0.0'+'6'.repeat(v))}</>,'第一個 6 在百分位',show):
      frame('每排放大上一排的最後一格',series(v,i=><>
        {label(69,69+32*i,'0.'+'9'.repeat(i+1),blue,14)}
        {series(10,j=>box(124+28*j,53+32*i,27,21,j<9?blue:gold,j<9?.21:.04,2))}</>),
        '最後一格長 '+(10**(-v)).toFixed(v),show);
    case '1-2.1':{
      const g=graph(0,3,30,70);
      return b?frame('地板上的左端整數',<>
        {series(4,i=>box(48+86*i,144,86,39,blue,Math.floor(v)===i-2?.3:.03))}
        {series(5,i=>label(48+86*i,211,fmt(i-2)))}
        {dot(220+86*v,144,gold)}{label(220+86*v,115,fmt(v),gold,18)}
      </>,'所在區間  ['+fmt(Math.floor(v))+', '+fmt(Math.floor(v)+1)+')',show):
      frame('重量（公斤）與費用（元）',g.area(g.seg(0,40,1,40,blue),g.seg(1,60,3,60,blue),
        g.at(0,40,blue,true),g.at(1,40),g.at(1,60,blue,true),g.at(3,60),
        g.seg(v,30,v,70,gold,true),show&&g.at(v,v>1?60:40,gold),
        label(76,g.Y(40)-12,'40 元'),label(334,g.Y(60)-12,'60 元'),label(g.X(1),249,'1 kg')),
      fmt(v)+' 公斤　收 '+(v>1?60:40)+' 元',show);
    }
    case '1-2.2':
      return frame(b?'同一輸入，分別計價':'順序交換，只改卡片的位置',<>
        {series(2,i=>{const y=93+i*100, k=i?v*v:v+1;
          return <>{tile(73,y,fmt(v),blue,80)}{label(137,y+5,'→')}
            {tile(220,y,b?i?'− 1':'+ 1':(i?'平方：':'+ 1：')+fmt(k),gold,115)}
            {label(301,y+5,'→')}{tile(367,y,b?fmt(i?v-1:v+1):!show?'？':fmt(i?k+1:k*k),teal,86)}</>})}
      </>,b?'乘積 '+fmt(v*v-1)+'　商 '+(v===1?'無定義':fmt((v+1)/(v-1))):'上排減下排  '+fmt(2*v),show);
    case '1-2.3':{
      const g=graph(-3.5,3.5,b?-32:-.6,b?32:3.6),f=(x:number)=>b?x**3:Math.abs(x);
      return frame(b?'半轉　y = x³':'對摺　y = |x|',g.area(g.plot(f,blue,0,3),show&&g.plot(f,teal,-3,0),
        g.at(v,f(v)),show&&g.seg(-v,f(-v),v,f(v),gold,true),show&&g.at(-v,f(-v),gold)),
        '左高 '+fmt(f(-v))+'　右高 '+fmt(f(v)),show);
    }
    case '1-3.1':{
      const g=graph(-.25,2.25,-.5,4.5);
      return frame(b?'靠近 x = 1 的兩段路':'點值與左右方向',g.area(
        g.seg(1,-.5,1,4.5,grey,true),g.seg(0,b?2:1,1,2,blue),g.seg(1,b?v:2,2,b?v:3,teal),
        g.at(1,2,blue,true),g.at(1,v,gold),label(110,75,'從左來',blue),label(330,222,'從右來',teal)),
      b?'左 2　右 '+v:'點值 '+v+'　兩側趨近 2',show);
    }
    case '1-3.2':{
      const g=graph(1,3,2.7,5.3);
      return frame(b?'比較同一個 x 的兩個值':'分母 x − 2',b?<>{tile(111,145,v===2?'無定義':fmt(v+2),gold,147)}
        {tile(329,145,fmt(v+2),blue,147)}{label(111,94,'原式')}{label(329,94,'x + 2')}</>:
        g.area(g.plot(x=>x+2),g.at(2,4,blue,true),g.seg(v,2.7,v,v+2,gold,true),g.at(v,v+2,gold,v===2)),
      'x = '+fmt(v)+'　原式'+(v===2?'無定義':'值 '+fmt(v+2)),show);
    }
    case '1-4.1':{
      const g=graph(-1.1,1.1,.8,5.1),d=b?0:v,k=b?v:0;
      return frame('藍色帶內都符合條件',g.area(
        g.path([...Array.from({length:41},(_,i)=>[i/20-1,2+k+(i/20-1)**2]),...Array.from({length:41},(_,i)=>[1-i/20,2-(1-i/20)**2])],blue,blue),
        g.seg(d,2-d*d,d,2+k+d*d,gold,false,5),g.at(d,2-d*d,gold),g.at(d,2+k+d*d,gold)),
        '下界 '+fmt(2-d*d)+'　上界 '+fmt(2+k+d*d),show);
    }
    default:{
      const g=graph(0,4,-2.6,2.6);
      return frame(b?'中間調價一次':'時間向右　金額向上',g.area(
        b?<>{g.seg(0,-2,2,-v/2,blue)}{g.at(2,-v/2,blue,true)}{g.seg(2,v/2,4,2,blue)}{g.at(2,v/2)}</>:g.path([[0,-2],[1,1],[3,-1],[4,2]]),
        g.seg(0,b?0:v,4,b?0:v,gold,true)),b?'左側靠近 '+fmt(-v/2)+'　右側從 '+fmt(v/2)+' 起':'目標高度 '+fmt(v),show);
    }
  }
}
