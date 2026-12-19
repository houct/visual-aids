import {useId, type PointerEvent} from 'react';
import {Tex} from '../components/MathFormula';
import {Zoom} from './LabTools';
import {Panel,clamp} from './PolyGraph';
import {Options,fmt,signed,minus,svgPoint} from './VectorTools';
import {useSaved} from './ReadingMemory';
import type {Point} from './plane';

const jade='#097567', rust='#bf512b', blue='#365d9e';
const parcel=(x:number):Point[]=>[[0,0],[6,0],[6,4],[x,1],[0,4]];
const px=(x:number)=>38+48*x,py=(y:number)=>224-48*y;
const coords=(list:Point[])=>list.map(([x,y])=>px(x)+','+py(y)).join(' ');
type ParcelProps={
  x:number; mode?:number; drag?:(x:number)=>void; last?:number;
  edge?:[number,number]; origin?:Point; area?:number;
};
function Parcel({x,mode=-1,drag,last,edge,origin=[0,0],area=0}:ParcelProps){
  const id=useId(),points=parcel(x);
  const [a,b,c,d,e]=points;
  const fill=area<0?rust:blue;
  const labelPos=[[0,21],[0,21],[0,-12],[0,-19],[0,-12]];
  const move=(ev:PointerEvent<SVGCircleElement>)=>drag?.(clamp(Math.round((svgPoint(ev)[0]-38)/12)/4,1,5));
  const acd=3-2*x;
  return <svg className="vr-drawing" viewBox="0 0 364 260" role="group" aria-label={'五邊形地界。D 在 ('+x+', 1)，每格一公尺'}>
    <defs>
      <pattern id={id+'h'} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path d="M0 0V7" stroke={rust} strokeWidth="2.8"/>
      </pattern>
    </defs>
    <rect width="364" height="260" rx="10" fill="#f4f8f3"/>
    <g stroke="#dce6df" fill="none">
      {Array.from({length:7},(_,i)=><path key={'x'+i} d={'M'+px(i)+' 8V251'}/>)}
      {Array.from({length:5},(_,i)=><path key={'y'+i} d={'M9 '+py(i)+'h346'}/>)}
    </g>
    {mode<4&&<polygon points={coords(points)} fill="#bee4d4" opacity=".85"/>}
    {mode>=4&&<>
      <polygon points={coords(mode===4?[a,b,c]:[a,b,c,d])} fill="#bee4d4" stroke={jade} strokeWidth="2"/>
      {mode===4&&<polygon points={coords([a,c,d])} fill={'url(#'+id+'h)'} stroke={rust} strokeWidth="1.6"/>}
      {mode===6&&<polygon points={coords([a,d,e])} fill="#f5dca7" stroke="#ae7227" strokeWidth="1.6"/>}
      <path d="M326 224L182 176L38 224" stroke={jade} fill="none" strokeWidth="1.5" strokeDasharray="5 4"/>
      <text x="263" y="147" fill={jade}>6</text><text x="182" y="213" fill={jade}>3</text>
      {mode===4&&<text x="212" y="139" fill={rust}>3</text>}
      {mode===6&&<text x="94" y="152" fill="#84551c">6</text>}
    </>}
    {mode===0&&<>
      <polygon points={coords([c,d,e])} fill="#f9debd" stroke={rust} strokeWidth="1.6" strokeDasharray="5 4"/>
      <path d={'M'+px(x)+' 32V176'} stroke={rust} strokeDasharray="4 3"/>
      <text x="195" y="82" fill={rust}>高 3</text>
      <text x="182" y="24" fill={jade}>6 m</text>
      <text x="305" y="136" fill={jade}>4 m</text>
    </>}
    {((mode>0&&mode<4)||drag)&&<>
      <polygon points={coords([a,d,e])} fill="#f5dca7"/>
      {mode!==3&&<polygon points={coords([a,c,d])} fill={acd<0?'url(#'+id+'h)':'#90b3e8'} stroke={acd<0?rust:blue} strokeWidth="1.5"/>}
      {mode>=2&&<path d={'M326 224L'+px(x)+' 176'} stroke={jade} strokeDasharray="5 3" strokeWidth="1.6"/>}
      {mode===3&&<path d="M38 224L182 176" stroke={jade} strokeDasharray="5 3" strokeWidth="1.6"/>}
      {!drag&&<>
        <text x="94" y="152" fill="#84551c">6</text>
        <text x="263" y="147" fill={jade}>{mode===1?'12':'6'}</text>
        {mode!==3&&<text x="212" y="139" fill={rust}>3</text>}
        {mode>=2&&<text x="182" y="213" fill={jade}>3</text>}
      </>}
    </>}
    {drag&&<>
      <path d="M86 176H278" stroke={blue} strokeDasharray="3 3" strokeWidth="1.7"/>
      <path d="M110 172V181" stroke={blue} strokeWidth="2"/>
      {last!==undefined&&last!==x&&<circle cx={px(last)} cy="176" r="7" fill="white" stroke={blue} opacity=".6" strokeDasharray="3 2"/>}
      <text x="110" y="201" fill={blue}>1.5</text>
      <text x="182" y="61" fill={acd<0?rust:blue}>ACD　{signed(acd)}</text>
    </>}
    {edge&&<polygon points={coords([origin,points[edge[0]],points[edge[1]]])} fill={fill} fillOpacity=".20" stroke={fill} strokeWidth="1.8" strokeDasharray="5 4"/>}
    <polygon points={coords(points)} fill="none" strokeDasharray={mode===4||mode===5?'4 4':undefined} stroke={jade} strokeWidth="2.5" strokeLinejoin="round"/>
    {edge&&(()=>{
      const [[u,v],[s,t]]=edge.map(i=>points[i]);
      return <g stroke={fill}>
        <line x1={px(u)} y1={py(v)} x2={px(s)} y2={py(t)} strokeWidth="4"/>
        <path transform={'translate('+px((u+s)/2)+' '+py((v+t)/2)+') rotate('+(Math.atan2(v-t,s-u)*180/Math.PI)+')'} d="M8 0L-6 -7V7Z" fill={fill}/>
      </g>;
    })()}
    {points.map(([u,v],i)=><g key={i}>
      <circle cx={px(u)} cy={py(v)} r={drag&&i===3?8:4} fill={drag&&i===3?blue:jade} stroke="#fff" strokeWidth="1.6"/>
      <text x={px(u)+labelPos[i][0]} y={py(v)+labelPos[i][1]} fill="#183d3e" className="vr-letter">{i===0&&edge&&origin[0]===0?'A = O':'ABCDE'[i]}</text>
    </g>)}
    {edge&&origin[0]!==0&&<g fill="#54356a">
      <circle cx={px(origin[0])} cy={py(origin[1])} r="4"/>
      <text x={px(origin[0])+14} y={py(origin[1])+4} className="vr-letter">O</text>
    </g>}
    {drag&&<circle cx={px(x)} cy="176" r="21" fill="transparent" className="vr-handle"
      onPointerDown={ev=>{ev.currentTarget.setPointerCapture(ev.pointerId);move(ev)}}
      onPointerMove={ev=>{if(ev.currentTarget.hasPointerCapture(ev.pointerId))move(ev)}}/>}
  </svg>;
}

