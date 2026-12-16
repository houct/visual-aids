import { type Scene, blue, teal, round, Plot, tag, box } from '../model';

export default {
  title:"填回消失的中間一格",
  ask:"連續兩秒，每秒放大同一倍率。已知起點 3、終點 48。選中間值，讓兩段的倍率一致。",
  start:0, goal:1,
  choices:["6","12","24","25.5"],
  draw:n=>{
    const v=[6,12,24,25.5][n];
    return <Plot label={'中間 '+v+'，兩次倍率為 '+v/3+' 和 '+round(48/v)} h={142}>
      {[3,v,48].map((x,i)=><g key={i}>
        {box(23+i*106,120-x*2,42,x*2,i===1?teal:blue)}{tag(44+i*106,139,x)}
      </g>)}
      {tag(88,24,'× '+v/3)}{tag(181,24,'× '+round(48/v))}
    </Plot>;
  },
  explain:n=>['第一次兩倍，第二次要八倍。把中間值提高一些。','兩次都乘 4。等倍率的中間值平方，正好是首尾的乘積。','先八倍再兩倍，試著縮小第一段倍率。','你把差平分了。比較兩個倍率，它們也相等嗎？'][n],
} satisfies Scene;
