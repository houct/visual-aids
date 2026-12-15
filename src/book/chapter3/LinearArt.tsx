import { plane, ink, blue, teal, gold, rose, grey, view, label, fmt, type Panel, type Drawing } from './drawing';

const feasible = [[0,0],[4,0],[4,2],[1,5],[0,5]];
function side(which: Panel, v: number, ready: boolean) {
  const {grid, normal, pt, poly} = plane(218, 144, 33);
  if (which === 'transfer') return view(<>{grid()}
    {v === 1 && poly([[-8,-6],[0,-6],[0,6],[-8,6]])}
    {normal(1,0,0,teal,true)}{pt(-1,0,'(−1, 0)',teal,0,-15)}{pt(1,0,'(1, 0)',rose,0,-15)}
    <circle cx={218} cy={144} r="5" stroke={ink} strokeWidth="2" fill="#fffefb" /></>,
  v ? '左側成立，虛線上的點不取。' : '先換掉落在邊界上的原點。');
  if (which === 'example') return view(<>{grid()}
    {v === 1 && poly([[-6,-12],[6,6],[6,9],[-6,9]])}
    {normal(3,-2,6,blue,true)}{pt(0,-3,'(0, −3)',gold,-48,4)}
    {v === 1 && pt(0,-2,'第一個整數高度',teal,72,-4)}</>,
  v ? '向上走一格，已在解的區域內。' : '從 y 軸上的空隙開始數。');
  const main = which === 'main';
  const up = main || v !== 2, strict = !main && v === 3;
  const y = main ? v : 2, lhs = (up ? -2 : 2)*y;
  const ok = strict ? lhs < 2 : lhs <= 2;
  return view(<>{grid()}
    {ready && poly(up ? [[-8,-5],[8,3],[8,7],[-8,7]] : [[-8,5],[8,-3],[8,-7],[-8,-7]])}
    {normal(1,up ? -2 : 2,2,blue,strict)}
    {pt(0,y,main ? 'P' : '(0, 2)',ready ? ok ? teal : rose : ink,main ? 18 : 38,-9)}
    {ready && label(73,up ? 44 : 266,'符合',teal)}
    {label(340,266,up ? 'x − 2y' + (strict ? ' < 2' : ' ≤ 2') : 'x + 2y ≤ 2',blue)}
  </>, ready ? `左邊為 ${fmt(lhs)}　${ok ? '符合' : '不符合'}${lhs===2 ? '，點在邊界上' : ''}` : 'P 在 y 軸上。');
}