export function Surveys(){
  const [mode,show]=useSaved('survey',-1);
  const [sign,choose]=useSaved('correction',0);
  return <Panel n={1} name="vr-lab vr-survey" title="你願意簽哪一張測量單？" reset={()=>{show(-1);choose(0)}}
    caption="每格邊長 1 公尺。選一張測量單看分割線，再拆開三角形 ABC 核對。">
    <div className="vr-split">
      <Parcel x={3} mode={mode}/>
      <div className="vr-stack">
        {['小綺　外框扣除','阿展　從 A 連線'].map((label,i)=><button key={i} className="vr-bill" aria-pressed={mode===i} onClick={()=>{show(i);choose(0)}}>
          {label}<span>{i===0?'6 × 4 − 6 × 3 ÷ 2 = 15':'12 + 3 + 6 = 21'}</span>
        </button>)}
        <button className="vr-action" onClick={()=>{show(2);choose(0)}} aria-pressed={mode===2}>拆開 ABC 核對</button>
      </div>
    </div>
    {mode>=2&&<Options names={['看 ABC','扣掉 ACD','加回 ADE']} choice={mode-4} label="逐步拼回菜園" select={i=>show(i+4)}/>}
    {mode>=4?<div className="vr-result" aria-live="polite">
      <b>{['①　6 × 4 ÷ 2 = 12','②　12 − 3 = 9','③　9 + 6 = 15'][mode-4]} m²</b>
      {['先看 ABC，斜線區還在裡面。沿 BD、AD 切開，可以得到哪三塊？','扣回整個 ACD。綠色的 ABD 和 BCD 都在地界內，還缺左邊的一塊。','補上整個黃色的 ADE，三塊恰好拼成菜園。再選「拆開 ABC 核對」可以重試。'][mode-4]}
    </div>:mode<=0?<div className="vr-note">{mode===0?'橘色空地的底長 6 公尺，高 3 公尺。再看另一張，空地裡有哪一部分被算進去了？':'先找出 C、D、E 圍成的空地。測量單上的每一個數字，對應到圖中的哪一塊？'}</div>:
      <>
        <div className="vr-note">{mode===1?'12 是整個 ABC 的面積，斜線區 ACD 已含在裡面。你會怎麼改中間那一項？':mode===2?'斜線區跨過菜園邊界，一部分蓋在黃色上。若要讓 ABC 只留下綠色的 ABD 和 BCD，該怎麼做？':'斜線從 ABC 扣回了。現在綠色的 ABD、BCD 加上完整的黃色 ADE，正好拼成菜園。'}</div>
        <Options label="改動 ACD 的面積項" names={['保留 +3','刪去這項','改為 −3']} choice={sign} select={i=>{choose(i);show(i===2?3:2)}}/>
        <div className="vr-result" aria-live="polite"><b>{['12 + 3 + 6 = 21','12 + 6 = 18','12 − 3 + 6 = 15'][sign]}</b>
          {['斜線區在 12 裡算了一次，又被單獨加了一次。','還多 3。原來的 12 裡，仍然有一份 ACD。','把 +3 改成 −3，總數恰好少了 6。點「保留 +3」可再看原來的斜線區。'][sign]}</div>
      </>}
  </Panel>;
}

