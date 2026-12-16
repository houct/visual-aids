import type { ReactNode } from 'react';

export type Panel = 'main' | 'variant' | 'example' | 'transfer';
export interface Drawing { art: ReactNode; read: string; readInFigure?: boolean }
export const ink = '#333849', blue = '#4338ca', teal = '#047857', gold = '#b45309', rose = '#be123c', grey = '#78716c';
export const rad = (degrees: number) => degrees * Math.PI / 180;
export const fmt = (v: number) => Number(v.toFixed(2)).toString().replace('-', '−');
export const view = (art: ReactNode, read: string): Drawing => ({ art, read });
export function label(x: number, y: number, text: string, color = ink, size = 15, anchor: 'start'|'middle'|'end' = 'middle') {
  return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight="700"
    stroke="#fbfaf6" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">{text}</text>;
}

/** The same scale on both axes keeps angle and length arguments valid. SVG viewport 440 × 300. */
export function plane(ox = 220, oy = 150, scale = 23) {
  const X = (x: number) => ox + x * scale;
  const Y = (y: number) => oy - y * scale;
  const line = (x: number, y: number, u: number, v: number, color = blue, dash = false, width = 2.7) =>
    <line x1={X(x)} y1={Y(y)} x2={X(u)} y2={Y(v)} stroke={color} strokeDasharray={dash ? '6 5' : undefined}
      strokeWidth={width} strokeLinecap="round" />;
  const disk = (x: number, y: number, r: number, color = blue, fill = 'none', dash = false) =>
    <circle cx={X(x)} cy={Y(y)} r={scale * r} fill={fill} stroke={color} strokeWidth="2.5" strokeDasharray={dash ? '6 4' : undefined} />;
  const pt = (x: number, y: number, text = '', color = ink, dx = 0, dy = -12) =>
    <g><circle cx={X(x)} cy={Y(y)} r="5.5" stroke="#fffefb" strokeWidth="2" fill={color} />
      {text && label(X(x)+dx, Y(y)+dy, text, color)}</g>;
  const poly = (points: number[][], color = teal, alpha = 0.16) =>
    <polygon points={points.map(([x,y]) => X(x) + ',' + Y(y)).join(' ')} fill={color} fillOpacity={alpha} />;
  const right = (x: number, y: number, a = 0, side = 1) =>
    <path transform={`translate(${X(x)} ${Y(y)}) rotate(${-a}) scale(1 ${side})`}
      d="M 0 -11 H 11 V 0" fill="none" stroke={ink} strokeWidth="1.7" />;
  // All points on n·X = k have the same normal projection.
  const normal = (a: number, b: number, k: number, color = blue, dash = false, width = 2.6) => {
    const d = Math.hypot(a,b);
    const x = a*k/(d*d), y = b*k/(d*d);
    const t = 800/(scale*d);
    return line(x-b*t,y+a*t,x+b*t,y-a*t,color,dash,width);
  };
  const grid = (ticks = 2) => {
    const marks = [];
    for(let x = Math.ceil((10-ox)/scale); X(x) < 430; x++) {
      if (!x) continue;
      marks.push(<g key={'x'+x}>{line(x,(oy-10)/scale,x,(oy-290)/scale,'#e8e4da',false,1)}
        {x%ticks===0 && X(x) < 404 && label(X(x),oy+18,fmt(x),grey,12)}</g>);
    }
    for(let y = Math.ceil((oy-286)/scale); Y(y) > 10; y++) {
      if (!y) continue;
      marks.push(<g key={'y'+y}>{line((10-ox)/scale,y,(430-ox)/scale,y,'#e8e4da',false,1)}
        {y%ticks===0 && Y(y)>30 && label(ox-14,Y(y)+4,fmt(y),grey,12)}</g>);
    }
    return <g>{marks}
      <path d={`M10 ${oy}H429 m-7 -4 l7 4 -7 4 M${ox} 290 V10 m-4 7 l4 -7 4 7`} fill="none" stroke="#a8a29e" strokeWidth="1.6"/>
      {label(417,oy-9,'x',grey,14)}{label(ox+13,19,'y',grey,14)}{label(ox-13,oy+18,'0',grey,12)}
    </g>;
  };
  return { X,Y,line,disk,pt,poly,right,normal,grid };
}
