import { type Scene, teal, red, Plot, line, dot, tag, seq } from '../model';

export default {
  title:"碰到零就一定換邊嗎？",
  ask:"把零點固定在原點，改變 $y=x^n$ 的次方。找出圖形碰到橫軸又折返的情形。",
  start:0, goal:1,
  choices:["一次","二次","三次"],
  draw:n=><Plot label={'次方 '+(n+1)+'，左側為'+(n===1?'正':'負')}>
    {line(12,74,288,74)}{line(150,6,150,142)}
    <polyline points={seq(101).map(i=>(30+i*2.4)+','+(74-60*((i-50)/50)**(n+1))).join(' ')} stroke={teal} strokeWidth="3" fill="none"/>
    {dot(150,74)}{tag(24,86,n===1?'＋':'−',red)}{tag(278,86,'＋',teal)}
  </Plot>,
  explain:n=>n===1?'偶數次方讓兩側都為正，只有中心等於零。若題目要求嚴格為正，仍要挖掉這一點。':n?'三次圖形在中心看來很平，左負右正，依然穿過橫軸。':'一次的左右異號。試試讓同一個負數相乘兩次。',
} satisfies Scene;
