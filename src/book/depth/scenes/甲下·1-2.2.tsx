import { type Scene, blue, teal, grey, Plot, dot, tag, box, seq } from '../model';

export default {
  title:"獎金相同，配對不同",
  ask:"四張等機會的票。甲、乙各中兩張，每次中獎得 1 元。移動乙的兩個記號，讓兩人合計獎金的波動最大。",
  start:0, goal:2,
  range:["同時中獎的張數",0,2],
  draw:n=><Plot label={'合計為 '+[0,1,2,3].map(i=>Number(i<2)+Number(i>=2-n&&i<4-n)).join('、')} h={124}>
    {tag(26,27,'甲')}{tag(26,65,'乙')}{tag(26,109,'合計')}
    {seq(4).map(i=><g key={i}>
      {box(55+i*60,4,48,118,grey)}
      {dot(79+i*60,23,blue,i>=2)}
      {dot(79+i*60,60,teal,i<2-n||i>=4-n)}
      {tag(79+i*60,109,Number(i<2)+Number(i>=2-n&&i<4-n))}
    </g>)}
  </Plot>,
  explain:n=>['每張都合得 1，變異數是 0。試著把中獎記號疊到同一張。','合計為 2、1、1、0 的某種次序，平均為 1，變異數為 0.5。','合計只剩 2 或 0，各半。平均仍為 1，但每張都偏離 1，變異數達到 1。'][n],
} satisfies Scene;
