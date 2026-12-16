import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, line, stage } from '../foundations/visuals';
import { plot, point, round, shift, sign } from './plot';

function tiles(v:number,alt:boolean,show:boolean) {
  if(alt) return stage('原面積扣掉 '+v+' 份 x²',<>
    {['二次項','一次項','常數項'].map((title,i)=>{
      const x=88+i*132;
      return <g key={title}>
        {label(x,76,title,grey)}
        {box(x-57,92,114,53,blue,.07,6)}
        {label(x,125,['1','5','6'][i],blue,22)}
        {label(x,176,i===0?'減 '+v:'不變',i===0?gold:grey)}
        {label(x,226,String([1-v,5,6][i]),teal,25)}
      </g>;
    })}
  </>,v===1?'5x + 6':'('+ (1-v) +')x² + 5x + 6',v===1?'二次項消去。':'二次項係數為 '+(1-v)+'。');
  const s=22*v, x=220-(s+66)/2, y=158-(s+44)/2;
  return stage('長與寬都從 x 開始',<>
    {box(x,y,s,s,blue,.18)}{box(x+s,y,66,s,teal,.19)}
    {box(x,y+s,s,44,teal,.19)}{box(x+s,y+s,66,44,gold,.25)}
    {label(x+s/2,y-9,'x',blue)}{label(x+s+33,y-9,'3',teal)}
    {label(x-16,y+s/2+5,'x',blue)}{label(x-16,y+s+26,'2',teal)}
    {label(x+s/2,y+s/2+5,String(v*v),blue)}
    {label(x+s+33,y+s/2+5,String(3*v),teal)}
    {label(x+s/2,y+s+27,String(2*v),teal)}{label(x+s+33,y+s+27,'6',gold)}
  </>,`${v*v} + ${3*v} + ${2*v} + 6 = ${(v+3)*(v+2)}`,`長 ${v+3}，寬 ${v+2}，面積 ${(v+3)*(v+2)} 平方公分。`,show);
}

function longDivision(v:number,alt:boolean,show:boolean) {
  const quotient=alt?['','x']:['','x²','x² + 2x','x² + 2x − 1'];
  const rows=alt ? [[1,0,-5,3],[1,0,1,0],[null,null,-6,3]] :
    [[1,0,-5,3],[1,-2,0,0],[null,2,-5,3],[null,2,-4,0],[null,null,-1,3],[null,null,-1,2],[null,null,null,1]];
  const i=Math.max(0,v-1)*2;
  const divisor=alt?'x² + 1':'x − 2';
  return stage('除式　'+divisor+'　　　第 '+v+' 輪',<>
    {['x³','x²','x','常數'].map((s,j)=><g key={j}>{label(144+j*79,68,s,grey,16)}</g>)}
    {['當前係數','減去乘積','相減結果'].map((s,j)=>{
      if(!v && j>0)return null;
      const y=[105,153,218][j], color=[blue,gold,teal][j];
      return <g key={s}>
        {label(58,y,s,color,15)}
        {rows[i+j].map((a,k)=>a===null?null:<g key={k}>
          {box(111+k*79,y-27,66,38,color,.06,5)}
          {label(144+k*79,y,String(a),color,20)}
        </g>)}
      </g>;
    })}
    {v>0 && line(102,181,395,181,ink)}
  </>,v?'累積的商　'+quotient[v]:'先排齊四個位置',
    v===0?'缺少二次項，係數補 0。':'這輪取 '+(alt?'x':['','x²','2x','−1'][v])+'，乘回 '+divisor+'。',show);
}

function synthetic(v:number,alt:boolean,show:boolean) {
  const a=alt?v:2, n=alt?4:v;
  const row=[1,0,-5,3], sums=[1];
  for(let i=1;i<4;i++) sums.push(row[i]+sums[i-1]*a);
  return stage('除式　x '+sign(-a),<>
    {label(52,95,String(a),gold,24)}
    {line(83,58,83,174,ink)}{line(83,174,408,174,ink)}
    {line(327,174,327,228,grey,1.5,true)}
    {row.map((b,i)=>{
      const x=122+i*82;
      return <g key={i}>
        {label(x,95,String(b),ink,21)}
        {i<n && <>
          {i>0 && label(x,147,String(sums[i-1]*a),gold,20)}
          {label(x,214,String(sums[i]),i===3?teal:blue,23)}
          {i===n-1 && box(x-32,187,64,39,i===3?teal:blue,.06,6)}
        </>}
      </g>;
    })}
    {label(203,244,'商的係數',blue,14)}{label(369,244,'餘式',teal,14)}
  </>,n===1?'首項落下':`${row[n-1]} + (${sums[n-2]}) × (${a}) = ${sums[n-1]}`,
    n===4?'商的係數為 '+sums.slice(0,3).join('、')+'，餘式為 '+sums[3]+'。':'正處理第 '+n+' 欄。',show);
}

function remainder(x:number,alt:boolean,show:boolean){
  const g=plot(-4,5,-28,28);
  const f=(t:number)=>(t-1)*(t+2)*(t-3);
  return stage(alt?'橙線 r(x) = 0':'f(x) = x³ − 2x² − 5x + 6',g.render(<>
    {g.curve(f)}
    {alt && <>{g.segment(-4,0,5,0,gold,true,2.5)}{[1,3].map(t=><g key={t}>{g.mark(t,0,teal,true)}</g>)}</>}
    {g.probe(x,f(x))}
  </>,9),alt?'f('+x+') = '+f(x)+'　　 r('+x+') = 0':'除以 '+shift(x)+'　末欄為 '+f(x),
    '曲線上的點 '+point(x,f(x))+'。',show);
}

export function divisionArt(code:string,v:number,alt:boolean,show:boolean) {
  if(code==='4-1.1')return tiles(v,alt,show);
  if(code==='4-1.2')return longDivision(v,alt,show);
  if(code==='4-1.3')return synthetic(v,alt,show);
  if(code==='4-1.4')return remainder(v,alt,show);
  const t=v, linear=8+10*t, err=6*t*t+t**3;
  if(alt) return stage('在 2 附近，偏移 t = '+t,<>
    {[linear+err,linear].map((num,i)=><g key={i}>
      {label(96,86+i*53,i?'一次近似':'完整算式',grey,17)}
      {label(296,86+i*53,num.toFixed(6),i?teal:blue,24)}
    </g>)}
    {line(44,162,396,162,grey,1)}
    {label(96,198,'兩者相差',gold,17)}{label(296,198,err.toFixed(6),gold,24)}
    {box(44,218,340,12,grey,.04)}{box(44,218,340*err/.061,12,gold,.65)}
  </>,'差距　6t² + t³','在 x = '+round(2+t)+' 時，省略的量是 '+round(err)+'。');
  return stage('每輪都除以 x − 2',<>
    {['x³ − 2x + 4','x² + 2x + 2','x + 4','1'].map((s,i)=>i<=v&&<g key={i}>
      {box(34,47+51*i,212,42,blue,.06,5)}
      {label(140,75+51*i,s,blue,18)}
      {i<v && label(335,75+51*i,'餘 '+[8,10,6][i],gold,18)}
      {i===v && i>0 && label(335,75+51*i,'商',teal,16)}
    </g>)}
  </>,['開始　t = x − 2','8 + t × 第一輪商','8 + 10t + t² × 第二輪商','8 + 10t + 6t² + t³'][v],
    v?'已有 '+v+' 個餘式，第一個是常數項。':'從原式開始。',show);
}
