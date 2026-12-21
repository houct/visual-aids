import { Check, Hand, Headphones, Lightbulb, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { Captions, Guide } from './useGuidedReading';
import './guideBar.css';

export function GuideBar({guide:g,captions,onSkipTask}:{guide:Guide;captions:Captions;onSkipTask?:()=>void}){
  const {step,paused,error,part}=g;
  if(!step)return null;
  const speaking=step.kind==='speech';
  const icon={speech:Headphones,task:Hand,think:Lightbulb,done:Check};
  const Icon=icon[step.kind];
  const caption=speaking?(captions==='full'?step.lines[part]:captions==='focus'?step.keyPoints?.[part]??step.label:null):step.instruction;
  const action=error?'重試':paused?'繼續聽':step.kind==='think'?'聽老師解釋':step.kind==='done'?'繼續自讀':'暫停';
  const status=error?'error':paused?'paused':g.returning?'returning':speaking?g.phase:'waiting';
  return <aside className="vn-dock" aria-label="伴讀控制" data-file={g.id} data-status={status} data-step={step.kind}>
    <div className="vn-message" role="status">
      <div className="vn-kicker"><Icon size={15} aria-hidden/>
        {error?'語音中斷':paused?'已暫停 · 自由探索':g.returning?'回到講解處':step.kind==='task'?'換你操作 · 完成後自動續講':step.kind==='think'?'想一想':
          step.kind==='done'?'導讀完成':(g.local?'只聽這段 · ':'')+(speaking&&captions==='focus'&&!step.keyPoints?'老師講解':step.label)}
      </div>
      {error?<span className="vn-caption">可重試或關閉伴讀</span>:
        (caption||speaking&&captions!=='off')&&<span className="vn-caption">{caption}</span>}
    </div>
    <div className="vn-buttons">
      {step.kind==='task'&&onSkipTask&&<button className="vn-main" type="button" onClick={onSkipTask}
        title="略過這次操作，繼續聽講解">繼續聽</button>}
      {speaking&&!error&&<button type="button" aria-label="重聽這句" title="重聽這句" onClick={g.replay}><RotateCcw size={17}/></button>}
      {step.kind!=='task'&&<button type="button" className="vn-main" aria-label={action} title={action}
        onClick={speaking?g.toggle:step.kind==='done'?g.stop:g.advance}>
        {action==='暫停'?<Pause size={16} fill="currentColor"/>:<>{step.kind==='done'?<Check size={16}/>:<Play size={15} fill="currentColor"/>}{action}</>}
      </button>}
      {step.kind!=='done'&&<button type="button" title="停止伴讀，回到自讀" aria-label="停止伴讀" onClick={g.stop}><X size={18}/></button>}
    </div>
    <div className="vn-meter" aria-hidden="true"><span ref={g.meter}/></div>
  </aside>;
}
