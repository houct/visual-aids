import { type Scene, blue, teal, red, round, Plot, line, tag, box } from '../model';

export default {
  title:"降了兩成，漲兩成能復原嗎？",
  ask:"原長 100，縮成 80。調整第二次的增幅，讓末端剛好抵達虛線。",
  start:20, goal:25,
  range:["第二次增加百分之",0,50,5],
  draw:n=>{
    const end=80+.8*n;
    return <Plot label={'原長 100，縮小後 80，再放大後 '+end} h={126}>
      {[100,80,end].map((v,i)=><g key={i}>{box(10,8+i*42,2*v,24,i===2?teal:blue)}{tag(37+2*v,26+i*42,v)}</g>)}
      {line(210,2,210,123,red,true)}
    </Plot>;
  },
  explain:n=>n===25?'缺的 20 要和現在的 80 比。$20\\div80=25\\%$，兩次倍率互為倒數。':'這次增加 '+round(.8*n)+'。要補回 20，分母應放原長還是縮短後的長度？',
} satisfies Scene;
