import { type Scene, teal, red, Plot, tag, seq } from '../model';

export default {
  title:"兩個點數和，哪個更值得押？",
  ask:"紅、藍兩顆公平骰各自獨立擲一次。先數和為 4 的格子，再找出和它一樣常出現的另一個和。",
  start:4, goal:10,
  range:["點數和",2,12],
  draw:n=>{
    const count=6-Math.abs(n-7);
    return <Plot h={192} label={'和為 '+n+' 的有 '+count+' 格'}>
      {seq(6).map(i=><g key={i}>
        {tag(58+i*25,18,i+1,red)}{tag(32,45+i*25,i+1)}
        {seq(6).map(j=><rect key={j} x={47+j*25} y={28+i*25} width="22" height="22" rx="4" fill={i+j+2===n?teal:'#dee5f2'}/>)}
      </g>)}
      {tag(250,82,'和為 '+n)}{tag(250,112,count+' 格',teal)}
    </Plot>;
  },
  explain:n=>n===10?'4 和 10 各有三格。把每顆點數 $k$ 換成 $7-k$，和為 4 的每一格就對應到和為 10 的一格。':n===4?'有三格。把這條斜線繞方格中心轉半圈。':'和為 '+n+' 有 '+(6-Math.abs(n-7))+' 格。比較中心另一側的斜線。',
} satisfies Scene;
