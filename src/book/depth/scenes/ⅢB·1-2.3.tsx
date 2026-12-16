import { type Scene, blue, teal, red, grey, Plot, line, dot, tag, seq } from '../model';

export default {
  title:"亮度相同，是正亮起來還是暗下去？",
  ask:"開演時亮度為 50，兩秒後降到 20。從三段片頭中選出符合的走勢。",
  start:1, goal:0,
  choices:["先暗","最高點起步","先亮"],
  draw:n=>{
    const y=(t:number)=>75-50*[ -Math.sin(t),Math.cos(t),Math.sin(t)][n];
    return <Plot label={'起始 '+[50,80,50][n]+'，第 2 秒 '+[20,50,80][n]}>
      {line(28,75,290,75,grey,true)}{line(100,10,100,130,grey,true)}
      {tag(14,80,50)}{tag(100,145,'2 秒')}
      <polyline stroke={blue} fill="none" strokeWidth="3" points={seq(81).map(i=>(40+i*3)+','+y(i*Math.PI/40)).join(' ')}/>
      {dot(40,y(0),red)}{dot(100,y(Math.PI/2),teal)}
    </Plot>;
  },
  explain:n=>['起點在中線，兩秒後降到最低點。知道上升或下降，就能分辨相同高度的兩個時刻。','一開始就有 80，先檢查第一格。','起點相符，兩秒後卻升到 80。'][n],
} satisfies Scene;