function AreaGraph({x,value}:{x:number;value:number}){
  const X=(t:number)=>36+(t-1)*69,Y=(s:number)=>146-(s-15)*8;
  return <div className="vr-chart">
    <div><b>兩種算法隨 x 的變化</b><span className="vr-backward">全取正　{value}</span><span className="vr-forward">帶符號　15</span></div>
    <svg viewBox="0 0 348 184" role="img" aria-label={'全取正的面積在 x 等於 1.5 之後開始增加，目前是 '+value+'。帶符號相加恆為 15。'}>
      {[15,18,21,24,27,29].map(t=><g key={t}>
        <path d={'M36 '+Y(t)+'H312'} stroke={t===24?'#b68555':'#dfe7e1'} strokeDasharray={t===24?'4 3':''}/>
        <text x="27" y={Y(t)+4} textAnchor="end">{t}</text>
      </g>)}
      <text x="8" y="16">m²</text><text x="325" y="150" fontStyle="italic">x</text>
      <text x="45" y={Y(24)-5} fill="#95612a">外框 24</text>
      {[1,1.5,2,3,4,5].map(t=><g key={t}>
        <text x={X(t)} y="167" textAnchor="middle">{t}</text>
        <path d={'M'+X(t)+' 28V148'} stroke="#dfe7e1" strokeDasharray="3 3"/>
      </g>)}
      <path d="M36 146H312" stroke={jade} strokeWidth="3"/>
      <path d={'M36 146H'+X(1.5)+'L312 34'} fill="none" stroke={rust} strokeWidth="2.8" strokeDasharray="6 3"/>
      <path d={'M'+X(x)+' 27V148'} stroke={blue} strokeDasharray="3 2"/>
      <circle cx={X(x)} cy={146} r="5.5" stroke="white" fill={jade}/>
      <circle cx={X(x)} cy={Y(value)} r="3.4" stroke="#fff" fill={rust}/>
      <text x={X(x)} y="19" textAnchor="middle" fill={blue}>x = {x}</text>
    </svg>
  </div>;
}

