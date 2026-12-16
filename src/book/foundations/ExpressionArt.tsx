import { blue, gold, grey, ink, label, rose, teal, fmt } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from './visuals';

function explodedCube(gap:number) {
  // Split the same solid on all three axes. Draw far faces first.
  const project=(x:number,y:number,z:number)=>[220+26*(x-y),182+12*(x+y)-28*z].join(',');
  const edge=[0,3+gap,4+gap];
  return [0,1].flatMap(i=>[0,1].flatMap(j=>[0,1].map(k=>{
    const x=edge[i], y=edge[j], z=edge[k], a=x+(i?1:3), b=y+(j?1:3), c=z+(k?1:3);
    const front=project(a,b,z), top=project(a,b,c);
    const color=[blue,teal,gold,rose][i+j+k];
    return <g key={i*4+j*2+k} transform="translate(0 -26)" fill={color} stroke="#faf9f5" strokeWidth="1.5" strokeLinejoin="round">
      <polygon points={[front,project(a,y,z),project(a,y,c),top].join(' ')} fillOpacity=".8"/>
      <polygon points={[front,project(x,b,z),project(x,b,c),top].join(' ')} fillOpacity=".59"/>
      <polygon points={[top,project(a,y,c),project(x,y,c),project(x,b,c)].join(' ')} fillOpacity=".35"/>
    </g>;
  })));
}

const signed=(k:number,s:string)=>k===0?'0':(k<0?'−':'+')+(Math.abs(k)===1?'':Math.abs(k))+s;
function products(alt:boolean,k:number,show:boolean) {
  const b=alt?1:-1;
  const cells = [
    ['a','a³',signed(k,'a²b'),'+ab²'],
    [alt?'+b':'−b',signed(b,'a²b'),signed(b*k,'ab²'),signed(b,'b³')],
  ];
  return stage(`(a ${alt?'+':'−'} b) (a² ${signed(k,'ab')} + b²)`,<>
    {['×','a²',signed(k,'ab'),'b²'].map((v,i)=><g key={i}>{label(55+i*105,80,v,ink,18)}</g>)}
    {cells.map((row,i)=>row.map((s,j)=>{
      const color=j===0?grey:[ink,blue,gold,ink][i+j-1];
      return <g key={i+'-'+j}>
        {box(7+j*105,95+i*58,96,51,color,.07,7)}
        {label(55+j*105,127+i*58,s,color,18)}
      </g>;
    }))}
    {center(242,'同色的兩格可以合併',grey,15)}
  </>,`混合項係數　a²b：${k+b}　ab²：${1+b*k}`,
    k+b===0?'兩對混合項都消去。':'合併後還有混合項。',show);
}

function conjugates(alt:boolean,v:number,show:boolean) {
  const terms = alt?['5','−√'+(5*v),'√'+(5*v),'−'+v]:['5',signed(v,'√5'),'2√5',signed(2*v,'')];
  if(!alt && Math.abs(v)===1) terms[1]=(v<0?'−':'')+'√5';
  return stage(alt?`(√5 + √${v})(√5 − √${v})`:`(√5 + 2)(√5 ${v<0?'−':'+'} ${Math.abs(v)})`,<>
    {terms.map((t,i)=>{
      const x=76+i%2*146,y=66+Math.floor(i/2)*79;
      const color=i===1||i===2?gold:blue;
      return <g key={i}>{box(x,y,142,75,color,.09,5)}{label(x+71,y+45,t,color,22)}</g>;
    })}
    {center(246,'橙色交叉項相加',grey,14)}
  </>,alt?'5 − '+v+' = '+(5-v):`總和　${5+2*v} ${v===-2?'':signed(v+2,'√5')}`,
    alt?(v===5?'乘積為零，不能拿來擴分。':'兩個根號項互相抵消。'):(v===-2?'留下整數 1。':'仍含根號項。'),show);
}

