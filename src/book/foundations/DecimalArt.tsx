import { blue, gold, grey, ink, label, teal, view } from '../chapter3/drawing';
import { box, center, line, seq } from './visuals';

// Index i holds the remainder BEFORE digit i+1. With a limit, keep going to verify the prediction.
function divide(q:number, limit?:number) {
  const digits:number[]=[], remainders=[1];
  let r=1, repeat=-1, end=-1;
  while(r!==0 && (limit===undefined?repeat<0:digits.length<limit)) {
    digits.push(Math.floor(10*r/q));
    r=10*r%q;
    if(repeat<0) {
      repeat=remainders.indexOf(r);
      if(repeat>=0) end=digits.length;
    }
    remainders.push(r);
  }
  return {digits,remainders,repeat,end};
}

export const divisionStepAt=(x:number)=>(x-87)/40;

export function divisionSteps(n:number) {
  const {digits,remainders,repeat,end}=divide(7,n);
  const x=(i:number)=>87+40*i;
  const before=remainders[n-1], after=remainders[n];
  const marked=(i:number)=>repeat>=0 && (i===repeat||i===end);
  const note=repeat<0?'把餘數換成下一位的單位':n===end?'又剩下 1，回到起點':'第 '+n+' 位和第 '+(n-end)+' 位的商與餘數相同';
  const read='1 除以 7，商寫到 0.'+digits.join('')+'。'+before+' 乘 10，除以 7，商 '+digits[n-1]+' 餘 '+after+'。'+note+'。';
  return {...view(<>
    {center(25,'1 ÷ 7　小數第 '+n+' 位',ink,19)}
    {box(x(n)-18,40,36,101,blue,.06,8)}
    {label(31,76,'商',blue,17)}
    {label(31,125,'餘數',ink,17)}
    {line(66,93,425,93,'#c9c7c1',1.5)}
    {label(x(0),76,'0.',grey,22)}
    {seq(9).map(i=><g key={i}>
      {i>0 && label(x(i),76,i<=n?String(digits[i-1]):'·',i<=n?blue:grey,23)}
      {i<=n && <>
        {marked(i) && box(x(i)-15,100,30,35,gold,.10,7)}
        {label(x(i),125,String(remainders[i]),marked(i)?gold:i===n?teal:ink,21)}
      </>}
    </g>)}
    {repeat>=0 && <>
      {n===end ? line(x(1)-12,49,x(end)+12,49,teal,3)
        : <>{box(x(1)-15,50,30+40*(n-end-1),33,teal,.08,6)}
          {box(x(end+1)-15,50,30+40*(n-end-1),33,teal,.08,6)}</>}
      <path d={`M${x(end)} 139 v10 q0 10 -10 10 H${x(0)+10} q-10 0 -10 -10 v-8 m-5 6 5 -6 5 6`} fill="none" stroke={gold} strokeWidth="2.3"/>
    </>}
    {center(185,note,repeat>=0?gold:grey,16)}
    {box(22,199,396,87,teal,.045,10)}
    {label(102,229,'上一步餘數 × 10',ink,16)}
    {label(102,268,before+' × 10 = '+before*10,ink,22)}
    {line(185,242,213,242,grey)}
    <path d="M205 236l8 6-8 6" fill="none" stroke={grey} strokeWidth="2"/>
    {label(310,229,before*10+' ÷ 7',ink,19)}
    {label(269,268,'商 '+digits[n-1],blue,21)}
    {label(355,268,'餘 '+after,teal,21)}
  </>,read),readInFigure:true};
}

