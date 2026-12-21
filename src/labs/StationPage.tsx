import type {ReactNode} from 'react';
import {ArrowLeft, Flag, Hand, Lightbulb, Redo2, RotateCcw, Undo2} from 'lucide-react';
import type {VectorStation} from '../data/labs';
import './workspace/stations.css';

export type StationProps={station:VectorStation;back:string};
type Play='free'|'try'|'challenge';
export function StationModes({current,href}:{current:Play;href:(mode:Play)=>string}){
  return <nav aria-label="玩法" className="mc-modes">
    {(['free','try','challenge'] as const).map((mode,i)=>{
      const Icon=[Hand,Lightbulb,Flag][i];
      return <a key={mode} href={href(mode)} aria-current={mode===current?'page':undefined}>
        <Icon/>{['自由玩','試試看','挑戰'][i]}</a>;
    })}
  </nav>;
}
type Props=StationProps & {
  undo?:()=>void; redo?:()=>void; reset?:()=>void;
  board:ReactNode; controls:ReactNode; modes:ReactNode;
};

export default function StationPage({station,back,undo,redo,reset,board,controls,modes}:Props){
  return <main className="ml-page ml-station">
    <header className="ml-bar">
      <a href={back} aria-label="回實驗室"><ArrowLeft/><span>實驗室</span></a>
      <h1>{station.title}</h1>
      {modes}
      <div className="ml-tools">
        <button type="button" disabled={!undo} aria-label="復原" title="復原 (Ctrl + Z)" onClick={undo}><Undo2/></button>
        <button type="button" disabled={!redo} aria-label="重做" title="重做 (Ctrl + Shift + Z)" onClick={redo}><Redo2/></button>
        <button type="button" disabled={!reset} onClick={reset} title="回到起始條件" aria-label="重來"><RotateCcw/><span>重來</span></button>
      </div>
    </header>
    <section className="ml-desk" aria-label={station.title+'實驗圖'}>{board}</section>
    <section className="ml-controls" aria-label="實驗操作">{controls}</section>
  </main>;
}
