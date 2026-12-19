import {format, gridStep, screen, type Frame} from './view';

export function Grid({frame,grid,axes}:{frame:Frame;grid:boolean;axes:boolean}){
  const {size:[w,h],unit}=frame;
  const [x,y]=screen([0,0],frame);
  const step=gridStep(unit), interval=unit*step;
  const firstX=Math.ceil(-x/interval),firstY=Math.ceil(-y/interval);
  const axis='#8492a8';
  return <g pointerEvents="none" aria-hidden="true">
    {grid && <><defs>
      <pattern id="lab-square" width={interval} height={interval} x={x} y={y} patternUnits="userSpaceOnUse">
        <path d={'M0 '+interval+'V0H'+interval} stroke="#dfe5f0" strokeWidth="1.8" fill="none"/>
      </pattern>
    </defs><rect width={w} height={h} fill="url(#lab-square)"/></>}
    {axes && <>
      <path d={'M0 '+y+'H'+(w-12)+'M'+x+' '+h+'V12'} stroke={axis} strokeWidth="1.3"/>
      <path d={'M'+(w-8)+' '+y+'l-10 -4v8Z M'+x+' 8l-4 10h8Z'} fill={axis}/>
      <g textAnchor="middle" fill="#61728a" fontSize="12" className="vl-ticks">
        {Array.from({length:Math.ceil(w/interval)+1},(_,i)=>{
          const n=firstX+i, px=x+n*interval;
          if(!n || px>w-36 || px<12 || (Math.abs(n*step)>=1000 && n%2)) return null;
          return <g key={i}><path d={'M'+px+' '+y+'v4'} stroke={axis}/>
            <text x={px} y={Math.min(h-9,Math.max(16,y+18))}>{format(n*step)}</text></g>
        })}
        {Array.from({length:Math.ceil(h/interval)+1},(_,i)=>{
          const n=firstY+i, py=y+n*interval;
          if(!n || py<36 || py>h-10) return null;
          return <g key={i}><path d={'M'+x+' '+py+'h-4'} stroke={axis}/>
            <text x={Math.min(w-7,Math.max(37,x-9))} textAnchor="end" y={py+4}>{format(-n*step)}</text></g>
        })}
        <text x={x-11} y={y+17}>0</text>
        <g fontFamily="Georgia,serif" fontSize={17} fontStyle="italic">
          <text x={w-18} y={y-11}>x</text><text x={x+16} y="21">y</text>
        </g>
      </g>
    </>}
  </g>;
}
