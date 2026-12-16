import { blue,gold,teal,grey,rose,frame,series,graph,fmt,label,box,seq } from '../electiveA/graphics';

export function drawPlans(id:string,v:number,b:boolean,show:boolean){
  if(id==='3-1.1'){
    const x=b?3:v,y=b?v:6-v;
    return frame('甲 '+x+' 小時　／　乙 '+y+' 小時',series(2,i=>{
      const count=(1+i)*x+y, cap=i?8:6;
      return <>{label(48,76+107*i,i?'耗材':'工時',grey,17,'start')}
        {label(390,76+107*i,count+' / '+cap,count>cap?rose:teal,17,'end')}
        {series(12,j=> j<Math.max(cap,count)&&box(46+29*j,93+107*i,24,41,
          j>=cap?rose:j<x*(1+i)?blue:gold,j<count?.42:.035,4))}</>;
    }),2*x+y>8?'耗材超出 '+(2*x+y-8)+' 份':'剩餘工時 '+(6-x-y)+'　耗材 '+(8-2*x-y),show);
  }
  if(id==='3-1.2'){
    const g=graph(-.5,8,-.5,8,true);
    const region=b?(v>6?[]:v<=4?[[0,v],[v,0],[4,0],[2,4],[0,6]]:[[0,v],[8-v,2*v-8],[2,4],[0,6]]):
      [ [[0,0],[8,0],[8,8],[0,8]],[[0,0],[6,0],[0,6]],[[0,0],[4,0],[2,4],[0,6]] ][v];
    return frame(b?'最低時數 '+v+'　／　最多 6':'工時與耗材的交集',g.area(
      region.length>0&&g.path([...region,region[0]],teal,teal),
      (b||v>0)&&g.seg(0,6,6,0,blue), (b||v>1)&&g.seg(0,8,4,0,gold),
      b&&g.seg(0,v,v,0,rose,true),...region.map(([x,y])=>g.at(x,y,teal)),
      label(69,102,'乙工時'),label(357,237,'甲工時')),
      b?v>6?'交集為空':v===6?'只剩一段':'仍有可行方案':['非負時數','工時上限 6','再查耗材上限 8'][v],show);
  }
  if(id==='3-2.1'){
    const g=graph(-7,7,-6,11);
    return frame(b?'−x + 2y = k':'2x + y = k',g.area(
      g.plot(x=>b?x/2:-2*x,grey),g.plot(x=>b?(x+v)/2:v-2*x,gold),
      g.at(b?-v:v/2,0,blue),g.at(0,b?v/2:v,teal),
      label(69,74,'灰線 k = 0',grey)),
      '橫截距 '+fmt(b?-v:v/2)+'　縱截距 '+fmt(b?v/2:v),show);
  }
  if(id==='3-2.2'){
    const g=graph(-.6,5,-.6,5,true),p=b?v:2,k=b?4:v;
    return frame('成本 '+p+'x + y = '+k,g.area(
      g.path([[0,4],[4,0],[4,4],[0,4]],blue,blue),g.plot(x=>k-p*x,gold),
      g.at(0,4),g.at(4,0),g.at(4,4),label(75,92,'(0,4)'),label(354,92,'(4,4)'),label(354,227,'(4,0)')),
      k<4?'已離開可行域':k===4?p===1?'整條斜邊':'只在 (0,4) 接觸':'還能再降低成本',show);
  }
  if(id==='3-3.2'){
    const g=graph(-.8,9,-.8,9,true);
    return frame(b?'4 ≤ x + y ≤ '+v:'向右上仍可延伸',g.area(
      b?v>=4&&g.path([[0,4],[4,0],[v,0],[0,v],[0,4]],blue,blue):
        g.path([[0,4],[4,0],[10,0],[10,10],[0,10],[0,4]],blue,blue,0),
      g.seg(0,4,4,0,blue),g.seg(0,v,v,0,gold,true),
      !b&&label(276,104,'↗',blue,27)),
      b?v<4?'沒有可行方案':'最小值 4，最大值 '+v:v>=4?'此線可行　還能再往外':'低於下限',show);
  }
  const g=graph(-.6,6,-.6,6,true),x=v,y=b?Math.min(11-2*v,Math.floor((11-v)/2)):v;
  const ok=x+y*2<=11&&2*x+y<=11;
  return frame(b?'每欄保留最高可行點':'工時和材料各有 11 單位',g.area(
    g.path([[0,0],[5.5,0],[11/3,11/3],[0,5.5],[0,0]],blue,blue),
    ...seq(6).map(i=>series(6,j=>i*2+j<=11&&i+2*j<=11&&<circle cx={g.X(i)} cy={g.Y(j)} r="3.2" fill={blue}/>)),
    g.at(11/3,11/3,teal,true),b&&g.seg(x,0,x,y,gold,true),g.at(x,y,ok?gold:rose,true),
    label(66,105,'甲 '+x),label(66,138,'乙 '+y)),
    b?'利潤 '+(4*x+3*y)+' 百元':'工時餘 '+fmt(11-2*x-y)+'　材料餘 '+fmt(11-x-2*y),show);
}
