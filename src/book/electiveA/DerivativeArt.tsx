import {blue,teal,gold,grey,ink,line,box,dot,center,label,chain,series,graph,fmt,frame} from './graphics';

export function derivatives(id:string,t:number,b:boolean,show:boolean){
  switch(id){
    case '2-1.2': {
      const f=(x:number)=>b?Math.abs(x):x*x,g=graph(-1.25,1.25,-.5,1.3,true);
      return frame(b?'y = |x|':'y = x²',g.area(g.plot(f),t!==0&&g.plot(x=>x*f(t)/t,gold),
        g.at(0,0),g.seg(t,0,t,f(t),grey,true),g.at(t,f(t),gold)),
      t===0?'同一點，無法讀出差商':`h = ${fmt(t)}　割線斜率 ${fmt(f(t)/t)}`,show);
    }
    case '2-1.3': {
      const a=b?1:t,k=b?t:0,X=(x:number)=>220+78*x,Y=(y:number)=>120-12*y,Z=(y:number)=>205-11*y;
      return frame(`原圖 y = x² ${k===0?'':k>0?'+ '+k:'− '+(-k)}`,<>
        {line(40,120,400,120)}{line(40,205,400,205)}
        {line(220,43,220,150)}{line(220,155,220,256)}
        <path d={`M64 ${Y(4+k)} Q220 ${Y(-4+k)} 376 ${Y(4+k)}`} stroke={blue} fill="none" strokeWidth="3"/>
        {line(X(a-.4),Y(a*a+k-.8*a),X(a+.4),Y(a*a+k+.8*a),gold,3)}
        {line(X(a),Y(a*a+k),X(a),Z(2*a),gold,2,true)}
        {dot(X(a),Y(a*a+k),gold)}{line(64,249,376,161,teal,3)}{dot(X(a),Z(2*a),teal)}
        {label(84,180,'斜率',teal)}
      </>,`x = ${fmt(a)}　高度 ${fmt(a*a+k)}　斜率 ${fmt(2*a)}`,show);
    }
    case '2-2.1':
    case '2-2.2': {
      const square=id==='2-2.1';
      if(square&&b)return frame('每排選一個 h，其餘選 x',series(t,i=>series(t,j=>{
        const x=220+47*(j-(t-1)/2),y=148+35*(i-(t-1)/2),c=i===j?gold:blue;
        return <>{box(x-19,y-15,38,30,c,i===j?.25:.04,5)}{label(x,y+5,i===j?'h':'x',c,17)}</>;
      })),`共 ${t} 種選法`,show);
      const h=b?.5:t,k=b?t:1,u=square?3:4,v=square?3:2,w=u*38,r=v*38,x=220-(w+h*38)/2,y=151+(r+h*k*38)/2;
      return frame(b?'向右增加 h，向上增加 kh':'新增的面積',<>
        {box(x,y-r,w,r)}{label(x+w/2,y-r/2,`${u} × ${v}`,blue,19)}
        {h>0&&box(x+w,y-r,38*h,r,teal,.28)}
        {k*h>0&&<>{box(x,y-r-38*h*k,w,38*h*k,gold,.24)}
          {box(x+w,y-r-38*h*k,38*h,38*h*k,ink,.46)}</>}
        {label(x+w+38*h+28,y-r/2+5,fmt(v*h),teal)}
        {label(x-29,y-r-19*h*k+5,fmt(u*k*h),gold)}
      </>,`兩條帶 ${fmt(v*h+u*k*h)}　小角 ${fmt(k*h*h)}`,show);
    }
    case '2-2.3': {
      const u=b?4-t:2*t-1,d=b?3*u*u:2*u;
      return frame(b?`先減 ${t}，再立方`:'先乘 2 減 1，再平方',<>
        {center(76,'輸入　　　　 中間值　　　　 輸出')}
        {chain(fmt(b?4:t),fmt(u),fmt(b?u**3:u*u))}
        {label(151,215,`× ${b?1:2}`,gold,18)}{label(289,215,`× ${fmt(d)}`,teal,18)}
      </>,`局部倍率相乘　${fmt(d*(b?1:2))}`,show);
    }
    case '2-3.1':
    case '2-3.2': {
      const turn=id==='2-3.1';
      const f=(x:number)=>turn?(b?x**3:x*x):b?x**4:8*x-x*x;
      const d=turn?(b?3*t*t:2*t):b?4*t**3:8-2*t;
      const g=turn?(b?graph(-2.2,2.2,-9,9):graph(-2.2,2.2,-1,5)):b?graph(-1.1,1.1,-.2,1.2):graph(-.3,4.4,-2,19);
      return frame(turn?(b?'y = x³':'y = x²'):b?'y = x⁴':'y = 8x − x²',
        g.area(g.plot(f),g.plot(x=>f(t)+d*(x-t),gold),g.at(t,f(t),teal)),
        `斜率 ${fmt(d)}`+(turn?'':`　斜率的變化率 ${fmt(b?12*t*t:-2)}`),show);
    }
    case '2-3.3': {
      const g=graph(1,3,-3,28),h=b?.1:t,n=b?t:1,
        f=(x:number)=>8+(n>=1?12*(x-2):0)+(n>=2?6*(x-2)**2:0)+(n>=3?(x-2)**3:0);
      return frame(b?`保留到 ${n} 次項`:'在 2 附近放大看',g.area(g.plot(x=>x**3),g.plot(f,gold),
        g.at(2,8),g.seg(2+h,f(2+h),2+h,(2+h)**3,teal,false,5),g.at(2+h,f(2+h),gold)),
      `估計 ${Number(f(2+h).toFixed(3))}　實際 ${Number(((2+h)**3).toFixed(3))}`,show);
    }
    case '2-4.1': {
      const f=(x:number)=>b?x*x-2:x**3+x-1,d=(x:number)=>b?2*x:3*x*x+1;
      let a=b?t:1;
      const g=b?graph(-2.4,2.4,-2.5,3):graph(.4,1.1,-.6,1.2);
      const steps=series(b?0:t,()=>{
        const x=a;
        a-=f(x)/d(x);
        return <>{g.seg(x,f(x),a,0,teal)}{g.seg(a,0,a,f(a),teal,true)}</>;
      });
      return frame(b?'y = x² − 2':'y = x³ + x − 1',g.area(g.plot(f),steps,
        g.plot(x=>f(a)+d(a)*(x-a),gold),g.at(a,f(a)),a!==0&&g.at(a-f(a)/d(a),0,gold)),
      a===0?'水平切線，沒有下一個估計':b?`下一步 ${fmt(a-f(a)/d(a))}`:`第 ${t} 輪　x ≈ ${a.toFixed(6)}`,show);
    }
    case '2-4.2': {
      const g=graph(-2.3,1.3,-.25,2.3,true),x=b?-2+2**-t:t;
      return frame(b?'−2 < x ≤ 1':'−2 ≤ x ≤ 1',g.area(g.path([[-2,2],[0,0],[1,1]]),g.at(-2,2,blue,b),
        g.at(1,1),g.seg(x,0,x,Math.abs(x),grey,true),g.at(x,Math.abs(x),gold)),
        `x = ${x}　高度 ${Math.abs(x)}`,show);
    }
    case '2-4.3': {
      const f=(x:number)=>x*(12-2*x)**2,g=graph(.5,4.5,-8,145),a=t*16;
      return frame(b?'剪角與容積':'邊長 12 公分的紙板',b?g.area(g.plot(f,blue,1,4),g.at(1,f(1)),g.at(4,f(4)),
        g.seg(t,0,t,f(t),gold,true),g.at(t,f(t),gold)):<>
        {box(124,51,192,192,blue,.04)}
        {series(4,i=>box(124+(i%2)*(192-a),51+Math.floor(i/2)*(192-a),a,a,gold,.35))}
        {box(124+a,51+a,192-2*a,192-2*a,teal,.24)}
        {center(153,`底邊 ${12-2*t}`,teal)}
      </>,`高 ${t}　容積 ${Number(f(t).toFixed(3))} 立方公分`,show);
    }
    default:throw Error(id);
  }
}
