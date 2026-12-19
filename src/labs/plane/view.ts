export type XY = [number,number];
export type View = {center:XY; unit:number};
export type Frame = View & {size:XY};
export type Snap = '1' | '0.5' | '0.1' | 'off' | 'point';

export const distance = (a:XY,b:XY) => Math.hypot(a[0]-b[0],a[1]-b[1]);
export const plus = (a:XY,b:XY):XY => [a[0]+b[0],a[1]+b[1]];
export const minus = (a:XY,b:XY):XY => [a[0]-b[0],a[1]-b[1]];
export const round = (n:number) => Math.round(n*1e8)/1e8 || 0;
export const clean = ([x,y]:XY):XY => [round(x),round(y)];
export const format = (n:number) => String(Math.round(n*10000)/10000).replace('-','−');
export const pair = (p:XY) => '('+p.map(format).join(', ')+')';

export function screen([x,y]:XY,{center:[a,b],size:[w,h],unit}:Frame):XY {
  return [w/2+(x-a)*unit,h/2-(y-b)*unit];
}
export function world([x,y]:XY,{center:[a,b],size:[w,h],unit}:Frame):XY {
  return [a+(x-w/2)/unit,b-(y-h/2)/unit];
}
export const baseUnit = ([w,h]:XY) => Math.max(24,Math.min(52,Math.floor(Math.min(w/10,h/9))));
export const home = (size:XY):View => ({center:[0,0],unit:baseUnit(size)});

// Move the world point at "from" to "to", even when zoom reaches its limits.
export function reframe(frame:Frame,from:XY,to:XY,factor=1):View {
  const unit=Math.max(0.00001, Math.min(640,frame.unit*factor));
  return {unit,center:plus(frame.center,minus(world(from,frame),world(to,{...frame,unit})))};
}
export function fit(points:XY[],size:XY):View {
  if(!points.length) return home(size);
  let left=Infinity,bottom=Infinity,right=-Infinity,top=-Infinity;
  for(const [x,y] of points) {
    left=Math.min(left,x); right=Math.max(right,x);
    top=Math.max(top,y); bottom=Math.min(bottom,y);
  }
  const [w,h]=size;
  const margin=w<420?68:184;
  const unit=Math.min(baseUnit(size), Math.max(40,w-margin)/(right-left||1),Math.max(40,h-160)/(top-bottom||1));
  return {center:[(left+right)/2,(bottom+top)/2],unit};
}

export function snap(p:XY,mode:Snap,unit:number,points:XY[]):XY {
  if(mode==='off') return clean(p);
  if(mode==='point'){
    let best=p,limit=16;
    for(const q of points){
      const d=distance(p,q)*unit;
      if(d<limit){best=q;limit=d}
    }
    return clean(best);
  }
  const step=Number(mode);
  return clean([Math.round(p[0]/step)*step,Math.round(p[1]/step)*step]);
}

export function gridStep(unit:number) {
  const power=10**Math.floor(Math.log10(30/unit));
  return [1,2,5,10].map(n=>power*n).find(n=>n*unit>=30) ?? 10*power;
}
