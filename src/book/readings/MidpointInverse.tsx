import type {Point} from './plane';
import {coords,numberText} from './plane';
import {Panel,clamp} from './PolyGraph';
import {useSaved} from './ReadingMemory';
import {Options,minus,times,plus,lengthOf} from './VectorTools';
import {Grip,Labels,Line,Paper,Shape,Slider,area,blue,intersection,jade,kind,mid,midNames,mids,names,pins,rectangle,recover,reflect,rust,tenth} from './MidpointBoard';

const choices:Point[]=[[2,5],[4,4],[3,4],[3,3.5]];
const stepNames=['找 B','找 C','找 D','檢查能否回到 A'];
const snap=(v:number,min:number,max:number)=>clamp(Math.round(v*4)/4,min,max);

function Gap({a,s,copies}:{a:Point;s:Point;copies:number}){
  const u=mid(pins[0],pins[2]),v=mid(pins[1],s),uv=minus(v,u);
  const same=lengthOf(uv)===0;
  return <>
    <Line a={pins[0]} b={pins[2]} color={blue} dash/>
    <Line a={pins[1]} b={s} color={blue} dash/>
    {!same&&<Line a={u} b={v} arrow color={blue}/>}
    <g className="mp-uv">
      {same?<text transform="scale(1 -1)" x="7.3" y="-4.3">U = V</text>:
        [u,v].map(([x,y],i)=>{
          const sign=(uv[0]>=0?1:-1)*(i===0?-1:1);
          return <text key={i} transform="scale(1 -1)" x={x+sign*.59} y={-y-.25}>{i?'V':'U'}</text>;
        })}
      {(same?[u]:[u,v]).map(([x,y],i)=><circle key={i} cx={x} cy={y} r=".1" fill={blue}/>)}
    </g>
    {!same&&Array.from({length:copies},(_,i)=>
      <Line key={i} a={plus(a,times(uv,i))} b={plus(a,times(uv,i+1))} color={blue} arrow/>)}
  </>;
}

