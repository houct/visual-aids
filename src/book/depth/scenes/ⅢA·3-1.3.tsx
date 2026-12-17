import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"兩個方向何時只剩一個？",
  ask:"第一個向量是 $(1,0)$。兩個係數都可取任意實數。第二個向量選哪個方向，會到不了星號所在的 $(1,1)$？",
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
  explain:n=>n===1?'兩步都沒有鉛直分量，任意組合仍在橫軸。':n===2?'斜向取負一倍就能往左上走。$3(1,0)-(2,-1)=(1,1)$。':'先走 $(-1,0)$，再走 $(2,1)$，就能到達星號。',
} satisfies Scene;
