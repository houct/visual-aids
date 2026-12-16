import { type Scene, blue, teal, red, Plot, line, dot, tag, box } from '../model';

export default {
  title:"沒有唯一交點，還有幾種可能？",
  ask:"桌面是 $z=0$。看側視圖，選一條整條都在桌面上的直線。",
  start:0, goal:2,
  choices:["向下","水平懸空","貼著桌面"],
  draw:n=><Plot label={['相交一點','平行分離','整線重合'][n]} h={120}>
    {box(16,80,268,18,teal)}
    {line(26,n===2?80:30,274,[110,30,80][n],blue)}
    {n===0&&dot(181,80,red)}
    {tag(150,18,['z = 3 − t','z = 3','z = 0'][n])}
  </Plot>,
  explain:n=>['高度隨參數改變，只有一個時刻為零。','方向平行，但起點離桌面還有 3 個單位。','高度恆為零。不只方向平行，起點也在桌面上，每個參數都符合。'][n],
} satisfies Scene;
