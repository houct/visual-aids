import { blue,gold,grey,teal,frame,graph,seq,center,label,fmt,tile } from '../electiveA/graphics';

export function drawTotals(id:string,v:number,b:boolean,show:boolean){
  if(id==='3-1.1'){
    const g=graph(-2.5,2.5,-4,9);
    return frame('斜率相同　／　高度相差常數',g.area(
      g.plot(x=>x*x,grey),g.plot(x=>x*x+v),g.plot(x=>2*x-1,gold,.3,1.7),
      g.plot(x=>2*x-1+v,gold,.3,1.7),g.at(1,1+v),b&&g.at(1,4,teal,true)),
      'x = 1　高度 '+fmt(v+1)+'　斜率 2',show);
  }
  if(id==='3-1.2'){
    const t=b?4:v,r=b?v:2,g=graph(0,4,-5.5,4);
    const a=3*Math.min(t,2),d=r*Math.max(0,t-2);
    return frame('每分鐘流量　／　上進下出',g.area(
      g.seg(0,3,2,3,blue),g.seg(2,-r,4,-r,gold),
      g.path([[0,0],[0,3],[Math.min(t,2),3],[Math.min(t,2),0]],blue,blue),
      t>2&&g.path([[2,0],[2,-r],[t,-r],[t,0]],gold,gold),
      g.seg(t,-5,t,3.5,teal,true),label(118,104,'流入 '+a,blue),
      label(314,159,'流出 '+d,gold)),'淨變化 '+fmt(a-d)+' 公升　水槽 '+(10+a-d)+' 公升',show);
  }
  if(id==='3-2.1'){
    const a=b?1:2,z=b?v:2+v,g=graph(0,4.2,0,9);
    return frame(b?'上界往右　／　從 1 開始累積':'放大右端新增的窄帶',g.area(
      g.path([[0,0],[a,2*a],[a,0]],grey,grey),
      g.path([[a,0],[a,2*a],[z,2*z],[z,0]],gold,gold),
      g.seg(a,2*a,z,2*a,teal,true),g.seg(a,2*z,z,2*z,teal,true),
      g.plot(x=>2*x),g.at(z,2*z,gold),label(89,79,'y = 2x',blue)),
      b?'面積 '+(z*z-1):'寬 '+fmt(v)+'　平均高度 '+fmt(4+v),show);
  }
  if(id==='3-2.2'){
    const r=Math.sqrt(b?3:v), g=graph(-2.2,2.2,-1.35,3.3);
    const patch=(a:number,z:number,sign:number,c:string)=>g.path([[a,0],...seq(51).map(i=>{
      const x=a+(z-a)*i/50;return [x,sign*(x*x-1)];
    }),[z,0]],c,c);
    return frame(b?'在 −1、1 剪開，中央翻面':'橫軸上方加，下方減',g.area(g.plot(x=>x*x-1,grey,-r,r),
      patch(-r,-1,1,blue),(!b||v>=2)&&patch(-1,1,b?-1:1,gold),(!b||v>=3)&&patch(1,r,1,blue),
      g.at(-1,0),g.at(1,0)),
      b?'面積合計 '+['','2/3','2','8/3'][v]:'淨值約 '+fmt(2*r*(v/3-1)),show);
  }
  if(id==='3-3.1'){
    const g=graph(19.9,22.1,0,60);
    return b?frame('固定費 '+v+' 元　／　總額',<>
      {label(119,99,'20 本')}{label(321,99,'21 本')}
      {tile(119,149,600+v+' 元',blue,137)}{tile(321,149,651+v+' 元',gold,137)}
      {center(225,'兩張收據一起移動',grey)}</>,'相差 51 元',show):
      frame('邊際成本　／　20 本起算',g.area(g.plot(x=>2*x+10),
        g.path([[20,0],[20,50],[v,50],[v,0]],blue,blue),g.path([[20,50],[v,2*v+10],[v,50]],gold,gold),
        label(125,148,'每本 50 元',blue),g.at(v,2*v+10,gold),
        label(g.X(20),255,'20'),label(g.X(21),255,'21'),label(g.X(22),255,'22'),
        label(322,139,'小三角形放大圖',gold,14),
        g.path([[21.1,9],[21.1+.37*(v-20),9+(v-20)*10],[21.1+.37*(v-20),9]],gold,gold)),
        '矩形 '+fmt(50*(v-20))+' 元　小三角形 '+fmt((v-20)**2)+' 元',show);
  }
  if(id==='3-3.2'){
    const g=graph(0,3,0,10);
    return frame('同寬的矩形與曲邊區域',g.area(
      g.path([[0,0],[0,v],[3,v],[3,0]],gold,gold),
      g.path([...seq(61).map(i=>[i/20,(i/20)**2]),[3,0]],blue,blue),
      g.at(3,v,gold)), '矩形 '+fmt(v*3)+'　曲線下 9',show);
  }
  if(id==='3-3.3'){
    const g=graph(0,4,0,7),x=Math.min(2,v);
    return frame('甲 2 + q　／　乙 6 − q',g.area(g.plot(q=>2+q),g.plot(q=>6-q,gold),
      b&&g.path([[0,2],[x,x+2],[x,6-x],[0,6]],gold,gold),
      b&&v>2&&g.path([[2,4],[v,v+2],[v,6-v]],blue,blue),
      g.seg(v,v+2,v,6-v,teal,false,4),g.at(v,2+v),g.at(v,6-v,gold)),
      b?'累積面積 '+(4*x-x*x+(v-x)**2):'甲減乙　單價差 '+fmt(2*v-4),show);
  }
  const surplus=id==='3-4.2', price=surplus||b?60:v,q=(100-price)/2,s=price-40;
  const g=graph(0,41,0,108);
  return frame('橫軸數量 q　縱軸價格（元）',g.area(
    !surplus&&b&&g.path([[0,0],[0,60],[v,60],[v,0]],teal,teal),
    surplus&&g.path([[0,60],[0,b?40:100],[v,b?40+v:100-2*v],[v,60]],b?gold:blue,b?gold:blue),
    g.plot(x=>100-2*x),g.plot(x=>40+x,gold),g.seg(0,price,41,price,teal,true),
    g.seg(q,0,q,price,blue,true),g.seg(s,0,s,price,gold,true),g.at(q,price),g.at(s,price,gold,true),
    label(351,177,'需求',blue),label(351,89,'供給',gold),label(29,255,'0'),
    surplus&&label(g.X(20),255,'20',teal),surplus&&label(27,g.Y(60)+4,'60',teal)),
    surplus?(b?'賣方累計 '+(20*v-v*v/2):'買方累計 '+(40*v-v*v))+' 元':
    b?'交易額 '+(60*v)+' 元':'需求量 '+q+'　供給量 '+s,show);
}
