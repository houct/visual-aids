import { type Scene, blue, teal, grey, Plot, line, dot, tag } from '../model';

export default {
  title:"這份價目表，每件包裹都只收一次嗎？",
  ask:"新規定改為滿 2 公斤就加價。選擇兩段的端點，讓 2 公斤這一件恰好收 60 元。",
  start:0, goal:1,
  choices:["兩邊都含","只含右段","只含左段","都不含"],
  draw:n=><Plot h={130} label={['兩個價格','60 元','40 元','沒有價格'][n]}>
    {line(70,98,284,98)}{line(180,14,180,111,grey,true)}
    {line(72,73,180,73,blue)}{line(180,28,282,28,teal)}
    {dot(180,73,blue,n===1||n===3)}{dot(180,28,teal,n===2||n===3)}
    {tag(34,78,'40 元')}{tag(34,33,'60 元',teal)}{tag(180,127,'2 公斤')}
  </Plot>,
  explain:n=>['垂直線穿過兩個實心點，出現兩種報價。','左段空心、右段實心。臨界重量只有一個價格，而且一滿 2 公斤就加價。','雖然是函數，卻把 2 公斤算成了 40 元。再讀一次「滿」。','兩個端點都空心，這件包裹無價可查。'][n],
} satisfies Scene;