export function Reconstruct(){
  const [mode,view]=useSaved('mp-task',0);
  const [stage,go]=useSaved('mp-stage',0);
  const [guess,choose]=useSaved<Point|null>('mp-guess',null);
  const [a,start]=useSaved<Point>('mp-start',rectangle[0]);
  const [copies,stack]=useSaved('mp-copies',0);
  const drawing=mode===1,compare=mode===2;
  const known=drawing||compare||guess!==null;
  const s=guess??(compare?choices[0]:pins[3]);
  const q=recover(a),points=[...pins.slice(0,3),s];
  const end=reflect(q[3],s),delta=minus(end,a),closed=lengthOf(delta)<1e-8;
  const uv=minus(mid(pins[1],s),mid(pins[0],pins[2]));
  const last=drawing?stage:known?4:3;
  const radius=last===4?Math.min(1.1,lengthOf(minus(a,s))/2):1.1;
  const path=[...q,end].slice(0,last+1);
  const [hint,reveal]=useSaved('mp-gap-hint',false);
  function move([x,y]:Point){choose([snap(x,2,4),snap(y,3.5,5)])}
  function moveA([x,y]:Point){start([tenth(x,2,4),tenth(y,1,2.5)])}
  function reset(){view(0);go(0);choose(null);start(rectangle[0]);stack(0);reveal(false)}
  function switchMode(i:number){
    if(!guess&&i===2)choose(choices[0]);
    if(i===1)go(0);
    view(i);
  }
  const status=last<4?(drawing?'已走 '+last+' 步':'S 應該在哪裡？'):closed?'四邊閉合':'還有缺口';
  return <Panel n={5} title="少了 S，怎麼接回 A？" name="vr-lab mp-lab mp-recover mp-sticky"
    reset={reset} caption="P、Q、R 固定。拖曳橘圈 A 改變起點。選定 S 後，拖曳綠圈或用滑桿修正它的位置。">
    <Options label="復原任務" names={['找回 S','逐步作圖','比較缺口']} choice={mode} select={switchMode}/>
    <div className="vr-split">
      <div className="mp-stage mp-pin">
        <Paper label={'從 '+coords(a)+' 出發，'+status+(last===4?'，缺口 '+coords(delta):'')}>
          {known?<Shape points={points} inner/>:
            <polyline points={pins.slice(0,3).join(' ')} fill="none" stroke={jade} strokeWidth=".09"/>}
          {last===4&&closed&&<Shape points={q}/>}
          {path.slice(1).map((p,i)=><Line key={i} a={path[i]} b={p} color={i===last-1&&!compare?blue:jade} arrow/>)}
          {last===4&&!closed&&<Line a={a} b={end} color={rust} arrow dash/>}
          {compare&&<Gap a={a} s={s} copies={copies}/>}
          {drawing&&last<4&&<circle cx={points[last][0]} cy={points[last][1]} r=".4" fill="none" stroke={blue} strokeWidth=".08"/>}
          <Labels marks={[...names(q.slice(0,last+1)),...midNames(known?points:points.slice(0,3)),
            ...(last===4&&!closed?[{p:end,color:rust,name:'A′'}]:[])]}/>
          {last===4&&<Grip p={s} name="S" step={.25} move={move} color={jade} radius={radius}/>}
          <Grip p={a} name="A" move={moveA} radius={radius}/>
        </Paper>
        <div className="mp-live" data-warn={last===4&&!closed} role="status">
          <b>{status}</b><span>{last===4?'AA′ 位移 '+coords(delta):'A '+coords(a)}</span>
        </div>
      </div>
      <div className="vr-stack">
        {drawing?<div className="mp-progress" aria-label="作圖步驟">
          {['A','B','C','D','A′'].map((label,i)=>
            <button key={i} aria-label={'第 '+i+' 步 '+label} aria-pressed={stage===i} onClick={()=>go(i)}>{label}</button>)}
        </div>:compare?<div className="mp-ruler">
          <small>U 是 PR 的中點，V 是 QS 的中點。</small>
          <div className="mp-long"><b>A → A′</b><span>{coords(delta)}</span></div>
          <div><b>U → V</b><span>{coords(uv)}</span></div>
          {!closed&&<div className="mp-units" aria-label={'已拼上 '+copies+' 支 UV'}>
            <i/>{Array.from({length:copies},(_,i)=><i key={i}/>)}
          </div>}
        </div>:<div className="mp-choices">
          <b>{guess?'換個位置試試':'猜一猜，第四個中點是哪一個？'}</b>
          <Options label="猜測 S 的坐標" names={choices.map(coords)} choice={choices.findIndex(p=>guess&&p[0]===guess[0]&&p[1]===guess[1])}
            select={i=>choose(choices[i])}/>
        </div>}
        {drawing&&last<4&&<button className="geo-primary" onClick={()=>go(last+1)}>{stepNames[last]}</button>}
        {compare&&!closed&&<button className="geo-primary" onClick={()=>stack((copies+1)%5)}>
          {copies===4?'拆開再試一次':'拼上第 '+(copies+1)+' 支 UV'}</button>}
        <div className="vr-note" aria-live="polite">
          {drawing?<>{last===0?'從 A 走到 P，再走同樣遠，會到哪裡？':<>
            <b>{last===4?(closed?'回到 A 了':'A′ 和 A 分開了'):'經過 '+'PQRS'[last-1]+'，找到 '+'ABCD'[last]}</b>
            <div className="mp-calculation">2 × {coords(points[last-1])} − {coords(path[last-1])}<br/>= {coords(path[last])}</div>
          </>}</>:compare?(closed?'U 和 V 重合，兩支向量都為零。移錯 S 再比較，才能辨認倍數。':
            copies===4?'剛好四支，方向也一致！移動 S，看看這個關係會不會改變。':
            copies?'還差一段。試著把下一支接在箭頭尖端。':'從 A 開始，幾支藍色的 UV 才能接到 A′？橘色長箭頭代表整段缺口。'):
            !known?'已畫到 D。先選一個 S，再看最後一步會走到哪裡。':
            closed?'接回 A 了。換個起點，原圖還會閉合嗎？':'試著移動 A，缺口會變嗎？再移動 S，看看差別。'}
        </div>
        {last===4&&<div className="mp-sliders">
          <Slider label="S 橫坐標" min={2} max={4} step={.25} value={s[0]} set={x=>move([x,s[1]])}/>
          <Slider label="S 縱坐標" min={3.5} max={5} step={.25} value={s[1]} set={y=>move([s[0],y])}/>
        </div>}
        <div className="mp-actions">
          <button onClick={()=>start(a[0]===4?rectangle[0]:[4,1])}>換起點 A</button>
          {last===4&&(closed?<button onClick={()=>{choose(choices[0]);stack(0)}}>移錯 S</button>:
            <button aria-pressed={hint} onClick={()=>reveal(!hint)}>看提示</button>)}
          {drawing&&last>0&&<button onClick={()=>go(last-1)}>上一步</button>}
        </div>
        {last===4&&!closed&&hint&&<small>把 S 朝 A′ 指向 A 的方向移動，先試試缺口長度的一半。</small>}
      </div>
    </div>
  </Panel>;
}

