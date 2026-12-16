import { type Scene, blue, teal, red, grey, Plot, line, dot, tag } from '../model';

export default {
  title:"第三站應該蓋在哪一側？",
  ask:"兩個候選點是 $(0,3)$ 和 $(0,-3)$。第三站量測直線距離。試著選站址，讓兩個讀數不同。",
  start:0, goal:2,
  choices:["向左4","向右4","往上1"],
  draw:n=>{
    const x=[70,230,150][n],y=n===2?66:86;
    return <Plot label={'距上、下兩點分別為 '+(n===2?'2 和 4':'5 和 5')} h={172}>
      {line(15,86,285,86,grey,true)}{line(x,y,150,26,blue)}{line(x,y,150,146,teal)}
      {dot(150,26)}{dot(150,146,teal)}{dot(x,y,red)}
      {tag(184,30,n===2?'距離 2':'距離 5')}{tag(184,150,n===2?'距離 4':'距離 5',teal)}
    </Plot>;
  },
  explain:n=>n===2?'第三站離開中垂線，兩個距離變成 2 和 4。現在一個讀數就夠了。':'第三站仍在兩個候選點的中垂線上，兩個距離都是 5，無法判定南北。',
} satisfies Scene;
