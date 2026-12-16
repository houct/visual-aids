import { type Scene, blue, teal, red, grey, Plot, line, tag, seq } from '../model';

export default {
  title:"只靠符號，拼回上升和下降",
  ask:"圍繞 $x=-1$ 和 $x=1$，一階導數符號依次為正、負、正。挑一條曲線，再用中段斜率核對。",
  start:0, goal:1,
  choices:["先降後升再降","先升後降再升","一路上升"],
  draw:n=><Plot label={['降升降','升降升','一直上升'][n]} h={175}>
    {line(12,96,288,96)}
    {[90,210].map(x=><g key={x}>{line(x,32,x,156,grey,true)}{tag(x,173,x===90?'−1':'1')}</g>)}
    {tag(44,20,'＋',teal)}{tag(150,20,'−',red)}{tag(258,20,'＋',teal)}
    <polyline fill="none" stroke={blue} strokeWidth="3" points={seq(121).map(i=>{const x=(i-60)/30;return (30+i*2)+','+(96-23*[3*x-x**3,x**3-3*x,x][n])}).join(' ')}/>
  </Plot>,
  explain:n=>['中間正在上升，和負號不符。先看從左往右的方向。','在負一附近由升轉降，在一附近由降轉升。上下平移也符合這張表，形狀並不唯一。','再檢查中段，負號表示高度應隨橫坐標增加而下降。'][n],
} satisfies Scene;
