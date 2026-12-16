import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"兩個方向何時只剩一個？",
  ask:"固定第一步為 $(1,0)$，挑選第二步。哪一種走法即使允許任意實數倍，也到不了上方的星號？",
  start:0, goal:1,
  choices:["右上","正右","右下"],
  draw:n=><Plot label={'第二支向量的鉛直分量為 '+(1-n)}>
    {line(14,75,286,75)}{line(100,4,100,142)}
    {tag(156,24,'★',red)}
    {line(100,75,156,75,blue)}
    {line(100,75,212,75+(n-1)*56,teal)}{dot(156,75)}{dot(212,75+(n-1)*56,teal)}
    <path d="M146 69L156 75L146 81" fill="none" stroke={blue} strokeWidth="2.5"/>
    <path transform={'translate(212 '+(75+(n-1)*56)+') rotate('+(Math.atan((n-1)/2)*180/Math.PI)+')'} d="M-10 -6L0 0L-10 6" fill="none" stroke={teal} strokeWidth="2.5"/>
  </Plot>,
  explain:n=>n===1?'兩步都沒有鉛直分量，任意組合仍在橫軸。能到的點反而有很多種係數配法。':'先用第二步配出高度，再靠第一步左右修正。允許負倍數，就能反向走。',
} satisfies Scene;
