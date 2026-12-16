import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';
type Entry=number|string;
function matrix(x:number,y:number,rows:Entry[][],w=45,h=37,row=-1,col=-1,aug=false){
  const n=rows[0].length,m=rows.length;
  const left=x-w*n/2,top=y-h*m/2;
  return <>
    {row>=0&&box(left,top+row*h,n*w,h,blue,.07,5)}
    {col>=0&&box(left+col*w,top,w,h*m,teal,.09,5)}
    <path d={`M${left+4} ${top}h-9v${h*m}h9 M${left+n*w-4} ${top}h9v${h*m}h-9`} stroke={ink} strokeWidth="2" fill="none"/>
    {aug&&line(left+(n-1)*w,top,left+(n-1)*w,top+h*m,grey,1.5)}
    {rows.map((r,i)=>r.map((a,j)=><g key={i+'-'+j}>
      {label(left+(j+.5)*w,top+(i+.5)*h+6,typeof a==='number'?fmt(a):a,
        i===row?blue:j===col?teal:ink,18)}
    </g>))}
  </>;
}
const gauss:Illustration=(v,alt,show)=>{
  const k=alt?v:v?2:0;
  const rows=[[1,1,1,6],[2-k,3-k,1-k,11-6*k],!alt&&v===3?[0,0,1,3]:!alt&&v===2?[0,1,0,2]:[1,2,1,8]];
  const step=['原方程組','第二列減第一列的 2 倍','第三列減第一列','第三列再減第二列'];
  return stage('消去與回代',<>
    {['x','y','z','常數'].map((s,i)=><g key={i}>{label(115+i*70,64,s,grey,15)}</g>)}
    {matrix(220,151,rows,70,44,alt||v===1?1:v?2:-1,-1,true)}
  </>,alt?'第二列減第一列的 '+v+' 倍':step[v],alt?'第二列首項為 '+fmt(2-k)+'。':'常數欄與係數欄同步改變。',show);
};
const rank:Illustration=(v,alt,show)=>{
  const k=alt?v:2,b=alt?6:v;
  return stage('檢查消去後的最後一列',<>
    {matrix(220,95,[[1,1,3],[2,k,b]],70,32,1,-1,true)}
    {center(154,'第二列減第一列的 2 倍',grey,16)}
    {show&&matrix(220,210,[[1,1,3],[0,k-2,b-6]],70,32,1,-1,true)}
  </>,k!==2?'有唯一解':b===6?'有自由變數':'常數項矛盾，無解','左邊全零時，別漏看常數。',show);
};
const entries:Illustration=(v,alt,show)=>{
  const data=[[2,3,4],[5,6,7]];
  return stage(alt?'每格增加 '+v+' 本':'兩家店，三款筆記本',alt?<>
    {matrix(105,143,data,40,45)}{label(220,150,'→',gold,24)}
    {matrix(333,143,data.map(row=>row.map(n=>n+v)),40,45,1,2)}
  </>:<>
    {matrix(220,148,data,75,55,1,v-1)}
    {seq(3).map(i=><g key={i}>{label(145+i*75,74,'款式 '+(i+1),grey,15)}</g>)}
    {label(62,127,'店一',grey,15)}{label(62,182,'店二',grey,15)}
  </>,alt?'右下角 '+(7+v)+' 本':'第二列第 '+v+' 行為 '+(4+v),'對應位置才可以逐項相加。',show);
};
const multiply:Illustration=(v,alt,show)=>stage(alt?'交換坐標與水平放大':'訂單 × 單價 = 總額',alt?<>
    {label(111,72,'先交換',blue,16)}{label(329,72,'先放大',teal,16)}
    {matrix(111,143,[[0,v],[1,0]])}{matrix(329,143,[[0,1],[v,0]])}
    {label(111,223,'(1, 0) → (0, 1)',blue,16)}{label(329,223,`(1, 0) → (0, ${v})`,teal,16)}
  </>:<>
    {matrix(84,146,[[2,3],[1,4]],43,47,0)}
    {label(160,152,'×',grey,23)}{matrix(218,146,[[5],[v]],48,47,-1,0)}
    {label(278,152,'=',grey,22)}{matrix(351,146,show?[[10+3*v],[5+4*v]]:[['？'],['？']],70,47,0)}
  </>,alt?'兩個矩陣的第一個直行就是輸出':`首列　2 × 5 ＋ 3 × ${v} = ${10+3*v}`,
    alt&&v===1?'倍率為 1 時兩者相同。':'由右往左讀作用順序。',show);
