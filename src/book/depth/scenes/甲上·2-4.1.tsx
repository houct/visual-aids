import { type Scene, blue, teal, red, Plot, line, dot, tag, seq } from '../model';

export default {
  title:"切線每次都畫對，為何找不到根？",
  ask:"換成 $f(x)=x^3-2x+2$，從 0 出發。每一步都走到切線與橫軸的交點，試著找出重複的兩步。",
  start:0, goal:2,
  sequence:['沿切線走一步',4],
  draw:n=>{
    const x=n%2;
    return <Plot label={'目前在 '+x+'，下個交點為 '+(1-x)} h={180}>
      {line(20,116,282,116)}{line(80,8,80,142)}
      <polyline points={seq(81).map(i=>{const t=(i-20)/40;return (80+t*120)+','+(116-36*(t**3-2*t+2))}).join(' ')} fill="none" stroke={blue} strokeWidth="2"/>
      {line(80+120*x,44+36*x,200-120*x,116,red)}{dot(80+120*x,44+36*x,red)}
      {dot(200-120*x,116,teal)}{tag(80,140,0)}{tag(200,140,1)}
      {tag(150,174,seq(n+1).map(i=>i%2).join(' → '),teal)}
    </Plot>;
  },
  explain:n=>n>=2?'0 處切線是 $y=2-2x$，交在 1。1 處切線是 $y=x$，又交回 0。兩處導數都不為零，卻一直來回。':n?'第一輪到了 1。這裡斜率是 1，看看下一輪會去哪裡。':'起點 0，切線斜率為負。',
  accepts:n=>n>=2,
} satisfies Scene;
