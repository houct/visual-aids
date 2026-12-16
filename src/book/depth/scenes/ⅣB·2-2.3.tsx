import { type Scene, teal, Plot, tag, box } from '../model';

export default {
  title:"站裡數量沒變，車子有沒有移動？",
  ask:"共 120 輛。每週甲轉出四分之一，乙轉出一半。分配起始車數，讓兩站下週都不增不減。",
  start:60, goal:80,
  range:["甲站起始車數",0,120,4],
  draw:n=><Plot h={124} label={'甲轉出 '+n/4+'，乙轉出 '+(120-n)/2}>
    {tag(22,30,'甲')}{tag(278,98,'乙',teal)}
    {box(48,10,3*n/4,26)}{box(252-1.5*(120-n),78,1.5*(120-n),26,teal)}
    {tag(150,58,'甲 → 乙　'+n/4)}{tag(150,121,'乙 → 甲　'+(120-n)/2,teal)}
  </Plot>,
  explain:n=>n===80?'兩邊各移動 20 輛。流量不為零，但進出相抵。下週仍是甲 80、乙 40。':'下週甲站會'+(n<80?'增加 ':'減少 ')+Math.abs(60-.75*n)+' 輛。要穩定，就讓兩個流量相同。',
} satisfies Scene;
