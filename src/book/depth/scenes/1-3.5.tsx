import { type Scene, line, dot, red, teal, tag, Plot } from '../model';

export default {
  title:'哪一個常數會讓解消失？',
  ask:'解 $\\frac{x^2-4}{x-2}=k$。約分得 $x+2=k$。移動右邊的常數，讓候選解落入原式的缺口。',
  start:2, goal:4, range:['右邊的常數 k',2,6],
  draw:k=>{
    const x=k-2;
    return <Plot label={'候選解 '+x+'，原式排除 2'} h={90}>
      {line(20,50,280,50)}
      {[0,1,2,3,4].map(v=><g key={v}>{tag(30+60*v,76,v)}</g>)}
      {dot(150,50,red,true)}
      {line(30+60*x,26,30+60*x,41,teal)}
      {tag(30+60*x,18,'x = '+x,teal)}
      {x!==2&&dot(30+60*x,50,teal)}
    </Plot>;
  },
  explain:k=>k===4?'唯一候選解是 2，但原分母變成 0。所以原方程式無解。':'代回原式，分母為 '+(k-4)+'，可以計算。要使候選解失效，分母必須變成多少？',
} satisfies Scene;
