import { blue, fmt, gold, grey, label, rad, teal } from '../chapter3/drawing';
import { dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

type Point=[number,number];
type Map2D=(x:number,y:number)=>Point;
const pair=([x,y]:Point)=>'('+fmt(x)+', '+fmt(y)+')';
const xy=([x,y]:Point):Point=>[150+x*30,145-y*30];
function shape(ps:Point[],c:string,dash=false){
  return <polygon points={ps.map(p=>xy(p).join(',')).join(' ')} stroke={c} fill={c}
    fillOpacity={dash?0:.09} strokeDasharray={dash?'4 4':undefined} strokeWidth="2"/>;
}
function grid(){
  return <>{seq(9).map(i=><g key={i}>{line(30+i*30,55,30+i*30,235,i===4?grey:'#ddd',1)}</g>)}
    {seq(7).map(i=><g key={i}>{line(30,55+i*30,270,55+i*30,i===3?grey:'#ddd',1)}</g>)}</>;
}
function basis(title:string,f:Map2D,note:string,read:string,show:boolean,mirror?:number){
  const a=f(1,0),b=f(0,1);
  return stage(title,<>
    {grid()}{shape([[0,0],[1,0],[1,1],[0,1]],grey,true)}
    {mirror!==undefined&&line(150-90*Math.cos(mirror),145+90*Math.sin(mirror),150+90*Math.cos(mirror),145-90*Math.sin(mirror),gold,2,true)}
    {shape([[0,0],a,f(1,1),b],teal)}
    {line(150,145,...xy(a),blue,3)}{line(150,145,...xy(b),teal,3)}
    {dot(...xy(a),blue)}{dot(...xy(b),teal)}
    {label(355,94,'第一支的像',blue,16)}{label(355,122,pair(a),blue,16)}
    {label(355,172,'第二支的像',teal,16)}{label(355,200,pair(b),teal,16)}
  </>,note,read,show);
}
const shear:Illustration=(v,alt,show)=>basis(alt?'水平伸縮':'水平推移',
  (x,y)=>[alt?v*x:x+v*y,y],alt?'面積倍率 '+Math.abs(v):'底和高均為 1',
  alt&&v===0?'圖形壓成線段。':'虛線標示原來的正方形。',show);
const rotate:Illustration=(v,alt,show)=>{
  const a=rad(alt?2*v:v),c=Math.cos(a),s=Math.sin(a);
  return basis(alt?'沿橙色直線鏡射':'繞原點逆時針旋轉',
    (x,y)=>[c*x+(alt?s:-s)*y,s*x+(alt?-c:c)*y],
    alt?'行列式 −1':'行列式 1','坐標顯示到小數第二位。',show,alt?rad(v):undefined);
};
const compose:Illustration=(v,alt,show)=>{
  const p:Point=alt?([[-2,2],[-1,2],[2,1]] as Point[])[v]:[-v,2],q:Point=alt?[2,1]:[-1,2*v];
  const at=([x,y]:Point):Point=>[152+x*22,185-y*22];
  const route=(a:Point,b:Point,c:Point,color:string)=><>
    {line(...at(a),...at(b),color,2,true)}{line(...at(b),...at(c),color,2)}{dot(...at(c),color)}
  </>;
  return stage(alt?'倒著還原圖案上的點':'操作順序與終點',<>
    {line(36,185,292,185)}{line(152,45,152,232)}
    {alt?route([-2,2],v?[-1,2]:[-2,2],p,teal):<>
      {route([2,1],[-1,2],p,teal)}{route([2,1],[2*v,1],q,blue)}
    </>}
    {dot(...at(alt?[-2,2]:[2,1]),gold,true)}
    {label(357,96,alt?'還原中':'先轉再拉',teal,16)}{label(357,125,pair(p),teal,18)}
    {label(357,173,alt?'目標':'先拉再轉',blue,16)}{label(357,202,pair(q),blue,18)}
  </>,alt?['從終點出發','水平縮成一半','順時針旋轉 90°'][v]:'水平倍率 '+v,
    alt?'依照相反次序撤銷操作。':'看同一點的兩種走法。',show);
};
export const mapArt={'ⅣA·4-3.1':shear,'ⅣA·4-3.2':rotate,'ⅣA·4-3.3':compose};
