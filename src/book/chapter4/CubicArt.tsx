import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, line, stage } from '../foundations/visuals';
import { plot, point, round, sign } from './plot';

function symmetry(v:number,alt:boolean,show:boolean) {
  const t=alt?1:v,p=alt?v:-3;
  const f=(x:number)=>x**3+p*x;
  const g=plot(-4,4,-20,20);
  return stage('y = x³ '+sign(p)+'x',g.render(<>
    {g.curve(f)}{g.segment(-t,f(-t),t,f(t),ink,true)}
    {g.segment(t,0,t,f(t),gold,true)}{g.segment(-t,0,-t,f(-t),teal,true)}
    {g.mark(t,f(t),gold)}{g.mark(-t,f(-t),teal)}
    {t>0 && g.mark(0,0,grey,true)}
  </>,8),point(-t,f(-t))+'　↔　'+point(t,f(t)),
    alt?'原點右邊一格，高度為 '+f(1)+'。':'兩點的中點是 (0, 0)。',show);
}

function move(h:number,alt:boolean,show:boolean) {
  const f=(x:number)=>x**3-6*x*x+9*x+1;
  if(alt){
    const terms=[1,3*h-6,3*h*h-12*h+9,f(h)];
    return stage('改用 x = t '+sign(h)+' 來寫',<>
      {center(82,'x³ − 6x² + 9x + 1',ink,22)}
      {center(119,'展開，依 t 的次方排好',grey,15)}
      {terms.map((n,i)=><g key={i}>
        {box(24+i*100,139,92,85,i===1?gold:blue,.08,6)}
        {label(70+i*100,166,['t³','t²','t','常數'][i],grey,15)}
        {label(70+i*100,204,String(n),i===1?gold:blue,23)}
      </g>)}
    </>,'二次項係數　3 × ('+h+') − 6 = '+terms[1],
      terms[1]?'調整 h，檢查二次項的係數。':'二次項消失，中心高度為 '+terms[3]+'。');
  }
  const g=plot(-4,6,-4,12);
  return stage('藍線　t³ − 3t + 3，t = x '+sign(-h),g.render(<>
    {g.curve(x=>(x-h)**3-3*(x-h)+3)}
    {g.curve(f,grey,true,-4,6,1.8)}
    {g.segment(h,0,h,3,teal,true)}{g.segment(0,3,h,3,teal,true)}
    {g.mark(h,3)}
  </>,10),'藍線的中心 '+point(h,3),h===2?'兩條曲線重合。':'藍線中心與目標還差 '+Math.abs(2-h)+' 格。',show);
}

function globalView(r:number,alt:boolean,show:boolean) {
  const scale=alt?r*r:r**3;
  const base=(x:number)=>alt?-x*x:x**3;
  const f=(x:number)=>base(x)+(alt?4:-9)*x;
  // Show large windows in units of R² or R³ so the two axes can be read without rounding.
  const g=plot(-r,r,-2,2);
  return stage(alt?'−x² + 4x　與　−x²':'x³ − 9x　與　x³',g.render(<>
    {g.curve(x=>f(x)/scale)}
    {g.curve(x=>base(x)/scale,gold,true)}
    {g.segment(r,base(r)/scale,r,f(r)/scale,teal,false,5)}
  </>,2),'縱軸每 1 單位代表 '+scale+'，右端差 '+r*(alt?4:9),
  alt?'左右端高度為 '+f(-r)+' 和 '+f(r)+'。':
    '右端兩項的大小比為 '+scale+' : '+9*r+'。',show);
}

function zoom(v:number,alt:boolean,show:boolean) {
  const d=2**(-v), slope=alt?4:1, x0=alt?2:1, y0=alt?4:3;
  const error=(t:number)=>alt?t*t:3*t*t+t**3;
  // The same factor changes both spans. The axes denote offsets from the point of interest.
  const g=plot(-1,1,-6,6);
  return stage('以 '+point(x0,y0)+' 為中心　放大 '+2**v+' 倍',<>
    <rect x="30" y="53" width="380" height="190" rx="8" fill="#f2f2ec"/>
    {line(40,g.Y(0),400,g.Y(0),'#b1b8bf',1)}
    {line(g.X(0),55,g.X(0),216,'#b1b8bf',1)}
    {g.curve(u=>slope*u+error(u*d)/d,blue,false,-1,1,3.5)}
    {g.curve(u=>slope*u,gold,true,-1,1,2)}
    {g.mark(0,0,teal)}
    {g.segment(1,slope,1,slope+error(d)/d,teal,false,3)}
    {label(39,234,'x = '+(x0-d),grey,14,'start')}
    {label(401,234,'x = '+(x0+d),grey,14,'end')}
  </>,'右端誤差約 '+error(d).toFixed(7),
    '右側偏移 '+d+'，直線高度 '+round(y0+slope*d)+'。',show);
}
export const cubicArt=[symmetry,move,globalView,zoom];
