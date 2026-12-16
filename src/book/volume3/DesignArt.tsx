import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, line, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';

const cut:Illustration=(v,alt,show)=>{
  const r=alt?v:v/100,w=146*r,x=220-w/2;
  return stage('裁掉一個正方形',<>
    {center(62,alt?'原長 '+fmt(r):'原長 '+v,ink,16)}
    {box(x,76,146,146,blue,.07)}
    {box(x+146,76,w-146,146,teal,.17)}
    {line(x+146,76,x+146,222,gold,2.5,true)}
    {label(x+73,145,'正方形',blue,18)}
    {label(x+73,175,alt?'邊長 1':'邊長 100',blue,16)}
    {label(x+146+(w-146)/2,244,alt?fmt(r-1):String(v-100),teal,15)}
  </>,`原比例 ${r.toFixed(3)}　剩餘比 ${(1/(r-1)).toFixed(3)}`,
    '比較兩個長短邊比，畫面取到小數第三位。',show);
};
const margin:Illustration=(v,alt,show)=>{
  const m=alt||!show?2:v;
  const paper=(x:number,scale:number)=>{
    const y=148-10.5*scale;
    return <>
      {box(x-17*scale,y,34*scale,21*scale,blue,.09)}
      {box(x-(17-m)*scale,y+m*scale,(34-2*m)*scale,(21-2*m)*scale,teal,.18)}
    </>;
  };
  return stage(alt?'整張海報等比放大':'四邊等寬留白（公分）',alt?<>
    {paper(81,2.65)}{paper(282,2.65*v)}
    {label(81,241,'原圖',grey,16)}{label(282,241,'放大 '+fmt(v)+' 倍',blue,16)}
  </>:<>
    {paper(220,8)}
    {center(54,'34',blue,15)}{label(64,153,'21',blue,15)}
    {center(153,show?`${34-2*m} × ${21-2*m}`:'內框',teal,19)}
  </>,alt?`每邊留 ${2*v} 公分　留白 ${fmt(204*v*v)} cm²`:
    `內框比例約 ${((34-2*m)/(21-2*m)).toFixed(3)}`,
    alt?'留白寬度也跟著放大。':`留白面積 ${714-(34-2*m)*(21-2*m)} 平方公分。`,show);
};
export const designArt={'ⅢB·3-2.1':cut,'ⅢB·3-2.2':margin};
