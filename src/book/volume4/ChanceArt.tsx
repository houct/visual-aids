import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

const percent=(part:number,n:number)=>fmt(part*100/n)+'%';
type Counts=[number,number,number,number]; // group counts and target counts within each group
function table(title:string,[a,b,u,w]:Counts,names:string[],event:string,column:boolean,show:boolean,read:string){
  const rows=[[u,a-u,a],[w,b-w,b],[u+w,a+b-u-w,a+b]];
  return stage(title,<>
    {column?box(108,54,100,185,gold,.09,8):box(22,91,394,45,teal,.08,8)}
    {[event,'其餘','合計'].map((name,i)=><g key={i}>{label(158+i*100,77,name,grey,16)}</g>)}
    {line(23,88,415,88,grey,1)}{line(23,185,415,185,grey,1)}
    {rows.map((row,i)=><g key={i}>
      {label(64,120+49*i,names[i]??'合計',ink,16)}
      {row.map((n,j)=><g key={j}>{label(158+j*100,120+49*i,String(n),j===0?blue:ink,19)}</g>)}
    </g>)}
  </>,column?`在${event}中，${names[0]}占 ${percent(u,u+w)}`:
    `${names[0]} ${percent(u,a)}　${names[1]} ${percent(w,b)}`,read,show);
}
function paths(title:string,[a,b,u,w]:Counts,names:string[],event:string,reverse:boolean,show:boolean){
  const total=u+w;
  return stage(title,<>
    {label(56,129,'總數',grey,16)}{label(56,165,String(a+b),ink,20)}
    {[a,b].map((n,i)=>{
      const y=91+i*108,c=i?teal:blue,m=i?w:u;
      return <g key={i}>
        {line(87,145,141,y,c,2)}
        {box(142,y-30,102,60,c,.05,9)}
        {label(193,y-7,names[i],c,15)}{label(193,y+22,String(n),ink,18)}
        {line(244,y,352,y,c,2)}
        {label(298,y-9,'× '+percent(m,n),c,15)}
        {label(385,y-16,event,grey,15)}{label(385,y+20,show?String(m):'？',c,21)}
      </g>;
    })}
  </>,reverse?`${event}共 ${total}，${names[0]}占 ${percent(u,total)}`:`${event}合計 ${total}，占 ${percent(total,a+b)}`,
    reverse?'分母是兩條路徑的符合數之和。':'先算每一路的件數，再合起來。',show);
}
const cards:Illustration=(v,alt,show)=>{
  const n=alt?v:6,u=alt||!show?3:v;
  return table('顏色與星號',[n,10-n,u,4-u],['紅卡','其他'],'有星',alt,show,alt?'框住有星的四張。':'框住紅色的六張。');
};
const draw:Illustration=(v,alt,show)=>{
  const n=alt||!show?3:v,r=alt&&v===1?n:n-1;
  return stage('已知第一次抽到紅球',<>
    {[n,r].map((count,i)=><g key={i}>
      {label(70,96+104*i,i?'第二次前':'第一次前',grey,16)}
      {seq(count+2).map(j=><g key={j}>{dot(150+j*31,91+104*i,j<count?'#b74335':blue)}</g>)}
      {label(253,130+104*i,`紅球 ${count} 顆，共 ${count+2} 顆`,ink,16)}
    </g>)}
  </>,`第二次紅球機率 ${r} / ${r+2}`,n===r?'放回並重新混合。':'抽走的紅球沒有放回。',show);
};
const total:Illustration=(v,alt,show)=>{
  const a=alt||!show?60:v,b=100-a;
  return paths('來源與圓形貼紙',[a,b,a/2,b*(alt?v:25)/100],['甲組','乙組'],'圓形',false,show);
};
const bayes:Illustration=(v,alt,show)=>{
  const a=show?v:10,counts:Counts=[a,100-a,a*8/10,(100-a)/5];
  return alt?table('比較兩倉藍標件數',counts,['甲倉','乙倉'],'藍標',true,show,'在藍標中比較兩個來源。'):
    paths('從藍標反查來源',counts,['甲倉','乙倉'],'藍標',true,show);
};
const bottles:Illustration=(v,alt,show)=>table('上學方式與水壺',[20,30,alt||!show?12:v,alt?v:8],
  ['騎車','步行'],'帶水壺',alt,show,alt?'只看帶水壺的一欄。':'只看騎車的同學。');
const art:Illustration=(v,alt,show)=>{
  const first=alt||!show?10:v,b=alt?v:40;
  return stage('兩班選美術的比例',<>
    {[20,b].map((n,i)=>{
      const y=96+i*94,c=i?teal:blue,m=i?20:first;
      return <g key={i}>{label(54,y+6,i?'乙班':'甲班',ink,17)}
        {box(99,y-15,280,30,grey,.06,4)}
        {box(99,y-15,280*m/n,30,c,.18,4)}
        {center(y+44,`${m} 人選美術，全班 ${n} 人`,c,16)}</g>;
    })}
  </>,`甲班 ${percent(first,20)}　乙班 ${percent(20,b)}`,first*b===400?'兩個比例相同。':'用各班自己的總人數當分母。',show);
};
const bus:Illustration=(v,alt,show)=>{
  if(!show)v=40;
  const counts:Counts=[v,100-v,v/5,(100-v)/10];
  return alt?table('乘車與遲到人數',counts,['甲車','乙車'],'遲到',true,show,'只看遲到的那一欄。'):
    paths('從搭車人數算遲到人數',counts,['甲車','乙車'],'遲到',true,show);
};
export const chanceArt={
  'ⅣA·3-1.1':cards,'ⅣA·3-1.2':draw,'ⅣA·3-2.1':total,'ⅣA·3-2.2':bayes,
  'ⅣB·2-1.1':bottles,'ⅣB·2-1.2':art,'ⅣB·2-1.3':bus,
};
