import {frame,series,seq,graph,fmt,rad,box,line,label,dot,blue,teal,gold,grey} from './graphics';
const polar=(r:number,a:number):[number,number]=>[r*Math.cos(rad(a)),r*Math.sin(rad(a))];
const z=(x:number,y:number)=>!y?fmt(x):!x?fmt(y)+'i':fmt(x)+(y<0?' − ':' + ')+fmt(Math.abs(y))+'i';

export function complex(id:string,t:number,b:boolean,show:boolean){
  const scale=id==='2-4.1'&&b?18:id==='2-1.1'&&!b?1.35:id==='2-2.2'||id==='2-1.2'?4.6:3.45;
  const g=graph(-scale*1.75,scale*1.75,-scale,scale,true);
  const grid=(...items:Parameters<typeof g.area>)=>g.area(
    label(400,168,'實',grey),label(188,56,'虛',grey),...items);
  const pin=(a:number,r=1,c=gold)=><>{g.seg(0,0,...polar(r,a),c)}{g.at(...polar(r,a),c)}</>;
  switch(id){
    case '2-1.1': {
      const names=['1','i','−1','−i'];
      return b?frame('純虛數的平方',grid(g.seg(0,0,0,t,blue),g.at(0,t),g.at(-t*t,0,gold)),
        `(${t}i)² = ${fmt(-t*t)}`,show):
        frame('每次轉四分之一圈',grid(g.oval(0,0,1,1,grey),series(4,i=>{
          const [x,y]=polar(1,i*90);
          return <>{g.at(x,y,blue,true)}{label(g.X(x)+20,g.Y(y)-8,names[i],blue,17)}</>;
        }),pin(90*t)),`第 ${t} 步　${names[t%4]}`,show);
    }
    case '2-1.2':
    case '2-2.2': {
      const prod=id==='2-1.2',a=prod&&b?3:t,x=prod&&!b?t:2,y=prod?(b?t:2):-t;
      return frame(prod?'兩點代表相乘的兩個數':b?'代入鏡射點':'共軛的和與積',
        grid(g.seg(2,a,x,y,grey,true),g.seg(0,0,2,a,blue),g.seg(0,0,x,y,gold),g.at(2,a),g.at(x,y,gold,x===2&&y===a),
          label(g.X(2)+15,g.Y(a)-11,z(2,a),blue,15,'start'),label(g.X(x)-15,g.Y(y)+17,z(x,y),gold,15,'end')),
        prod?`乘積 ${z(2*x-a*y,2*y+a*x)}`:b?`代入結果 ${z(0,-2*t)}`:`和為 4　積為 ${4+t*t}`,show);
    }
    case '2-2.1': {
      if(b)return frame('在相同位置疊加因式',<>
        {line(54,215,386,215)}{box(76,179,92,32,blue,.17,5)}
        {label(122,201,'x + 1',blue,18)}
        {series(t,i=><>{box(270,179-38*i,92,32,gold,.23,5)}
          {label(316,201-38*i,'x − 1',gold,18)}</>)}
        {label(122,240,'−1')}{label(316,240,'1')}
      </>,`${t+1} 個一次因式，兩個相異根`,show);
      return frame('實函數　　　　　　　複平面',<>
        {line(25,150,207,150)}{line(112,57,112,240)}
        <polyline points={seq(81).map(i=>{const x=i/32-1;return [112+60*x,150-20*(x-1)*(x*x+1)].join(',')}).join(' ')} stroke={blue} strokeWidth="3" fill="none"/>
        {line(239,150,414,150)}{line(327,52,327,246)}
        {t>0&&dot(172,150,gold)}{series(t,i=>{
          const x=[387,327,327][i],y=[150,90,210][i];
          return <>{dot(x,y,gold)}{label(x+16,y-9,['1','i','−i'][i],gold,18)}</>;
        })}
      </>,`實根 ${Math.min(1,t)} 個　已標出 ${t} 根`,show);
    }
    case '2-3.1':{
      const [x,y]=polar(2,t),k=b?0:1;
      return frame(b?'走折線或走直線':'差向量與平移',grid(!b&&g.oval(1,1,2,2,grey),
        g.seg(0,0,1,k,blue),g.seg(1,k,1+x,k+y,gold,false,5),
        b?g.seg(0,0,1+x,y,teal,true):g.seg(0,0,x,y,gold,true),
        g.at(1,k),g.at(1+x,k+y,gold),!b&&g.at(x,y,gold,true)),
        b?`兩段合計 3　直線距離 ≈ ${fmt(Math.hypot(1+x,y))}`:`差向量 ≈ (${fmt(x)}, ${fmt(y)})　長度 2`,show);
    }
    case '2-3.2':{
      const a=b?120:t,r=b?t:2,[x,y]=polar(r,a);
      return frame(`長度 ${r}　輸入角 ${a}°`,grid(g.oval(0,0,r,r,grey),g.seg(x,0,x,y,blue,true),g.seg(0,y,x,y,blue,true),
        r>0&&g.path(seq(81).map(i=>polar(.7+.23*i/80,a*i/80)),teal),pin(a,r)),
        r?`坐標約 (${fmt(x)}, ${fmt(y)})`:'原點無幅角',show);
    }
    case '2-3.3':{
      const a=b?90-t:t,r=b?1:2;
      const sheet=(size:number,angle:number,c:string)=>g.path([[0,0],polar(size,angle),polar(size,angle+90),[0,0]],c,c);
      return frame(b?'先縮成一半，再順時針轉':'伸縮與旋轉',grid(sheet(1,0,grey),sheet(r,a,blue),g.at(1,0,grey,true),pin(a,r,gold)),
        `原來的 1 移到 ${z(...polar(r,a).map(v=>+v.toFixed(2)) as [number,number])}`,show);
    }
    case '2-4.1':{
      const r=b?2:1,a=b?90:36;
      const h=graph(b?-18:-1.7,b?18:1.7,b?-18:-1.3,b?18:1.3,true);
      return frame(b?'每步模乘二，角加 90°':'每步角加 36°',h.area(!b&&h.oval(0,0,1,1,grey),
        h.path(seq(t+1).map(i=>polar(r**i,i*a)),blue),series(t,i=>h.at(...polar(r**i,i*a))),
        h.seg(0,0,...polar(r**t,t*a),gold),h.at(...polar(r**t,t*a),gold)),
      `模 ${r**t}　累計 ${t*a}°`,show);
    }
    case '2-4.2':
    case '2-4.3':{
      const quartic=id==='2-4.3',pair=b&&quartic,n=quartic?4:b?t:3,angle=(i:number)=>(quartic?45:0)+360*i/n;
      const num=b?n:t+1;
      return frame(pair?'和編號 0 配對':quartic?'四次方等於 −16':'單位根',grid(g.oval(0,0,2,2,grey),
        pair&&g.seg(...polar(2,45),...polar(2,angle(t)),gold,true),
        series(num,i=>{
          const a=angle(i),[x,y]=polar(2.85,a);
          return <>{g.at(...polar(2,a),blue)}
            {i<n&&label(g.X(x),g.Y(y)+5,quartic?String(i):fmt(a)+'°',blue,14)}</>;
        }),(!b||pair)&&pin(angle(t),2)),
        pair?['','和是純虛數','和為零，積不是實數','和與積都是實數'][t]:
        b?`相鄰間隔 360° ÷ ${n}`:`目前 ${angle(t)}°　相異位置 ${Math.min(n,num)} 個`,show);
    }
    default:throw Error(id);
  }
}
