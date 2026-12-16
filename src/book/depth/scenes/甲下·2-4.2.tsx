import { type Scene, blue, teal, grey, Plot, line, dot, tag, seq } from '../model';

export default {
  title:"除以三以前，先多繞一圈呢？",
  ask:"求 $z^3=-1$。把負實軸的幅角寫成 $180^\\circ$ 加若干整圈，再除以三。找到第一次回到第一個根的時刻。",
  start:0, goal:3,
  sequence:['多繞一圈再除',3],
  draw:n=>{
    const a=(60+120*n)*Math.PI/180;
    return <Plot h={182} label={'轉角 '+(60+120*n)+' 度'}>
      {line(6,91,176,91)}{line(92,6,92,176)}
      <circle cx="92" cy="91" r="68" stroke={grey} fill="none"/>
      {seq(n).map(j=><g key={j}>{dot(92+68*Math.cos((1+2*j)*Math.PI/3),91-68*Math.sin((1+2*j)*Math.PI/3),blue,true)}</g>)}
      {line(92,91,92+68*Math.cos(a),91-68*Math.sin(a),teal)}
      {dot(92+68*Math.cos(a),91-68*Math.sin(a),teal)}
      {tag(237,67,(180+360*n)+'° ÷ 3')}
      {tag(237,98,'= '+(60+120*n)+'°',teal)}
    </Plot>;
  },
  explain:n=>n===3?'420° 與 60° 同終邊，第四次出現重複。前三個不同的根相隔 120°，立方後都在負實軸的單位點。':'每次先多繞 360°，再除以三，根的幅角只多 120°。現在累積了 '+(n+1)+' 個不同位置。',
} satisfies Scene;
