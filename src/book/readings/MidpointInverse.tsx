import type {Point} from './plane';
import {coords,numberText} from './plane';
import {Panel,clamp} from './PolyGraph';
import {useSaved} from './ReadingMemory';
import {Options,minus,times} from './VectorTools';
import {Grip,Labels,Line,Paper,Shape,Slider,area,blue,jade,kind,midNames,mids,names,rectangle,reflect,rust,tenth,type Quad} from './MidpointBoard';

const pins=mids(rectangle);
function recover(a:Point):Quad{
  const b=reflect(a,pins[0]),c=reflect(b,pins[1]),d=reflect(c,pins[2]);
  return [a,b,c,d];
}

export function Reconstruct(){
  const [stage,go]=useSaved('mp-stage',0);
  const [s,place]=useSaved('mp-s',pins[3]);
  const [other,change]=useSaved('mp-start',false);
  const q=recover(other?[4,1]:rectangle[0]);
  const midpoints=[...pins.slice(0,3),s];
  const end=reflect(q[3],s),delta=minus(end,q[0]);
  const closed=delta[0]===0&&delta[1]===0;
  const path=[...q,end].slice(0,stage+1);
  function move([x,y]:Point){place([clamp(Math.round(x),2,4),clamp(Math.round(y),4,5)])}
  const stepNames=['找 B','找 C','找 D','檢查能否回到 A'];
  return <Panel n={5} title="從 A 出發，繞一圈回得來嗎？" name="vr-lab mp-lab mp-recover"
    reset={()=>{go(0);change(false);place(pins[3])}}
    caption="每一步都從前一個頂點走到中點，再沿同方向走一樣遠。走完四步，試著移動 S，看看缺口如何改變。">
    <div className="vr-split">
      <div className="mp-stage">
        <Paper label={'從 A 依次對 P、Q、R、S 作點對稱。已完成 '+stage+' 步'}>
          <Shape points={midpoints} inner/>
          {stage===4&&closed&&<Shape points={q}/>}
          {path.slice(1).map((p,i)=><Line key={i} a={path[i]} b={p} color={i===stage-1?blue:jade} arrow/>)}
          {stage===4&&!closed&&<Line a={q[0]} b={end} color={rust} dash/>}
          {stage<4&&<circle cx={midpoints[stage][0]} cy={midpoints[stage][1]} r=".4" fill="none" stroke={blue} strokeWidth=".08"/>}
          <Labels marks={[...names(q.slice(0,stage+1)),...midNames(midpoints),
            ...(stage===4&&!closed?[{p:end,color:rust,name:'A′'}]:[])]}/>
          {stage===4&&<Grip p={s} name="S" step={1} move={move}/>}
        </Paper>
        <div className="mp-progress" aria-label="作圖步驟">
          {['A','B','C','D','A′'].map((label,i)=>
            <button key={i} aria-label={'第 '+i+' 步 '+label} aria-pressed={stage===i} onClick={()=>go(i)}>{label}</button>)}
        </div>
      </div>
      <div className="vr-stack">
        <div className="vr-note" aria-live="polite">
          {stage===0?<><b>選定 A {coords(q[0])}</b>P 是 AB 的中點。要從 A 走到 B，經過 P 後還要走多遠？</>:
            <><b>{stage===4?(closed?'接回 A，四邊閉合':'沒有接回 A'):'經過 '+'PQRS'[stage-1]+'，找到 '+'ABCD'[stage]}</b>
              <div className="mp-calculation">
                2 × {coords(midpoints[stage-1])} − {coords(path[stage-1])}<br/>
                = {coords(path[stage])}
              </div>
              {stage===4&&(closed?'最後一點 A′ 和 A 重合。換個起點，還能接回去嗎？':'從 A 到 A′ 差了 '+coords(delta)+'。試著換起點，或移動 S 把缺口補上。')}
            </>}
        </div>
        {stage<4?<button className="geo-primary" onClick={()=>go(stage+1)}>{stepNames[stage]}</button>:
          <div className="mp-sliders">
            <Slider label="S 橫坐標" min={2} max={4} step={1} value={s[0]} set={x=>move([x,s[1]])}/>
            <Slider label="S 縱坐標" min={4} max={5} step={1} value={s[1]} set={y=>move([s[0],y])}/>
          </div>}
        <div className="mp-actions">
          <button onClick={()=>change(!other)}>換起點 A</button>
          <button onClick={()=>{place(closed?[2,5]:pins[3]);go(4)}}>{closed?'移錯 S':'校正 S'}</button>
        </div>
        {stage>0&&<button className="ra-text-btn" onClick={()=>go(stage-1)}>退回上一步</button>}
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
  const vector=minus(a,before[0]);
  const moved=vector.some(v=>v!==0);
  function move([x,y]:Point){set([tenth(x,1,5),tenth(y,.5,3.5)])}
  return <Panel n={6} title="固定四個中點，拖曳 A" name="vr-lab mp-lab mp-originals"
    reset={()=>{set(starts[0]);keep(null);show(true)}}
    caption="拖曳橘圈 A，或使用兩支滑桿。淺橘區是這次可移動的範圍。四個中點不動，外框卻可能從凸形變成凹形。">
    <div className="vr-split">
      <div className="mp-stage">
        <Paper label={'固定四個中點，拖曳 A 改變外框。現在 A 在 '+coords(a)}>
          <rect x="1" y=".5" width="4" height="3" rx=".12" fill="#f7c393" fillOpacity=".4" stroke="#cc7532" strokeWidth=".045" strokeDasharray=".14 .13"/>
          {draft&&<Shape points={before} ghost/>}
          <Shape points={q}/>
          <Shape points={pins} inner/>
          {arrows&&moved&&q.map((p,i)=><Line key={i} a={before[i]} b={p} arrow color={i%2?blue:rust}/>)}
          <Labels marks={[...names(q),...midNames(pins)]}/>
          <Grip name="A" p={a} move={move}/>
        </Paper>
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
    <div className="mp-status" data-flat={flat} aria-live="polite">
      <b>{type}</b>
      {flat?'雖然接回起點，卻有一個角變成平角，不能算作本題的四邊形。':
       type==='凹四邊形'?'一個頂點凹進去了。四個中點仍然正確，綠框有一部分伸到外面。':
       draft&&!moved?'底稿已留下。移動 A，看看實線與虛線如何共用同一組中點。':'四個中點都在原位。把兩張圖疊在一起，比較各頂點的位移。'}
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
