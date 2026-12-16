import { blue, gold, grey, ink, label, rose, teal } from '../chapter3/drawing';
import { box, dot, line, stage } from '../foundations/visuals';
import { intervals, plot, round, sign } from './plot';

function fares(v:number,alt:boolean,show:boolean) {
  if(!alt) {
    const g=plot(0,6,0,16),a=2*v+3,b=v+6;
    return stage('A = 2x + 3　　B = x + 6',g.render(<>
      {g.curve(x=>2*x+3)}{g.curve(x=>x+6,gold)}
      {g.segment(v,0,v,16,grey,true)}{g.mark(v,a,blue)}{g.mark(v,b,gold,a===b)}
    </>),`A 收 ${a} 元　　B 收 ${b} 元`,a===b?'兩種收費相同。':'比較同一時數的兩個高度。',show);
  }
  const g=plot(-1,7,-4,4);
  const less=v<=2, inclusive=v%2===0;
  return stage('A − B = x − 3　'+['','<','≤','>','≥'][v]+' 0',<>
    {g.render(<>{g.curve(x=>x-3,blue,false,0,7)}{g.mark(3,0,gold,!inclusive)}</>,8)}
    {line(g.X(less?0:3),253,g.X(less?3:7),253,teal,4)}
    {less?dot(g.X(0),253,teal):<path d="M390 246l10 7 -10 7" fill="none" stroke={teal} strokeWidth="3"/>}
    {dot(g.X(3),253,teal,!inclusive)}
  </>,inclusive?'含收費相同的時刻':'不含收費相同的時刻',less?'只看非負時數，取左段。':'取右側延伸的區間。');
}

function quadratic(v:number,alt:boolean,show:boolean) {
  const g=plot(-4,6,-6,10), k=alt?v:-4;
  const f=(x:number)=>(x-1)**2+k;
  const roots=k>0?[]:k===0?[1]:[1-Math.sqrt(-k),1+Math.sqrt(-k)];
  // Decide membership at irrational endpoints algebraically, avoiding round-off in f(root).
  return stage('S(x) = (x − 1)² '+sign(k)+' ≤ 0',<>
    {g.render(<>
      {g.curve(f)}
      {k<0 && g.curve(f,teal,false,roots[0],roots[1],4)}
      {roots.map(r=><g key={r}>{g.mark(r,0,teal)}</g>)}
      {!alt && g.probe(v,f(v))}
    </>,10)}
    {intervals(g.X,roots,x=>roots.includes(x)||f(x)<0,-4,6)}
  </>,alt?(k>0?'沒有符合位置':k===0?'只剩頂點':'兩個端點之間'):('S('+v+') = '+f(v)),
  alt?'頂點高度為 '+k+'。':f(v)<=0?'綠燈，分數不大於 0。':'未亮燈，分數大於 0。',show);
}

function multiplicity(v:number,alt:boolean,show:boolean){
  const m=alt?v:2, x=alt?1:v;
  const f=(t:number)=>(t+2)*(t-1)**m;
  const g=plot(-4,4,-20,24);
  const s=(n:number)=>n===0?'0':n>0?'＋':'−';
  return stage('f(x) = (x + 2)(x − 1)'+' ¹²³⁴'[m]+' > 0',<>
    {g.render(<>
      {g.curve(f)}
      {g.mark(-2,0,blue,true)}{g.mark(1,0,blue,true)}
      {!alt && g.probe(x,f(x))}
    </>,8)}
    {intervals(g.X,[-2,1],t=>f(t)>0,-4,4)}
  </>,alt?'1 左側 '+s(f(.9))+'　　1 右側 '+s(f(1.1)):'x = '+x+'，f(x) = '+round(f(x)),
    alt?(m%2?'左右變號，穿越橫軸。':'左右同號，碰到後返回。'):'因式符號　'+s(x+2)+'　乘　'+s((x-1)**m)+'　得　'+s(f(x)),show);
}

// Equal metric units for the aperture and the disk. Green spans show allowed actual positions.
function arch(x:number,alt:boolean,show:boolean){
  if(alt){
    const X=(t:number)=>190+70*t;
    const c=x, ok=c>=-.5 && c<=1.5;
    return stage('能否把整段誤差放進綠色範圍？',<>
      {line(X(-2),139,X(3),139,ink)}
      {[-2,-1,0,1,2,3].map(t=><g key={t}>
        {line(X(t),135,X(t),144)}{label(X(t),165,String(t),grey)}
      </g>)}
      {box(X(-1),86,210,44,teal,.18,3)}
      {label(X(.5),74,'實際位置允許範圍',teal,16)}
      {box(X(c-.5),96,70,24,gold,.5,3)}
      {dot(X(c),108,blue)}
      {line(X(c),119,X(c),188,blue,1.5,true)}
      {label(X(c),212,'c = '+c,blue,17)}
    </>,`實際可能位置　[${(c-.5).toFixed(1)}, ${(c+.5).toFixed(1)}]`,
      ok?'整段都符合。':'有一部分超出限制。');
  }
  const X=(t:number)=>206+21*t,Y=(t:number)=>232-21*t;
  const under=x*x<=4, inside=(x-1)**2<=4;
  return stage('光點沿著 y = 5 水平移動',<>
    <path d="M143 232 Q206 -146 269 232" stroke={blue} strokeWidth="3.5" fill={blue} fillOpacity=".06"/>
    <circle cx={X(1)} cy={Y(5)} r="42" fill={teal} fillOpacity=".15" stroke={teal} strokeWidth="2.5"/>
    {line(68,232,367,232,grey)}
    {line(68,Y(5),367,Y(5),gold,2)}
    {label(98,120,'滑軌',gold)}{label(313,89,'圓形投影',teal)}
    {line(286,94,264,110,teal,1.5)}
    {[-3,-2,-1,0,1,2,3,4].map(t=><g key={t}>
      {line(X(t),226,X(t),236)}{label(X(t),251,String(t),grey,13)}
    </g>)}
    {line(X(x),Y(5),X(x),232,grey,1.5,true)}
    {dot(X(x),Y(5),under&&inside?teal:rose)}
    {label(94,195,'拱門',blue)}{line(113,192,147,187,blue,1.5)}
  </>,`x = ${x}　　${Math.abs(x)>3?'已越過拱門底部':'門頂高度　'+(9-x*x)}`,`拱門${under?'內':'外'}，投影區${inside?'內':'外'}。`,show);
}
export const signArt=[fares,quadratic,multiplicity,arch];
