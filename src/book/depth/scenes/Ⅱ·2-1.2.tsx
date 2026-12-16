import { type Scene, blue, teal, Plot, line, box } from '../model';

export default {
  title:"盒子一模一樣，八筆資料也會一樣嗎？",
  ask:"試著移動內側的四個點，讓五數摘要仍是 2、5、9、13、16，資料卻和第一排不同。兩半各取中間兩數的平均。",
  start:0, goal:1,
  choices:["原資料","成對移動","全向右移"],
  draw:n=>{
    const a=[2,4,6,8,10,12,14,16];
    const b=n===1?[2,3,7,8,10,11,15,16]:a.map(x=>x+n/2);
    return <Plot label={'上排 '+a.join('、')+'。下排 '+b.join('、')} h={136}>
      {[a,b].map((r,i)=><g key={i} transform={'translate(0 '+i*66+')'}>
        {line(16*r[0],42,16*r[7],42)}
        {box(8*(r[1]+r[2]),30,8*(r[5]+r[6]-r[1]-r[2]),24,teal)}
        {line(8*(r[3]+r[4]),30,8*(r[3]+r[4]),54,teal)}
        {r.map((v,k)=><circle key={k} cx={16*v} cy="14" r="3.5" fill={blue}/>)}
      </g>)}
    </Plot>;
  },
  explain:n=>n===1?'4 和 6 改成 3 和 7，平均仍是 5。兩端不動，另外兩對的平均也沒改，所以盒鬚圖無法還原每筆資料。':n?'整排右移，最小值已經不是 2。':'先改兩個夾住四分位數的點，想辦法讓它們的和不變。',
} satisfies Scene;
