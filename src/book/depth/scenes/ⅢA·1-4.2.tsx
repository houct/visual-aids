import { type Scene, blue, teal, red, Plot, line, dot, tag } from '../model';

export default {
  title:"兩個波峰能一起到嗎？",
  ask:"兩個同頻率正弦波的振幅是 4 和 3。改變相位差，讓合成振幅達到 7。箭頭首尾相接，下方綠線標出合成長度。",
  start:1, goal:0,
  choices:["同相","差四分之一圈","反相"],
  draw:n=>{
    const x=[260,170,80][n],y=n===1?18:108;
    return <Plot h={172} label={'合成振幅 '+[7,5,1][n]}>
      {line(50,n===2?113:108,170,n===2?113:108,blue)}{line(170,108,x,y,red)}
      <path transform={n===2?'translate(0 5)':undefined} d="M160 101L170 108L160 115" stroke={blue} strokeWidth="3" fill="none"/>
      <path d="M-10 -6L0 0L-10 6" transform={'translate('+x+' '+y+') rotate('+(-90*n)+')'} stroke={red} strokeWidth="3" fill="none"/>
      {tag(110,130,4)}{tag(n===1?188:(170+x)/2,n===1?70:94,3,red)}
      {line(50,152,50+30*[7,5,1][n],152,teal)}{dot(50,152,teal)}{dot(50+30*[7,5,1][n],152,teal)}
      {tag(65,22,'振幅 '+[7,5,1][n],teal)}
    </Plot>;
  },
  explain:n=>['同相時兩個波同時到頂，合成振幅才是 7。','兩箭頭互相垂直，合成長度為 5。不能把兩個不同時刻的最高值相加。','一個到頂時另一個在谷底，相抵後只剩振幅 1。'][n],
} satisfies Scene;
