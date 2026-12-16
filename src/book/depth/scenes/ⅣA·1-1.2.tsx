import { type Scene, blue, red, grey, Plot, line, dot, tag } from '../model';

export default {
  title:"從上面看交叉，真的能換道嗎？",
  ask:"東西向步道在地面，南北向步道跨過它。改變高差，讓兩條步道在同一點相遇。",
  start:2, goal:0,
  range:["高差（公尺）",0,4],
  draw:n=><Plot label={'俯視交叉，側視相距 '+n+' 公尺'} h={150}>
    {tag(70,19,'俯視')}{tag(225,19,'側視')}
    {line(12,87,128,87,blue)}{line(70,35,70,138,red)}
    {line(165,125,285,125,blue)}{line(225,125,225,125-20*n,grey,true)}
    {dot(225,125-20*n,red)}{tag(260,114-20*n,n+' m',red)}
  </Plot>,
  explain:n=>n?'投影雖交叉，交叉處仍有 '+n+' 公尺高差。兩條直線既不平行也不相交。':'此時位置和高度都相同，兩條直線才真的相交。俯視圖一直沒有改變。',
} satisfies Scene;
