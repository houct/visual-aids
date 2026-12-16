import type { LabProps } from '../../chapter3/Lab';
import { ink, green, blue, orange, label, seq, portion, useStage, Stage, Scale } from '../Stage';
import './tickets.css';

const tickets=seq(6);
const selected=(mask:number)=>tickets.filter(i=>mask&(1<<i));
const sets=seq(64).map(selected);

// Subsets, not ordered draws. A double win occupies exactly one tile.
export default function Tickets(props:LabProps){
  const alt=!!props.variant;
  const state=useStage(props,alt?[2]:[0],[3],960);
  const {p,values:[value],move,ready}=state;
  const winners=selected(alt?3:value);
  const k=alt?value:2;
  const draws=sets.filter(set=>set.length===k);
  const matches=draws.map(set=>set.filter(i=>winners.includes(i)).length);
  const empty=matches.filter(n=>!n).length;
  const double=matches.filter(n=>n===2).length;
  const show=ready&&(!alt||props.answered);
  const description=show?'抽 '+k+' 張，共 '+draws.length+' 組。全空 '+empty+' 組，至少一獎 '+(draws.length-empty)+' 組，其中雙獎 '+double+' 組。':'每格是一組票，順序不同算同一組。';
  const flip=(i:number)=>{
    const next=value^(1<<i);
    move([next],selected(next).length===2);
  };
  const hint=alt?(props.answered?'改抽五張，還可能全部落空嗎？':'把抽取張數改成 3。只看沒中獎的組合，如何保證全部找齊？'):
    winners.length===2?'哪一格中了兩次？換兩張當獎票，看看全空的組數會不會變。':
    winners.length===1?'再選一張當獎票。留意已經中獎的格子。':winners.length===0?'任選兩張票當獎票。先翻一張，看哪些配對一起變色。':'現在有 '+winners.length+' 張獎票。再按一次可以翻回空票。';
  return <Stage state={state} height={302} description={description} hint={hint}
    caption={alt?'固定 1、2 號為獎票。每格列出一種抽法。':'每格是一對票。方格變綠表示至少中一張，雙獎另加星號。'}
    controls={alt?<Scale name="抽取張數" value={value} min={1} max={5} onChange={n=>move([n],n===3)}/>:
      <div className="ticket-tray" role="group" aria-label="翻面決定獎票">
        {tickets.map(i=><button key={i} className="ticket" type="button" aria-pressed={winners.includes(i)}
          aria-label={'第 '+(i+1)+' 張是獎票'} onClick={()=>flip(i)}>
          {i+1}<span>{winners.includes(i)?'獎':'空'}</span>
        </button>)}
      </div>}>
    {label(200,28,alt?'不放回抽 '+k+' 張':ready?'已翻出 '+winners.length+' 張獎票':'六張票，任取兩張',ink,19)}
    {draws.map((set,i)=>{
      const x=12+i%5*76,y=47+Math.floor(i/5)*47+(4-Math.ceil(draws.length/5))*20;
      const count=matches[i];
      const color=count===2?orange:count?green:blue;
      return <g key={set.join('')} opacity={props.active?portion(p,i*.024,i*.024+.45):.54}>
        <rect x={x} y={y} width="70" height="40" rx="7" stroke={count?green:'#b3c5df'} fill={count?'#d3f3e8':'white'}/>
        {label(x+35,y+26,set.map(index=>index+1).join(k===2?' · ':'')+(count===2&&!alt?' ★':''),color,17)}
      </g>;
    })}
    {ready&&label(200,251,show?'全空 '+empty+' 組　至少一獎 '+(draws.length-empty)+' 組':'哪些組合全都是空票？',green,19)}
    {ready&&label(200,283,show?'其中雙獎 '+double+' 組':'每個號碼只用一次',ink,16)}
  </Stage>;
}
