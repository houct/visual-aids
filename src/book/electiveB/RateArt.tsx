import { blue,gold,grey,teal,frame,graph,line,box,series,fmt,label,ink } from '../electiveA/graphics';

export function drawRates(id:string,v:number,b:boolean,show:boolean){
  if(id==='2-1.1'){
    const g=graph(.7,3.3,-1,11), h=v, y=(2+h)**2;
    return frame('固定點 (2, 4)　／　h = '+fmt(v),g.area(
      g.plot(x=>x*x), g.seg(2,4,2+h,4,teal,true),g.seg(2+h,4,2+h,y,teal,true),
      g.plot(x=>4+(4+h)*(x-2),gold),g.at(2,4),g.at(2+h,y,gold,!h),
      label(115,81,'高度差 '+fmt(y-4),teal)),
      h?'割線斜率 '+fmt(4+h):'差商無定義　切線斜率 4',show);
  }
  if(id==='2-1.2'){
    const g=graph(-2.25,2.25,-10,10);
    return frame('三次曲線與切線',g.area(g.plot(x=>x**3),g.plot(x=>v**3+3*v*v*(x-v),gold),
      g.at(v,v**3,gold),show&&v!==0&&g.at(-2*v,(-2*v)**3,teal,true)),
      '切點 x = '+fmt(v)+'　斜率 '+fmt(3*v*v),show);
  }
  if(id==='2-1.3'){
    const g=graph(-1.4,1.4,-.3,1.6);
    if(!b)return frame('從原點往兩側看',g.area(g.plot(Math.abs),g.seg(0,0,v,Math.abs(v),gold,false,5),
      g.at(v,Math.abs(v),gold)),v?'割線斜率 '+fmt(Math.sign(v)):'尖點　兩側無法合出一個斜率',show);
    const p=graph(-2.5,2.5,-5,5,true);
    return frame('左邊量斜率　右邊記高度',<>
      <g transform="translate(-103 0)">{p.area(p.plot(x=>x*x),p.plot(x=>2*v*x-v*v,gold),p.at(v,v*v,blue))}</g>
      <g transform="translate(103 0)">{p.area(p.plot(x=>2*x,teal),p.at(v,2*v,gold))}</g>
      {line(220,62,220,227,grey,1,true)}
    </>,'原值 '+v*v+'　導數 '+fmt(2*v),show);
  }
  if(id==='2-2.1'){
    if(b)return frame('每次只選一個 h',series(v,i=>series(v,j=>{
      const x=220+64*(j-(v-1)/2),y=66+i*40;
      return <>{box(x-27,y-20,54,31,i===j?gold:blue,i===j?.32:.05,6)}
        {label(x,y+1,i===j?'h':'x',i===j?gold:blue,18)}</>;
    })),'共有 '+v+' 種選法',show);
    return frame('新增體積 ÷ 厚度',series(3,i=>{
      const amount=[12,6*v,v*v][i],c=[blue,gold,teal][i];
      return <>{label(56,91+i*65,['面','稜','角'][i],c,19)}
        {box(88,69+i*65,amount*21,30,c,.32,3)}{label(384,91+i*65,fmt(amount),c,17)}</>;
    }),'合計 '+fmt(12+6*v+v*v),show);
  }
  if(id==='2-2.2'){
    const a=b?v:1,k=b?100:v,f=(x:number)=>a*x*x+10*x+k,g=graph(0,14,-10,b?850:550);
    return frame('橫軸本數　／　縱軸總成本',g.area(g.plot(x=>x*x+10*x,grey),
      g.plot(f),g.plot(x=>f(10)+(20*a+10)*(x-10),gold,6,14),g.at(10,f(10))),
      '10 本 '+f(10)+' 元　斜率 '+(20*a+10),show);
  }
  if(id==='2-3.2'){
    const f=(x:number)=>b?8*x-x*x:x*x, g=graph(0,4,0,17);
    return frame(b?'乙　8x − x²':'甲　x²',g.area(g.plot(f),
      series(v,i=>{const t=i+1,m=b?8-2*t:2*t;
        return <>{g.plot(x=>f(t)+m*(x-t),t===v?gold:grey,t-.66,t+.66)}{g.at(t,f(t),t===v?gold:grey)}</>;
      })),'依序讀斜率　'+Array.from({length:v},(_,i)=>b?6-2*i:2*i+2).join(' → '),show);
  }
  if(id==='2-3.1'||id==='2-3.3'){
    const multi=id==='2-3.3';
    const [f,d,dd,title,r]=multi?(b?
      [(x:number)=>x**4,4*v**3,12*v*v,'y = x⁴',18] as const:
      [(x:number)=>x**3-3*x,3*v*v-3,6*v,'y = x³ − 3x',4] as const):
      b?[(x:number)=>x**3,3*v*v,6*v,'y = x³',9] as const:[(x:number)=>x*x,2*v,2,'y = x²',6] as const;
    const g=graph(-2.3,2.3,-r,r);
    const curve=g.area(g.plot(f),g.plot(x=>f(v)+d*(x-v),gold,v-.65,v+.65),g.at(v,f(v)));
    const symbols=b?[['−','−','−','0','+','+','+'],['+','+','+','0','+','+','+']]:
      [['+','0','−','−','−','0','+'],['−','−','−','0','+','+','+']];
    return frame(title+'　／　x = '+fmt(v),multi?<><g transform="translate(0 8) scale(1 .66)">{curve}</g>
      {series(3,i=><>{label(43,189+i*30,['x','一階','二階'][i],grey,14)}
        {series(7,j=>{
          const active=v===0?3:v===1?5:v===-1?1:v<-1?0:v<0?2:v<1?4:6;
          return label(88+j*51,189+i*30,i?symbols[i-1][j]:['<−1','−1','−½','0','½','1','>1'][j],j===active?gold:ink,j===active?19:14);
        })}</>)}
    </>:curve, multi?'一階 '+fmt(d)+'　二階 '+fmt(dd):
      '斜率 '+fmt(d)+(d===0?'　水平 →':d>0?'　上升 ↗':'　下降 ↘'),show);
  }
  if(id==='2-4.2'){
    const g=graph(0,32,0,b?90:1550);
    const cost=(q:number)=>b?2*q+10:q*q+10*q+100,rev=(q:number)=>b?50:50*q;
    return frame(b?'藍色邊際收入　橘色邊際成本':'藍色收入　橘色成本',g.area(g.plot(rev),g.plot(cost,gold),
      g.seg(v,rev(v),v,cost(v),teal,false,5),g.at(v,rev(v)),g.at(v,cost(v),gold)),
      (b?'邊際利潤 ':'利潤 ')+fmt(rev(v)-cost(v))+(b?' 元／本':' 元'),show);
  }
  const g=graph(b?15:0,b?21:30,b?198:-100,b?207:340);
  const f=(q:number)=>b?206.25-(q-17.5)**2:300-(q-20)**2;
  return frame(b?'整本接單　頂點在 17.5':'今日可印 0 至 '+v+' 本',g.area(
    g.plot(f,grey),b?series(5,i=>g.at(16+i,f(16+i),16+i===v?gold:blue)):g.plot(f,blue,0,v),
    g.seg(v,b?198:-100,v,f(v),gold,true),g.at(v,f(v),gold),
    !b&&label(115,80,'產能上限',ink)),v+' 本　利潤 '+fmt(f(v))+' 元',show);
}
