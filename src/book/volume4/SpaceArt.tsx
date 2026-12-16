import { blue, fmt, gold, grey, ink, label, rad, teal } from '../chapter3/drawing';
import { dot, line, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

type P=[number,number,number];
const O:P=[0,0,0];
const sum=(a:P,b:P):P=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const xyz=(a:P)=>'('+a.map(fmt).join(', ')+')';
const {sin,cos,hypot,abs}=Math;
function values(a:string,b:string,c:string,d:string){
  return <>{label(359,96,a,grey,16)}{label(359,126,b,blue,18)}
    {label(359,172,c,grey,16)}{label(359,202,d,teal,18)}</>;
}

// Orthographic camera. Tilt is measured from the overhead view. A 90° tilt
// with zero azimuth gives a true-scale xz section rather than a foreshortened angle.
function camera(center:P,k:number,tilt=64,azimuth=32){
  const t=rad(tilt),r=rad(azimuth);
  function xy(p:P):[number,number]{
    const [x,y,z]=p.map((v,i)=>v-center[i]);
    return [149+k*(x*cos(r)-y*sin(r)),146-k*(z*sin(t)+(x*sin(r)+y*cos(r))*cos(t))];
  }
  const edge=(a:P,b:P,c=grey,w=2,dash=false)=>line(...xy(a),...xy(b),c,w,dash);
  const point=(p:P,c=gold)=>dot(...xy(p),c);
  const face=(ps:P[],c=teal)=><polygon points={ps.map(p=>xy(p).join(',')).join(' ')}
    stroke={c} strokeWidth="1.5" fill={c} fillOpacity=".12"/>;
  const arrow=(a:P,b:P,c=teal)=>{
    const [u,v]=xy(a),[x,y]=xy(b),d=hypot(x-u,y-v);
    if(d<1)return point(b,c);
    return <g transform={`translate(${x} ${y}) rotate(${Math.atan2(y-v,x-u)*180/Math.PI})`}>
      {line(-d,0,-7,0,c,3)}<path d="M0 0 L-11 5 L-11 -5 Z" fill={c}/>
    </g>;
  };
  const axes=(len:number)=><>{edge(O,[len,0,0])}{edge(O,[0,len,0])}{edge(O,[0,0,len])}
    {([ [len,0,0],[0,len,0],[0,0,len] ] as P[]).map((p,i)=>{
      const [x,y]=xy(p);
      return <g key={i}>{label(x+(i===2?0:i===0?12:-12),y+(i===2?-6:5),'xyz'[i],grey,14)}</g>;
    })}</>;
  return {edge,face,point,arrow,axes};
}
const location:Illustration=(v,alt,show)=>{
  const g=camera([1.5,2,alt?0:6],alt?7.3:12,73),p:P=[3,4,v],b:P=[3,4,0];
  return stage('空間位置與地面投影',<>
    {g.face([O,[3,0,0],b,[0,4,0]],blue)}
    {g.edge(O,b,blue)}{g.edge(b,p,gold,2,true)}{g.arrow(O,p)}
    {alt&&g.point([3,4,12],blue)}{g.point(b,blue)}{g.point(p)}
    {values('地面投影','(3, 4, 0)','現在位置',xyz(p))}
  </>,`地面距離 5　空間距離約 ${fmt(hypot(5,v))}`,'地面投影不隨高度改變。',show);
};
function tracks(a:number,h:number,x:number,show:boolean,shortest=false){
  // Keep the ground fixed as the second track moves through negative heights.
  const g=camera([0,0,shortest ? 0.5 : 1.5],shortest ? 19 : 20,a,32),p:P=[x,0,0],q:P=[0,0,h];
  return stage(shortest?'兩條軌道間的連線':'改變視角與高度',<>
    {g.edge([-5,0,0],[5,0,0],blue,5)}{g.edge([0,-5,h],[0,5,h],teal,5)}
    {g.edge(p,q,gold,3,true)}{g.point(p,blue)}{g.point(q,teal)}
    {values('地面上的點',xyz(p),'另一線上的點',xyz(q))}
  </>,`兩點距離約 ${fmt(hypot(h,x))}`,h===0?'兩條直線相交。':a===0?'兩點的俯視投影重疊。':'直線分別在兩個高度。',show);
}
const crossing:Illustration=(v,alt,show)=>tracks(alt?60:v,alt?v:3,0,show);
const shortest:Illustration=(v,alt,show)=>tracks(58,alt?v:3,alt?0:v,show,true);
const book:Illustration=(v,alt,show)=>{
  const g=camera([0,0,1.2],26),t=rad(v),x=3*cos(t),z=3*sin(t);
  return stage('書頁與垂直書脊的截面',<>
    {g.face([[0,-2,0],[3,-2,0],[3,2,0],[0,2,0]],blue)}
    {g.face([[0,-2,0],[x,-2,z],[x,2,z],[0,2,0]])}
    {g.edge([0,-2,0],[0,2,0],ink,3)}{g.edge(O,[x,0,z],gold,3)}{g.edge(O,[3,0,0],blue,3)}
    {line(270,194,414,194,grey,1,true)}{line(342,194,414,194,blue,3)}
    {line(342,194,342+72*cos(t),194-72*sin(t),gold,3)}
    <path d={`M373 194 A31 31 0 0 0 ${342+31*cos(t)} ${194-31*sin(t)}`} fill="none" stroke={teal} strokeWidth="2"/>
    {label(342,90,'正截面',ink,16)}
  </>,alt?`指定角 ${v}°　鄰角 ${180-v}°`:`二面角 ${v}°`,'兩射線均垂直於書脊。',show);
};
const product:Illustration=(v,alt,show)=>{
  const g=camera([.5,.5,0],32,78),a:P=[1,1,alt?v:1],b:P=[1,1,alt?-2:v];
  const n=2+a[2]*b[2];
  return stage('水平分量相同，高度不同',<>
    {g.axes(2.2)}{g.edge(a,b,grey,1.5,true)}
    {g.arrow(O,a,blue)}{g.arrow(O,b)}{g.point([1,1,0],gold)}
    {values('第一支',xyz(a),'第二支',xyz(b))}
  </>,'內積 '+fmt(n),n===0?'兩支箭頭垂直。':n<0?'內積為負。':'內積為正。',show);
};
const foot:Illustration=(v,alt,show)=>{
  const t=alt?2:v,z=alt?v:2,g=camera([2,2,1.5],34,50,-22),p:P=[3,1,z],q:P=[t,t,0];
  return stage('點與軌道的最短距離',<>
    {g.edge(O,[4,4,0],blue,4)}{g.edge([3,1,0],p,grey,1,true)}
    {g.edge(p,q,gold,3)}{g.point(q,teal)}{g.point(p)}
    {values('點 P',xyz(p),'軌道點 Q',xyz(q))}
  </>,'連線長度約 '+fmt(hypot(3-t,1-t,z)),`連線與軌道方向的內積為 ${fmt(4-2*t)}。`,show);
};
const cross:Illustration=(v,alt,show)=>{
  const a:P=[2,0,0],b:P=alt?[1,1,v]:[1,v,0],n:P=[0,-2*b[2],2*b[1]];
  const g=camera([1,0,0],22,72,38);
  return stage('外積方向與面積',<>
    {g.face([O,a,sum(a,b),b])}{g.arrow(O,a,blue)}{g.arrow(O,b,gold)}
    {g.arrow(O,n)}{values('第二邊',xyz(b),'外積',show?xyz(n):'？')}
  </>,'平行四邊形面積約 '+fmt(hypot(...n)),hypot(...n)===0?'兩邊平行，外積為零向量。':'綠色箭頭垂直於兩邊。',show);
};
const volume:Illustration=(v,alt,show)=>{
  const h=alt?v:4,k=alt?2:v,g=camera([2,1,alt?0:2],alt?20:28,72);
  const base:P[]=[O,[3,0,0],[3,2,0],[0,2,0]],top=base.map(p=>sum(p,[k,0,h]));
  return stage('平行六面體',<>
    {g.face(base,blue)}
    {base.map((p,i)=><g key={i}>{g.edge(p,top[i],grey,2,i>1)}</g>)}
    {g.face(top)}{g.edge([k,0,0],top[0],gold,3,true)}{g.point(top[0])}
    {values('底面積','6','有向高度',fmt(h))}
  </>,`行列式 ${fmt(6*h)}　體積 ${6*abs(h)}`,'只取垂直於底面的分量。',show);
};

const plane:Illustration=(v,alt,show)=>{
  const g=camera([0,0,2],23,90,0),a=alt?v:1,x=alt?0:v,p:P=[x,0,2-a*x],d=3/Math.max(1,abs(a));
  return stage('沿 y 軸看平面截線',<>
    {g.edge([-4,0,0],[4,0,0])}{g.edge([0,0,-1],[0,0,5])}
    {alt&&g.edge([-3,0,5],[3,0,-1],blue,2,true)}
    {g.edge([-d,0,2+a*d],[d,0,2-a*d],teal,3)}
    {g.arrow(p,sum(p,[a,0,1]),gold)}{g.point(p)}
    {values('法向量',xyz([a,0,1]),'板上的點',xyz(p))}
  </>,`${fmt(a)} × x ＋ z = 2`,'橙色箭頭與截線垂直。',show);
};
const distance:Illustration=(v,alt,show)=>{
  const g=camera([0,0,alt?0:2],alt?16:17,90,0),p:P=alt?O:[0,0,v],offset=alt?v:0;
  const s=(4*p[2]-offset)/25,q:P=[-3*s,0,p[2]-4*s];
  const cut=(d:number,c:string)=>g.edge([-4,0,(d+12)/4],[4,0,(d-12)/4],c,3);
  return stage('平行面與法線截面',<>
    {alt&&cut(0,blue)}{cut(offset,teal)}{g.edge(O,p,grey,2,true)}
    {g.edge(p,q,gold,3)}{g.point(q)}{g.point(p,blue)}
    {values('法向量長','5',alt?'常數差':'點的高度',fmt(v))}
  </>,'最短距離 '+fmt(5*abs(s)),'橙色線段沿法向量方向。',show);
};
const param:Illustration=(v,alt,show)=>{
  const g=camera([2,2,1],24),t=v,p:P=[1+2*t,2,1+t];
  return stage(alt?'固定參數 1，改變方向倍率':'同一個參數決定三個坐標',<>
    {g.axes(4)}
    {(!alt||v!==0)&&g.edge([-3,2,-1],[5,2,3],teal,3)}
    {g.point([1,2,1],blue)}{g.point(p)}
    {values('方向向量',xyz(alt?[2*v,0,v]:[2,0,1]),'所在位置',xyz(p))}
  </>,'固定坐標 y = 2',alt&&v===0?'方向為零，軌跡縮成一點。':'藍點代表固定起點。',show);
};
const intersect:Illustration=(v,alt,show)=>{
  const g=camera([2,0,1.5],25,90,0),k=alt?v:-1;
  const p=(t:number):P=>[t,0,3+k*t];
  const end=alt?k>0?1.5/k:k<0?4.5/-k:5:5;
  return stage('光線與水平桌面',<>
    {g.edge([-2,0,0],[6,0,0],blue,4)}
    {g.arrow(p(0),p(end))}{g.point(p(0),blue)}
    {!alt&&g.point(p(v))}
    {values('起點高度','3',alt?'高度變化率':'目前高度',fmt(alt?k:3-v))}
  </>,alt?k===0?'沒有交點':'直線交點參數 '+fmt(-3/k):`t = ${v}　高度 ${fmt(3-v)}`,
    alt&&k>0?'交點在射線起點後方。':'藍線是桌面的截線。',show);
};
export const spaceArt={
  'ⅣA·1-1.1':location,'ⅣA·1-1.2':crossing,'ⅣA·1-1.3':book,
  'ⅣA·1-2.1':product,'ⅣA·1-2.2':foot,'ⅣA·1-3.1':cross,'ⅣA·1-3.2':volume,
  'ⅣA·2-1.1':plane,'ⅣA·2-1.2':distance,
  'ⅣA·2-2.1':param,'ⅣA·2-2.2':intersect,'ⅣA·2-2.3':shortest,
};
