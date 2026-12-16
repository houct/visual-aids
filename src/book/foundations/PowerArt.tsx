import { blue, gold, grey, ink, label, teal, fmt } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from './visuals';

const superscript=(n:number)=>String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
function steps(values:string[], arrow:string) {
  return <g>
    {values.map((s,i)=>{
      const x=57+326*i/(values.length-1),y=200-105*i/(values.length-1);
      const dx=326/(values.length-1),dy=105/(values.length-1);
      return <g key={i}>
        {i>0 && <>{line(x-dx,y+dy,x,y,grey)}
          {label(x-dx/2,y+dy/2-21,arrow,gold,15)}</>}
        {dot(x,y,blue)}
        {label(x,y+31,s,blue,values.length>4?14:18)}
      </g>;
    })}
  </g>;
}
function twoRows(top:string,bottom:string,op:string) {
  return <>
    {box(49,56,342,64,blue,.06,11)}{center(96,top,blue,21)}
    {line(220,120,220,183,grey)}{line(211,174,220,183)}{line(229,174,220,183)}
    {label(244,157,op,gold,16,'start')}
    {box(49,184,342,60,teal,.06,11)}{center(221,bottom,teal,21)}
  </>;
}

export function powerArt(code:string,v:number,alt:boolean,show:boolean) {
  switch(code){
    case '2-1.1': {
      if(alt){
        const [c,n]=Number((999600).toPrecision(v)).toExponential(v-1).split('e');
        return stage('改變記錄的精度',twoRows('9.996 × 10⁵',c+' × 10'+superscript(+n),'取 '+v+' 位'),
          '係數須小於 10',`保留 ${v} 位有效數字，指數為 ${Number(n)}。`);
      }
      const c=Number((.00032*10**v).toFixed(5));
      return stage('同一個長度的不同寫法',<>
        {'0000320'.split('').map((s,i)=><g key={i}>
          {box(38+53*i,71,46,59,blue,.05,6)}{label(61+53*i,110,s,ink,24)}
        </g>)}
        {dot(87.5+53*v,128,gold)}
        {line(87.5,158,87.5+53*v,158,gold,3)}
        {center(218,c+' × 10'+superscript(-v),blue,27)}
      </>,'長度仍是 0.00032 公尺',c>=1&&c<10?'係數符合科學記號。':'係數還不符合 1 ≤ c < 10。',show);
    }
    case '2-1.2': {
      const a=alt?v:2,n=alt?0:v;
      const p=(i:number)=>i>=0?String(a**i):'1/'+a**(-i);
      return stage(alt?'互為倒數的兩端':'底數固定為 2',<>
        {[-1,0,1].map(i=><g key={i}>
          {box(157+i*141,97,126,101,i===0?blue:grey,.06,12)}
          {label(220+i*141,138,a+superscript(n+i),blue,24)}
          {label(220+i*141,178,p(n+i),teal,23)}
        </g>)}
        {center(72,'←  除以 '+a+'　　　　　　　　 乘以 '+a+'  →',gold,15)}
      </>,alt?p(-1)+' × '+a+' = 1':'指數每次變動一格',`${a} 的 ${n} 次方是 ${p(n)}。`,show);
    }
    case '2-1.3': {
      const n=alt?v:2, ratio=alt?64**(1/n):v;
      const vals=seq(n+1).map(i=>fmt(ratio**i));
      return stage(alt?'從 1 到 64，等倍率分成 '+v+' 步':'連續兩次放大，目標長度 9',
        steps(vals,'×'+fmt(ratio)),alt?'圖上數值至多顯示兩位小數':'第二步的長度　'+v*v,
        alt?`每步約 ${fmt(ratio)} 倍，終點是 64。`:`長度依次是 1、${v}、${v*v}。`,show);
    }
    case '2-1.4': {
      if(alt) {
        const x=Math.SQRT2.toFixed(v), d=10**v, delta=Number(x)*d;
        const error=Math.abs(Math.round(delta)**2-2*d*d)/(d*d);
        return stage('先抄下小數，再平方',twoRows('√2 ≈ '+x,(Number(x)**2).toFixed(2*v),'平方'),
          '與 2 相差 '+error.toFixed(2*v),'中間結果保留 '+v+' 位小數。');
      }
      const d=10**v,lo=Math.floor(Math.SQRT2*d)/d,hi=lo+1/d;
      return stage('用兩個指數夾住 √2',<>
        {[lo,hi].map((n,i)=><g key={i}>
          {box(24+i*204,71,188,141,i?teal:blue,.055,10)}
          {label(118+i*204,104,i?'上界':'下界',grey)}
          {label(118+i*204,144,'2 ^ '+n.toFixed(v),ink,20)}
          {label(118+i*204,183,'≈ '+(2**n).toFixed(6),i?teal:blue,18)}
        </g>)}
      </>,'兩端冪值的差約 '+(2**hi-2**lo).toFixed(6),'指數區間的長度是 '+(1/d).toFixed(v)+'。',show);
    }
    case '2-1.5': {
      const r=1+v/100, vals=alt?[100,100*r,100*r*r]:[100,200,200*(1-v/100)];
      return stage(alt?'每一步的倍率都相同':'先加倍，再從新的長度縮小',<>
        {vals.map((a,i)=><g key={i}>
          {box(95,65+60*i,1.28*a,30,[blue,gold,teal][i],.32,3)}
          {label(52,86+60*i,['原長','第一期','第二期'][i])}
          {label(106+1.28*a,86+60*i,fmt(a),ink,16,'start')}
        </g>)}
        {line(223,53,223,232,grey,1.4,true)}
      </>,alt?'總倍率　'+(r*r).toFixed(4):'第二步保留 '+(100-v)+'%',`終點是 ${fmt(vals[2])}，相較原長改變 ${fmt(vals[2]-100)}%。`,show);
    }
    case '2-2.1': {
      const x=alt?v/10:v;
      const value=alt?(10**x).toFixed(5):String(Number((10**x).toFixed(3)));
      return stage('同一對數字，兩個方向',<>
        {box(15,102,135,92,blue,.06,12)}{box(290,102,135,92,teal,.06,12)}
        {label(82,131,'指數',grey)}{label(358,131,'正數',grey)}
        {label(82,169,fmt(x),blue,24)}{label(358,167,value,teal,20)}
        <path d="M161 125H279l-10 -8m10 8 -10 8 M279 172H161l10 -8m-10 8 10 8" stroke={gold} fill="none" strokeWidth="2.5"/>
        {center(104,'10ˣ',gold,21)}{center(207,'log',gold,19)}
      </>,alt?'數值欄取至小數第五位':'指數可為負，右欄保持正值',`10 的 ${fmt(x)} 次方${alt?'約':''}是 ${value}。`,show);
    }
    case '2-2.2': {
      const n=alt?3:v, f=alt?v/1000:.38, a=10**(n+f);
      const text=a.toFixed(alt?3:4), [mant,exp]=a.toExponential(1).split('e');
      return stage(alt?'顯示精度會改變位數嗎？':'固定小數部分 0.38',
        twoRows('10 ^ '+(n+f).toFixed(alt?3:2),'≈ '+text,'10ˣ'),
        alt?'兩位有效數字　'+mant+' × 10'+superscript(+exp):'係數約 '+(10**f).toFixed(5),
        '取位前整數部分有 '+String(Math.floor(a)).length+' 位。',show);
    }
    default: {
      const ratio=alt?1+10**((v-60)/10):v;
      const db=10*Math.log10(1e6*ratio);
      return stage(alt?'把兩個讀數還原到同一尺度':'每個聲源都貢獻一份聲強',<>
        {center(75,'聲強比　以一百萬為一份',grey,15)}
        {alt?<>{box(26,97,35,38,blue,.4)}{box(61,97,35*(ratio-1),38,gold,.45)}</>:
          seq(v).map(i=><g key={i}>{box(26+i*39,97,35,38,blue,.3,4)}</g>)}
        {center(177,ratio.toFixed(2)+' × 10⁶',blue,22)}
        {line(44,211,396,211,grey,3)}
        {dot(44+(db-60)*32,211,teal)}
        {label(44,237,'60',grey)}{label(364,237,'70 dB',grey)}
      </>,'約 '+db.toFixed(2)+' dB','聲強比合計 '+Math.round(1e6*ratio)+'。',show);
    }
  }
}
