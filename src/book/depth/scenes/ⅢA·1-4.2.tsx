import { type Scene, blue, teal, red, grey, Plot, line, tag, seq } from '../model';

export default {
  title:'再試試看　如果兩個馬達反著走呢？',
  optional:true,
  ask:'試著換一種節奏。哪一種能讓燈從中線再升高 7 公尺？',
  start:1, goal:0,
  choices:['同相','差四分之一圈','反相'],
  draw:n=>{
    const amp=[7,5,1][n];
    function wave(which:number,color:string){
      const points=seq(181).map(i=>{
        const t=i*Math.PI/90;
        const a=3*Math.sin(t),b=4*Math.sin(t+n*Math.PI/2);
        return (14+1.5*i)+','+(90-8*(which===0?a:which===1?b:a+b));
      });
      return <polyline fill="none" stroke={color} strokeWidth={which===2?3:1.7} points={points.join(' ')}/>;
    }
    return <Plot h={160} label={'相差 '+n*90+' 度，藍橘兩波相加得到綠波，振幅 '+amp}>
      {line(14,90,284,90,grey)}
      {line(14,90-8*amp,284,90-8*amp,grey,true)}
      {wave(0,blue)}{wave(1,red)}{wave(2,teal)}
      {tag(150,19,'合成振幅 '+amp,teal)}
    </Plot>;
  },
  explain:n=>['同相時，兩個波同時到頂，合成振幅才是 7。','這是原來的節奏。兩個峰差四分之一圈，合成振幅是 5。','藍波升高 3 公尺時，橘波下降 4 公尺。兩波相加只剩 $-\\sin x$，振幅是 1。'][n],
} satisfies Scene;
