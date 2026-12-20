import {arithmetic,combine,det,numberText,solve,times} from '../../combination.ts';
import {minus,plus,type XY} from '../../../plane/view.ts';

export type MixState={s:number;t:number;target:XY;u:XY;v:XY;box:boolean;reverse:boolean;grid:boolean};
export type Scene=MixState&{saved?:MixState};
export type FactorKey='s'|'t';
export type Handle='target'|'u'|'v';
export const initial:MixState={s:1,t:1,target:[4,4],u:[2,0],v:[1,2],box:false,reverse:false,grid:false};
export const trial:MixState={...initial,target:[1,4]};
export const joint=(m:MixState)=>m.reverse?times(m.v,m.t):times(m.u,m.s);
export const endpoint=(m:MixState)=>combine(m.u,m.v,m.s,m.t);
export const equal=(a:XY,b:XY)=>a[0]===b[0]&&a[1]===b[1];
export const same=(a:MixState,b:MixState)=>a.s===b.s&&a.t===b.t&&equal(a.target,b.target)
  &&equal(a.u,b.u)&&equal(a.v,b.v)&&a.box===b.box&&a.grid===b.grid&&a.reverse===b.reverse;
export const picture=({s,t,target,u,v,box,reverse,grid}:MixState):MixState=>({s,t,target,u,v,box,reverse,grid});
export const clampTarget=(n:number)=>Math.min(6,Math.max(-6,Math.round(n)));
export const factor=(n:number,min=-3,max=3)=>Math.min(max,Math.max(min,Math.round(n*4)/4));
export function display(n:number){
  const decimal=numberText(n);
  if(!decimal.includes('≈')&&decimal.length<=6)return decimal;
  // Only shorten a fraction if entering it again gives exactly this value.
  for(let d=2;d<=100;d++){
    const k=Math.round(n*d);
    if(k/d===n&&k%d!==0)return numberText(k)+'/'+d;
  }
  return decimal;
}
export const coords=(p:XY)=>'('+p.map(display).join(', ')+')';
export const origin:XY=[0,0];
export const maxInput=100;
export const inBox=(n:number)=>n>=0&&n<=1;
export const reached=(m:MixState)=>{
  const q=endpoint(m);
  return q.every((x,i)=>Math.abs(x-m.target[i])<=Number.EPSILON*16*Math.max(1,Math.abs(m.s*m.u[i]),Math.abs(m.t*m.v[i])));
};

export function movement(from:XY,to:XY){
  const [x,y]=minus(to,from);
  return [x?(x>0?'向右 ':'向左 ')+display(Math.abs(x))+' 格':'',y?(y>0?'向上 ':'向下 ')+display(Math.abs(y))+' 格':''].filter(Boolean).join('、');
}
export function readFactor(text:string,box:boolean){
  const n=arithmetic(text);
  return Number.isFinite(n)&&Math.abs(n)<=maxInput&&(!box||inBox(n))?n:undefined;
}
export function withRule(m:Scene,box:boolean):Scene{
  const limit=(n:number)=>box?Math.max(0,Math.min(1,n)):n;
  return {...m,s:limit(m.s),t:limit(m.t),box};
}
export function bounds(m:MixState):XY[]{
  return [origin,m.u,plus(m.u,m.v),m.v];
}
export const rules=(m:MixState)=>m.box?'各取 0 到 1 份':'倍數不限';
export const shape=(m:MixState)=>det(m.u,m.v)!==0?(m.box?'平行四邊形':'整個平面'):
  equal(m.u,origin)&&equal(m.v,origin)?'只有原點':m.box?'一條線段':'一條直線';

