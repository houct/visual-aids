import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"先轉再翻，終點一樣嗎？",
  ask:"從 $(2,1)$ 出發，各做一次逆時針轉直角與對橫軸鏡射。試著走到第一象限。",
  start:0, goal:1,
  choices:["先轉再翻","先翻再轉"],
  draw:n=>{
    const a=n?[2,-1]:[-1,2],b=n?[1,2]:[-1,-2];
    return <Plot h={170} label={'中途 '+a.join(',')+'，終點 '+b.join(',')}>
      {line(55,85,245,85)}{line(150,5,150,165)}
      {[[2,1],a,b].map(([x,y],i)=><g key={i}>{dot(150+27*x,85-27*y,[blue,red,teal][i])}{tag(150+27*x+(x<0?-25:26),90-27*y,['起點','途中','終點'][i])}</g>)}
    </Plot>;
  },
  explain:n=>n?'鏡射後是 $(2,-1)$，再轉得 $(1,2)$。把先做的變換寫在矩陣乘積右邊。':'先旋轉得到 $(-1,2)$，鏡射只會改變上下，橫坐標仍為負。',
} satisfies Scene;
