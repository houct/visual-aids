import { type Scene, teal, red, grey, Plot, line, dot, tag } from '../model';

export default {
  title:"補哪個點，才真的連起來？",
  ask:"左右兩段在 $x=2$ 都逼近高度 3。挪動實心點，試著改變極限，再檢查連續性。",
  start:1, goal:3,
  range:["實心點高度",0,5],
  draw:n=><Plot h={162} label={'極限 3，點值 '+n}>
    {line(28,132,280,132)}{line(150,12,150,140,grey,true)}
    {line(40,120,260,12,teal)}
    {line(25,66,150,66,grey,true)}
    {tag(14,71,3)}{tag(150,158,'x = 2')}
    {dot(150,66,teal,true)}{dot(150,132-22*n,red)}
  </Plot>,
  explain:n=>n===3?'實心點與空心點重合，點值等於兩側共同的極限，現在連續。':'點值改成 '+n+'，左右兩段卻沒有移動。極限仍是 3。',
} satisfies Scene;
