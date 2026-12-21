import {distance,minus,plus,type XY} from '../../../plane/view.ts';

export type Rule='free'|'equal'|'right';
export type Path={points:XY[];ids:number[]};
export type Scene={path:Path;rule:Rule;reopen?:XY;base?:Path};
export const origin:XY=[0,0],finish:XY=[3,2];
export const initial:Scene={path:{points:[origin,[2,0],finish],ids:[1,2]},rule:'free'};
export const names=['A','B','D','E'];
export const end=(p:Path)=>p.points[p.ids.length];
export const sum=(p:Path)=>minus(end(p),origin);
export const components=(p:Path)=>p.ids.map((_,i)=>minus(p.points[i+1],p.points[i]));
export const road=(p:Path)=>components(p).reduce((a,v)=>a+Math.hypot(...v),0);
export const equal=(a:XY,b:XY)=>distance(a,b)<1e-8;
export const closed=(p:Path)=>equal(end(p),origin);
export const scale=([x,y]:XY,k:number):XY=>[x*k,y*k];
export const normal=([x,y]:XY):XY=>[-y,x];
const midpoint=(a:XY,b:XY)=>scale(plus(a,b),.5);
const gridPoint=([x,y]:XY):XY=>[Math.round(x*2)/2,Math.round(y*2)/2];
const dot=([x,y]:XY,[u,v]:XY)=>x*u+y*v;
const unit=(d:XY)=>scale(d,1/Math.hypot(...d));
export const samePath=(p:Path,q:Path)=>p.ids.length===q.ids.length&&p.ids.every((id,i)=>id===q.ids[i])
  &&p.points.every((v,i)=>equal(v,q.points[i]));
export const same=(s:Scene,t:Scene)=>samePath(s.path,t.path)&&s.rule===t.rule&&
  ((!s.base&&!t.base)||!!s.base&&!!t.base&&samePath(s.base,t.base))&&
  ((!s.reopen&&!t.reopen)||!!s.reopen&&!!t.reopen&&equal(s.reopen,t.reopen));

function validPoint(p:XY){
  return Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<=24);
}
export function validPath(p:Path){
  return !!p&&Array.isArray(p.ids)&&p.ids.length>=1&&p.ids.length<=4&&Array.isArray(p.points)
    &&p.points.length===p.ids.length+1&&p.points.every(validPoint)&&equal(p.points[0],origin)
    &&p.ids.every(id=>Number.isInteger(id)&&Math.abs(id)>=1&&Math.abs(id)<=4)
    &&new Set(p.ids.map(Math.abs)).size===p.ids.length;
}
export function satisfies(path:Path,rule:Rule){
  if(rule==='free')return true;
  if(path.ids.length!==2)return false;
  const [u,v]=components(path);
  if(rule==='equal')return Math.abs(Math.hypot(...u)-Math.hypot(...v))<1e-8;
  return rule==='right'&&!closed(path)&&Math.min(Math.hypot(...u),Math.hypot(...v))>1e-7&&Math.abs(dot(u,v))<1e-8;
}
export function validScene(s:Scene){
  return !!s&&validPath(s.path)&&satisfies(s.path,s.rule)
    &&(s.base===undefined||validPath(s.base))
    &&(s.reopen===undefined||closed(s.path)&&validPoint(s.reopen)&&!equal(s.reopen,origin));
}

