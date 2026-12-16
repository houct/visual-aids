import { type Scene, teal, red, grey, Plot, line, dot, tag, seq } from '../model';

export default {
  title:"只漏了一個接力步驟",
  ask:"已知第 1 項成立。第 4 項傳到第 5 項的證明缺了一步。若只能再直接證一項，從哪裡補上才能全通？",
  start:0, goal:2,
  choices:["第2項","第4項","第5項","第6項"],
  draw:n=>{
    const seed=[2,4,5,6][n];
    return <Plot label={'額外起點 '+seed+'，'+(seed===5?'全通':'仍有缺口')} h={94}>
      {seq(8).map(i=><g key={i}>
        {i<7&&line(29+i*37,38,47+i*37,38,i===3?red:grey,i===3)}
        {dot(20+i*37,38,i+1===seed?red:teal,i>=4&&(seed<5||i+1<seed))}
        {tag(20+i*37,68,i+1)}
      </g>)}
      {tag(150,18,'缺一步',red)}
    </Plot>;
  },
  explain:n=>n===2?'從 5 重新出發，之後的接力有效。前四項已有證明，兩段接起來就沒有遺漏。':n===3?'第 6 項以後接上了，但第 5 項仍空著。':'前四項本來就能到達。請找第一個還沒有依據的項次。',
} satisfies Scene;
