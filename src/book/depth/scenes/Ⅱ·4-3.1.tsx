import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"一條測距記錄能定位嗎？",
  ask:"岸邊直線到樹的垂距是 4 公尺。改變測距半徑，找出兩個測站剛好合併的時刻。",
  start:6, goal:4,
  range:["半徑（公尺）",2,6],
  draw:r=>{
    const d=18*Math.sqrt(Math.max(0,r*r-16));
    return <Plot h={242} label={r<4?'沒有交點':r===4?'相切':'兩個交點'}>
      <circle cx="150" cy="116" r={18*r} stroke={blue} fill="none" strokeWidth="2"/>
      {line(20,188,280,188,teal)}{dot(150,116)}{line(150,116,150,188,red,true)}
      {tag(164,156,'4',red)}{tag(131,109,'樹')}
      {r>=4&&dot(150-d,188,red)}{r>4&&dot(150+d,188,red)}
    </Plot>;
  },
  explain:n=>n===4?'圓與岸線相切，測站就在垂足。此時最短距離恰等於測距半徑。':n>4?'垂足兩側各有一站。把半徑再縮短，兩站會怎麼移動？':'連最近的垂足都碰不到。把半徑放大一點。',
} satisfies Scene;
