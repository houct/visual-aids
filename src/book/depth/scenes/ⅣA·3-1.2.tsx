import { type Scene, blue, teal, grey, Plot, tag, box, seq } from '../model';

export default {
  title:"兩件事不能一起發生，會彼此無關嗎？",
  ask:"八張卡等可能。前兩張屬於 A。選 B 的位置，讓 B 與 A 互斥，且兩者都可能發生。",
  start:0, goal:2,
  choices:["第1、2張","第2至5張","第5、6張"],
  draw:n=>{
    const b=[[0,1],[1,2,3,4],[4,5]][n];
    return <Plot h={106} label={'B 佔 '+b.length+' 格，與 A 重疊 '+[2,1,0][n]+' 格'}>
      {tag(15,49,'A')}{tag(15,85,'B',teal)}
      {seq(8).map(i=><g key={i}>
        {tag(46+i*33,18,i+1)}
        {box(33+i*33,29,26,28,i<2?blue:grey)}{box(33+i*33,65,26,28,b.includes(i)?teal:grey)}
      </g>)}
    </Plot>;
  },
  explain:n=>['A 和 B 完全重疊，兩者一起發生的機率是四分之一。','重疊一張。交集機率恰為兩個機率的乘積，所以獨立，卻不互斥。','交集機率是零，兩個機率的乘積卻為十六分之一。互斥的兩個正機率事件不獨立。'][n],
} satisfies Scene;
