import { FigureLayer } from '../components/FigureCues';
import { blue, gold, teal, ink, grey, rose, frame, box, label, line, graph, fmt, series } from '../electiveA/graphics';
import type { Control } from './Objects';
export function Order({variant, value, change, enabled}:Control) {
  if(variant) return null;
  return <div className="flex gap-3 justify-center">
    {[-1,1].map(d=><button type="button" key={d} disabled={!enabled||value+d<19||value+d>22}
      onClick={()=>change(value+d)} className="c3-choice disabled:opacity-40">{d===1?'加一本':'減一本'}</button>)}
  </div>;
}

const cost=(x:number)=>x*x+10*x+100;
function ticket(x:number,q:number,c:string){
  return <g>
    {box(x,55,166,181,c,.035,9)}
    {series(9,i=><circle cx={x+11+i*18} cy={55} r="4" fill="#fbfaf6"/>)}
    {label(x+83,91,q+' 本',c,21)}
    {label(x+83,123,'印製　'+(cost(q)-100),ink,17)}
    {label(x+83,151,'固定　100',grey,17)}
    {line(x+14,167,x+152,167,c,1.5,true)}
    {label(x+83,207,cost(q)+' 元',c,22)}
  </g>;
}
export function printing(q:number,variant:boolean,show:boolean){
  if(!variant)return frame('社刊印製　／　報價單',<>
    {ticket(34,20,blue)}
    {show?<FigureLayer visible={show} delay={110}>{ticket(240,q,gold)}</FigureLayer>:<>{box(240,55,166,181,grey,.03,9)}{label(323,155,'如果加印…',grey,18)}</>}
  </>,q===20?'右側是試算單':q+' 本比 20 本'+(q>20?'多':'少')+Math.abs(cost(q)-700)+' 元',show);
  const g=graph(-1.15,1.15,-55,58);
  // Subtract the tangent before scaling the inset. A one-dollar gap is hard to see at full scale.
  const h=q, gap=h*h;
  return frame('成本變化（元）　／　本數差 h',g.area(
    g.plot(x=>50*x+x*x,blue),g.seg(-1,-50,1,50,teal,true),
    g.seg(0,0,h,50*h+gap,gold,false,3),g.at(0,0),
    g.seg(h,0,h,50*h+gap,grey,true), g.seg(0,0,h,0,grey,true),
    g.at(h,50*h+gap,gold,h===0),label(68,74,'扣掉 50h',grey),
    box(42,90,120,22,teal,.03,4),box(42,90,120*gap,22,teal,.4,4),
    label(102,135,'差 '+fmt(gap)+' 元',teal), label(354,203,'h = '+fmt(h),gold),label(354,229,'總差 '+fmt(50*h+gap)+' 元',gold)
  ),h?'割線斜率 '+fmt(50+h)+'　切線斜率 50':'兩點重合，差商無定義，極限 50',show);
}

export function workshop(v:number,variant:boolean,show:boolean){
  const g=graph(-.8,8.8,-.6,7.1,true), p=variant?1:v;
  const pay=[6,2*p+4,4*p], max=Math.max(...pay);
  const x=variant?v:0, used=6+x;
  const points=[[0,6],[2,4],[4,0]];
  const c=used>8?rose:teal;
  const note=variant?'耗材 '+fmt(used)+' ／ 8　'+(used<=8?'排得下':'已超量'):
    '最高 '+fmt(max)+' 百元　'+['A','B','D'].filter((_,i)=>pay[i]===max).join('、')+' 達到';
  return frame(variant?'排滿 6 小時　／　乙用 6 − x':'橫軸甲工時　／　縱軸乙工時',<>
    <g transform="translate(-90 0)">
      {g.area(g.path([[0,0],...points,[0,0]],blue,blue),g.seg(0,6,6,0,grey,true),
        show&&g.seg(0,max,6,max-6*p,gold,false,3),
        ...points.map(([a,b],i)=><g key={i}>{g.at(a,b,blue)}
          {label(g.X(a)+10,g.Y(b)-12,['A','B','D'][i])}</g>),
        variant&&g.at(x,6-x,c))}
    </g>
    {variant?<>{label(320,80,'甲 '+fmt(x)+' 小時',blue,18)}{label(320,116,'乙 '+fmt(6-x)+' 小時',ink,18)}
      {series(10,i=>box(228+18*i,153,15,30,i>=8?rose:teal,i<used?Math.min(1,used-i)*.65:.03,2))}
      {label(318,213,'每格一份耗材',grey)}</>:
      series(3,i=><>{label(227,74+61*i,['A (0,6)','B (2,4)','D (4,0)'][i],blue,16,'start')}
        {show&&<>{box(226,83+61*i,pay[i]*14,11,gold,.55,3)}
          {label(396,74+61*i,fmt(pay[i]),gold,18,'end')}</>}</>)}
  </>,note,show);
}