export function compareDecimals(q:number) {
  const rows=[8,7,q].map(d=>({d,...divide(d)}));
  const {digits,remainders,repeat}=rows[2];
  const type=repeat<0?'有限小數':repeat===0?'純循環小數':'混循環小數';
  const read='1 除以 '+q+'，餘數 '+remainders.join('、')+'。'+(repeat<0?'除盡。':'從小數第 '+(repeat+1)+' 位開始循環，循環節為 '+digits.slice(repeat).join('')+'。');
  return {...view(<>
    {rows.map(({d,digits,remainders,repeat},i)=>{
      const y=6+i*84, last=remainders.length-1;
      const start=113, dx=43;
      return <g key={i}>
        {box(9,y,422,77,i===2?blue:'#c8c4b9',i===2 ? .05 : .025,9)}
        {label(52,y+32,'1 ÷ '+d,ink,18)}
        {label(start,y+33,'0.',blue,20)}
        {digits.map((digit,j)=><g key={j}>{label(start+dx*(j+1),y+33,String(digit),blue,21)}</g>)}
        {repeat>=0 && line(start+dx*(repeat+1)-10,y+11,start+dx*last+10,y+11,teal,3)}
        {label(52,y+62,'餘數',grey,15)}
        {remainders.map((r,j)=>{
          const x=start+dx*j, mark=repeat>=0 && (j===repeat||j===last);
          return <g key={j}>
            {j>0 && label(x-dx/2,y+62,'→',grey,14)}
            {mark && box(x-11,y+41,22,28,gold,.08,6)}
            {label(x,y+62,String(r),mark?gold:r===0?teal:ink,17)}
          </g>;
        })}
      </g>;
    })}
    {center(285,type+'　'+(repeat<0?'餘數到了 0':'從小數第 '+(repeat+1)+' 位開始循環'),teal,18)}
  </>,read),readInFigure:true};
}

export function elevenths(solved:boolean) {
  const end=solved?'1':'？';
  return view(<>
    {center(31,'1 ÷ 11',ink,24)}
    {center(86,'10 = 11 × 0 + 10',ink,22)}
    {center(128,'100 = 11 × 9 + '+end,ink,22)}
    {line(46,154,394,154,'#c8c4b9')}
    {label(76,196,'商',blue,20)}
    {label(76,248,'餘數',grey,20)}
    {label(157,196,'0.',blue,23)}
    {label(247,196,'0',blue,23)}
    {label(337,196,'9',blue,23)}
    {['1','10',end].map((s,i)=><g key={i}>
      {i>0 && label(112+90*i,248,'→',grey,19)}
      {solved && i!==1 && box(139+90*i,219,36,40,gold,.1,6)}
      {label(157+90*i,248,s,i===1?ink:gold,22)}
    </g>)}
    {solved && line(232,170,352,170,teal,3)}
  </>,solved?'餘數回到 1。循環節是 09，共兩位。':'每一位商的下方，是這一步算完的餘數。');
}

// The two rows contain infinitely many ones. Only the first has bounded gaps.
export function zeroGaps(solved:boolean) {
  return view(<>
    {center(27,'相鄰兩個 1 之間有幾個 0？',ink,19)}
    {['1001001001001001','1010010001000010'].map((s,row)=>{
      const y=88+row*112, color=row===0?teal:gold;
      const ones=seq(s.length).filter(j=>s[j]==='1');
      return <g key={row}>
        {label(21,y,'0.',grey,18)}
        {seq(s.length).map(j=><g key={j}>
          {s[j]==='1' && box(35+j*23,y-22,20,30,color,.10,5)}
          {label(45+j*23,y,s[j],s[j]==='1'?color:ink,18)}
        </g>)}
        {label(418,y,'…',grey,18)}
        {solved && ones.slice(1).map((j,i)=>{
          const a=45+ones[i]*23+13, b=45+j*23-13;
          return <g key={j}>
            <path d={`M${a} ${y+12}v6H${b}v-6`} stroke={color} strokeWidth="2" fill="none"/>
            {label((a+b)/2,y+40,String(j-ones[i]-1),color,17)}
          </g>;
        })}
      </g>;
    })}
    {center(282,solved?'上排固定隔 2 個，下排沒有上限':'先數一數，再比較兩排',ink,18)}
  </>,solved?'上排每組都是 100，下排的 0 有 1、2、3、4 個，依規律繼續增加。':'兩排都有無限多個 1。試著指出哪一排有固定的循環節。');
}