export function expressionArt(code:string,v:number,alt:boolean,show:boolean) {
  switch(code){
    case '1-3.1': {
      if(!alt) return stage('邊長 3 + 1',<g transform="translate(33 27) scale(.85)">{explodedCube(v/6)}</g>,
        '原塊　＋　3 片　＋　3 條　＋　角塊','分離量 '+v+'，八塊積木總體積不變。',show);
      const volumes=[27,27*v,9*v*v,v**3];
      return stage(`邊長 3 + ${v}　·　各組體積`,<>
        {volumes.map((value,i)=>{
          const y=56+i*48,color=[blue,teal,gold,rose][i];
          return <g key={i}>
            {label(64,y+22,['原塊','三片板','三長條','角塊'][i],color,16)}
            {box(119,y,value*1.55,29,color,.35,2)}
            {label(391,y+22,String(value),color,17)}
          </g>;
        })}
      </>,`總體積　${(3+v)**3}`,`三片板體積 ${27*v}，三長條體積 ${9*v*v}。`);
    }
    case '1-3.2': return products(alt,v,show);
    case '1-3.3': return conjugates(alt,v,show);
    case '1-3.4': {
      const n=5-v,a=Math.sqrt(v)*59,b=Math.sqrt(n)*59;
      const x=220-(a+b)/2;
      return stage(alt?'兩段長度相減':'把兩個正方形拼在一起',alt?<>
        {box(62,72,2*a,27,blue)}{label(62+a,63,'√'+v,blue,19)}
        {box(62,138,2*b,27,teal)}{label(62+b,130,'√'+n,teal,19)}
        {line(62+2*a,99,62+2*a,215,blue,1,true)}
        {line(62+2*b,165,62+2*b,215,teal,1,true)}
        {line(62+2*a,215,62+2*b,215,gold,5)}
      </>:<>
        {box(x,47,a,a,blue)}{label(x+a/2,53+a/2,String(v),blue,20)}
        {box(x+a,47+a,b,b,teal)}{label(x+a+b/2,53+a+b/2,String(n),teal,20)}
        {box(x+a,47,b,a,gold)}{box(x,47+a,a,b,gold)}
        {label(x+a+b/2,53+a/2,'√'+v*n,gold,18)}{label(x+a/2,53+a+b/2,'√'+v*n,gold,18)}
      </>,alt?`長度差　√${Math.max(v,n)} − √${Math.min(v,n)}`:`面積　5 + 2√${v*n}`,
        alt?`有向差約 ${fmt((a-b)/59)}，距離約 ${fmt(Math.abs(a-b)/59)}。`:`邊長 √${v} + √${n}。`,show);
    }
    case '1-3.5': {
      const rows = alt? [['1 ÷ x',v],['1 ÷ (x + 2)',v+2]] as const:
        [['(x³ − 1) ÷ (x − 1)',v-1],['x² + x + 1',1]] as const;
      const missing=alt?[0,-2]:[1];
      return stage('代入 x = '+fmt(v),<>
        {rows.map(([name,d],i)=>{
          const y=54+i*70;
          return <g key={i}>
            {box(23,y,394,57,d?blue:rose,.05,9)}
            {label(42,y+35,name,ink,17,'start')}
            {label(398,y+35,!d?'分母為零':alt?'分母 '+fmt(d):fmt(v*v+v+1),d?teal:rose,18,'end')}
          </g>;
        })}
        {line(52,220,388,220)}
        {seq(8).map(i=><g key={i}>
          {label(52+i*48,247,fmt(i-3),grey,14)}
          {missing.includes(i-3)?dot(52+i*48,220,rose,true):line(52+i*48,215,52+i*48,225)}
        </g>)}
        {line(52+(v+3)*48,193,52+(v+3)*48,206,blue,4)}
      </>,'空心點是原式排除的位置',missing.includes(v)?'原式沒有定義。':'原式可以計算。',show);
    }
    default: {
      const t=alt?v:Math.abs(6-v),s=alt?5:6;
      const b=(12-v)*15;
      const side=18*(5-t), cut=18*t;
      return stage(alt?'剪去一個角，再把藍色長條轉向':'相鄰邊和為 12 公尺',alt?<>
        {box(44,98,side,90,teal,.2)}
        {box(44+side,98+cut,cut,side,blue,.24)}
        {t>0 && <>
          <rect x={44+side} y="98" width={cut} height={cut} fill={rose} fillOpacity=".06" stroke={rose} strokeDasharray="4 4"/>
          {label(44+side+cut/2,104+cut/2,String(t*t),rose,15)}
        </>}
        {label(89,83,'5')}{label(27,149,'5')}
        {label(89,220,'剪掉 '+t+'²',rose,15)}
        {label(190,151,'→',grey,23)}
        <g transform={`translate(${316-(90+cut)/2} ${143-side/2})`}>
          {box(0,0,90,side,teal,.2)}
          {box(90,0,cut,side,blue,.24)}
          {label(-13,side/2+5,String(5-t))}
          {label((90+cut)/2,-15,String(5+t))}
        </g>
        {label(316,220,`${5+t} × ${5-t}`,teal,16)}
      </>:<g transform={`translate(${220-v*7.5} ${154-b/2})`}>
        {box(0,0,v*15,b,teal,.2)}
        {label(v*7.5,-10,String(v),teal,17)}
        {label(-17,b/2+5,String(12-v),teal,17)}
        {dot(v*7.5,b/2,teal)}
      </g>,`${s}² − ${t}² = ${s*s-t*t}`,`邊長 ${s-t} 和 ${s+t}，面積 ${s*s-t*t}。`,show);
    }
  }
}
