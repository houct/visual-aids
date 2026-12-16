import { type Scene, blue, teal, red, grey, Plot, line, dot, tag, seq } from '../model';

export default {
  title:'把橘波的峰頂移過來',
  ask:'暫時解除吊燈的限制。藍波振幅 3，橘波振幅 4。改變相位差，何時兩個波峰能同時到達？',
  start:1, goal:0,
  choices:['同相','差四分之一圈','反相'],
  draw:n=>{
    // Coefficients on the sin and cos axes. The two vectors add head to tail.
    const dx=[4,0,-4][n],dy=n===1?4:0;
    const amp=Math.hypot(3+dx,dy);
    const x=119+dx*20,y=216-dy*20;
    const wave=(a:number,b:number,color:string)=><polyline fill="none" stroke={color}
      strokeWidth={color===teal?2.7:1.8} points={seq(121).map(i=>{
        const t=i*Math.PI/60;
        return 16+2.23*i+','+(66-7*(a*Math.sin(t)+b*Math.cos(t)));
      }).join(' ')}/>;
    return <Plot h={246} label={'相差 '+n*90+' 度，兩個分量的和為綠波，振幅 '+amp}>
      {line(16,66,284,66)}{wave(3,0,blue)}{wave(dx,dy,red)}{wave(3+dx,dy,teal)}
      {line(59,216,x,y,teal, true)}
      {line(59,216,119,216,blue)}
      <path d="M110 210L119 216L110 222" stroke={blue} fill="none" strokeWidth="2"/>
      <g transform={'translate(119 '+(n===2?209:216)+') rotate('+(-90*n)+')'}>
        <path d="M0 0H80M71 -5L80 0L71 5" stroke={red} strokeWidth="2.5" fill="none"/>
      </g>
      {dot(59,216,grey)}{dot(x,y,teal)}
      {tag(89,239,3)}{tag(n===1?135:(119+x)/2,n===1?182:196,4,red)}
      {tag(222,145,'振幅 '+amp,teal)}
      {line(148,160,148+amp*20,160,teal)}
    </Plot>;
  },
  explain:n=>['同相時，兩個波同時到頂，合成振幅才是 7。','這就是原來的兩個分量。箭頭互相垂直，合成長度為 5。','一個到頂時另一個在谷底，兩支箭頭反向，振幅只剩 1。'][n],
} satisfies Scene;
