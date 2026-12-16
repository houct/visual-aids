import { blue, fmt, gold, grey, label, teal } from '../chapter3/drawing';
import { box, dot, line, seq, stage } from '../foundations/visuals';
import { guidedChapter, type Illustration } from '../foundations/guidedChapter';
import { one } from './one';
import { two } from './two';

const mean=(xs:number[])=>xs.reduce((s,x)=>s+x,0)/xs.length;
const axis=(x:(n:number)=>number, ticks:number[], y:number)=><>
  {line(24,y,416,y,grey,1)}
  {ticks.map(n=><g key={n}>{line(x(n),y-3,x(n),y+4)}{label(x(n),y+22,fmt(n),grey,14)}</g>)}
</>;

const waiting:Illustration=(v,alt,show)=>{
  const xs=alt?[2,3,4,v]:[2,3,3,4,v], m=mean(xs), mid=alt?3.5:3;
  const x=(n:number)=>30+18.5*n;
  return stage('等車時間（分鐘）',<>
    {axis(x,seq(11).map(i=>i*2),202)}
    {xs.map((a,i)=><g key={i}>{dot(x(a),179-18*xs.slice(0,i).filter(z=>z===a).length,blue)}</g>)}
    {show && <>
      {line(x(m),77,x(m),200,gold,2,true)}
      {line(x(mid),121,x(mid),200,teal,2,true)}
      {label(x(m)+10,71,'平均 '+fmt(m),gold,17)}
      {label(x(mid)+10,115,'中位數 '+mid,teal,17)}
    </>}
  </>,xs.join('　·　'),`平均 ${fmt(m)}，中位數 ${mid}。`,show);
};
const quartiles:Illustration=(v,alt,show)=>{
  const end=alt?24:v, seventh=alt?v:14, q=(12+seventh)/2;
  const x=(n:number)=>28+n*14.5;
  return stage('跑步秒數',<>
    {axis(x,seq(7).map(i=>4*i),212)}
    {[2,4,6,8,10,12,seventh,end].map(n=><g key={n}>{dot(x(n),76,blue)}{label(x(n),61,String(n),blue,14)}</g>)}
    {line(x(2),151,x(5),151)}{line(x(q),151,x(end),151)}
    {[2,end].map(n=><g key={n}>{line(x(n),135,x(n),167)}</g>)}
    {box(x(5),125,x(q)-x(5),52,teal)}
    {line(x(9),125,x(9),177,gold,3)}
    {[5,9,q].map(n=><g key={n}>{label(x(n),115,String(n),n===9?gold:teal,16)}</g>)}
  </>,`盒長 ${q-5} 秒，全距 ${end-2} 秒`,`四分位數為 5、9、${q}。`,show);
};
const spread:Illustration=(v,alt,show)=>{
  const x=(a:number)=>220+34*(a-5);
  return stage('平均落在 5 公尺',<>
    {axis(x,seq(11),208)}
    {line(220,58,220,205,grey,1,true)}
    {[-v,v].map((d,i)=>{
      const c=i?teal:blue;
      return <g key={i}>
        {alt&&v>0&&box(Math.min(x(5+d),220),195-v*34,v*34,v*34,c,.17)}
        {line(x(5+d),195,220,195,c,3)}{dot(x(5+d),195,c)}
        {label(220+(i?91:-91),alt?150:133,alt?'面積 '+v*v:'偏差 '+fmt(d),c,17)}
      </g>;
    })}
  </>,alt?`平方平均 = ${v*v}`:`兩球落在 ${5-v} 與 ${5+v}`,alt?`標準差為 ${v} 公尺。`:'偏差相加為零。',show);
};
const transform:Illustration=(v,alt,show)=>{
  const x=(a:number)=>220+15*a;
  const f=(a:number)=>alt?a*v:a+v;
  return stage(alt?'每個分數乘 '+fmt(v):'每人加 '+v+' 分',<>
    {axis(x,[-12,-8,-4,0,4,8,12],215)}
    {[[2,4,6],[f(2),f(4),f(6)]].map(([a,m,b],i)=>{
      const y=91+i*87;
      return <g key={i}>
        {line(x(a),y,x(b),y,grey)}
        {line(x(m),y-14,x(m),y+14,gold,3)}
        {dot(x(a),y,blue)}{dot(x(b),y,teal)}
        {label(x(m),y-22,(i?'新平均 ':'原平均 ')+fmt(m),gold,16)}
      </g>;
    })}
  </>,`新標準差 ${Math.abs(f(6)-f(2))/2}`,`分數變為 ${fmt(f(2))} 和 ${fmt(f(6))}。`,show);
};

