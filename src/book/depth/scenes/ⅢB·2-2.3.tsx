import { type Scene, blue, teal, grey, Plot, line, dot, tag } from '../model';

export default {
  title:"直線是資料給的，還是尺給的？",
  ask:"同三天的銷量為 2、4、8。選一把尺，讓相鄰兩天的點上升一樣高。",
  start:0, goal:1,
  choices:["等差刻度","等比刻度"],
  draw:n=>{
    const h=n?[120,72,24]:[120,88,24];
    return <Plot h={156} label={'兩次升高 '+(n?'相等':'後一次較大')}>
      {line(44,16,44,132)}{line(44,132,284,132)}
      {line(70,h[0],165,h[1],blue)}{line(165,h[1],260,h[2],teal)}
      {h.map((y,i)=><g key={i}>{tag(23,y+5,2**(i+1))}{line(44,y,70+i*95,y,grey,true)}{dot(70+i*95,y)}{tag(70+i*95,152,'第 '+(i+1)+' 天')}</g>)}
    </Plot>;
  },
  explain:n=>n?'兩次都是翻倍，所以等比刻度上兩段同高。賣出的新增件數並沒有相同。':'先多 2，再多 4。等差刻度把第二段畫成兩倍高。',
} satisfies Scene;
