import {frame,series,graph,fmt,rad,seq,label,blue,teal,gold,grey} from './graphics';

function branches(g:ReturnType<typeof graph>,a:number,b:number,side:number,c=blue){
  return g.path(seq(101).map(i=>{
    const y=(i-50)*.02*Math.max(112/g.sy,Math.abs((g.Y(0)-147)/g.sy)+95/g.sy);
    return [side*a*Math.hypot(1,y/b),y];
  }),c);
}
export function conics(id:string,t:number,b:boolean,show:boolean){
  switch(id){
    case '3-1.1': {
      const g=graph(-6,6,-1.6,4.6,true),x=b?2:t,y=b?t:x*x/4;
      return frame(b?'在垂線上尋找等距點':'摺痕上的每一點都與 F、H 等距',
        g.area(g.seg(-6,-1,6,-1,teal),g.seg(x,-1,x,5,grey,true),g.seg(0,1,x,-1,grey,true),
          !b&&g.plot(u=>x*(u-x/2)/2,gold),show&&g.plot(u=>u*u/4),
          g.seg(x,y,0,1,gold),g.seg(x,y,x,-1,teal),g.at(0,1,gold),g.at(x,-1,teal),g.at(x,y),
          label(g.X(0)-14,g.Y(1)-7,'F',gold),label(g.X(x)+12,g.Y(-1)+17,'H',teal)),
        `到燈塔 ${fmt(Math.hypot(x,y-1))}　到岸 ${y+1}`,show);
    }
    case '3-1.2':
    case '3-1.3':{
      const move=id==='3-1.3',up=!move&&b,p=move?(b?t:2):t,h=move?(b?2:t/2):0,k=-h/2;
      const g=move?graph(-5,10,-4.6,3.8,true):graph(-8,8,-4.2,4.2,true);
      const xy=(x:number,y:number):[number,number]=>up?[y,x]:[h+x,k+y];
      const parabola=(u:number,v:number,c:string)=>g.path(seq(121).map(i=>{
        const y=(i-60)*.1;
        return up?[y,y*y/(4*p)]:[u+y*y/(4*p),v+y];
      }),c);
      return frame(move?'頂點、焦點與準線':up?'x² = 4py':'y² = 4px',g.area(
        move&&!b&&parabola(0,0,'#cecac3'),g.seg(...xy(-p,-8),...xy(-p,8),teal),
        p===0?g.seg(...xy(-9,0),...xy(9,0),blue):parabola(h,k,blue),
        g.at(h,k),g.at(...xy(p,0),gold),move&&b&&g.at(4,3,teal,true)),
        p===0?'退化為直線':`焦點 (${xy(p,0).map(fmt).join(', ')})　準線 ${up?'y':'x'} = ${fmt(h-p)}`,show);
    }
    case '3-2.1':
    case '3-2.2': {
      const string=id==='3-2.1',vertical=!string&&b;
      const a=string&&!b?t/2:5,c=string||vertical?3:t,r=Math.sqrt(Math.max(0,a*a-c*c));
      const g=graph(-12,12,-6,7,true);
      const u=rad(string&&b?t:90),x=vertical?t+r:Math.cos(u)*a,y=vertical?1:r*Math.sin(u);
      const f1=vertical?[t,1-c] as const:[-c,0] as const,f2=vertical?[t,1+c] as const:[c,0] as const;
      return frame(string?'固定兩釘，拉緊繩子':'焦點、中心與短軸端點',g.area(
        a>c?(vertical?g.oval(t,1,r,a):g.oval(0,0,a,r)):a===c&&g.seg(-c,0,c,0,blue,false,5),
        a>=c&&<>{g.seg(...f1,x,y,gold)}{g.seg(...f2,x,y,teal)}
          {!string&&<>{g.seg(vertical?t:0,vertical?1:0,x,y,grey,true)}{g.seg(...f1,...f2,grey,true)}</>}
          {g.at(x,y)}</>,g.at(...f1,gold),g.at(...f2,teal)),
        a<c?'繩長不足':a===c?'只剩兩釘之間的線段':string?
        `左 ${fmt(a+c*Math.cos(u))}　右 ${fmt(a-c*Math.cos(u))}　合計 ${2*a}`:
        `長半軸 ${a}　短半軸 ${fmt(r)}　半焦距 ${c}`,show);
    }
    case '3-2.3':{
      const u=rad(b?45:t),a=b?t:3,x=Math.cos(u),y=Math.sin(u),g=graph(-5,5,-2.8,2.8,true);
      return frame('單位圓沿兩軸伸縮',g.area(g.oval(0,0,1,1,grey),g.oval(0,0,a,2),
        g.seg(0,0,x*5,y*5,grey,true),g.seg(a*x,0,a*x,2*y,gold,true),g.seg(0,2*y,a*x,2*y,gold,true),
        g.seg(0,0,a*x,2*y,teal),g.at(x,y,grey),g.at(a*x,2*y,gold)),
        `(${fmt(x)}, ${fmt(y)}) → (${fmt(a*x)}, ${fmt(2*y)})`,show);
    }
    case '3-3.1':{
      const a=Math.abs(t)/2,g=graph(-9,9,-5,5,true),d=Math.sqrt(Math.max(0,25-a*a));
      return frame(b?'只知道距離差的大小':'到左站的距離 − 到右站的距離',g.area(
        a===0&&g.seg(0,-5,0,5,blue),
        a>0&&a<=5&&series(2,i=>{
          const side=i*2-1;
          if(!b&&Math.sign(t)!==side)return null;
          return a===5?g.seg(side*5,0,side*9,0,blue,false,5):branches(g,a,d,side);
        }),g.at(-5,0,gold),g.at(5,0,teal),label(g.X(-5),172,'A',gold),label(g.X(5),172,'B',teal)),
        !t?'兩站的中垂線':a>5?'超過站距，無解':a===5?'兩條射線':b?'左右兩支都符合':t<0?'A 較近，保留左支':'B 較近，保留右支',show);
    }
    case '3-3.2':{
      const d=b?t:4,x=b?5:t,y=Math.sqrt(x*x-9)*d/3,c=Math.hypot(3,d),r=b?7:11,
        g=graph(-1.8*r,1.8*r,b?-r:-3,b?r:19,true);
      return frame('矩形對角線與雙曲線',g.area(
        g.path([[-3,d],[3,d],[3,-d],[-3,-d],[-3,d]],grey,'none',1.5),
        g.seg(-24,-8*d,24,8*d,grey,true),g.seg(-24,8*d,24,-8*d,grey,true),
        branches(g,3,d,1),branches(g,3,d,-1),g.at(-c,0,teal),g.at(c,0,teal),
        g.seg(x,y,x,d*x/3,gold,false,5),g.at(x,y,gold)),
        b?`焦點距中心 ${fmt(c)}　斜率 ±${d}/3`:`高度差 ≈ ${fmt(d*x/3-y)}`,show);
    }
    case '3-4.1':{
      const g=graph(-4,4,-2.5,2.5,true),a=b?45:t,y=2/Math.sqrt(b?t:4),
        u=2*Math.cos(rad(a)),v=2*Math.sin(rad(a));
      return frame('轉動圖形，保留原稿',g.area(g.oval(0,0,2,y,grey),
        <g transform={`rotate(${-a} 220 147)`}>{g.oval(0,0,2,y,blue,true)}</g>,
        g.seg(u,0,u,v,teal,true),g.seg(0,v,u,v,teal,true),g.seg(0,0,u,v,gold),g.at(u,v,gold)),
        b?`展開後 xy 的係數 ${2-2*t}（右式為 8）`:`端點 ≈ (${fmt(u)}, ${fmt(v)})`,show);
    }
    case '3-4.2': {
      const g=graph(-32,32,-17,17,true),x=(169-t*t)/28,y=Math.sqrt(169-(x+7)**2);
      const clues=['','距離和 28','再加絕對差 2','確認左距離減右距離為 −2','另知在北側'];
      return frame(b?clues[t]:'兩個測站的測距圓',g.area(
        b?g.oval(0,0,14,Math.sqrt(147)):g.oval(-7,0,13,13),
        !b&&g.oval(7,0,t,t,teal),g.at(-7,0),g.at(7,0,teal),
        label(g.X(-7),171,'A',blue),label(g.X(7),171,'B',teal),
        b&&t>1&&<>{branches(g,1,Math.sqrt(48),-1,teal)}
          {t===2&&branches(g,1,Math.sqrt(48),1,teal)}</>,
        b?t>1&&series(4,i=>i>=2&&t>2||i%2&&t===4?null:g.at(i<2?-2:2,i%2?-12:12,gold)):
          <>{g.at(x,y,gold)}{g.at(x,-y,gold)}</>),
        b?['','橢圓上每一點','四個交點','兩個候選位置','只剩 (−2, 12)'][t]:`交點約為 (${fmt(x)}, ±${fmt(y)})`,show);
    }
    default:throw Error(id);
  }
}
