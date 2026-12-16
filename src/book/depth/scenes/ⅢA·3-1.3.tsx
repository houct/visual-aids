import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"兩個方向何時只剩一個？",
  ask:"固定第一步為 $(1,0)$，挑選第二步。哪一種走法即使允許任意實數倍，也到不了上方的星號？",
  start:0, goal:1,
  choices:["右上","正右","右下"],
  draw:n=><Plot label={'第二支向量的鉛直分量為 '+(1-n)}>
    {line(14,75,286,75)}{line(100,4,100,142)}
    {tag(162,24,'★',red)}
    {line(100,75,161,75,blue)}{dot(161,75)}
    {line(100,75,220,75+(n-1)*56,teal)}{dot(220,75+(n-1)*56,teal)}
  </Plot>,
  explain:n=>n===1?'兩步都沒有鉛直分量，任意組合仍在橫軸。能到的點反而有很多種係數配法。':'先用第二步配出高度，再靠第一步左右修正。允許負倍數，就能反向走。',
} satisfies Scene;
