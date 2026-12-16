import { useState } from 'react';
import { frame, graph, label, series, line, box, blue, gold, teal, grey, seq, type Drawing } from '../electiveA/graphics';

// Each comparison is local to the fourth figure. Replaying it never edits an answer.
function compare(code:string, alternate:string, draw:(change:boolean)=>Drawing){
  return function Comparison(){
    const [changed,setChanged]=useState(false);
    const {art,read}=draw(changed);
    return <figure className="c3-sketch" data-panel="transfer">
      <svg role="img" aria-label={read} viewBox="0 0 440 300">{art}</svg>
      <figcaption><b>{code} · 圖 4</b>　{read}</figcaption>
      <button type="button" className="c3-link" aria-pressed={changed}
        onClick={()=>setChanged(s=>!s)}>{changed?'回到原例':alternate}</button>
    </figure>;
  };
}
function continuity(moved:boolean){
  const g=graph(-.2,2.2,0,3.6);
  return frame('只搬動 x = 1 的點',g.area(g.plot(x=>x+1,blue,0,2),
    g.seg(0,2,2,2,teal,true),g.at(1,2,blue,true),g.at(1,moved?3:2,gold)),
    moved?'兩端仍跨過 2，圖卻缺了高度 2':'補在 (1,2)，直線連續',true);
}
function outputs(limited:boolean){
  const g=graph(13.5,20.5,192,209),end=limited?16:20;
  return frame('整本印刷　／　上限 '+end,g.area(
    g.plot(x=>206.25-(x-17.5)**2,grey),
    series(7,i=>{const q=i+14,c=q>end?grey:(limited?q===16:q===17||q===18)?gold:blue;
      return <>{g.at(q,206.25-(q-17.5)**2,c,q>end)}{label(g.X(q),246,String(q),c)}</>;
    })),limited?'右端 16 本達到 204 元':'17、18 本都能賺 206 元',true);
}
function surplus(producer:boolean){
  const g=graph(0,8,0,110);
  const edge=(q:number)=>producer?40+4*q:100-q*q;
  return frame(producer?'價格減最低願收':'最高願付減價格',g.area(
    g.path([[0,64],...seq(61).map(i=>[i/10,edge(i/10)]),[0,64]],producer?gold:blue,producer?gold:blue),
    g.plot(x=>100-x*x),g.plot(x=>40+4*x,gold),g.seg(0,64,6,64,teal,true),
    g.seg(6,64,6,0,teal,true),g.at(6,64,teal),label(360,104,'(6,64)',teal)),
    producer?'賣方剩餘 72 元':'買方曲邊面積 144 元',true);
}
function tail(eight:boolean){
  const v=eight?8:9;
  return frame('只看偏高　／　十次獨立純猜',<>
    {line(43,221,397,221)}
    {series(3,i=>{const x=103+117*i,n=[45,10,1][i],c=i+8>=v?gold:grey;
      return <>{box(x-31,221-3*n,62,3*n,c,.32,2)}
        {label(x,209-3*n,n+' 種',c,17)}{label(x,248,i+8+' 題',c)}</>;
    })}
  </>,eight?'56 / 1024 超過 5%，不複查':'11 / 1024 低於 5%，複查',true);
}
function roots(triple:boolean){
  const g=graph(-2,4,-3,3,true);
  return frame(triple?'改成 (x − 2)³':'實根 2，另有一對共軛根',g.area(
    g.at(2,0),triple?g.oval(2,0,.4,.4,gold):<>{g.at(1,2,gold)}{g.at(1,-2,gold)}{g.seg(1,-2,1,2,gold,true)}</>,
    label(350,139,triple?'2（三重）':'2',blue),!triple&&label(300,83,'1 + 2i',gold),
    !triple&&label(300,211,'1 − 2i',gold)),triple?'一個實截點，沒有非實根':'一個實截點，兩個非實根',true);
}
function batches(divisible:boolean){
  const g=graph(-.4,6,-.4,6,true), k=divisible?77/3:25;
  return frame(divisible?'允許分批':'只取整數格點',g.area(
    g.path([[0,0],[5.5,0],[11/3,11/3],[0,5.5],[0,0]],blue,blue),
    !divisible&&series(6,i=>series(6,j=>2*i+j<=11&&i+2*j<=11&&g.at(i,j,blue,true))),
    g.plot(x=>(k-4*x)/3,teal),g.at(divisible?11/3:4,divisible?11/3:3,gold)),
    divisible?'交點達 77/3 百元':'甲 4 批、乙 3 批，賺 25 百元',true);
}
export const transfers={
  '乙上·1-4.2':compare('乙上·1-4.2','把補點移到 3',continuity),
  '乙上·2-4.3':compare('乙上·2-4.3','改成限印 16 本',outputs),
  '乙上·3-4.2':compare('乙上·3-4.2','換到賣方看',surplus),
  '乙下·1-4.2':compare('乙下·1-4.2','改成猜中八題',tail),
  '乙下·2-3.3':compare('乙下·2-3.3','換成三重實根',roots),
  '乙下·3-3.3':compare('乙下·3-3.3','允許分批',batches),
};
