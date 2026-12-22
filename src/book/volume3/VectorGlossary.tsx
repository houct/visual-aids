import type { GlossaryEntry } from '../../data/glossary';

// The first mention precedes the coordinate rule. Use a diagram instead
// of the general subtraction formula, and put Pythagoras inside its sketch.
export function vectorDefinition(entry:GlossaryEntry){
  return ['向量','畢氏定理'].includes(entry.id)?{...entry,tex:undefined}:entry;
}

function Shaft({x,y,dx,dy}:{x:number;y:number;dx:number;dy:number}){
  const length=Math.hypot(dx,dy);
  return <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`}>
    <path d={'M0 0H'+(length-8)} stroke="white" strokeWidth="3" strokeLinecap="round"/>
    <circle r="3.6" fill="white"/>
    <path d={`M${length} 0l-13 -5v10Z`} fill="white"/>
  </g>;
}

export function vectorSketch(key:string){
  const draw=()=>{
    switch(key){
      case '平面坐標':return <>
        <path d="M16 51H221 M61 70V5" stroke="currentColor" fill="none"/>
        <path d="M61 51H166V15" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="4 3"/>
        <circle cx="166" cy="15" r="4"/><text x="42" y="66">O</text><text x="175" y="20">(3, 1)</text>
        <text x="98" y="68">右 3</text><text x="117" y="32">上 1</text>
      </>;
      case '平行四邊形':return <>
        <path d="M24 59H156L213 13H81Z" stroke="currentColor" strokeWidth="2" fill="none"/>
        <path d="M81 55L90 59L81 63M138 9L147 13L138 17M47 35l10 -4 -3 9M179 35l10 -4 -3 9"
          fill="none" stroke="currentColor" strokeWidth="2"/>
        <text x="5" y="64">A</text><text x="164" y="68">B</text><text x="219" y="18">C</text><text x="60" y="16">D</text>
      </>;
      case '絕對值':return <>
        <path d="M12 39H225 M48 32V46M148 30V48 M48 26V18H148V26" stroke="currentColor" fill="none" strokeWidth="2"/>
        <circle cx="48" cy="39" r="4"/><text x="37" y="65">−3</text><text x="142" y="65">0</text>
        <text x="90" y="14">3</text><text x="166" y="28">|−3| = 3</text>
      </>;
      case '向量':return <>
        <Shaft x={23} y={48} dx={96} dy={-34}/><Shaft x={117} y={65} dx={96} dy={-34}/>
        <text x="25" y="68">平移</text>
        <path d="M31 50L107 64M126 15L203 29" stroke="currentColor" strokeDasharray="3 4"/>
      </>;
      case '有向線段':return <>
        <Shaft x={47} y={48} dx={145} dy={-23}/>
        <text x="9" y="33">起點 A</text><text x="174" y="52">終點 B</text>
      </>;
      case '位移':return <>
        <path d="M34 57V14H199" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4"/>
        <Shaft x={34} y={57} dx={165} dy={-43}/>
        <text x="12" y="62">A</text><text x="209" y="20">B</text>
        <text x="126" y="59">位移</text>
      </>;
      case '分量':return <>
        <path d="M51 49H165V9" stroke="currentColor" strokeWidth="2.2" fill="none"/>
        <Shaft x={51} y={49} dx={114} dy={-40}/>
        <text x="90" y="68">水平</text><text x="174" y="36">鉛直</text>
      </>;
      case '畢氏定理':return <>
        <path d="M22 51H99V8ZM90 51V42H99" fill="none" stroke="currentColor" strokeWidth="2"/>
        <g fontFamily="Georgia,serif" fontStyle="italic" fontSize="17">
          <text x="56" y="68">a</text><text x="106" y="36">b</text><text x="47" y="23">c</text>
          <text x="135" y="39" fontSize="19">a² + b² = c²</text>
        </g>
      </>;
      case '向量的長度':return <>
        <path d="M20 54H84V6M74 54V44H84" fill="none" stroke="currentColor" strokeWidth="2"/>
        <Shaft x={20} y={54} dx={64} dy={-48}/>
        <text x="48" y="69">4</text><text x="92" y="36">3</text><text x="30" y="27">5</text>
        <text x="124" y="41">長度是 5</text>
      </>;
      case '相等向量':return <>
        <Shaft x={15} y={41} dx={64} dy={-32}/><Shaft x={54} y={63} dx={64} dy={-32}/>
        <text x="137" y="27">都向右 2 格</text><text x="152" y="53">向上 1 格</text>
      </>;
      case '平移':return <>
        <path d="M25 42L81 64M84 9L140 31" stroke="currentColor" strokeDasharray="4 4"/>
        <Shaft x={25} y={42} dx={59} dy={-33}/><Shaft x={81} y={64} dx={59} dy={-33}/>
        <text x="155" y="25">兩端一起</text><text x="155" y="51">向右下移</text>
      </>;
      case '零向量':return <>
        <path d="M18 35H117M67 7V64" stroke="currentColor" opacity=".65"/>
        <circle cx="67" cy="35" r="13" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle cx="67" cy="35" r="4" fill="currentColor"/>
        <text x="131" y="30">A 與 B 重合</text><text x="131" y="55">位移 (0, 0)</text>
      </>;
      case '反向量':return <>
        <Shaft x={42} y={21} dx={156} dy={0}/><Shaft x={198} y={51} dx={-156} dy={0}/>
        <text x="16" y="27">A</text><text x="212" y="27">B</text>
        <text x="16" y="56">A</text><text x="212" y="56">B</text>
      </>;
      case '相反數':return <>
        <path d="M12 36H228M120 29V43" stroke="currentColor" strokeWidth="2"/>
        <path d="M48 30V17H192V30M120 13V21" stroke="currentColor" fill="none"/>
        {[48,192].map(x=><circle key={x} cx={x} cy="36" r="4"/>)}
        <g textAnchor="middle"><text x="48" y="59">−3</text><text x="120" y="59">0</text><text x="192" y="59">3</text></g>
      </>;
      case '位置向量':return <>
        <path d="M20 51H216 M46 70V3 M46 11H158V51" fill="none" stroke="currentColor" strokeDasharray="4 3" opacity=".75"/>
        <path d="M20 51H216 M46 70V3" stroke="currentColor" fill="none"/>
        <Shaft x={46} y={51} dx={112} dy={-40}/>
        <text x="25" y="67">O</text><text x="164" y="19">P (a, b)</text>
        <text x="154" y="68">a</text><text x="26" y="16">b</text>
      </>;
      default:return null;
    }
  };
  return <svg viewBox="0 0 240 72" width="240" aria-hidden="true" fill="currentColor"
    fontSize="15" fontWeight="600">{draw()}</svg>;
}