export function chain(vectors:XY[],ids:number[]):Path{
  const points=[origin];
  for(const d of vectors)points.push(plus(points[points.length-1],d));
  return {points,ids};
}
function change(s:Scene,path:Path):Scene{
  return {...s,path,reopen:closed(path)?s.reopen:undefined};
}
export function reorder(s:Scene,i:number,j:number):Scene{
  const {path}=s,ds=components(path),ids=[...path.ids];
  if(s.rule!=='free'||!ds[i]||!ds[j]||i===j)return s;
  ds.splice(j,0,...ds.splice(i,1));ids.splice(j,0,...ids.splice(i,1));
  const next=chain(ds,ids);
  next.points[ids.length]=end(path); // Avoid drifting when summing in a new order.
  return change(s,next);
}
export function reverse(s:Scene,i:number):Scene{
  const ds=components(s.path),ids=[...s.path.ids];
  if(s.rule!=='free'||!ds[i])return s;
  ds[i]=scale(ds[i],-1);ids[i]*=-1;
  return change(s,chain(ds,ids));
}
export function toggleLoop(s:Scene):Scene{
  if(s.rule!=='free')return s;
  const {points,ids}=s.path,loop=closed(s.path);
  return {...s,path:{points:[...points.slice(0,-1),loop?s.reopen??finish:origin],ids},
    reopen:loop?undefined:end(s.path)};
}
export function insert(s:Scene,i:number):Scene{
  const {points,ids}=s.path;
  if(s.rule!=='free'||ids.length>=4||!ids[i])return s;
  // Make a visible bend. Repeated bisection stacks the new handles on phones.
  const mid=midpoint(points[i],points[i+1]);
  const d=minus(points[i+1],points[i]);
  const side:XY=equal(d,origin)?[0,1]:unit(normal(d));
  const directions=[side,scale(side,-1),normal(side),scale(normal(side),-1)];
  const options=directions.map(v=>gridPoint(plus(mid,scale(v,1.25)))).filter(validPoint);
  const clearance=(p:XY)=>Math.min(...points.map(v=>distance(p,v)));
  const direct=normal(end(s.path));
  const score=(p:XY)=>Math.min(1.25,clearance(p))+.001*Math.abs(dot(direct,p));
  const p=[...options,gridPoint(mid)].reduce((best,v)=>score(v)>score(best)?v:best);
  const id=[1,2,3,4].find(x=>!ids.includes(x)&&!ids.includes(-x))!;
  return {...s,path:{points:[...points.slice(0,i+1),p,...points.slice(i+1)],ids:[...ids.slice(0,i+1),id,...ids.slice(i+1)]}};
}
export function remove(s:Scene,i:number):Scene{
  const {points,ids}=s.path;
  if(s.rule!=='free'||i<=0||i>=ids.length)return s;
  return {...s,path:{points:points.filter((_,k)=>k!==i),ids:ids.filter((_,k)=>k!==i)}};
}
function withPoint(s:Scene,i:number,p:XY):Scene{
  return {...s,path:{...s.path,points:s.path.points.map((v,k)=>k===i?p:v)}};
}

// A is always the origin. The two loci are the perpendicular bisector and
// the circle on diameter AC with A and C removed. Never normalize a zero vector.
export function project(c:XY,p:XY,rule:Rule):XY|undefined{
  if(rule==='free')return p;
  if(equal(c,origin))return rule==='equal'?p:undefined;
  const mid=scale(c,.5),r=minus(p,mid);
  if(rule==='equal')return minus(p,scale(c,dot(r,c)/dot(c,c)));
  if(equal(r,origin)||equal(p,origin)||equal(p,c))return;
  const q=plus(mid,scale(unit(r),Math.hypot(...mid)));
  if(distance(q,origin)>1e-7&&distance(q,c)>1e-7)return q;
}
// The proposed change is shown before the student chooses to apply it.
export function propose(s:Scene,rule:Rule):Scene|undefined{
  if(rule==='free')return {...s,rule};
  if(s.path.ids.length!==2)return;
  const c=end(s.path),mid=scale(c,.5);
  const q=project(c,s.path.points[1],rule)??project(c,plus(mid,normal(mid)),rule);
  return q&&withPoint({...s,rule},1,q);
}
export function place(s:Scene,i:number,p:XY,snap=true){
  if(i<1||i>=s.path.ids.length)return;
  const c=end(s.path);
  const grid=snap&&(s.rule==='free'||closed(s.path));
  const q=project(c,grid?gridPoint(p):p,s.rule);
  return q&&withPoint(s,i,q);
}
export function nudge(s:Scene,i:number,dx:number,dy:number){
  const b=s.path.points[i],c=end(s.path);
  if(!b)return;
  if(s.rule==='right'){
    const mid=scale(c,.5),[x,y]=minus(b,mid);
    const a=(dx+dy)*Math.PI/18;
    for(const step of [a,2*a]){
      const point=plus(mid,[x*Math.cos(step)-y*Math.sin(step),x*Math.sin(step)+y*Math.cos(step)]);
      const next=place(s,i,point,false);
      if(next)return next;
    }
    return;
  }
  if(s.rule==='equal'&&!closed(s.path))return place(s,i,plus(b,scale(unit(normal(c)),dx+dy)),false);
  return place(s,i,plus(b,[dx,dy]),false);
}

export const materials={u:[2,1],v:[-1,1]} satisfies Record<string,XY>;
export type Piece=keyof typeof materials;
export const target:XY=[3,3];
export function validTrial(steps:Piece[]){
  return Array.isArray(steps)&&steps.length<=3&&steps.every(k=>k==='u'||k==='v');
}
// Each leg begins at the previous tip. Only the sequence is stored.
export const trialPath=(steps:Piece[])=>chain(steps.map(k=>materials[k]),steps.map((_,i)=>i+1));
export function checkTrial(steps:Piece[]){
  if(!validTrial(steps))return '只能使用題目的 u 和 v。';
  if(steps.length!==3)return '還差 '+(3-steps.length)+' 段。每次點一支箭頭，就會接在上一段的尖端。';
  const tip=end(trialPath(steps)),gap=target[0]-tip[0];
  return gap===0&&tip[1]===target[1]?'':'終點偏'+(gap>0?'左':'右')+' '+Math.abs(gap)+' 格。試著換掉其中一段。';
}
