import { type Scene, blue, red, Plot, line, dot, tag } from '../model';

const orange='#b45714';
const vectors=[[1,2],[0,-2],[-1,2]];

export default {
  title:"從原點到星號",
  ask:"第一個向量改成 $(0,1)$。兩個係數都可以取任意實數。第二個向量朝哪個方向時，無論怎麼配都到不了 $(1,1)$？",
  start:0, goal:1,
  choices:["右上","正下","左上"],
  draw:n=>{
    const [x,y]=vectors[n],u=150+38*x,v=95-38*y;
    return <Plot h={190} label={'第一個向量 (0,1)，第二個向量 ('+[x,y]+')，目標 (1,1)'}>
      {line(28,95,272,95)}{line(150,6,150,184)}
      {line(188,95,188,57,'#bdb6ab',true)}
      {tag(188,62,'★',red)}{tag(220,62,'(1, 1)',red)}
      {line(150,95,150,57,blue)}
      {tag(117,62,'(0, 1)',blue)}
      <path d="M145 67L150 57L155 67" fill="none" stroke={blue} strokeWidth="2.5"/>
      {line(150,95,u,v,orange)}
      <path transform={'translate('+u+' '+v+') rotate('+Math.atan2(-y,x)*180/Math.PI+')'} d="M-10 -5L0 0L-10 5" fill="none" stroke={orange} strokeWidth="2.5"/>
      {tag(u+(x<0?-39:38),v+5,'('+x+', '+y+')',orange)}
      {dot(150,95,blue,true)}
    </Plot>;
  },
  explain:n=>n===1?'正上和正下的方向相反，仍然平行。兩個水平分量都是 0，終點只能在縱軸上。':n===2?'橙向量取負一倍就能往右下走。$3(0,1)-(-1,2)=(1,1)$。':'第一段向下 1 格就能配合第二段。$-(0,1)+(1,2)=(1,1)$。',
} satisfies Scene;
