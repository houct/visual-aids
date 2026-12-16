import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from '../foundations/visuals';
import type { Illustration } from '../foundations/guidedChapter';
import { plane } from './GrowthArt';

const album:Illustration=(v,alt,show)=>{
  const initial=alt?v:100,n=alt?1:v;
  const a=(i:number)=>initial+i*10,b=(i:number)=>initial*1.1**i;
  const row=(y:number,title:string,f:(i:number)=>number,c:string)=><>
    {label(57,y,title,c,16)}
    {seq(alt?2:7).map(i=>{
      const x=alt?177+i*135:110+i*48;
      return <g key={i}>{i===n&&box(x-(alt?52:23),y-26,alt?104:46,42,c,.08,7)}
        {label(x,y,i<=n?fmt(f(i)):'·',c,alt?19:14)}</g>;
    })}
  </>;
  return stage('相簿張數　／　每月更新',<>
    {row(81,'月數',i=>i,grey)}
    {row(144,'甲',a,blue)}{row(207,'乙',b,teal)}
  </>,`新增　甲 ${fmt(a(n)-initial)} 張　乙 ${fmt(b(n)-initial)} 張`,
    Math.abs(b(n)-a(n))<1e-8?'兩個相簿的張數相同。':`第 ${n} 個月，乙比甲${b(n)>a(n)?'多':'少'} ${fmt(Math.abs(b(n)-a(n)))} 張。`,show);
};
const decay:Illustration=(v,alt,show)=>{
  const g=plane(0,8,0,80),f=(n:number)=>80*.5**(n/2);
  return stage(alt?'每年保留當年初的 '+v+'%':'亮度與時間（分）',alt?
    seq(3).map(i=>{
      const n=100*(v/100)**i,h=80+66*i;
      return <g key={i}>{label(64,h+6,i?'第 '+i+' 年':'原值',ink,16)}
        {box(112,h-12,240,24,grey,.05,3)}{box(112,h-12,n*2.4,24,teal,.23,3)}
        {label(390,h+6,fmt(n)+'%',teal,16)}</g>;
    }):<>
      {g.axes([0,2,4,6,8],[0,20,40,60,80])}
      {g.curve(f,teal,0,v)}
      {seq(1+Math.floor(v/2)).map(i=><g key={i}>{dot(g.x(2*i),g.y(f(2*i)),blue,true)}</g>)}
      {g.mark(v,f(v))}
    </>,alt?'兩年後保留 '+fmt(v*v/100)+'%':`${v} 分鐘後，亮度約 ${fmt(f(v))}`,
    alt?'每次折去的比例相同。':'每過兩分鐘就減半。',show);
};
const replace:Illustration=(v,alt,show)=>{
  const limit=alt?v:8,f=(t:number)=>64/2**t;
  const g=plane(0,6,0,64),first=seq(7).find(i=>f(i)<limit)!;
  return stage('剩餘時數與完成輪數',<>
    {g.axes(seq(7),[0,8,16,32,48,64])}
    {line(g.x(0),g.y(limit),g.x(6),g.y(limit),gold,2.5,true)}
    {seq(alt?7:v+1).map(i=><g key={i}>{dot(g.x(i),g.y(f(i)),i===(alt?first:v)?gold:blue)}</g>)}
  </>,alt?`首次低於 ${limit} 小時　／　第 ${first} 輪`:`第 ${v} 輪　剩 ${f(v)} 小時`,
    alt?'橙點是首次低於門檻的一輪。':f(v)===limit?'等於門檻，暫不更換。':f(v)<limit?'已低於門檻。':'仍高於門檻。',show);
};

// The top and bottom scales share screen space, but one encodes distance and the other a ratio.
const ruler=(y:number,ticks:string[],title:string,n:number,c:string)=>{
  const x=(p:number)=>50+340*p;
  return <>
    {center(y-29,title,c,16)}{line(50,y,390,y,c,2)}
    {ticks.map((s,i)=>{
      const u=x(i/(ticks.length-1));
      return <g key={i}>{line(u,y,u,y+8,c,2)}{label(u,y+29,s,grey,14)}</g>;
    })}
    {dot(x(n),y,gold)}
  </>;
};
const scale:Illustration=(v,alt,show)=>{
  const n=10**v;
  return stage(alt?'向右走兩格':'一般刻度與對數刻度',alt?<>
    {ruler(150,['0.01','0.1','1','10','100','1000','10000'],'起點與終點', (v+2)/6,teal)}
    {line(50+340*(v+2)/6,150,50+340*(v+4)/6,150,gold,5)}
    {dot(50+340*(v+4)/6,150,blue)}
  </>:<>
    {ruler(96,['0','250','500','750','1000'],'每格增加 250',n/1000,blue)}
    {ruler(205,['1','10','100','1000'],'每格乘 10',v/3,teal)}
  </>,alt?`${fmt(n)} → ${fmt(n*100)}`:'兩把尺都指向 '+n,
    alt?'橙點往右移到藍點。':'觀察原數在尺上的位置。',show);
};
const sound:Illustration=(v,alt,show)=>{
  const d=alt?v-60:v;
  const low=alt?-30:-20;
  return stage('聲強級差與聲強比',<>
    {ruler(102,seq(6).map(i=>fmt(low+i*10)),'聲強級差（分貝）',(d-low)/50,blue)}
    {ruler(206,seq(6).map(i=>String(10**((low+i*10)/10))),'第二次 ÷ 第一次',(d-low)/50,teal)}
  </>,`相差 ${fmt(d)} 分貝　／　約 ${Number((10**(d/10)).toPrecision(4))} 倍`,
    alt?'以第一次 60 分貝為基準。':'聲強比為 1 時，分貝差是 0。',show);
};
const compare:Illustration=(v,alt,show)=>{
  const values=alt?[v,100,1000]:[10,100,v];
  return stage('每日瀏覽次數',<>
    {[false,true].map((log,j)=>{
      const x=(i:number)=>58+214*j+i*70;
      const y=(n:number)=>225-142*(log?Math.log10(n)/3:n/1000);
      return <g key={j}>
        {label(x(1),59,log?'對數刻度':'一般刻度',ink,16)}
        {(log?[1,10,100,1000]:[0,500,1000]).map(n=><g key={n}>
          {label(x(0)-11,y(n)+5,String(n),grey,13,'end')}{line(x(0),y(n),x(2),y(n),grey,1,true)}
        </g>)}
        {values.map((n,i)=>{
          const known=show||i<2,valid=!log||n>0;
          return <g key={i}>
            {label(x(i),247,'第 '+(i+1)+' 天',grey,13)}
            {known&&valid&&i>0&&(!log||values[i-1]>0)&&line(x(i-1),y(values[i-1]),x(i),y(n),j?teal:blue,3)}
            {!known?label(x(i),159,'？',gold,19):valid?dot(x(i),y(n),gold):label(x(i)+31,204,'0 無位置',gold,14)}
          </g>;
        })}
      </g>;
    })}
  </>,values.join('　→　'),values[0]===0?'保留零值註記，右圖從第二天起畫。':'同一份資料，換一種刻度。',show);
};
export const modelArt={
  'ⅢB·2-1.1':album,'ⅢB·2-1.2':decay,'ⅢB·2-1.3':replace,
  'ⅢB·2-2.1':scale,'ⅢB·2-2.2':sound,'ⅢB·2-2.3':compare,
};
