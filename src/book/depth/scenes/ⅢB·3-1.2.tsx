import { type Scene, blue, teal, red, round, Plot, line, dot, tag } from '../model';

export default {
  title:"兩人都用力，車子能不動嗎？",
  ask:"兩人各拉 5 牛頓。假設車原本靜止，水平面上只受這兩股水平力，改變夾角讓合力為零。",
  start:90, goal:180,
  range:["夾角（度）",0,180,15],
  draw:n=>{
    const x=150+65*Math.cos(n*Math.PI/180),y=92-65*Math.sin(n*Math.PI/180);
    return <Plot h={127} label={'合力約 '+round(10*Math.cos(n*Math.PI/360))+' 牛頓'}>
      {line(85,92,150,92,blue)}{line(150,92,x,y,red)}
      {line(85,92,x,y,teal,true)}{dot(85,92)}{dot(150,92,red)}{dot(x,y,teal)}
      {tag(150,120,'合力約 '+round(10*Math.cos(n*Math.PI/360))+' 牛頓',teal)}
    </Plot>;
  },
  explain:n=>n===180?'第二步剛好回到起點。兩力一樣大又方向相反，合力才是零。':'從藍點出發依序接上兩個力。綠點還沒有回到起點，試著把夾角加大。',
} satisfies Scene;