const inverse:Illustration=(v,alt,show)=>{
  const k=alt?3:v;
  const pos=(x:number,y:number)=>(45+31*x)+','+(222-31*y);
  return stage(alt?'兩式相減求解':'兩個直行張成的圖形',alt?<>{matrix(220,133,[[1,2,5],[1,3,v]],65,48,1,-1,true)}
    {center(224,`相減後　y = ${v} − 5`,teal)}
  </>:<>
    {seq(6).map(y=><g key={y}>{line(45,222-31*y,169,222-31*y,'#ddd',1)}</g>)}
    {seq(5).map(x=><g key={x}>{line(45+31*x,67,45+31*x,222,'#ddd',1)}</g>)}
    <polygon points={[pos(0,0),pos(1,1),pos(3,k+1),pos(2,k)].join(' ')} stroke={teal} strokeWidth="2" fill="#04785719"/>
    {line(45,222,76,191,blue,4)}{line(45,222,107,222-31*k,gold,4)}
    {matrix(330,145,[[1,2],[1,k]],40,40,-1,1)}
  </>,alt?`(x, y) = (${fmt(15-2*v)}, ${fmt(v-5)})`:`行列式 ${fmt(k-2)}　面積 ${Math.abs(k-2)}`,
    k===2?'像縮成一條線段。':'矩陣可逆。',show);
};
const batch:Illustration=(v,alt,show)=>{
  const n=alt?v:0,p=alt||!show?200:v,a=100*(2+n)+3*p,b=100*(4+n)+p;
  return stage('盤數 × 每盤用量（公克）',<>
    {matrix(80,145,[[2+n,3],[4+n,1]],40,46,0)}
    {label(151,151,'×',grey,22)}{matrix(209,145,[[100],[p]],60,46,-1,0)}
    {label(274,151,'=',grey,22)}{matrix(354,145,show?[[a],[b]]:[['？'],['？']],84,46,0)}
    {label(80,70,'甲、乙兩組',grey,15)}{label(209,70,'用量',grey,15)}{label(354,70,'合計',grey,15)}
  </>,`甲 ${a} 公克　乙 ${b} 公克`,'按餅乾、麵包的順序配對。',show);
};
const transfer:Illustration=(v,alt,show)=>{
  const a=alt||!show?60:v,b=100-a,r=alt?v/100:.25,out=a*r,back=b/2;
  return stage('從本週到下週　／　單車數',<>
    {matrix(106,139,[[1-r,.5],[r,.5]],67,43,-1,0)}
    {label(206,145,'×',grey,22)}{matrix(260,139,[[a],[b]],48,43)}
    {label(314,145,'=',grey,22)}{matrix(373,139,show?[[a-out+back],[b-back+out]]:[['？'],['？']],55,43)}
    {label(106,66,'從甲　從乙',grey,15)}{label(260,66,'本週',grey,15)}{label(373,66,'下週',grey,15)}
    {show&&center(225,`甲 → 乙　${fmt(out)}　　 乙 → 甲　${fmt(back)}`,gold,16)}
  </>,'第一列到甲，第二列到乙','兩站合計 100 輛。',show);
};
const steady:Illustration=(v,alt,show)=>{
  const first=alt?v:120,a=(n:number)=>80+(first-80)*.25**n;
  return stage(alt?'兩站的流量':'每週分布　／　藍甲、綠乙',<>
    {seq(alt?2:7).map(i=>{
      const y=alt?88+70*i:65+27*i;
      return <g key={i}>
        {label(56,y+5,'第 '+i+' 週',grey,14)}
        {i<=(alt?1:v)&&<>
          {box(102,y-8,2.5*a(i),16,blue,.55)}
          {box(102+2.5*a(i),y-8,2.5*(120-a(i)),16,teal,.52)}
        </>}
      </g>;
    })}
    {alt&&center(223,`甲轉出 ${first/4}　　乙轉出 ${(120-first)/2}`,gold,17)}
  </>,`甲站約 ${Number(a(alt?1:v).toFixed(3))} 輛　乙站約 ${Number((120-a(alt?1:v)).toFixed(3))} 輛`,
    alt&&first===80?'兩方向每週各轉出 20 輛。':'車數為模型的預期值。',show);
};
export const matrixArt={
  'ⅣA·4-1.1':gauss,'ⅣA·4-1.2':rank,
  'ⅣA·4-2.1':entries,'ⅣA·4-2.2':multiply,'ⅣA·4-2.3':inverse,
  'ⅣB·2-2.1':batch,'ⅣB·2-2.2':transfer,'ⅣB·2-2.3':steady,
};