export function MovingD(){
  const [{x,last},set]=useSaved('notch',{x:3,last:3});
  const [chart,toggle]=useSaved('area-graph',false);
  const move=(value:number)=>{if(value!==x)set({x:value,last:x})};
  const a=3-2*x,absolute=12+Math.abs(a)+2*x;
  return <Panel n={2} title="滑動凹口，追蹤那一個負號" name="vr-lab vr-notch" reset={()=>{set({x:3,last:3});toggle(false)}}
    caption="拖動藍點或用滑桿。虛圈留下前一次的位置，藍色刻度是 D 與 AC 相遇的地方。">
    <div className="vr-split">
      <Parcel x={x} drag={move} last={last}/>
      <div className="vr-stack">
        <div className="vr-total"><span>每一塊都取正值</span><b>{absolute} m²</b>12 + {Math.abs(a)} + {2*x}</div>
        <div className="vr-total vr-ok"><span>先帶符號相加</span><b>15 m²</b>12 {a<0?'−':'+'} {Math.abs(a)} + {2*x}</div>
      </div>
    </div>
    <label className="vr-choice"><input type="checkbox" checked={chart} onChange={e=>toggle(e.target.checked)}/>比較兩條面積曲線</label>
    {chart&&<AreaGraph x={x} value={absolute}/>}
    <label className="geo-slide">D 的橫坐標<input type="range" min="1" max="5" step="0.25" value={x} onChange={ev=>move(+ev.target.value)}/><output>{x}</output></label>
    <Options names={['x = 1','穿過 AC','x = 3','x = 5']} label="凹口位置" choice={[1,1.5,3,5].indexOf(x)} select={i=>move([1,1.5,3,5][i])}/>
    <div className="vr-note" aria-live="polite">{a>0?'D 在 AC 上方。地界仍有凹角，三塊卻正好拼成整塊地。':a===0?'A、D、C 排成一直線。三角形 ACD 壓成一條線，面積正好變成 0。':
      absolute>24?'各塊全加竟比外框的 24 還大！多算了兩份斜線區，共 '+(absolute-15)+' 平方公尺。':'D 在 AC 下方。每塊都取正值就會多算兩份 ACD，兩張測量單相差 '+(absolute-15)+' 平方公尺。'}</div>
    <details><summary>看三塊面積怎麼隨 x 改變</summary>
      <div className="vr-backward"><Tex display math="12+|3-2x|+2x"/></div>
      <div className="vr-forward"><Tex display math="12+(3-2x)+2x=15"/></div>
      <p>當 <Tex math="x\le 1.5"/> 時，兩式相同。超過 1.5 後，第一式變成 <Tex math="9+4x"/>，每向右移 1 公尺，錯算的面積就增加 4 平方公尺。</p>
      D 向右移 1 公尺，ADE 增加 2 平方公尺，ACD 的有向面積恰好減少 2 平方公尺。下一段會推出中間這一項。
    </details>
  </Panel>;
}

