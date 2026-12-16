import type { LabProps } from '../../chapter3/Lab';
import { blue, orange, green, ink, faint, line, dot, label, seq, fmt, portion, useStage, Stage, Scale } from '../Stage';

export default function LogRuler(props:LabProps){
  const alt=!!props.variant;
  const state=useStage(props,alt?[1,0]:[0,0],alt?[3,0]:[-2,0]);
  const {values:[n,zoom],move,p,ready}=state;
  const unit=alt?10**(-1-zoom):1;
  const left=alt?[0,.3,.3][zoom]:-3;
  const places=alt?zoom+1:0;
  const exponent=(i:number)=>Number((left+i*unit).toFixed(places));
  const to=(x:number)=>Number((10**x).toFixed(6));
  const x=(i:number)=>39+322*i/(alt?10:6);
  const a=alt?n:n+3;
  const e=exponent(a),amount=to(e);
  const target=alt?2:.01;
  const u=x((Math.log10(target)-left)/unit);
  const text='指數 '+fmt(e,places)+'，數值'+(Number.isInteger(e)?' ':'約 ')+amount;
  const clues=alt?(amount<2?'小於 2':amount>2?'大於 2':'等於 2'):'向右一格乘 10，向左一格除以 10。';
  const hint=alt?zoom===0?'在第 3 格，十的次方真的等於 2 嗎？':zoom===1?'比較第 0、1 格，哪一格第一次超過 2？':'比較 0.301 和 0.302 的結果。哪兩個指數夾住了答案？':
    props.done?'從下排讀回上排。輸入小於 1 的正數，對數有什麼特徵？':'從 1 出發，往哪邊走才能縮到 0.01？';
  return <Stage state={state} height={263} description={ready?text+'。'+clues:'上排是指數，下排是十的次方。'}
    caption={alt?'放大兩個指數之間的空隙，十小格合成原來一格。':'上排每加 1，下排就變成原來的 10 倍。'}
    controls={<Scale name={alt?'第幾格':'十的指數'} value={n} min={alt?0:-3} max={alt?10:3}
      onChange={v=>move([v,zoom],v===(alt?3:-2))}/>}
    extra={alt&&props.done&&zoom<2&&<button type="button" onClick={()=>move([0,zoom+1])}>
      {zoom?'放大 0.30 到 0.31':'放大 0.3 到 0.4'}</button>}
    hint={hint}>
    {label(200,28,alt?'十的哪個次方最接近 2？':'上排是指數，下排是數值',ink,19)}
    <g key={zoom}>
      {line(39,94,361,94,blue,2)}{line(39,163,361,163,green,2)}
      {seq(alt?11:7).map(i=>{
        const key=!alt||i===0||i===5||i===10;
        const exp=exponent(i);
        return <g key={i}>
          {line(x(i),88,x(i),101,blue,2)}
          {key&&label(x(i),76,fmt(exp,places),blue)}
          {key&&<g opacity={portion(p,.05,.75)}>
            {line(x(i),108,x(i),150,faint,1.5,true)}
            {label(x(i),190,to(exp),green,15)}
          </g>}
          {line(x(i),156,x(i),170,green,2)}
        </g>;
      })}
      {alt&&ready&&<g>{line(u,106,u,154,orange,2,true)}{label(u+14,133,'2',orange,16)}</g>}
      {p>0&&<g>
        {line(x(a),94,x(a),94+69*p,blue,2.5)}
        {dot(x(a),94,blue,6)}{dot(x(a),94+69*p,green,6)}
      </g>}
    </g>
    {ready&&<>
      {label(200,222,'指數 '+fmt(e,places)+'　↔　'+(Number.isInteger(e)?'':'約 ')+amount,ink,19)}
      {label(200,248,alt?clues:'數值 '+amount+' 的常用對數是 '+fmt(e),alt?orange:green,16)}
    </>}
  </Stage>;
}
