import {frame,series,seq,label,center,line,box,dot,blue,teal,gold,grey,ink,fmt} from './graphics';

function tail(weights:number[],start:number,base=0){
  const w=374/weights.length,max=Math.max(...weights);
  return series(weights.length,i=>{
    const c=i+base>=start?gold:blue,x=33+i*w,h=150*weights[i]/max;
    return <>{box(x+2,222-h,w-4,h,c,c===gold?.6:.12,2)}
      {label(x+w/2,244,String(i+base),c,14)}
      {weights[i]>=1&&label(x+w/2,211-h,String(weights[i]),c,14)}</>;
  });
}
export function chance(id:string,t:number,b:boolean,show:boolean){
  switch(id){
    case '1-1.1':{
      const score=(i:number,j:number)=>b?Math.max(i,j):i+j;
      const counts=Array(b?6:11).fill(0);
      for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)counts[score(i,j)-(b?1:2)]++;
      return frame(b?'較大的那一點':'兩骰的和',<>
        {series(6,i=><>{label(59+30*i,60,String(i+1))}{label(26,86+i*30,String(i+1))}
          {series(6,j=>{
            const x=59+30*i,y=81+30*j,n=score(i+1,j+1),c=n===t?gold:blue;
            return <>{box(x-14,y-14,28,28,c,c===gold?.4:.04,4)}{label(x,y+5,String(n),c,14)}</>;
          })}</>)}
        {series(counts.length,i=>{
          const k=i+(b?1:2),y=147+(i-(counts.length-1)/2)*20,c=k===t?gold:teal;
          return <>{label(264,y+5,String(k),c,13)}{box(282,y-7,counts[i]*(b?11:20),14,c,k===t?.7:.18)}</>;
        })}
      </>,`記作 ${t} 的機率 = ${counts[t-(b?1:2)]}/36`,show);
    }
    case '1-1.2':{
      if(b){
        const game=[0,0,0,12,0,0,0,0,12,0,12,0,12,0,12,0],sum=(n:number)=>game.slice(0,n).reduce((a,c)=>a+c,0);
        return frame('同一段試玩紀錄',<>
          {line(30,189,410,189,teal,2,true)}{label(350,174,'理論值 3',teal)}
          {series(t,i=>{
            const x=43+i*23;
            return <>{box(x-9,48,18,23,game[i]?gold:grey,game[i]?.55:.1,3)}
              {label(x,64,String(game[i]),ink,12)}
              {dot(x,234-15*sum(i+1)/(i+1),blue)}</>;
          })}
        </>,`${t} 局　平均獎金 ${fmt(sum(t)/t)} 元`,show);
      }
      const k=(3-t)*.022;
      return frame('每顆砝碼代表四分之一',<>
        <path d={`M${64+26*t} 177 l-22 45 h44Z`} fill={teal}/>
        <g transform={`rotate(${k*57} ${64+26*t} 177)`}>
          {line(48,177,392,177,ink,5)}
          {series(3,i=>box(52,151-23*i,24,22,blue,.45,3))}{box(364,151,24,22,gold,.55,3)}
          {label(64,92,'0 元',blue)}{label(376,139,'12 元',gold)}
        </g>
      </>,`左力矩 ${3*t}　右力矩 ${12-t}`,show);
    }
    case '1-2.1': {
      const m=b?t+10:10,d=b?8:t,x=64+13*m;
      return frame('獎金與平均的距離',<>
        {line(36,201,404,201)}{dot(x,201,teal)}
        {series(2,i=>{
          const u=x+(i?1:-1)*13*d;
          return <>{box(Math.min(x,u),201-13*d,13*d,13*d,i?gold:blue,.24)}
            {d>0&&<>{dot(u,201,i?gold:blue)}{label(u,226,String(m+(i?d:-d)))}</>}</>;
        })}
        {label(x,69,`平均 ${m} 元`,teal)}
      </>,`偏差平方各為 ${d*d}　標準差 ${d} 元`,show);
    }
    case '1-2.2': {
      const p=b?[.5,0,0,.5]:[.25,.25,.25,.25];
      return frame(b?'共用硬幣':'獨立硬幣',<>
        {series(2,i=><>{label(180+i*97,68,`甲 ${i}`)}{label(89,116+76*i,`乙 ${i}`)}
          {label(180+i*97,251,'0.5',teal)}{label(365,116+i*76,'0.5',teal)}</>)}
        {series(4,i=>{
          const x=180+i%2*97,y=111+76*Math.floor(i/2),c=i===t-1?gold:blue;
          return <>{box(x-46,y-35,92,70,c,c===gold?.35:.06,6)}{label(x,y+6,String(p[i]),c,18)}</>;
        })}
      </>,`聯合 ${p[t-1]}　邊際相乘 0.5 × 0.5`,show);
    }
    case '1-3.1':{
      const n=b?4-t:4,r=b?Math.max(2-t,0):2;
      return frame(b?'取出後留在袋外':'每次放回再抽',<>
        {series(t,i=>label(140+i*80,72,i===2?'白':'紅',i===2?grey:'#be123c',19))}
        <path d="M62 106 V220 Q62 238 81 238 H359 Q378 238 378 220 V106" stroke={blue} strokeWidth="3" fill="none"/>
        {series(n,i=><circle cx={220+69*(i-(n-1)/2)} cy={165} r={25} fill={i<r?'#be123c':'white'} stroke={grey} strokeWidth="2"/>)}
      </>,`下一次抽紅球　${r}/${n}`,show);
    }
    case '1-3.2': {
      const weights=[1,4,6,4,1],rows=seq(16).filter(n=>n.toString(2).split('1').length===t+1);
      return frame(b?'成功次數與路徑數':'四次試驗的成功位置',b?tail(weights,t):series(rows.length,i=>series(4,j=>{
        const on=rows[i]&(1<<j);
        return box(121+52*j,133+35*(i-(rows.length-1)/2),42,29,on?blue:grey,on?.75:.06,7);
      })),b?`右側共 ${weights.slice(t).reduce((a,c)=>a+c)} 條`:`恰好 ${t} 次　${rows.length} 條路徑`,show);
    }
    case '1-3.3': {
      const p=b?t:.5,n=b?16:t,s=Math.sqrt(n*p*(1-p));
      return frame(`${n} 次試驗　成功率 ${p}`,<>
        {series(2,i=>{
          const k=i?1:n,y=104+109*i,x=50+340*k*p/(i?1:16),w=340*s/(i?n:16);
          return <>{center(y-35,`${i?'比例':'次數'}　標準差 ≈ ${fmt(s*k/n)}`,i?teal:blue)}
            {line(50,y,390,y)}{line(x-w,y,x+w,y,i?teal:blue,7)}{dot(x,y,gold)}
            {label(50,y+27,'0')}{label(390,y+27,i?'1':'16')}</>;
        })}
      </>,`平均次數 ${n*p}　平均比例 ${p}`,show);
    }
    case '1-4.2':{
      if(b)return frame('首次成功恰在第幾次？',tail(seq(t).map(i=>.25*.75**i),t+1,1),
        `還要繼續等的機率 ≈ ${fmt(100*.75**t)}%`,show);
      return frame('已知先前失敗',<>
        {series(t,i=>label(220+(i-(t-1)/2)*39,65,'×',grey,22))}
        {line(130,163,252,112,teal)}{line(130,163,252,212,gold)}
        {label(83,169,'下一次',blue,20)}{label(320,116,'成功 1/4',teal,18)}
        {label(320,218,'失敗 3/4',gold,18)}
        <path d="M368 226 Q368 247 315 247 H93 Q62 247 78 190 l-8 9 m8 -9 l4 12" stroke={gold} strokeDasharray="5 4" strokeWidth="2" fill="none"/>
      </>,'失敗後，再從下一次開始等',show);
    }
    case '1-4.3':{
      const w=[1,10,45,120,210,252,210,120,45,10,1],k=w.slice(t).reduce((a,c)=>a+c);
      return frame(b?'乙組　首次成功的次數':'甲組　各成功次數的路徑數',<>
        {b?tail(seq(10).map(i=>.5**(i+1)),t,1):tail(w,t)}
        {b&&label(351,96,'右尾繼續 →',gold)}
      </>,b?`至少等 ${t} 次　1/${2**(t-1)}`:`${k}/1024 ≈ ${fmt(k*100/1024)}%`,show);
    }
    default:throw Error(id);
  }
}
