import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, line, seq, stage } from '../foundations/visuals';
import { blocks } from './TermArt';

function ledger(v:number,alt:boolean,show:boolean) {
  const first=alt?v:1,last=alt?6:v;
  const total=last*(last+1)-first*(first-1);
  return stage('義賣帳本　／　單位：百元',<>
    {seq(6).map(i=>{
      const x=60+64*i, active=i+1>=first && i<last;
      return <g key={i}>
        {i<last && <g opacity={active?1:.26}>
          {seq(i+1).map(j=><g key={j}>{box(x-19,190-24*j,38,21,i+1===first&&alt||!alt&&i===last-1?gold:teal,.38,3)}</g>)}
          {label(x,182-24*i,String(2*(i+1)),ink,17)}
        </g>}
        {label(x,239,`第${i+1}天`,grey,14)}
      </g>;
    })}
    {line(26,216,414,216,grey,1)}
  </>,`第 ${first} 天到第 ${last} 天，共 ${total} 百元`,`收入合計 ${total} 百元。`,show);
}

function stairs(v:number,alt:boolean,show:boolean) {
  if(alt) return stage('正著寫一次，再倒著寫一次',<>
    {seq(v).map(i=>{
      const x=220+(i-(v-1)/2)*56;
      return <g key={i}>
        {box(x-23,65,46,101,i===(v-1)/2?gold:grey,.065,9)}
        {label(x,99,String(2+3*i),blue,20)}
        {label(x,146,String(2+3*(v-1-i)),teal,20)}
        {label(x,218,String(3*v+1),gold,20)}
      </g>;
    })}
    {line(19,184,421,184,grey)}
  </>,`${v} 欄，每欄 ${3*v+1}`,`兩排合計 ${v*(3*v+1)}。`);
  return stage('兩座一樣大的階梯',<>
    {seq(6).map(i=><g key={i}>
      <g className="c3-piece" style={{transform:`translateX(${17*v}px)`}}>
        {seq(i+1).map(j=><g key={j}>{box(44+31*j,54+31*i,28,28,blue,.5,4)}</g>)}
      </g>
      <g className="c3-piece" style={{transform:`translateX(${(4-v)*17}px)`}}>
        {seq(6-i).map(j=><g key={j}>{box(143+31*(i+j),54+31*i,28,28,teal,.54,4)}</g>)}
      </g>
    </g>)}
  </>,v===4?'6 排 × 每排 7 塊':'短排對著長排',v===4?'兩座合計 42 塊。':'兩座階梯還沒靠攏。',show);
}

function shift(v:number,alt:boolean,show:boolean) {
  const r=alt?v:2, slide=alt?4:v, aligned=slide===4;
  const row=seq(5).map(i=>r**i), sum=row.reduce((a,b)=>a+b);
  return stage(alt?`公比 ${fmt(r)}，首項 1`:'把下排向右移一格',<>
    {label(36,99,'S',blue,18)}
    {label(36,173,`${fmt(r)}S`,teal,18)}
    {row.map((n,i)=>{
      const x=88+60*i;
      return <g key={i}>
        {aligned && i>0 && box(x-22,66,44,128,grey,.07,9)}
        {label(x,99,fmt(n),blue,19)}
        <g className="c3-piece" style={{transform:`translateX(${15*slide}px)`}}>
          {label(x,173,fmt(r*n),teal,19)}
        </g>
        {aligned && i>0 && line(x-9,131,x+9,131,gold,3)}
      </g>;
    })}
    {aligned && <>{box(66,69,44,45,gold,.07,8)}{box(365,144,46,45,gold,.07,8)}</>}
    {alt && center(235,`上排和 ${fmt(sum)}　下排和 ${fmt(r*sum)}`,ink,17)}
  </>,alt?`下排減上排　${fmt(r-1)} × S ＝ ${fmt((r-1)*sum)}`:aligned?'32 − 1 ＝ 31':'看上下兩排的相同數',
    alt?`相減後的係數為 ${fmt(r-1)}。`:aligned?'中間四欄相消，留下 32 和 1。':'下排每一項都是上排的兩倍。',show);
}

