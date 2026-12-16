import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from '../foundations/visuals';
import { plot, point, round, shift, sign } from './plot';

function tickets(v:number,alt:boolean,show:boolean) {
  if(!alt){
    const g=plot(0,6,0,12);
    return stage('買 x 張，共付 2x + 1 元',g.render(<>
      {seq(5).map(i=><g key={i}>{g.mark(i+1,2*i+3,blue)}</g>)}
      {g.probe(v,2*v+1)}
    </>),`f(${v}) = 2 × ${v} + 1 = ${2*v+1}`,'每張票兩元，另加一次手續費。',show);
  }
  const x=220+v*26, y=26*Math.sqrt(9-v*v);
  const count=Math.abs(v)>3?0:Math.abs(v)===3?1:2;
  return stage('同一條鉛直線，幾個高度？',<>
    {line(70,140,370,140)}{line(220,46,220,232)}
    <circle cx="220" cy="140" r="78" stroke={blue} strokeWidth="2.7" fill="none"/>
    {[-3,0,3].map(i=><g key={i}>{label(220+26*i,243,String(i),grey,14)}</g>)}
    {line(x,48,x,220,gold,2.5)}
    {count>0 && dot(x,140+y,teal)}
    {count===2 && dot(x,140-y,teal)}
  </>,'x = '+v+'　·　'+count+' 個交點',count===2?'同一個輸入有兩個輸出。':count===1?'只有一個高度。':'此處沒有交點。');
}

function interpolation(v:number,alt:boolean,show:boolean){
  const g=plot(0,10,-4,20);
  const b=alt?v:2,x=alt?4:v,y=2*x+b;
  return stage(alt?'藍線 y = 2x '+sign(b):'兩筆紀錄之間的等速運動',g.render(<>
    {alt && g.curve(t=>2*t,grey,true)}
    {g.curve(t=>2*t+b,blue,false,alt?0:2,alt?10:8)}
    {alt?<>{g.segment(4,8,4,y,gold,false,4)}{g.mark(4,8,grey)}</>:<>
      {g.segment(2,6,v,6,gold,false,3)}{g.segment(v,6,v,y,gold,false,3)}
      {g.mark(2,6,teal)}{g.mark(8,18,teal)}
    </>}
    {g.mark(x,y)}
  </>,10),alt?'x = 4　原高 8，新高 '+y:`時間 +${v-2} 秒　·　高度 +${y-6} 公分`,
    alt?'直線向上平移量為 '+b+'，斜率不變。':'此刻高度為 '+y+' 公分。',show);
}

function completing(v:number,alt:boolean,show:boolean) {
  if(alt) {
    const k=5-2*v*v;
    return stage('保持展開後的常數項為 5',<>
      {center(83,`2(x + ${v})² + k`,blue,25)}
      {center(134,`2x² + ${4*v}x + ${2*v*v} + k`,ink,22)}
      {line(205,149,344,149,gold,3)}
      {box(65,177,310,55,teal,.08,9)}
      {center(212,`${2*v*v} + k = 5`,teal,21)}
    </>,'k = 5 − '+2*v*v+' = '+k,'括號內補 '+v*v+'，整式補 '+2*v*v+'。');
  }
  const s=90,w=18*v,x=220-(s+w)/2,y=151-(s+w)/2;
  return stage('把一次項拆成兩條等寬的長帶',<>
    {box(x,y,s,s,blue)}{box(x+s,y,w,s,teal)}{box(x,y+s,s,w,teal)}
    <rect x={x+s} y={y+s} width={w} height={w} stroke={gold} strokeWidth="2" fill="none" strokeDasharray="4 3"/>
    {label(x+45,y-10,'x',blue)}{label(x+s+w/2,y-10,String(v),teal)}
    {label(x+45,y+51,'x²',blue,21)}
    {label(x+s+w/2,y+51,(v===1?'':v)+'x',teal)}
    {label(x+45,y+s+w/2+5,(v===1?'':v)+'x',teal)}
    {label(x+s+w/2,y+s+w/2+5,'?',gold)}
  </>,`x² + ${2*v}x + □ = (x + ${v})²`,'空缺是邊長 '+v+' 的正方形。',show);
}

function translate(v:number,alt:boolean,show:boolean){
  const g=plot(-5,5,-2,6),a=alt?v:1,h=alt?0:v;
  return stage(alt?'f('+v+'x) 與 f(x)':'f'+(h?shift(h):'(x)')+' 與原圖',g.render(<>
    {g.curve(x=>x*x-1,grey,true)}
    {g.curve(x=>(a*x-h)**2-1)}
    {alt?<>{g.segment(-5,3,5,3,gold,true)}{g.mark(-2/a,3)}{g.mark(2/a,3)}</>:<>
      {g.segment(h,-2,h,6,teal,true)}{g.mark(h,-1)}
    </>}
  </>,10),alt?'高度 3　兩點距離 '+(v===3?'4/3':4/v):'頂點 '+point(h,-1),
    alt?'橫向距離變成原來的 1/'+v+'。':'新圖形的對稱軸為 x = '+h+'。',show);
}

function roots(k:number,alt:boolean,show:boolean){
  const g=plot(-2,6,-8,8),a=alt?-1:1;
  const d=Math.sqrt(-k/a);
  const xs=k===0?[2]:a*k>0?[]:[2-d,2+d];
  return stage(`y = ${alt?'−':''}(x − 2)² ${sign(k)}`,g.render(<>
    {g.curve(x=>a*(x-2)**2+k)}
    {g.segment(2,-8,2,8,grey,true)}
    {g.mark(2,k,blue,true)}
    {xs.map(x=><g key={x}>{g.mark(x,0)}</g>)}
  </>,8),'相異實根　'+xs.length+' 個',xs.length?'交點橫座標約為 '+xs.map(x=>round(x)).join('、')+'。':'圖形沒有碰到橫軸。',show);
}

function garden(x:number,alt:boolean,show:boolean) {
  const f=(x:number)=>x*(20-2*x);
  if (alt) {
    const g=plot(0,10,0,60);
    return stage('實線為允許的範圍',g.render(<>
      {g.curve(f,grey,true)}
      {g.curve(f,blue,false,1,4,5)}
      {g.mark(5,50,grey,true)}{g.probe(x,f(x))}
    </>,10),'寬度須介於 1 至 4 公尺',`寬 ${x} 公尺，面積 ${f(x)} 平方公尺。`);
  }
  const w=16*(20-2*x),h=16*x,l=220-w/2;
  return stage('只圍三邊，合計 20 公尺',<>
    {box(36,61,368,12,grey,.3,2)}
    {box(l,73,w,h,teal,.13)}
    <path d={`M${l} 73v${h}h${w}v-${h}`} stroke={teal} strokeWidth="4" fill="none"/>
    {label(l-14,78+h/2,String(x),teal)}
    {label(l+w+14,78+h/2,String(x),teal)}
    {center(94+h,String(20-2*x),teal,16)}
    {center(78+h/2,String(f(x)),gold,16)}
  </>,`A = ${x} × ${20-2*x} = ${f(x)}`,'橙色數字是菜圃面積，單位為平方公尺。',show);
}
export const quadraticArt=[tickets,interpolation,completing,translate,roots,garden];
