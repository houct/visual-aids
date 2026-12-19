export type Point = [number,number];
export type Line = [number,number,number]; // ax + by = c
export type Circle = {p:Point;r:number};
export const box:Point[]=[[0,0],[12,0],[12,8],[0,8]];
export const X=(x:number)=>32*x;
export const Y=(y:number)=>32*(8-y);
export const xy=([x,y]:Point)=>X(x)+','+Y(y);
export const plot=(points:Point[])=>points.map(xy).join(' ');
export const dist2=([x,y]:Point,[u,v]:Point)=>(x-u)**2+(y-v)**2;
export const power=(p:Point,c:Circle)=>dist2(p,c.p)-c.r*c.r;
export const numberText=(v:number)=>String(+v.toFixed(3)).replace('-','−');
export const coords=(p:Point)=>'('+p.map(numberText).join(', ')+')';
export const names='ABCDE';
export const inks=['#096c65','#315caf','#ab521a','#874287','#648027'];
export const bisect=([x,y]:Point,[u,v]:Point,r=0,s=0):Line=>[2*(u-x),2*(v-y),u*u+v*v-s*s-x*x-y*y+r*r];
export const axis=(a:Circle,b:Circle)=>bisect(a.p,b.p,a.r,b.r);
export const value=([a,b,c]:Line,[x,y]:Point)=>a*x+b*y-c;
export const cross=([a,b,c]:Line,[u,v,w]:Line):Point|null=>{
  const det=a*v-b*u;
  return det===0?null:[(c*v-b*w)/det,(a*w-c*u)/det];
};
export const inside=([x,y]:Point)=>x>=0&&x<=12&&y>=0&&y<=8;

// Intersect a convex polygon with a half-plane. The score must be affine within the polygon.
export function cut(poly:Point[],score:(q:Point)=>number){
  const result:Point[]=[];
  poly.forEach((p,i)=>{
    const q=poly[(i+1)%poly.length],a=score(p),b=score(q);
    if(a<=0) result.push(p);
    if(a*b<0) result.push([p[0]+(q[0]-p[0])*a/(a-b),p[1]+(q[1]-p[1])*a/(a-b)]);
  });
  return result;
}
export function region(sites:Point[],i:number){
  return sites.reduce((area,q,j)=>{
    if(i===j)return area;
    const line=bisect(sites[i],q);
    return cut(area,p=>value(line,p));
  },box);
}

// Split at every change of sign of |x-u| and |y-v|. Tied rectangles have positive area.
export function streetRegions([a,b]:Point[]){
  const ticks=(i:number,max:number)=>[...new Set([0,a[i],b[i],max])].sort((x,y)=>x-y);
  const xs=ticks(0,12),ys=ticks(1,8);
  const pieces:Point[][][]=[[],[],[]];
  const diff=([x,y]:Point)=>Math.abs(x-a[0])+Math.abs(y-a[1])-Math.abs(x-b[0])-Math.abs(y-b[1]);
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
    const rect:Point[]=[[xs[i-1],ys[j-1]],[xs[i],ys[j-1]],[xs[i],ys[j]],[xs[i-1],ys[j]]];
    if(rect.every(p=>diff(p)===0))pieces[2].push(rect);
    else {
      pieces[0].push(cut(rect,diff));
      pieces[1].push(cut(rect,p=>-diff(p)));
    }
  }
  return pieces;
}

export function visibleLine([a,b,c]:Line){
  const candidates:Point[]=[];
  if(b) candidates.push([0,c/b],[12,(c-12*a)/b]);
  if(a) candidates.push([c/a,0],[(c-8*b)/a,8]);
  return candidates.filter(inside).filter((p,i,list)=>list.findIndex(q=>dist2(p,q)<1e-12)===i);
}
export function lineText([a,b,c]:Line){
  if(!a&&!b)return c?'無解':'整個平面';
  if(!a||!b){
    const coef=Math.abs(a||b),axis=a?'x':'y',v=c/(a||b);
    return +v.toFixed(3)===v?axis+' = '+numberText(v):coef+axis+' = '+numberText(c*Math.sign(a||b));
  }
  const factor=(n:number)=>n===1?'':numberText(n);
  const k=a<0?-1:1;
  return factor(k*a)+'x'+(k*b<0?' − ':' + ')+factor(Math.abs(b))+'y = '+numberText(k*c);
}

export function pairInfo(a:Circle,b:Circle){
  const d2=dist2(a.p,b.p),sum=(a.r+b.r)**2,diff=(a.r-b.r)**2;
  const kind=!d2?(diff?'同心異圓':'兩圓重合'):d2>sum?'外離':d2===sum?'外切':d2>diff?'相交':d2===diff?'內切':'內含';
  const line=axis(a,b);
  const hits:Point[]=[];
  if(d2&&d2<=sum&&d2>=diff){
    const [u,v]=line;
    const t=(d2+a.r*a.r-b.r*b.r)/(4*d2);
    const x=a.p[0]+u*t,y=a.p[1]+v*t;
    const h=Math.sqrt(Math.max(0,(sum-d2)*(d2-diff)))/(4*d2);
    hits.push([x-v*h,y+u*h]);
    if(h)hits.push([x+v*h,y-u*h]);
  }
  return {kind,line,hits};
}