const origins:Point[]=[[0,0],[1,1],[3,3]];
const factor=(x:number)=>x<0?'('+fmt(x)+')':fmt(x);
export function Laces(){
  const [start,rotate]=useSaved('start',0);
  const [dir,reverse]=useSaved('orientation',1);
  const [ref,place]=useSaved('reference',0);
  // Identify an edge by its start in the original counterclockwise cycle.
  const [side,track]=useSaved('side',2);
  const [practice,hide]=useSaved('mask',false);
  const [shown,show]=useSaved('reveal-edge',false);
  const [{x:notch}]=useSaved('notch',{x:3,last:3});
  const [x,useX]=useSaved('table-x',3);
  const origin=origins[ref],pts=parcel(x).map(p=>minus(p,origin));
  const order=Array.from({length:6},(_,i)=>(start+dir*i+5)%5);
  const rows=order.slice(0,5).map((i,k)=>{
    const j=order[k+1], [x,y]=pts[i],[u,v]=pts[j];
    return {i,j,x,y,u,v,p:x*v,q:y*u,label:'ABCDE'[i]+' → '+'ABCDE'[j]};
  });
  const selected=rows.findIndex(row=>(dir===1?row.i:row.j)===side);
  const highlight=(k:number)=>{track(dir===1?rows[k].i:rows[k].j);show(false)};
  const {i,j,x:sx,y,u,v,p,q,label}=rows[selected];
  const visible=!practice||shown;
  const forward=rows.reduce((s,r)=>s+r.p,0),back=rows.reduce((s,r)=>s+r.q,0);
  const total=(forward-back)/2;
  return <Panel n={3} title="把每條邊穿成鞋帶" name="vr-lab vr-laces"
    reset={()=>{rotate(0);reverse(1);place(0);track(2);useX(3);hide(false);show(false)}}
    caption="選邊看箭頭。按鈕標出 O 相對於 A 的位置，表內坐標從 O 量起，末列重寫起點。">
    <div className="vr-table-tools">
      <label><input type="checkbox" checked={practice} onChange={e=>{hide(e.target.checked);show(false)}}/>隱藏答案</label>
      <span>D = ({x}, 1)</span>
      {notch!==x&&<button onClick={()=>{useX(notch);show(false)}}>沿用圖 2 的 x = {notch}</button>}
      {x!==3&&<button onClick={()=>{useX(3);show(false)}}>回到原例</button>}
    </div>
    <div className="vr-split">
      <div className="vr-pin">
        <Parcel x={x} edge={[i,j]} origin={origin} area={p-q}/>
        <div className="vr-note vr-focus" aria-live="polite">
          <b>{label}　{visible?'有向面積 '+signed((p-q)/2):'兩倍有向面積是多少？'}</b>
          <span className="vr-forward">{factor(sx)} × {factor(v)}</span> − <span className="vr-backward">{factor(y)} × {factor(u)}</span> = {visible?fmt(p-q):'？'}
          {visible?<small>{p===q?'O 和兩端點共線或重合':p>q?'逆時針，取正號':'順時針，取負號'}　再除以 2</small>:
            <button className="geo-primary" onClick={()=>show(true)}>核對這條邊</button>}
        </div>
      </div>
      <div className="vr-table" aria-label="相鄰兩列交叉相乘">
        <div className="vr-pair"><b>點</b><b>x</b><b>y</b><b>兩倍有向面積</b></div>
        {order.map((idx,k)=><div key={k} className={'vr-pair'+(k===selected||k===selected+1?' vr-pick':'')}>
          <b>{'ABCDE'[idx]}</b><span>{fmt(pts[idx][0])}</span><span>{fmt(pts[idx][1])}</span>
          {k<5&&<>
            <svg viewBox="0 0 52 32" aria-hidden="true" preserveAspectRatio="none">
              <path d="M2 2L50 30m-10 0h10l-4-9" className="vr-forward"/>
              <path d="M50 2L2 30m10 0H2l4-9" className="vr-backward"/>
            </svg>
            <button aria-pressed={k===selected} onClick={()=>highlight(k)} aria-label={rows[k].label}>
              {rows[k].label} <b>{!practice||(shown&&k===selected)?signed(rows[k].p-rows[k].q):'？'}</b>
            </button>
          </>}
        </div>)}
      </div>
    </div>
    {!practice&&<div className="vr-tally" aria-live="polite">
      <div><span className="vr-forward">↘ {fmt(forward)}</span>　<span className="vr-backward">↙ {fmt(back)}</span>
        <b>({fmt(forward)} − {factor(back)}) ÷ 2</b></div>
      <div>有向面積<b>{signed(total)}</b></div><div>土地面積<b>{Math.abs(total)} m²</b></div>
    </div>}
    <div className="geo-actions">
      <button onClick={()=>highlight((selected+1)%5)}>下一條邊</button>
      <button onClick={()=>{reverse(-dir);show(false)}}>反向走</button>
      <button onClick={()=>rotate((start+1)%5)}>改從 {'ABCDE'[(start+1)%5]} 出發</button>
    </div>
    <Options names={['原點在 A','移到 (1, 1)','移到 (3, 3)']} label="移動參考點 O" choice={ref} select={i=>{place(i);show(false)}}/>
  </Panel>;
}

