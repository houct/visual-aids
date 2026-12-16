import { type Scene, blue, teal, red, grey, Plot, line, dot, tag } from '../model';

export default {
  title:"兩個波峰能一起到嗎？",
  ask:"兩個波的振幅是 4 和 3。改變相位差，讓合成振幅達到 7。箭頭首尾相接，虛線表示合成的長度。",
  start:1, goal:0,
  choices:["同相","差四分之一圈","反相"],
  draw:n=>{
    const x=[260,170,80][n],y=n===1?24:114;
    return <Plot label={'合成振幅 '+[7,5,1][n]}>
      {line(50,114,x,y,grey,true)}
      {line(50,114,170,114,blue)}{line(170,114,x,y,red)}
      {dot(x,y,red)}{tag(110,136,4)}{tag(n===1?183:(170+x)/2,n===1?70:102,3,red)}
      {tag(65,22,'振幅 '+[7,5,1][n],teal)}
    </Plot>;
  },
  explain:n=>['同相時兩個波同時到頂，合成振幅才是 7。','兩箭頭互相垂直，合成長度為 5。不能把兩個不同時刻的最高值相加。','一個到頂時另一個在谷底，相抵後只剩振幅 1。'][n],
} satisfies Scene;
