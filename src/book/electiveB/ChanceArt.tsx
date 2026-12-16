import { blue,gold,grey,ink,teal,frame,box,center,series,seq,label,fmt,tile,line,dot } from '../electiveA/graphics';

// Add a trial by routing each old probability to failure and success.
function binomial(n:number,p:number){
  let row=[1];
  for(let j=1;j<=n;j++)row=seq(j+1).map(k=>(row[k]??0)*(1-p)+(row[k-1]??0)*p);
  return row;
}

function histogram(ps:number[],mark:(k:number)=>boolean,samples?:number[],mean?:number){
  const w=370/ps.length, x=(i:number)=>35+(i+.5)*w;
  const scale=143/Math.max(...ps,...samples??[]);
  return <>{line(28,224,412,224)}
    {series(ps.length,i=>{
      const h=scale*ps[i],c=mark(i)?gold:blue;
      return <>{box(x(i)-.34*w,224-h,.68*w,h,c,mark(i)?.66:.21,3)}
        {label(x(i),246,String(i),c,15)}
        {!samples&&label(x(i),212-h,fmt(ps[i]),c,14)}
        {samples&&dot(x(i),224-samples[i]*scale,teal,true)}</>;
    })}
    {mean!==undefined&&line(x(mean),68,x(mean),224,gold,2,true)}
  </>;
}
function simulate(n:number,p:number){
  // A fixed seed allows a fair comparison under a change of p.
  let seed=314159;
  const counts=seq(n+1).map(()=>0);
  for(let j=0;j<100;j++){
    let hits=0;
    for(let i=0;i<n;i++){
      seed=seed*16807%2147483647;
      if(seed/2147483647<p)hits++;
    }
    counts[hits]++;
  }
  return counts.map(c=>c/100);
}
export function drawChance(id:string,v:number,b:boolean,show:boolean){
  switch(id){
    case '1-1.1':
      return b?frame('每盒的機率',histogram([.25,.5,.25],i=>i===v),
        '正面 '+v+' 次　機率 '+[.25,.5,.25][v],show):
        frame('每張卡占四分之一',<>
          {series(3,i=><>{box(44+122*i,103,108,114,blue,.04,8)}
            {label(98+122*i,241,i+' 正',blue,16)}</>)}
          {series(4,i=>{const x=i<v?[98,220,220,342][i]:70+i*100,y=i<v?i===2?132:184:66;
            return <g style={{transform:'translate('+x+'px,'+y+'px)'}} className="motion-safe:transition-transform">
              {box(-39,-20,78,40,i<v?teal:grey,.12,6)}{label(0,6,['反反','正反','反正','正正'][i])}</g>;
          })}
        </>,'已分入 '+v+' 張',show);
    case '1-1.2':{
      const p=b?v:.5, pivot=b?p*10:v, x=60+32*pivot,tilt=(10*p-pivot)*3;
      return frame('兩端獎金　／　支點位置',<>
        <polygon points={x+',168 '+(x-19)+',198 '+(x+19)+',198'} fill={teal}/>
        <g transform={'rotate('+tilt+' '+x+' 168)'}>{line(44,168,396,168,ink,5)}
          {series(2,i=>{const k=i?p:1-p,X=60+320*i;
            return <>{box(X-23,164-76*k,46,76*k,i?gold:blue,.36,5)}
              {label(X,150-76*k,fmt(k*100)+'%')}</>;
          })}
        </g>
        {label(60,238,'0 元',blue)}{label(380,238,'10 元',gold)}
      </>,'支點 '+fmt(pivot)+(tilt?'　還不平衡':'　左右平衡'),show);
    }
    case '1-1.3':
      return frame(b?'距離變成正方形邊長':'以 5 元為中心',<>
        {line(45,201,395,201)}{line(220,52,220,222,grey,1,true)}
        {series(2,i=>{const x=220+(i?1:-1)*31*v,c=i?gold:blue;
          return <>{b&&box(Math.min(x,220),201-31*v,31*v,31*v,c,.21)}
            {line(x,201,220,201,c,4)}{dot(x,201,c)}{label(x,232,String(5+(i?1:-1)*v),c)}</>})}
        {label(220,232,'5')}
      </>,b?'每片面積 '+v*v:'離平均各 '+v+' 元',show);
    case '1-2.1':
      return frame('成功條件　點數 ≥ '+v,series(6,i=>{
        const k=i+1,x=55+i*66,c=k>=v?teal:grey;
        return <>{box(x-27,90,54,54,c,.09,9)}
          {series(k,j=>{const [u,y]=[[0,0],[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]][j+(k%2?0:1)];
            return <circle cx={x+u*16} cy={117+y*16} r="4.7" fill={c}/>;})}
          {label(x,196,b?(k>=v?'1':'0'):(k>=v?'成功':'失敗'),c,17)}</>;
      }),'成功機率 '+(7-v)+' / 6',show);
    case '1-2.2':
      return frame(v?'放回再抽':'不放回',<>
        {tile(90,139,'首抽紅',gold,115)}
        {line(155,139,215,139)}{label(184,120,'之後')}
        {box(226,92,170,96,blue,.04,10)}
        {series(v?3:2,i=><circle cx={v?260+51*i:277+68*i} cy="140" r="21"
          fill={i===1?'white':'#b91c1c'} stroke={grey} strokeWidth="2"/>)}
        {center(226,v?'袋內二紅一白':'袋內一紅一白')}
      </>,b?'雙紅機率  2/3 × '+(v?'2/3 = 4/9':'1/2 = 1/3'):'下一抽紅球機率 '+(v?'2/3':'1/2'),show);
    case '1-3.1':
      return b?frame('每根柱標出路徑數',histogram([1,4,6,4,1],i=>i===v),
        '成功 '+v+' 次　機率 '+[1,4,6,4,1][v]+' / 16',show):
        frame('四次試驗　兩格成功',series(v,i=>series(4,j=>{
          const success=['12','13','14','23','24','34'][i].includes(String(j+1)),x=44+202*(i%2)+40*j,y=63+64*Math.floor(i/2);
          return <>{box(x,y,32,40,success?blue:grey,success?.34:.03,6)}
            {label(x+16,y+26,success?'○':'–',success?blue:grey)}</>;
        })),'第 '+v+' 種排法',show);
    case '1-3.2':{
      const n=b?8:v,p=b?v:.5;
      return frame('藍柱理論　綠圈模擬 100 組',histogram(binomial(n,p),()=>false,simulate(n,p),n*p),
        '期望 '+fmt(n*p)+'　標準差約 '+fmt(Math.sqrt(n*p*(1-p))),show);
    }
    case '1-4.2':
      if(!b)return frame('猜題紀錄　／　事前門檻 5%',series(8,i=>{
        const x=55+i%4*110,y=89+110*Math.floor(i/4),c=i===4?gold:teal;
        return <>{box(x-40,y-33,80,67,i<v?c:grey,.09,9)}{label(x,y+7,i<v?i===4?'未中':'中':'？',i<v?c:grey,20)}</>;
      }),'已揭 '+v+' 題　命中 '+(v-(v>4?1:0))+' 題',show);
  }
  const row=binomial(8,.5).map(p=>256*p),sum=row.slice(v).reduce((a,c)=>a+c,0);
  return frame('256 種等可能結果　／　各柱為種數',histogram(row,i=>i>=v),
    id==='1-4.2'?'右尾約 '+fmt(sum*100/256)+'%　門檻 5%':'恰好 '+row[v]+' 種　至少 '+sum+' 種',show);
}