const starts:Point[]=[rectangle[0],[4.5,2],[1.5,2.5]];
export function Originals(){
  const [a,set]=useSaved('mp-a',starts[0]);
  const [draft,keep]=useSaved<Point|null>('mp-draft',null);
  const [arrows,show]=useSaved('mp-displacements',true);
  const q=recover(a),before=recover(draft??rectangle[0]);
  const type=kind(q),flat=type==='三點共線';
  const {middle}=intersection(minus(a,rectangle[0]));
  const ac=middle===1||middle===3;
  const ends=ac?[0,2]:[1,3];
  const vector=minus(a,before[0]);
  const moved=vector.some(v=>v!==0);
  function move([x,y]:Point){set([tenth(x,1,5),tenth(y,.5,3.5)])}
  return <Panel n={6} title="固定四個中點，拖曳 A" name="vr-lab mp-lab mp-originals mp-sticky"
    reset={()=>{set(starts[0]);keep(null);show(true)}}
    caption="拖曳橘圈 A，或使用兩支滑桿。淺橘區是這次可移動的範圍。四個中點不動，外框卻可能從凸形變成凹形。">
    <div className="vr-split">
      <div className="mp-stage mp-pin">
        <Paper label={'固定四個中點，拖曳 A 改變外框。現在 A 在 '+coords(a)}>
          <rect x="1" y=".5" width="4" height="3" rx=".12" fill="#f7c393" fillOpacity=".4" stroke="#cc7532" strokeWidth=".045" strokeDasharray=".14 .13"/>
          {draft&&<Shape points={before} ghost/>}
          <Shape points={q}/>
          <Shape points={pins} inner/>
          {flat&&<Line a={q[ends[0]]} b={q[ends[1]]} color={rust} dash/>}
          {arrows&&moved&&q.map((p,i)=><Line key={i} a={before[i]} b={p} arrow color={i%2?blue:rust}/>)}
          <Labels marks={[...names(q).map((m,i)=>flat&&(ends.includes(i)||i===middle)?{...m,color:rust}:m),...midNames(pins)]}/>
          {flat&&<circle cx={q[middle][0]} cy={q[middle][1]} r=".32" stroke={rust} strokeWidth=".08" fill="none"/>}
          <Grip name="A" p={a} move={move}/>
        </Paper>
        <div className="mp-status mp-live" data-warn={flat} aria-live="polite">
          <b>{type}</b>
          <span>{flat?'ABCD'[middle]+' 落在 '+(ac?'AC':'BD')+' 上，成平角':type==='凹四邊形'?'有一個角凹進去':draft&&!moved?'底稿已留下':'四個中點都在原位'}</span>
        </div>
        <div className="mp-stats" aria-live="polite">
          <div>A 的位置<b>{coords(a)}</b></div>
          <div>外框面積<b>{flat?'—':numberText(area(q))}</b></div>
          <div>綠框面積<b>{area(pins)}</b></div>
        </div>
      </div>
      <div className="vr-stack">
        <Options label="選一張原圖" names={['長方形','向右移','斜著移']} choice={starts.findIndex(p=>p[0]===a[0]&&p[1]===a[1])}
          select={i=>set(starts[i])}/>
        <div className="mp-sliders">
          <Slider label="A 橫坐標" min={1} max={5} value={a[0]} set={x=>move([x,a[1]])}/>
          <Slider label="A 縱坐標" min={.5} max={3.5} value={a[1]} set={y=>move([a[0],y])}/>
        </div>
        <div className="mp-actions">
          <button className="geo-primary" disabled={flat} onClick={()=>keep(a)}>{draft?'更新底稿':'留下底稿'}</button>
          <button disabled={!draft} onClick={()=>keep(null)}>清除底稿</button>
        </div>
        <label><input type="checkbox" checked={arrows} onChange={e=>show(e.target.checked)}/>畫出四個頂點的位移</label>
      </div>
    </div>
    <div className="mp-delta" aria-live="polite">
      <b>{draft?'和虛線底稿相比':'和長方形相比'}</b>
      <span>A、C　{coords(vector)}</span>
      <span>B、D　{coords(times(vector,-1))}</span>
    </div>
    <details><summary>核對四個中點的坐標</summary>
      {q.map((p,i)=><div className="mp-audit" key={i}>
        <span>{'ABCD'[i]} {coords(p)}　{'BCDA'[i]} {coords(q[(i+1)%4])}</span>
        <b>{'PQRS'[i]} {coords(mids(q)[i])}</b>
      </div>)}
    </details>
  </Panel>;
}
