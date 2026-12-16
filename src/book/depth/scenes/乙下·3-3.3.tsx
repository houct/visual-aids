import { type Scene, blue, teal, red, grey, Plot, dot, tag, seq } from '../model';

export default {
  title:"最多能裝幾批？有幾種裝法？",
  ask:"甲、乙各做 $x,y$ 整批，每批同價。換成 $2x+y\\le10$、$x+2y\\le10$。調整總批數，找出最多能做幾批，並讀出所有並列方案。",
  start:4, goal:6,
  range:["總批數",4,8],
  draw:n=>{
    const possible=(x:number,y:number)=>2*x+y<=10&&x+2*y<=10;
    const count=seq(6).filter(x=>x<=n&&possible(x,n-x)).length;
    return <Plot h={187} label={'甲橫排乙直排，合計 '+n+' 批有 '+count+' 種可行方案'}>
      {seq(6).map(i=><g key={i}>
        {tag(41+i*24,166,i)}{tag(17,146-i*24,i)}
        {seq(6).map(j=>{
          const x=41+24*i,y=141-24*j;
          return <g key={j}>{possible(i,j)?dot(x,y,i+j===n?teal:blue,i+j!==n)
            :<circle cx={x} cy={y} r={i+j===n?4:2} fill={i+j===n?red:grey}/>}</g>;
        })}
      </g>)}
      {tag(100,184,'甲批數 →')}{tag(228,26,'乙批數 ↑')}
      {tag(229,64,n+' 批合計')}{tag(229,90,count+' 種可行',count?teal:red)}
      {dot(191,119,blue,true)}{tag(235,124,'可行點')}
      {dot(191,144,teal)}{tag(235,149,'符合目標',teal)}
    </Plot>;
  },
  explain:n=>n===6?'兩式相加得 $3(x+y)\\le20$。總數取整最多 6 批。令 $y=6-x$，代回得 $2\\le x\\le4$，正好有 $(2,4),(3,3),(4,2)$ 三種。':n>6?'橘點都超出限制。把兩條限制加起來，做 7 批至少要多少總資源？':'綠點是能做到的方案。再多做一批，還有綠點嗎？',
} satisfies Scene;
