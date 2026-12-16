import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"沒有唯一交點，還有幾種可能？",
  ask:"綠色斜面滿足 $z=x+1$。直線的 $x=2t+1$、$y=t$。哪個高度公式會讓整條線都貼在斜面上？",
  start:0, goal:2,
  choices:["$z=6$","$z=2t+4$","$z=2t+2$"],
  draw:n=><Plot label={'側視圖，'+['在 t 等於 2 相交','處處高出 2','各點高度相同'][n]} h={174}>
    <path d="M35 132L265 42V54L35 144Z" fill={teal} opacity=".17"/>
    {line(35,132,265,42,teal)}
    <path d={['M35 96H265','M35 114L265 24','M35 132L265 42'][n]} fill="none"
      stroke={blue} strokeWidth="3" strokeDasharray="7 5"/>
    {n===0&&dot(127,96,red)}
    {tag(66,18,'直線高度')}{tag(221,157,'斜面高度',teal)}
    {tag(35,165,'t = 0')}{tag(265,16,'t = 5')}
  </Plot>,
  explain:n=>['斜面高度是 $2t+2$。令它等於 6，只有 $t=2$ 時相交。','方向相符，但每一點都高出 2。代入 $t=0$ 就能看出差距。','代入 $x=2t+1$ 得 $x+1=2t+2$。對所有實數 $t$ 都相等，整條線都在面內。'][n],
} satisfies Scene;