function squares(v:number,alt:boolean,show:boolean) {
  if(alt) return stage('逐列相加，找出能抵消的立方',<>
    {seq(v).map(i=>{
      const y=72+i*39;
      return <g key={i}>
        {label(103,y,`第 ${i+1} 層`,grey)}
        {label(183,y,`${i+2}³`,i===v-1?blue:grey,21)}
        {label(226,y,'−',ink,21)}
        {label(269,y,`${i+1}³`,i===0?gold:grey,21)}
        {i<v-1 && line(182,y-3,269,y+35,teal,2)}
      </g>;
    })}
  </>,`${v+1}³ − 1³ = ${(v+1)**3-1}`,'連加後只留下頭尾。');
  const cell=21, w=v*cell;
  return stage(`邊長 ${v} → ${v+1}`,<>
    {seq(3).map(i=>{
      const x=79+140*i;
      return <g key={i}>
        {seq(v*v).map(j=><g key={j}>{box(x-w/2+(j%v)*cell,105-w/2+Math.floor(j/v)*cell,18,18,blue,.4,2)}</g>)}
        {show && seq(v).map(j=><g key={j}>{box(x-w/2+j*cell,179,18,18,teal,.52,2)}</g>)}
      </g>;
    })}
    {show && box(209,219,18,18,gold,.7,2)}
  </>,`3 × ${v}²　＋　3 × ${v}　＋　1`,`面板 ${3*v*v}，稜條 ${3*v}，角塊 1。`,show);
}

function cubes(v:number,alt:boolean,show:boolean) {
  if(alt) {
    // Two strips, 15 × 5 and 10 × 5. Move them apart before rotating the short one.
    const poses=['translate(241px,61px)','translate(273px,49px)','translate(303px,67px) rotate(45deg)','translate(357px,93px) rotate(90deg)','translate(358px,121px) rotate(90deg)'];
    const left=[131,115,78,69,83][v], top=[171,181,181,148,121][v];
    return stage('展開寬度為 5 的邊框',<>
      {v===0 && box(131,61,110,110,grey,.07)}
      <g className="c3-piece" style={{transform:`translate(${left}px,${top}px)`}}>
        {box(0,0,165,55,teal,.33)}
        {label(82,34,'15 × 5',teal,18)}
      </g>
      <g className="c3-piece" style={{transform:poses[v]}}>
        {box(0,0,55,110,gold,.35)}
        <g transform="translate(28 55) rotate(-90)">{label(0,6,'10 × 5',gold,18)}</g>
      </g>
    </>,v===4?'25 × 5 ＝ 125':'兩條色帶都包含在邊框內',v===4?'展開後長 25，寬 5。':'橫排長 15，直排長 10。');
  }
  const n=v*(v+1)/2, small=n-v, k=184/n;
  return stage(`邊長 ${small} → ${n}`,<>
    {box(128,53,k*small,k*small,blue,.23)}
    {box(128+k*small,53,k*v,k*small,gold,.35)}
    {box(128,53+k*small,184,k*v,teal,.34)}
    {label(128+k*small/2,59+k*small/2,`${small}²`,blue,20)}
    {label(220,59+k*(small+v/2),`寬 ${v}`,teal,16)}
    {label(350,149,String(n),ink,18)}
  </>,`${n}² − ${small}² = ${v**3}`,`第 ${v} 圈的面積是 ${v**3}。`,show);
}

function inventory(v:number,alt:boolean,show:boolean) {
  const n=alt?6:v, extra=alt?6*v:0, left=50-n*n-extra;
  return stage(alt?'拼圖與標記分開領':'庫存 50 塊',<>
    {blocks(n)}
    {alt && seq(6).map(i=><g key={i}>
      {seq(v).map(j=><g key={j}>{box(330+j*21,61+i*30,16,16,gold,.5,3)}</g>)}
    </g>)}
    {show && label(56,153,`${n*n} 塊`,blue,17)}
  </>,`共用 ${50-left} 塊${alt?'（含標記 '+extra+' 塊）':''}`,
    left<0?`還缺 ${-left} 塊。`:`還剩 ${left} 塊。`,show);
}

export const sumArt=[ledger,stairs,shift,squares,cubes,inventory];
