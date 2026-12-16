import { type Scene, teal, red, Plot, line, tag, box } from '../model';

export default {
  title:"同一個盒子，攤哪兩面走得最短？",
  ask:"長方體邊長 2、4、5。選兩個相鄰面展開，從一個頂點沿表面走到相對頂點。比較三條直線。",
  start:0, goal:2,
  choices:["留2","留4","留5"],
  draw:n=>{
    const a=[2,4,5][n],b=11-a,c=n===0?4:2;
    const x=150-12*b,y=74-12*a;
    return <Plot label={'邊長 '+a+' 與 '+b+'，距離平方 '+(a*a+b*b)}>
      {box(x,y,c*24,a*24)}{box(x+c*24,y,(b-c)*24,a*24,teal)}
      {line(x,y+a*24,x+b*24,y,red)}{tag(150,y+24*a+16,b)}{tag(x-17,78,a)}
    </Plot>;
  },
  explain:n=>['折成 9 乘 2，距離平方 85。再試一種較接近正方形的攤法。','7 乘 4 的距離平方為 65。能再縮小嗎？','6 乘 5 的距離平方是 61，比 65、85 都小。直線在展開圖中穿過的是兩面相接的邊。'][n],
} satisfies Scene;
