import { type Scene, teal, red, Plot, line, tag, box } from '../model';

export default {
  title:"把兩個小數都四捨五入，訂單就能做嗎？",
  ask:"麵粉、奶油各改成 8 份。連續解兩種各 $8/3$ 盒。試三張訂單，找出能做又賺最多的一張。",
  start:0, goal:1,
  choices:["各3盒","A3盒 B2盒","A2盒 B3盒"],
  draw:n=>{
    const a=n===2?2:3,b=n===1?2:3;
    return <Plot label={'麵粉 '+(2*a+b)+'，奶油 '+(a+2*b)} h={118}>
      {[2*a+b,a+2*b].map((v,i)=><g key={i}>
        {tag(24,30+i*41,i?'奶油':'麵粉')}
        {box(53,10+i*41,v*23,28,v>8?red:teal)}
        {tag(69+v*23,30+i*41,v)}
      </g>)}
      {line(237,2,237,90,red,true)}{tag(150,110,'利潤 '+(30*a+20*b)+' 元')}
    </Plot>;
  },
  explain:n=>['兩種材料各超出一份。先拿掉一盒再比。','三張中這張可行且利潤最高。兩種各 3 盒雖看似更賺，卻做不出來。','材料足夠。試試對調兩種盒數，看看利潤會不會提高。'][n],
} satisfies Scene;
