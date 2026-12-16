import {frame,series,seq,graph,fmt,box,line,label,center,dot,blue,teal,gold,grey} from './graphics';
export function integrals(id:string,t:number,b:boolean,show:boolean){
  if(id.startsWith('3-1')){
    const bounds=id==='3-1.2',square=id==='3-1.3',n=square||bounds&&b||!bounds&&!b?t:4;
    const end=square?1:4,dx=end/n;
    const f=(x:number)=>square?x*x:bounds?(b?5-(x-2)**2:4+t*x):1+x;
    const g=graph(-.08*end,1.05*end,-.06*end,square?1.05:bounds&&!b?8:5.5);
    let low=0,high=0;
    const towers=series(n,i=>{
      const a=dx*i,z=a+dx,xx=a+(!bounds&&!square&&b?t*dx:0),range=square||bounds&&b;
      const h=range?Math.min(f(a),f(z)):f(xx);
      const k=range?(bounds&&a<=2&&z>=2?5:Math.max(f(a),f(z))):h;
      low+=dx*h;high+=dx*k;
      return <>{box(g.X(a),g.Y(h),dx*g.sx,g.sy*h,blue,.23)}
        {k>h&&box(g.X(a),g.Y(k),dx*g.sx,g.sy*(k-h),gold,.35)}
        {!range&&g.at(xx,h,gold)}</>;
    });
    if(square&&b)return frame('上和與下和之間',<>
      {line(40,140,400,140)}{line(160,70,160,217,grey,2,true)}
      {line(40+360*low,140,40+360*high,140,teal,8)}
      {dot(40+360*low,140,blue)}{dot(40+360*high,140,gold)}
      {label(40+360*low,103,low.toFixed(4),blue)}
      {label(40+360*high,183,high.toFixed(4),gold)}{label(160,239,'1/3')}
    </>,`間距 = 1/${n}`,show);
    return frame(square?'y = x²　從 0 到 1':bounds?(b?'每段找最高和最低':'左端取樣'):'流量 = 1 + 時間',
      g.area(towers,g.plot(f,teal,0,end),label(g.X(end),g.Y(0)+16,fmt(end))),
      square||bounds&&b?`下和 ${low.toFixed(3)}　上和 ${high.toFixed(3)}`:`${n} 段合計 ${fmt(low)} 公升`,show);
  }
  if(id==='3-2.1'||id==='3-3.1'&&!b){
    const v=id==='3-2.1',a=v?1:2,h=v&&!b?1:1-2*t,x=v&&!b?t-1:a;
    const g=graph(-a-.2,a+.2,-a-.2,a+.2),l=Math.min(0,x);
    return frame(v?'從第 0 秒到第 2 秒':'y = x　從 −2 到 2',g.area(
      g.path([[-a,0],[-a,-a*h],[l,l*h],[l,0]],gold,gold),
      x>0&&g.path([[0,0],[x,x],[x,0]],teal,teal),
      g.path([[-a,-a*h],[0,0],[a,a]]),g.at(x,x<0?x*h:x,gold),
      label(g.X(0),g.Y(0)+22,v?'1':'0'),label(g.X(a),g.Y(0)+22,'2')),
      v&&!b?`位移 ${fmt((x*x-1)/2)}　路程 ${fmt((1+x*Math.abs(x))/2)}`:
      `左 ${fmt(-a*a*h/2)}　右 ${fmt(a*a/2)}　合計 ${fmt(a*a*(1-h)/2)}`,show);
  }
  switch(id){
    case '3-2.2': {
      const g=graph(-.5,3,-4,11);
      return frame('速度 v = 2t',g.area(series(5,i=>g.plot(x=>x*x+2*i-3,'#dad6cf',0,3)),
        g.plot(x=>x*x+t,blue,0,3),g.at(0,t),g.at(2,4+t),b&&g.at(2,7,gold,true)),
      `起點 ${t}　2 秒後 ${4+t}`,show);
    }
    case '3-2.3': {
      const g=graph(-.3,4.2,-.4,5.4),a=b?2:t;
      return frame('每分鐘流入 1 + t 公升',g.area(g.path([[0,0],[0,1],[a,1+a],[a,0]],blue,blue),
        b&&g.path([[2,0],[2,3],[2+t,3+t],[2+t,0]],gold,gold),
        g.plot(x=>1+x,teal,0,4),g.at(a,a+1),label(g.X(a),g.Y(0)+18,fmt(a))),
        b?`這一小段的平均流量 ${fmt(3+t/2)}`:`流量 ${1+t}　累積 ${t+t*t/2} 公升`,show);
    }
    case '3-3.1': {
      const g=graph(-1.2,2.2,-1.3,4.4);
      return frame('直線與拋物線之間',g.area(g.plot(x=>x),g.plot(x=>x*x,teal),g.seg(t,t,t,t*t,gold,false,6),
        g.at(t,t),g.at(t,t*t,teal)),`直線 ${t}　拋物線 ${t*t}　相距 ${Math.abs(t-t*t)}`,show);
    }
    case '3-3.2': {
      const a=b?t:3,h=b?a*a/3:t,g=graph(-.3,5.3,-.8,b?26:10);
      return frame('曲線下的面積與矩形',g.area(
        g.path([[0,0],...seq(51).map(i=>[i*a/50,(i*a/50)**2]),[a,0]],blue,blue),
        box(g.X(0),g.Y(h),a*g.sx,h*g.sy,gold,.18),g.plot(x=>x*x,blue,0,a)),
        `底 ${a}　高 ${b?a+'²/3':t}　矩形面積 ${fmt(h*a)}`,show);
    }
    case '3-3.3':{
      const g=graph(-.2,3.3,-2,20);
      return frame(b?'半徑 r 對周長 2πr':'半徑 3　同心圓環',b?g.area(series(t,i=>{
        const x=3*i/t,h=2*Math.PI*x;
        return <>{box(g.X(x),g.Y(h),3*g.sx/t,h*g.sy,blue,.2)}
          {box(g.X(x),g.Y(h+6*Math.PI/t),3*g.sx/t,6*Math.PI*g.sy/t,gold,.2)}</>;
      }),g.plot(x=>2*Math.PI*x,teal,0,3)):<>
        {series(t,i=><circle cx="220" cy="148" r={102*(i+.5)/t} stroke={i%2?gold:blue}
          fill="none" strokeWidth={102/t-.6} opacity={i===t-1?.95:.35}/>)}
        {line(220,148,322,148)}{label(352,153,'3')}
      </>,`每環寬 3/${t}　周長差 6π/${t}`,show);
    }
    case '3-4.1': {
      const r=b?t:Math.sqrt(9-t*t),p=30*r;
      return frame(b?'三角形繞橫軸旋轉':'球的剖面與水平切片',<>
        {b?<>{line(40,149,220,59,blue)}{line(40,149,220,239,blue)}
          {line(40,149,256,149)}{line(40+60*t,149-p,40+60*t,149+p,gold,4)}
          <ellipse cx={40+60*t} cy={149} rx={p*.26} ry={p} stroke={gold} fill={gold} fillOpacity=".2"/></>:<>
          <circle cx="120" cy="149" r="90" stroke={blue} fill="none" strokeWidth="3"/>
          {line(120,149,120+p,149-30*t,blue)}{line(120,149,120,149-30*t)}
          {line(120-p,149-30*t,120+p,149-30*t,gold,4)}</>}
        <circle cx="328" cy="149" r={p} stroke={gold} fill={gold} fillOpacity=".16" strokeWidth="2"/>
        {dot(328,149,gold)}
      </>,`截面積 ${r===0?'0':fmt(r*r)+'π'}`,show);
    }
    case '3-4.2': {
      const f=(h:number)=>3*h*h-h**3/3,d=6*t-t*t,g=graph(-.25,3.4,-2,20);
      const w=Math.sqrt(d)*58,y=232-58*t;
      return frame(b?'水深 h 對水量 V/π':'半球形水槽　縱剖面',b?g.area(g.plot(f,blue,0,3),
        g.plot(x=>f(t)+d*(x-t),gold),g.at(t,f(t),teal)):<>
        <path d="M46 58 A174 174 0 0 0 394 58" stroke={blue} fill="none" strokeWidth="4"/>
        {t>0&&<path d={`M${220-w} ${y} A174 174 0 0 0 ${220+w} ${y} Z`} fill={teal} fillOpacity=".28"/>}
        {line(220,58,220,232,grey,2,true)}{line(220-w,y,220+w,y,gold,3)}{dot(220,58)}
        {center(88,'球心',blue,15)}
      </>,`水深 ${t}　水量 ≈ ${fmt(f(t))}π　截面積 ${d}π`,show);
    }
    default:throw Error(id);
  }
}