// Restrict the solution set, not one arbitrary representative of a family.
export function reach(m:MixState){
  const {u,v,target,box}=m;
  const answer=solve(u,v,target);
  if(!box||answer.kind==='unstable'||answer.kind==='none')return answer.kind;
  if(answer.kind==='unique')return answer.pair.every(inBox)?'unique':'outside';
  if(!answer.axis)return 'many';
  // In rank one, the image of the unit square is the interval between
  // its extreme corners. A zero generator leaves a whole edge at either end.
  const i=Math.abs(answer.axis[0])>=Math.abs(answer.axis[1])?0:1;
  const low=Math.min(0,u[i])+Math.min(0,v[i]),high=Math.max(0,u[i])+Math.max(0,v[i]);
  if(target[i]<low||target[i]>high)return 'outside';
  return u[i]&&v[i]&&(target[i]===low||target[i]===high)?'unique':'many';
}
function outsideReason(m:MixState){
  const answer=solve(m.u,m.v,m.target);
  if(answer.kind!=='unique')return 'P 在線段外';
  const [s,t]=answer.pair;
  const reason=(name:string,n:number)=>name+'需'+(n<0?'小於 0':'大於 1');
  return [!inBox(s)&&reason('藍色',s),!inBox(t)&&reason('綠色',t)].filter(Boolean).join('、');
}
export function reachText(m:MixState){
  const kind=reach(m);
  if(kind==='outside')return '到不了 P，'+outsideReason(m);
  return {
    none:'P 不在可達範圍',unstable:'方向太接近，請拉開一點',
    unique:'能到 P，只有一組倍數',many:'能到 P，有無限多組倍數',
  }[kind];
}

export function moveEndpoint(m:Scene,point:XY):Scene{
  if(m.box)return m;
  const answer=solve(m.u,m.v,point);
  if(answer.kind!=='unique'||answer.sensitive||answer.pair.some(n=>Math.abs(n)>maxInput))return m;
  return {...m,s:answer.pair[0],t:answer.pair[1]};
}
export function fixedTrial(m:Scene){
  return !m.saved&&same({...m,s:1,t:1},trial);
}
export function checkTrial(m:Scene){
  if(!fixedTrial(m))return '題目的方向或目標有變動，請重來。';
  const [x,y]=endpoint(m);
  if(y!==4)return '目前高度是 '+display(y)+'，目標高度是 4。';
  if(x!==1)return '高度對了，終點還要'+movement([x,y],m.target)+'。';
  return m.s===-.5&&m.t===2?'':'再檢查兩個倍數。';
}
export function description(m:MixState){
  return '藍 '+display(m.s)+' 倍，綠 '+display(m.t)+' 倍，終點 '+coords(endpoint(m));
}

// A saved drawing is the reference for both the words and the dashed path.
// Keep the opening one-step comparison stable across quarter-step key presses.
export function reference(m:Scene,previous?:MixState):MixState|undefined{
  if(m.saved)return m.saved;
  if(previous&&previous.t>=1&&previous.t<m.t&&m.t<=2&&
    same({...previous,t:1},initial)&&same({...m,t:1},initial))return initial;
  return previous;
}

export function difference(a:MixState,b:MixState){
  if(!equal(a.target,b.target))return '兩次的 P 不同。固定同一個目標再比較規則。';
  if(!equal(a.u,b.u)||!equal(a.v,b.v))return '箭頭的分量變了。先看方向和長度，再比較終點。';
  if(a.box!==b.box){
    const limited=b.box?b:a;
    const kind=reach(limited);
    if(kind==='outside')return '不限時能到 P，限制在 0 到 1 就到不了。'+outsideReason(limited)+'。';
    if(kind==='none')return '兩種規則都到不了 P。試著換一支箭頭的方向。';
    if(kind==='unstable')return reachText(limited)+'。';
    return '兩種規則都能到 P。'+(reached(limited)?'換一個目標再試試。':'試著調整倍數，讓終點對準 P。');
  }
  if(a.s===b.s&&a.t===b.t){
    if(a.reverse!==b.reverse)return '換了先後順序，終點仍在同一點。';
    return '走法相同。改一個倍數，再比較終點。';
  }
  const fixed=a.s===b.s?'藍色沒變':a.t===b.t?'綠色沒變':'兩個倍數都變了';
  const delta=movement(endpoint(a),endpoint(b));
  return fixed+'，終點'+(delta||'沒移動')+'。';
}
