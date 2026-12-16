import { type Scene, blue, red, Plot, tag, box } from '../model';

export default {
  title:"哪一格讓答案差了 12？",
  ask:"計算 $(2+i)(3+6i)$，有人說實部是 12。選出最需要重新檢查的一格。",
  start:0, goal:3,
  choices:["左上","右上","左下","右下"],
  draw:n=><Plot h={148} label={'檢查 '+['2 乘 3','2 乘 6i','i 乘 3','i 乘 6i'][n]}>
    {tag(109,19,'3')}{tag(211,19,'6i')}{tag(31,60,'2')}{tag(31,116,'i')}
    {['6','12i','3i','6i²'].map((v,i)=>{
      const x=61+i%2*102,y=28+Math.floor(i/2)*56;
      return <g key={i}>{box(x,y,96,50,n===i?red:blue)}{tag(x+48,y+32,v)}</g>;
    })}
  </Plot>,
  explain:n=>n===3?'右下格為 $6i^2=-6$，剛好抵消左上格的 6。實部是 0，整個乘積是 $15i$。':n?'這一格只有一個 i，影響的是虛部。':'左上格是 6，沒有問題。還有一格會產生實數。',
} satisfies Scene;
