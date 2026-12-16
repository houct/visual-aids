import { blue, fmt, gold, grey, ink, label, rad, teal } from '../chapter3/drawing';
import { box, dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';
import { chart } from './WaveArt';

const {cos,sin,PI:pi}=Math;
const axis=(x:number,y:number,r:number)=><>
  <circle cx={x} cy={y} r={r} fill="#f4f2e9" stroke="#c8c5bb" strokeWidth="1.5"/>
  {line(x-r-10,y,x+r+10,y,grey,1)}
  {line(x,y-r-10,x,y+r+10,grey,1)}
</>;

// The two perpendicular components sum to the endpoint after the second rotation.
function compose(a:number,b:number,split:boolean,show:boolean){
  const t=rad(a),u=rad(b),h1=sin(t)*cos(u),h2=cos(t)*sin(u);
  const x=134,y=146,r=90;
  const X=x+r*cos(t+u),Y=y-r*sin(t+u);
  const px=x+r*cos(t)*cos(u),py=y-r*h1;
  return stage(`先轉 ${a}°，再轉 ${fmt(b)}°`,<>
    {axis(x,y,r)}
    {line(x,y,x+r*cos(t),y-r*sin(t),blue,2,true)}
    {line(x,y,X,Y,teal,2)}
    {line(x,y,px,py,blue,4)}{line(px,py,X,Y,gold,4)}
    {dot(px,py,blue)}{dot(X,Y,teal)}
    {line(X,Y,258,Y,teal,1.5,true)}
    {line(258,y,258,py,blue,6)}
    {line(258,py,258,Y,gold,6)}
    {split?<>
      {label(343,101,'第一段高度',blue,16)}
      {label(343,130,fmt(h1),blue,21)}
      {label(343,175,'第二段高度',gold,16)}
      {label(343,204,fmt(h2),gold,21)}
    </>:<>
      {label(343,97,'合計轉角',ink,16)}
      {label(343,128,fmt(a+b)+'°',teal,22)}
      {label(343,173,'終點高度',ink,16)}
      {label(343,204,'≈ '+fmt(h1+h2),teal,20)}
    </>}
  </>,`正弦 ≈ ${fmt(sin(t+u))}　餘弦 ≈ ${fmt(cos(t+u))}`,
    split?'藍段沿原方向，橙段與藍段垂直。':'圖中小數為近似值。',show);
}
const addition:Illustration=(v,alt,show)=>compose(alt?v:30,alt?30:v,alt,show);
const difference:Illustration=(v,alt,show)=>{
  if(!alt)return compose(45,v,false,show);
  const t=rad(45+v),x=147+91*cos(t),y=150-91*sin(t);
  return stage(`45° ＋ ${v}°`,<>
    {axis(147,150,91)}
    {line(147,150,x,y,blue,3)}{line(x,y,x,150,gold,2,true)}
    {line(147,150,x,150,teal,5)}{dot(x,y,blue)}
    {label(334,112,'橫坐標 ≈ '+fmt(cos(t)),teal,17)}
    {label(334,174,'縱坐標 ≈ '+fmt(sin(t)),gold,17)}
  </>,v===45?'分母為 0，正切無定義':'和角正切 ≈ '+fmt(Math.tan(t)),'用縱坐標除以橫坐標。');
};
const twice:Illustration=(v,alt,show)=>{
  const t=rad(v),cx=alt?139:220;
  return stage(`慢指針 ${v}°　／　快指針 ${v*2}°`,<>
    {axis(cx,146,92)}
    {[t,2*t].map((a,i)=>{
      const x=cx+92*cos(a),y=146-92*sin(a),c=i?teal:blue;
      return <g key={i}>
        {line(cx,146,x,y,c,3)}
        {alt&&i?line(x,y,x,146,c,2,true):line(x,y,cx,y,c,2,true)}
        {dot(x,y,c)}
      </g>;
    })}
    {alt&&<>
      {label(336,96,'慢指針高度',blue,16)}{label(336,126,fmt(sin(t)),blue,21)}
      {label(336,170,'快指針橫坐標',teal,16)}{label(336,200,fmt(cos(2*t)),teal,21)}
    </>}
  </>,alt?'比較 30° 和 150°':`兩個高度約為 ${fmt(sin(t))} 和 ${fmt(sin(2*t))}`,
    `快指針高度約為 ${fmt(sin(2*t))}。`,show);
};

const blend:Illustration=(v,alt,show)=>{
  if(alt){
    const x=189,y=146-21*v;
    return stage('係數平面　／　橫軸 a，縱軸 b',<>
      {line(55,146,258,146,grey,1)}{line(126,46,126,246,grey,1)}
      {line(126,146,x,146,blue,4)}
      {line(x,146,x,y,gold,4)}
      {line(126,146,x,y,teal,3)}{dot(x,y,teal)}
      {label(325,102,'a = 3',blue,19)}{label(325,149,'b = '+fmt(v),gold,19)}
      {label(325,196,'R ≈ '+fmt(Math.hypot(3,v)),teal,19)}
    </>,`x = 0 時，合成值為 ${fmt(v)}`,'半徑給振幅，角度給相位。');
  }
  const a=show?v:3;
  const g=chart(2*pi,0,8),f=(x:number)=>a*sin(x)+4*cos(x);
  return stage(`${a} sin x ＋ 4 cos x`,<>
    {g.axes(['0','π/2','π','3π/2','2π'])}
    {g.wave(x=>a*sin(x),blue,2*pi,true)}
    {g.wave(x=>4*cos(x),gold,2*pi,true)}
    {show&&<>{g.wave(f)}{dot(g.x(Math.atan2(a,4)),g.y(Math.hypot(a,4)),teal)}</>}
  </>,`合成振幅 ≈ ${fmt(Math.hypot(a,4))}`,'每一刻都把兩個高度相加。',show);
};

const height:Illustration=(v,alt,show)=>{
  const g=chart(alt?180:360,8,5),f=(a:number)=>8+3*sin(rad(a))+4*cos(rad(a));
  if(!show){
    const setup=chart(360,8,8);
    return stage('吊燈高度（公尺）',<>
      {setup.axes(['0°','90°','180°','270°','360°'])}
      {setup.marker(0,f(0))}
      {label(121,setup.y(f(0))-10,'起點 12 公尺',gold,16)}
    </>,'','',false);
  }
  const peak=Math.atan2(3,4)*180/pi;
  const best=alt?Math.max(v,peak):peak;
  return stage('吊燈高度（公尺）',<>
    {g.axes(alt?['0°','45°','90°','135°','180°']:['0°','90°','180°','270°','360°'])}
    {g.wave(f,grey,alt?180:360,true)}
    {alt&&box(g.x(v),56,g.x(180)-g.x(v),174,teal,.07,3)}
    <polyline points={seq(181).map(i=>{
      const t=alt?v+(180-v)*i/180:i*2;
      return g.x(t)+','+g.y(f(t));
    }).join(' ')} stroke={teal} strokeWidth="3" fill="none"/>
    {show&&dot(g.x(best),g.y(f(best)),teal)}
    {g.marker(v,f(v))}
  </>,alt?`允許範圍從 ${v}° 到 180°`:`目前高度約 ${fmt(f(v))} 公尺`,
    alt?`這段最高約 ${fmt(f(best))} 公尺。`:'綠點標出整圈最高處。',show);
};

export const identityArt={
  'ⅢA·1-3.1':addition,'ⅢA·1-3.2':difference,'ⅢA·1-3.3':twice,
  'ⅢA·1-4.1':blend,'ⅢA·1-4.2':height,
};