// Pair internal directed edges before combining the three triangle boundaries.
export function CancelEdges(){
  const [step,go]=useSaved('cancel',0);
  const pts=parcel(3);
  const walks=['ABDA','BCDB','ADEA'];
  const side=(name:string)=>['DB','BD'].includes(name)?1:['AD','DA'].includes(name)?2:0;
  const point=(letter:string)=>pts['ABCDE'.indexOf(letter)];
  return <figure id="reading-figure-3b" className="ra-panel geo-lab vr-lab vr-cancel" tabIndex={-1}>
    <div className="geo-head"><b>內邊走兩次，外邊走幾次？</b><div className="geo-tools"><Zoom/></div></div>
    <Options choice={step} names={['走三圈','消去 BD','再消去 AD']} label="消去內邊" select={go}/>
    <div className="vr-split">
      <svg className="vr-drawing" viewBox="0 0 364 260" role="img" aria-label={['兩條內邊各有一對反向箭頭','只剩 AD 的一對箭頭','沿五條外邊逆時針走一圈'][step]}>
        <rect width="364" height="260" rx="10" fill="#f4f8f3"/>
        {walks.map((w,i)=><polygon key={w} points={coords([...w].map(point))} fill={i===2&&step<2?'#d5e6fb':i===1&&step<1?'#f7ddc9':'#d3ebe1'}/>)}
        {walks.map(w=>[0,1,2].map(k=>{
          const name=w.slice(k,k+2),pair=side(name),[x,y]=point(name[0]),[u,v]=point(name[1]);
          const color=[jade,rust,blue][pair],length=48*Math.hypot(u-x,v-y);
          return <g key={name} opacity={pair&&step>=pair?0:1} transform={'translate('+px(x)+' '+py(y)+') rotate('+Math.atan2(y-v,u-x)*180/Math.PI+')'}>
            <g transform={pair?'translate(0 -5)':''}>
              <line x1={pair?9:0} x2={pair?length-9:length} stroke={color} strokeWidth="2.4"/>
              <path transform={'translate('+length/2+' 0)'} d="M8 0L-6 -5V5Z" fill={color}/>
            </g>
          </g>;
        }))}
        {pts.map(([x,y],i)=><g key={i}>
          <circle cx={px(x)} cy={py(y)} r="4" fill={jade}/>
          <text x={px(x)} y={py(y)+(i<2?21:-13)} className="vr-letter" fill="#174843">{'ABCDE'[i]}</text>
        </g>)}
      </svg>
      <div className="vr-directions">
        {walks.map(w=><div key={w}>
          <b>△{w.slice(0,3)}</b>
          <div>{[0,1,2].map(k=>{
            const name=w.slice(k,k+2),pair=side(name);
            return <span key={name} data-pair={pair} className={pair&&step>=pair?'vr-strike':''}>{name[0]} → {name[1]}</span>;
          })}</div>
        </div>)}
      </div>
    </div>
    <div className="vr-note" aria-live="polite">
      <b>{['9 項　找出兩對方向相反的箭頭','9 − 2 = 7 項　B → D 和 D → B 相消','7 − 2 = 5 項　只剩 A → B → C → D → E → A'][step]}</b>
      {['三塊都逆時針繞行。夾在兩塊之間的 BD 和 AD，各自被走了幾次？','在橘色的兩項裡，交換端點就會變號。再找找看藍色的那一對。','沿著留下的五支綠箭頭走，恰好走完一圈地界。'][step]}
    </div>
    <figcaption>圖 3 的證明　同一條內邊在相鄰兩個三角形中方向相反。試著逐對消去。</figcaption>
  </figure>;
}

export function BowTie(){
  const [cross,show]=useSaved('bowtie',1);
  return <Panel n={4} name="vr-lab vr-bowtie" title="四個角，兩種走法"
    caption="兩條路走過相同的四個點。箭頭指向行走方向，兩瓣交於 (2, 2)。">
    <div className="vr-split">
      <svg className="vr-drawing" viewBox="0 0 300 234" role="img" aria-label={cross?'蝴蝶結，上瓣逆時針，下瓣順時針':'正方形，逆時針繞行'}>
        <path d={cross?'M60 207L240 27H60L240 207Z':'M60 207H240V27H60Z'} stroke={jade} fill="#cce9df" strokeWidth="2.4"/>
        {cross===1&&<path d="M150 117L240 207H60Z" fill="#f5ceb7" stroke={rust} strokeWidth="2.4"/>}
        {[[60,207],[240,207],[240,27],[60,27]].map(([x,y],i)=><g key={i}>
          <circle cx={x} cy={y} r="4" fill="#183d3e"/>
          <text x={x} y={y+(y>100?20:-12)}>{['(0, 0)','(4, 0)','(4, 4)','(0, 4)'][i]}</text>
        </g>)}
        <path d="M158 20L144 27L158 34Z" fill={jade}/>
        <path d={cross?'M158 200L144 207L158 214Z':'M144 200L158 207L144 214Z'} fill={cross?rust:jade}/>
        <text x="150" y={cross?69:122} fill={jade}>{cross?'+4':'+16'}</text>
        {cross===1&&<text x="150" y="176" fill={rust}>−4</text>}
      </svg>
      <div className="vr-stack">
        <Options names={['繞外框','走蝴蝶結']} label="連線順序" choice={cross} select={show}/>
        <div className="vr-total vr-ok" aria-live="polite"><span>有向面積</span><b>{cross?'4 − 4 = 0':'16'}</b>
          {cross?'兩瓣合計覆蓋 8 平方單位。':'外框內共有 16 平方單位。'}</div>
      </div>
    </div>
  </Panel>;
}
