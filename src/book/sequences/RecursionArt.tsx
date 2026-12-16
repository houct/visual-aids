import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, line, seq, stage } from '../foundations/visuals';

function tank(v:number,alt:boolean,show:boolean) {
  const first=alt?v:4, n=alt?5:v;
  const amount=(i:number)=>8+(first-8)/2**i;
  return stage('每天早上量一次',<>
    {seq(5).map(i=>{
      const x=32+i*81,h=amount(i)*12;
      return <g key={i}>
        <path d={`M${x} 60 v155 h52 v-155`} stroke={grey} strokeWidth="2" fill="none"/>
        {i<n && <>
          <rect x={x+2} y={215-h} width="48" height={h-1} fill={i?teal:blue} opacity=".65"/>
          {i>0 && <rect x={x+2} y={215-h} width="48" height="48" fill="#8be2cd"/>}
          {label(x+26,207-h,String(amount(i)),i?teal:blue,16)}
        </>}
        {label(x+26,240,`第${i+1}天`,grey,14)}
      </g>;
    })}
    {alt && line(20,119,420,119,blue,1.5,true)}
  </>,alt?'虛線標出 8 公升':'淺綠色是新補的 4 公升',`第 ${n} 天有 ${amount(n-1)} 公升。`,show);
}

// Positions of the small, middle and large disks after each legal move.
const steps=[[0,0,0],[2,0,0],[2,1,0],[1,1,0],[1,1,2],[0,1,2],[0,2,2],[2,2,2]];
function hanoi(v:number,alt:boolean,show:boolean) {
  if(alt) {
    const moves=2**(v-1)-1;
    return stage(`搬一座 ${v} 層塔`,<>
      {['先搬開','移大盤','再疊回'].map((s,i)=>{
        const x=82+i*138,c=i===1?gold:teal;
        return <g key={i}>
          {label(x,75,s,c,17)}
          {line(x-53,188,x+53,188,grey,3)}
          {i===1 ? box(x-50,169,100,16,c,.56,5) :
            seq(v-1).map(j=><g key={j}>{box(x-42+7*j,169-j*18,84-14*j,15,c,.35,4)}</g>)}
          {label(x,224,`${i===1?1:moves} 步`,c,20)}
          {i<2 && label(x+69,224,'＋',ink,18)}
        </g>;
      })}
    </>,`${moves} + 1 + ${moves} = ${2*moves+1}`,'兩邊都要搬一次小塔。');
  }
  const rods=steps[v];
  return stage(`第 ${v} 步`,<>
    {seq(3).map(i=><g key={i}>
      {line(84+i*136,82,84+i*136,209,'#bfa883',9)}
      {line(26+i*136,210,142+i*136,210,grey,6)}
      {label(84+i*136,243,['起點','中柱','終點'][i],grey,16)}
    </g>)}
    {rods.map((rod,i)=>{
      const level=rods.slice(i+1).filter(r=>r===rod).length;
      const width=56+28*i;
      return <g key={i} transform={`translate(${84+rod*136},${177-level*31})`}>
        <rect x={-width/2} width={width} height="28" rx="9" fill={[teal,blue,gold][i]}/>
        <text x="0" y="20" textAnchor="middle" fill="white" fontWeight="700">{i+1}</text>
      </g>;
    })}
  </>,v===0?'從左柱出發':v<4?'搬開上面的兩片':v===4?'大盤抵達終點':'把小塔疊回去',
    ['小','中','大'].map((s,i)=>s+'盤在'+'左中右'[rods[i]]).join('，'),show);
}

function chain(v:number,alt:boolean,show:boolean) {
  const first=alt?v:1, end=alt?8:v, gap=!alt&&v<8;
  return stage(alt?'骨牌只往右傳':'沿著箭頭往右推',<>
    {line(25,193,416,193,grey,2)}
    {seq(8).map(i=>{
      const fallen=i+1>=first&&i<end;
      const x=28+i*46+(gap&&i>=v?31:0);
      return <g key={i}>
        <g className="c3-piece" style={{transform:`translate(${x}px,190px) rotate(${fallen?62:0}deg)`}}>
          <rect x="-8" y="-66" width="16" height="67" rx="4" fill={fallen?teal:blue}/>
          <circle cy="-54" r="3" fill="white"/>
          <circle cy="-43" r="3" fill="white"/>
        </g>
        {label(x,221,String(i+1),fallen?teal:blue,16)}
      </g>;
    })}
    {gap && label(20+v*46,105,'缺口',gold,16)}
    <path d={`M${22+(first-1)*46} 69 h53 m-9 -7 9 7 -9 7`} stroke={gold} strokeWidth="3" fill="none"/>
  </>,`從第 ${first} 張傳到第 ${end} 張`,`${end-first+1} 張倒下，${7-end+first} 張站著。`,show);
}
export const recursionArt=[tank,hanoi,chain];