function region(which: Panel, v: number, ready: boolean) {
  const {grid,normal,pt,poly,line} = plane(88,256,35);
  if (which === 'example') return view(<>{grid()}{normal(1,1,5,blue)}{normal(2,1,8,gold)}
    {!!v && <>{poly([[0,0],[4,0],[3,2],[0,5]])}{pt(3,2,'(3, 2)',teal,37,-6)}
      {pt(4,0)}{pt(0,5)}</>}{label(325,48,'x + y = 5',blue)}{label(321,76,'2x + y = 8',gold)}</>,
    v ? '交點還在第一象限。' : '兩條斜邊何處相遇？');
  if (which === 'transfer') return view(<>{grid()}{normal(1,0,4,gold)}{normal(0,1,3,gold)}
    {poly([[4,3],[10,3],[10,8],[4,8]],gold,0.25)}{pt(4,3,'(4, 3)',gold,41,-11)}
    {!!v && <>{poly([[0,0],[6,0],[0,6]],blue,0.18)}{normal(1,1,6,blue)}</>}</>,
    v ? '兩塊區域中間仍有空隙。' : '兩個下限把點限制在右上方。');
  const layers = which === 'main' ? (ready ? 3 : 0) : v;
  if (which==='variant') {
    // Slide each full sheet over the preceding one. The shared polygon stays outlined.
    const shapes=['M0 0 H180 L0 -180Z','M0 0 H120 V-210 H0Z','M0 0 H210 V-150 H0Z'];
    const colors=[blue,gold,teal];
    const border=['M0 0 H180 L0 -180Z','M0 0 H120 V-60 L0 -180Z','M0 0 H120 V-60 L30 -150 H0Z'];
    return view(<>
      {[0,1,2].map((i)=><g key={i} className="c3-piece" style={{
        transform: i<layers?'translate(53px,253px)': 'translate(310px,'+(i*77+89)+'px) scale(.26)',
      }}>
        <rect x="-10" y="-220" width="230" height="230" stroke={colors[i]} strokeOpacity=".5" strokeWidth="1.5" fill={colors[i]} fillOpacity=".025" rx="5"/>
        <path d={shapes[i]} fill={colors[i]} fillOpacity=".21" stroke={colors[i]} strokeWidth="2"/>
      </g>)}
      <path d={border[layers-1]} fill="#06624a" fillOpacity=".18" stroke={ink} strokeWidth="3.4" transform="translate(53,253)"/>
      {['x + y ≤ 6','x ≤ 4','y ≤ 5'].map((t,i)=><g key={i}>
        {label(355,i*77+60,t,colors[i],16)}
        {i<layers && label(355,i*77+81,'已疊上',teal,13)}</g>)}
      {label(44,272,'O')}{label(236,275,'6')}{label(36,79,'6')}
      {label(100,224,'交集',ink,17)}
      {layers===3 && label(91,93,'(1, 5)',ink,14)}
    </>,['','第一張限制總量','再限制紅花至多 4 盆','共同區域由深色實線圍起'][layers]);
  }
  const zones = [[[0,0],[6,0],[0,6]],[[0,0],[4,0],[4,2],[0,6]],feasible];
  return view(<>{grid(1)}
    {layers>0 && poly(zones[layers-1],teal,0.23)}
    {normal(1,1,6,blue)}
    {layers>=2 && <>{poly([[4,0],[10,0],[10,8],[4,8]],gold,0.08)}{normal(1,0,4,gold)}</>}
    {layers>=3 && <>{poly([[0,5],[10,5],[10,8],[0,8]],rose,0.07)}{normal(0,1,5,rose)}</>}
    {layers>0 && zones[layers-1].map(([x,y],i,a)=><g key={i}>{line(x,y,...(a[(i+1)%a.length] as [number, number]),teal,false,3)}{pt(x,y,'',teal)}</g>)}
    {pt(4,5,'(4, 5)',rose,37,-9)}
    {which==='main' && ready && pt(v,6-v,'P',v>=1 && v<=4 ? teal : rose,17,-12)}
    {label(348,195,'x + y = 6',blue)}
  </>, ready ? `P(${fmt(v)}, ${fmt(6-v)})　${v>4?'紅花不足':v<1?'白花不足':'可行'}` : '每一軸代表一種花的數量。');
}

function sweep(which: Panel, v: number, ready: boolean) {
  const {grid,normal,pt,poly,line} = plane(90,257,35);
  if (which==='example') return view(<>{grid(1)}{poly([[0,0],[6,0],[0,3]])}{line(0,3,6,0)}
    {pt(6,0,'(6, 0)',blue,22,-15)}{pt(0,3,'(0, 3)',blue,0,-16)}{pt(0,0)}
    {!!v && normal(1,3,9,gold,true)}</>,v ? '最高分線通過 y 軸端點。' : '先找三個頂點。');
  if (which==='transfer') return view(<>{grid(1)}{poly([[0,0],[4,0],[0,4]])}
    {normal(1,1,4,rose,true)}{normal(1,1,v ? 3.8 : 3,gold)}
    {pt(v?3.8:3,0,'',gold)}{label(310,103,'x + y = 4（不取）',rose)}</>,v?'3.8 仍然能再往外推。':'3 不是上限。');
  const main = which === 'main', a = main ? 2 : v;
  const values = feasible.map(([x,y])=>a*x+y);
  const max=Math.max(...values), k=main ? v : max;
  const hot=(i:number)=>Math.abs(k-values[i])<1e-5;
  return view(<>{grid(1)}{poly(feasible)}
    {feasible.map(([x,y],i)=><g key={i}>{line(x,y,...(feasible[(i+1)%5] as [number,number]),teal)}
      {pt(x,y,'',teal)}</g>)}
    {normal(a,1,k,gold,true)}
    {ready && feasible.map(([x,y],i)=><g key={i}>
      {hot(i) && hot((i+1)%5) && line(x,y,...(feasible[(i+1)%5] as [number,number]),gold,false,6)}
      {hot(i) && pt(x,y,'('+x+', '+y+')',gold,32,-12)}
    </g>)}
    {label(334,41,`${a===0?'y':(a===1?'':fmt(a))+'x + y'} = ${fmt(k)}`,gold)}
  </>,main ? `得分 ${fmt(k)}　${!ready ? '' : k>max?'已經離開可行域':k===max?'最後接觸':'仍有可行點'}`
    : `最大值 ${fmt(max)}　${values.filter((_,i)=>hot(i)).length>1?'一整條邊':'一個頂點'}`);
}

