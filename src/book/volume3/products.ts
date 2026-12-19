import type { lessonProgress } from '../progress';
import type { Point } from './vectorModel';

export const dot=([a,b]:Point,[c,d]:Point)=>a*c+b*d;
export const projection=(v:Point,u:Point):Point|null=>{
  const norm=dot(u,u);
  if(!norm)return null;
  const k=dot(u,v)/norm;
  return [k*u[0],k*u[1]];
};
export const sameSelection=(a:number[],b:number[])=>a.length===b.length&&b.every(n=>a.includes(n));
export const parallelCases:Point[]=[[4,6],[3,2],[-2,-3],[0,0],[-3,2]];
export const arcSamples:Point[]=[[1,0],[4/5,3/5],[3/5,4/5],[0,1]];
export const arcValue=(p:Point)=>dot([-3,-4],p);
export const bounds=(a:Point,r:number)=>r*Math.hypot(...a);

// Project on the selected unit direction. Round only the displayed values.
export function shadowOf(degrees:number,ontoB=false,oa=4){
  const t=degrees*Math.PI/180;
  const cos=degrees===90 ? 0 : degrees===60 ? .5 : degrees===120 ? -.5 : Math.cos(t);
  const sin=degrees===180?0:Math.sin(t);
  const base=ontoB?6:oa, moving=ontoB?oa:6;
  const p=moving*cos;
  const foot:Point=ontoB?[p*cos,p*sin]:[p,0];
  return {base,moving,p,foot,product:base*p};
}

type Task=[id:string,kind:'figure'|'blank'|'choice'|'read'|'explain',seconds:number];
type Course={prior:string;guide:string;hint:string;tasks:Task[];practice:{answers:number[]}[]};
export const products:Record<string,Course>={
  'ⅢA·3-2.1':{
    prior:'ⅢA·3-1.4',guide:'圖 2 從 60° 轉到 120°，請學生指著數線說出 H 在哪裡，為什麼橙箭頭反向，投影量變號，投影長卻不變。留在 120°，比較兩向量的夾角與三角形內的銳角。圖 3（甲）讓學生說出兩段各取一次投影量，合起來取幾次。圖 3（乙）請先指出從 O 到 B 的正向，判斷 投影量的正負，再比較乘積。',
    hint:'先看垂足在原點的哪一邊，分清投影量和投影長。求內積時，用投影量乘上基準向量的長度。',
    tasks:[['shadow','read',65],['read','read',72],['compose','choice',34],['inverse','blank',22],['base','explain',24]],
    practice:[{answers:[-4,-20]},{answers:[-3,0,2]}],
  },
  'ⅢA·3-2.2':{
    prior:'ⅢA·3-2.1',guide:'在「比較兩式」停下，請學生指出同一段 AB 的長度平方，說明消去共同項後還要做什麼。課末反轉第二支箭頭，辨認改變的是哪個角。',
    hint:'水平配水平、鉛直配鉛直。求夾角餘弦還要除以兩個長度的乘積。',
    tasks:[['read','read',72],['pairs','choice',28],['normal','blank',20],['angle','choice',22],['line','explain',18]],
    practice:[{answers:[-6]},{answers:[135,45]}],
  },
  'ⅢA·3-2.3':{
    prior:'ⅢA·3-2.2',guide:'先比較鉛直與垂直於斜線。投影長為何是 2√2？用 (1,1) 與 (2,2) 分別量同一段，再單獨反轉正向，讓學生判斷哪個量變號。從內積求投影係數，兩次除法各在求什麼？',
    hint:'先讓第二段與斜線垂直。求投影量時用單位長來量，求投影係數時改用基準長來量。',
    tasks:[['foot','figure',36],['read','read',66],['factor','blank',24],['split','explain',26]],
    practice:[{answers:[-1/5]},{answers:[1,2,4,-2]}],
  },
  'ⅢA·3-2.4':{
    prior:'ⅢA·3-2.3',guide:'先切換銳角和鈍角，比較投影量與投影長。反向與垂直各會讓哪個量等於 0？再讓學生說明為什麼零向量也符合等號。',
    hint:'非零向量的投影長什麼時候等於原長？若有零向量，直接代入不等式兩邊。',
    tasks:[['read','read',75],['equal','explain',28],['parallel','blank',20],['sign','choice',17]],
    practice:[{answers:parallelCases.flatMap((p,i)=>dot([2,3],p)**2===13*dot(p,p)?[i]:[])},{answers:[-6,-26]}],
  },
  'ⅢA·3-2.5':{
    prior:'ⅢA·3-2.4',guide:'先請學生把長 13 的向量縮放到半徑為 2 的圓上。換成受限圓弧，為何原本的取等點失效？從四個候選點提出猜想，再用所有點都滿足的關係說明。',
    hint:'把線性式的係數排成向量。先找界限，再檢查取等的方向和長度是否都合題意。',
    tasks:[['read','read',60],['cap','blank',22],['witness','choice',20],['region','explain',26],['actual','explain',10]],
    practice:[{answers:[26,10/13,24/13]},{answers:[-3]}],
  },
};
export type ProductState={
  format:'dot-v1'; completed:string[]; picks:Record<string,number[]>; values:Record<string,number>;
  floor:number;
};
export const fresh:ProductState={format:'dot-v1',completed:[],picks:{},values:{},floor:0};
// Old checkpoints were different questions. Retain reading credit without claiming new answers.
export function restore(s:ProductState&{finished?:boolean},progress:number,code?:string):ProductState{
  // In the first edition of 3-2.1 the single reading checkpoint unlocked a
  // different example. The final comparison and the angle are still reusable.
  if(code==='ⅢA·3-2.1'&&s.format==='dot-v1'&&s.completed.includes('read')&&!s.completed.includes('shadow')){
    return {...fresh,floor:s.completed.includes('base')?1:Math.max(s.floor,progress),values:{angle:s.values.angle??60},
      completed:['shadow','read',...s.completed.filter(id=>id==='base')],
      picks:s.picks.base?{base:s.picks.base}:{}};
  }
  if(s.format==='dot-v1')return {...fresh,...s};
  return {...fresh,floor:s.finished?1:Math.min(1,Math.max(0,progress))};
}
export function productProgress(c:Course,s:ProductState,progress:typeof lessonProgress){
  const tasks=c.tasks.map(([id,kind,time])=>[s.completed.includes(id),kind,time] as [boolean,Task[1],number]);
  return Math.max(s.floor,progress(tasks.every(([ok])=>ok),tasks));
}