function grid(xs:number[],ys:number[],xMax:number,yMin:number,yMax:number){
  const x=(n:number)=>64+n*320/xMax, y=(n:number)=>231-(n-yMin)*172/(yMax-yMin);
  const frame=<>
    {line(64,49,64,231)}{line(64,y(0),391,y(0))}
    {seq(xMax).map(i=><g key={i}>
      {line(x(i+1),54,x(i+1),231,'#dedbd3',1)}
      {label(x(i+1),249,String(i+1),grey,14)}
    </g>)}
    {[yMin, (yMax+yMin)/2, yMax].map(t=><g key={t}>{label(43,y(t)+4,fmt(t),grey,14)}</g>)}
    {label(410,y(0)+5,'x')}{label(65,45,'y')}
  </>;
  const points=xs.map((a,i)=><g key={i}>{dot(x(a),y(ys[i]),blue)}</g>);
  return {x,y,frame,points};
}
const pairing:Illustration=(v,alt,show)=>{
  const xs=alt?[5]:[1,2,3,4,5],ys=alt?[v]:[[1,2,3,4,5],[5,2,3,4,1],[5,4,3,2,1]][v];
  const g=grid(xs,ys,5,0,6);
  return stage('第一次 x　／　第二次 y',<>
    {g.frame}
    {line(g.x(3),54,g.x(3),231,teal,2,true)}
    {line(64,g.y(3),392,g.y(3),teal,2,true)}
    {alt && box(g.x(3),Math.min(g.y(3),g.y(v)),128,Math.abs(g.y(3)-g.y(v)),gold)}
    {g.points}
  </>,alt?`偏差乘積 = ${fmt(2*(v-3))}`:'配對後的 y：'+ys.join('、'),alt?`觀察點 (5, ${v})`:'平均點仍為 (3, 3)。',show);
};
const correlation:Illustration=(v,alt,show)=>{
  const xs=[1,2,3,4,5], ys=xs.map(x=>alt?(1-v/2)*(x-3)+v/2*(x-3)**2:v*x);
  const g=grid(xs,ys,5,alt?-2:0,alt?4:16);
  const dy=ys.map(y=>y-mean(ys)),cov=mean(dy.map((d,i)=>d*(i-2)));
  const r=cov/Math.sqrt(2*mean(dy.map(d=>d*d)));
  return stage(alt?'從直線到拋物線':'同一組資料換單位',<>
    {g.frame}
    {line(g.x(3),54,g.x(3),231,teal,1.6,true)}
    {line(64,g.y(mean(ys)),392,g.y(mean(ys)),teal,1.6,true)}
    {g.points}
  </>,alt?`相關係數 r ≈ ${fmt(r)}`:`共變異數 ${cov}，縱向標準差為原來 ${v} 倍`,'縱座標：'+ys.map(fmt).join('、'),show);
};
const fit:Illustration=(v,alt,show)=>{
  const xs=[1,2,3],ys=[2,5,5],b=alt?1.5:v,h=alt?v:0;
  const f=(x:number)=>4+b*(x-2)+h, g=grid(xs,ys,4,0,8);
  const error=xs.reduce((sum,x,i)=>sum+(ys[i]-f(x))**2,0);
  return stage('廣告份數 x　／　來客數 y',<>
    {g.frame}
    {line(g.x(.8),g.y(f(.8)),g.x(3.2),g.y(f(3.2)),teal,3)}
    {show&&xs.map((x,i)=><g key={i}>{line(g.x(x),g.y(f(x)),g.x(x),g.y(ys[i]),gold,4)}</g>)}
    {dot(g.x(2),g.y(4),teal,true)}{g.points}
  </>,`殘差平方和 ${error}`,'預測值：'+xs.map(x=>fmt(f(x))).join('、'),show);
};
export default guidedChapter({...one,...two},{
  'Ⅱ·2-1.1':waiting,'Ⅱ·2-1.2':quartiles,'Ⅱ·2-1.3':spread,'Ⅱ·2-1.4':transform,
  'Ⅱ·2-2.1':pairing,'Ⅱ·2-2.2':correlation,'Ⅱ·2-2.3':fit,
});