function bakery(which: Panel, v: number, ready: boolean) {
  if(which==='main'){
    const x=Math.round(v), y=Math.min(7-2*x,Math.floor((7-x)/2));
    return view(<>
      {[['杏仁 A',x,blue],['可可 B',y,gold]].map(([name,n,c],row)=><g key={row}>
        {label(70,46+63*row,String(name),String(c))}
        {Array.from({length:3},(_,i)=><g key={i} transform={`translate(${137+67*i} ${17+63*row})`} opacity={i<Number(n)?1:0.18}>
          <rect width="52" height="44" rx="8" fill={String(c)} fillOpacity=".10" stroke={String(c)} strokeWidth="1.6"/>
          <path d="M13 22H39L35 36H17Z" fill={row?'#b47746':'#be8746'}/>
          <path d="M12 22Q9 13 19 13Q26 0 33 13Q43 13 40 22Z" fill={row?'#733e27':'#e5ac56'}/>
          <circle cx="26" cy="9" r="3" fill="#c63855"/>
        </g>)}
        {label(377,46+63*row,n+' 盒',String(c))}
      </g>)}
      {['麵粉','奶油'].map((name,j)=>{
        const a=(j?1:2)*x, b=(j?2:1)*y;
        return <g key={name}>{label(65,176+j*55,name)}
          {Array.from({length:7},(_,i)=><g key={i}><rect x={118+i*37} y={152+j*55} width="31" height="35" rx="5"
            fill={i<a?blue:i<a+b?gold:'#e8e4da'} />
            <text x={133+i*37} y={175+j*55} fill={i<a+b?'white':grey} fontSize="14" fontWeight="bold" textAnchor="middle">{i<a?'A':i<a+b?'B':'餘'}</text></g>)}
        </g>;
      })}
      {label(220,280,'A 每盒 30 元　·　B 每盒 20 元',ink)}
    </>,ready ? `利潤 ${30*x+20*y} 元　·　剩 ${7-2*x-y} 份粉、${7-x-2*y} 份油`:'每種材料各有 7 份。');
  }
  const ex=which==='example', final=which==='transfer', m=ex?5:7;
  const {grid,normal,poly,pt,line} = plane(105,254,54);
  const top=(x:number)=>Math.floor(Math.min(m-2*x,(m-x)/2));
  return view(<>{grid(1)}
    {poly([[0,0],[m/2,0],[m/3,m/3],[0,m/2]])}{normal(2,1,m,blue)}{normal(1,2,m,gold)}
    {final && !!v && normal(1,1,4,rose,true)}
    {Array.from({length:Math.floor(m/2)+1},(_,x)=><g key={x}>
      {which==='variant' && v===x && line(x,0,x,top(x),gold,false,6)}
      {Array.from({length:top(x)+1},(_,y)=><g key={y}>
        {pt(x,y,'', (final && v && x+y===4)||(ex && v && y===top(x)) || (which==='variant' && v===x && y===top(x))?rose:teal)}
      </g>)}
    </g>)}
    {label(341,62,'● 整盒訂單',teal)}
    {label(342,90,final?'每盒都賺 20 元':ex?'材料各 5 份':'材料各 7 份',ink,14)}
  </>,ex ? v?'每欄只留最高點比較。':'只數同時符合兩個限制的整數點。':final ? v?'同一條線上有三張訂單。':'先找可行的整數點。'
    : `A 做 ${v} 盒，B 至多 ${top(v)} 盒。利潤 ${30*v+20*top(v)} 元。`);
}

export function linearArt(id: string, panel: Panel, value: number, ready: boolean): Drawing {
  const draw = [side, region, sweep, bakery][Number(id)-1];
  return draw(panel,value,ready);
}
