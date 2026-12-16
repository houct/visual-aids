import { blue, fmt, gold, grey, ink, label, rad, teal } from '../chapter3/drawing';
import { dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

type Point=[number,number];
const O:Point=[0,0];
const add=([x,y]:Point,[u,v]:Point):Point=>[x+u,y+v];
const mul=([x,y]:Point,k:number):Point=>[x*k,y*k];
const polar=(r:number,d:number):Point=>[r*Math.cos(rad(d)),r*Math.sin(rad(d))];
const pair=([x,y]:Point)=>`(${fmt(x)}, ${fmt(y)})`;
const info=(a:string,b:string,c:string,d:string)=><>
  {label(359,96,a,grey,16)}{label(359,125,b,blue,19)}
  {label(359,172,c,grey,16)}{label(359,201,d,teal,19)}
</>;

// Keep grid cells square so lengths, angles and perpendicular projections remain comparable.
function grid(x0:number,x1:number,y0:number,y1:number){
  const k=Math.min(258/(x1-x0),184/(y1-y0));
  const px=(x:number)=>151+(x-(x0+x1)/2)*k;
  const py=(y:number)=>145-(y-(y0+y1)/2)*k;
  const segment=([x,y]:Point,[u,v]:Point,c=grey,dash=true,w=1.6)=>line(px(x),py(y),px(u),py(v),c,w,dash);
  const mark=([x,y]:Point,c=gold)=>dot(px(x),py(y),c);
  const arrow=(a:Point,b:Point,c=blue,w=3.1)=>{
    const [x,y]=b,u=px(x),v=py(y),dx=u-px(a[0]),dy=v-py(a[1]),length=Math.hypot(dx,dy);
    if(length<.01)return <circle cx={u} cy={v} r="6" stroke={c} strokeWidth="3" fill="#fff"/>;
    const angle=Math.atan2(dy,dx)*180/Math.PI,tip=Math.min(11,length*.6);
    return <g transform={`translate(${u} ${v}) rotate(${angle})`}>
      {line(-length,0,-tip*.72,0,c,w)}
      <path d={`M0 0 L-${tip} -5.5 L-${tip} 5.5 Z`} fill={c}/>
    </g>;
  };
  const polygon=(vertices:Point[])=><polygon points={vertices.map(([x,y])=>px(x)+','+py(y)).join(' ')} fill={teal} fillOpacity=".12" stroke={teal} strokeWidth="1.5"/>;
  const axes=<>
    {seq(x1-x0+1).map(i=><g key={i}>{segment([i+x0,y0],[i+x0,y1],i+x0?'#dedcd3':grey,false,i+x0?1:1.5)}</g>)}
    {seq(y1-y0+1).map(i=><g key={i}>{segment([x0,i+y0],[x1,i+y0],i+y0?'#dedcd3':grey,false,i+y0?1:1.5)}</g>)}
    <circle cx={px(0)} cy={py(0)} r="3" fill={ink}/>
  </>;
  return {axes,mark,arrow,segment,polygon};
}
const translate:Illustration=(v,alt,show)=>{
  const g=grid(-4,5,-2,4),a:Point=alt?O:[v,0],b:Point=alt?[v,0]:[v+3,2];
  return stage(alt?'水平位移可以是零':'平移一支箭頭',<>
    {g.axes}{!alt&&g.arrow([-3,0],[0,2],blue,6)}{g.arrow(a,b,teal)}
    {info('綠色起點',pair(a),'綠色終點',pair(b))}
  </>,alt?`位移長度 ${Math.abs(v)}`:'位移 (3, 2)',alt?v===0?'兩點重合，沒有指定方向。':'看箭頭朝左還是朝右。':'每格為一單位。',show);
};
const path:Illustration=(v,alt,show)=>{
  const g=grid(-1,6,-3,5),a:Point=[3,1],b:Point=alt?[-v,2*v]:[-1,show?v:2],s=add(a,b);
  return stage(alt?'第二段改成 k 倍':'兩段路首尾相接',<>
    {g.axes}{g.arrow(O,a)}{g.arrow(a,s,gold)}{show&&g.arrow(O,s,teal)}
    {info('第一段',pair(a),'第二段',pair(b))}
  </>,'終點 '+pair(s),'從原點直達終點的位移為 '+pair(s)+'。',show);
};
const combine:Illustration=(v,alt,show)=>{
  const g=grid(-5,7,-4,5),a:Point=[2,0],b:Point=[1,alt?v:2],s=add(a,mul(b,alt?1:v));
  return stage('斜格上的兩個方向',<>
    {g.axes}
    {seq(5).map(i=>{
      const y=(i-2)*b[1],p=mul(a,i-2);
      return <g key={i}>
        {g.segment([-5,y],[7,y],teal,true,1)}
        {g.segment(add(p,mul(b,-1)),add(p,mul(b,2)),blue,true,1)}
      </g>;
    })}
    {g.arrow(O,a)}{g.arrow(a,s,gold)}{g.arrow(O,s,teal)}{g.mark([4,4])}
    {info('斜向一步',pair(b),'目前終點',pair(s))}
  </>,alt?v===0?'格線壓成一條線':'兩方向不平行':'橙點是目標 (4, 4)',
    alt?'觀察還能不能走到橙點。':'固定橫向係數為 1。',show);
};
const project:Illustration=(v,alt,show)=>{
  const g=grid(-4,4,-1,4),b:Point=alt?polar(3,v):[show?v:-2,3],foot:Point=[b[0],0];
  return stage('沿向右的方向投影',<>
    {g.axes}{g.segment(b,foot)}{g.arrow(O,[2,0])}{g.arrow(O,b,teal)}
    {g.segment([0,-.22],[foot[0],-.22],gold,false,4)}{g.mark(foot)}
    {info('基準長度','2','綠箭頭',pair(b))}
  </>,`投影 ${fmt(b[0])}　內積 ${fmt(2*b[0])}`,'垂足橫坐標就是有向投影。',show);
};
const angle:Illustration=(v,alt,show)=>{
  const g=grid(-4,4,-1,4),a:Point=alt?[1,2]:[3,0],b:Point=alt?[v,1]:polar(3,v);
  const product=a[0]*b[0]+a[1]*b[1];
  return stage('箭頭之間的距離',<>
    {g.axes}{g.segment(a,b,gold)}{g.arrow(O,a)}{g.arrow(O,b,teal)}
    {info('藍向量',pair(a),'綠向量',pair(b))}
  </>,`尖端相距約 ${fmt(Math.hypot(a[0]-b[0],a[1]-b[1]))}　內積 ${fmt(product)}`,
    Math.abs(product)<1e-8?'兩向量互相垂直。':'觀察尖端距離與內積的變化。',show);
};
const bound:Illustration=(v,alt,show)=>{
  const g=alt?grid(-7,7,-8,8):grid(-6,6,-1,6),b:Point=alt?[3*v,4*v]:polar(5,v);
  return stage(alt?'藍向量 (3, 4) 與它的倍數':'箭頭長與水平投影長',<>
    {g.axes}
    {alt?<>
      {g.arrow(O,b,teal,6)}{g.arrow(O,[3,4])}
      {info('內積絕對值',fmt(Math.abs(v)*25),'長度乘積',fmt(5*Math.hypot(...b)))}
    </>:<>
      {g.segment(b,[b[0],0])}{g.arrow(O,b,teal)}{g.segment(O,[b[0],0],gold,false,5)}
      {info('箭頭長','5','投影長',fmt(Math.abs(b[0])))}
    </>}
  </>,alt?`倍數 ${fmt(v)}　兩邊相等`:`有向投影約 ${fmt(b[0])}`,
    alt&&v===0?'零倍時兩邊都等於零。':'注意絕對值。',show);
};
const determinant:Illustration=(v,alt,show)=>{
  const g=alt?grid(-1,7,-1,6):grid(-1,6,-3,3),a:Point=alt?[2,1]:[4,0],b:Point=alt?[4,v]:[1,v];
  const d=a[0]*b[1]-a[1]*b[0];
  return stage('兩邊的順序與面積',<>
    {g.axes}{g.polygon([O,a,add(a,b),b])}
    {!alt&&g.segment(b,[1,0],gold)}{g.arrow(O,a)}{g.arrow(O,b,teal)}
    {info('第一邊',pair(a),'第二邊',pair(b))}
  </>,`行列式 ${fmt(d)}　實際面積 ${Math.abs(d)}`,d===0?'兩支箭頭共線。':`交換順序後，行列式是 ${fmt(-d)}。`,show);
};
const land:Illustration=(v,alt,show)=>{
  const g=grid(0,6,0,5),a:Point=[1,1],b:Point=[5,1],c:Point=alt?[v,4]:[2,show?v:4];
  const h=c[1]-1;
  return stage('三角地　／　一格一公尺',<>
    {g.axes}{g.polygon([a,b,c])}
    {(c[0]<1||c[0]>5)&&g.segment([c[0],1],c[0]<1?a:b)}
    {g.segment(c,[c[0],1],gold)}{g.arrow(a,b)}{g.arrow(a,c,teal)}{g.mark(c)}
    {info('第三樁 C',pair(c),'底邊 AB','4 公尺')}
  </>,`內積 ${fmt(4*(c[0]-1))}　行列式 ${4*h}`,`高 ${h} 公尺，面積 ${2*h} 平方公尺。`,show);
};

const walk:Illustration=(v,alt,show)=>{
  const g=grid(-2,5,-1,5),a:Point=[3,0],s:Point=alt?[3-v,0]:[3,show?v:4];
  return stage(alt?'折返路線　／　上下錯開顯示':'從集合點到終點',<>
    {g.axes}
    {alt?<>{g.arrow([0,.65],[3,.65])}{g.arrow([3,.35],[3-v,.35],gold)}</>:<>
      {g.arrow(O,a)}{g.arrow(a,s,gold)}
    </>}
    {show&&g.arrow(O,s,teal)}
    {info('路程',show?String(3+v)+' 格':'？','終點',pair(s))}
  </>,'位移大小 '+fmt(Math.hypot(...s))+' 格','向右為東，向上為北。',show);
};
const pull:Illustration=(v,alt,show)=>{
  const g=alt?grid(-9,6,-2,3):grid(-5,10,-2,7),a:Point=[5,0],b:Point=alt?[-v,0]:polar(5,show?v:90),s=add(a,b);
  return stage('兩個力與合力（牛頓）',<>
    {g.axes}{show&&g.segment(a,s)}{show&&g.segment(b,s)}
    {g.arrow(O,a)}{g.arrow(O,b,gold)}
    {show&&g.arrow(O,s,teal,4)}
    {info('向右的力','5 牛頓',alt?'向左的力':'兩力夾角',alt?v+' 牛頓':(show?v:90)+'°')}
  </>,'合力大小約 '+fmt(Math.hypot(...s))+' 牛頓',
    Math.hypot(...s)<1e-8?'兩力互相抵銷。':alt?s[0]>0?'合力向右。':'合力向左。':'綠箭頭是兩力的向量和。',show);
};
const balance:Illustration=(v,alt,show)=>{
  const g=grid(-3,5,-2,6),a:Point=[3,0],b:Point=[3,4],c:Point=alt?[v,-4]:[-3,v],s=add(b,c);
  return stage('三支箭頭能否封閉？',<>
    {g.axes}{g.arrow(O,a)}{g.arrow(a,b,gold)}
    {show&&<>{g.arrow(b,s,'#803b9d')}{g.arrow(O,s,teal)}</>}
    {info('前兩力之和',pair(b),'第三力',show?pair(c):'？')}
  </>,'合力 '+pair(s)+' 牛頓',Math.hypot(...s)===0?'回到原點，合力為零。':'綠箭頭表示還沒抵銷的力。',show);
};
export const vectorArt={
  'ⅢA·3-1.1':translate,'ⅢA·3-1.2':path,'ⅢA·3-1.3':combine,
  'ⅢA·3-2.1':project,'ⅢA·3-2.2':angle,'ⅢA·3-2.3':bound,
  'ⅢA·3-3.1':determinant,'ⅢA·3-3.2':land,
  'ⅢB·3-1.1':walk,'ⅢB·3-1.2':pull,'ⅢB·3-1.3':balance,
};
