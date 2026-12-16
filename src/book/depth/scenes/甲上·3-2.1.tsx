import { type Scene, teal, red, grey, Plot, line, dot, tag, seq } from '../model';

export default {
  title:"回到起點就沒有走路嗎？",
  ask:"小車先向左走 3 公尺，再向右走。選擇回程距離，讓位移為零，並讀出累計路程。",
  start:1, goal:3,
  range:["回程公尺數",0,6],
  draw:n=><Plot label={'位移 '+(n-3)+'，路程 '+(n+3)} h={135}>
    {line(20,80,280,80)}
    {seq(7).map(i=><g key={i}>{tag(30+i*40,99,i-3)}</g>)}
    {line(150,24,30,24,red)}{dot(30,24,red)}{tag(90,16,'先向左',red)}
    {line(30,52,30+n*40,52,teal)}{dot(30+n*40,52,teal)}{line(30+n*40,52,30+n*40,80,grey,true)}
    {tag(150,130,'位移 '+(n-3)+' m　路程 '+(n+3)+' m')}
  </Plot>,
  explain:n=>n===3?'回程抵消了負位移，但兩段路都走過。位移積分用速度，路程積分要用速率。':n<3?'終點仍在起點左側。再走遠些，路程會增加還是減少？':'已經越過起點。找出往返兩段長度相同的時刻。',
} satisfies Scene;
