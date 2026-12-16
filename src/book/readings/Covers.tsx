// The covers are decorative. All construction and measurement happens in the article.
export function CityCover() {
  return <svg aria-hidden="true" viewBox="0 0 480 320" className="ra-art">
    <defs>
      <pattern id="blocks" patternUnits="userSpaceOnUse" width="116" height="116" patternTransform="scale(.5)">
        <rect width="116" height="116" fill="#fffdf4"/>
        {[0,58].flatMap(x=>[0,58].map(y=><g key={x+'-'+y} transform={`translate(${x+5} ${y+5})`}>
          <rect width="48" height="48" rx="6" fill="#c2ddcc"/>
          <path d="M5 6H34V19H20V38H5Z" fill="#a3c8bb" transform={`rotate(${x ? 90:0} 24 24)`}/>
          <rect x="24" y="25" width="18" height="16" rx="2" fill="#add0be"/>
        </g>))}
      </pattern>
      <g id="tree"><ellipse cx="2" cy="4" rx="7" ry="6" fill="#2e6757" opacity=".2"/><circle r="6" fill="#579878"/><path d="M0-4V4M-3-1L0 2" stroke="#d3eed7" fill="none"/></g>
      <g id="grove"><rect x="5" y="5" width="48" height="48" rx="6" fill="#a6d59f"/><path d="M5 22Q32 40 53 21" fill="none" stroke="#f8f4cc" strokeWidth="3"/>{[[17,15],[26,19],[39,13],[17,39],[35,42],[42,36]].map(([x,y])=><use key={x+'-'+y} href="#tree" x={x} y={y}/>)}</g>
    </defs>
    <g transform="translate(245 161) rotate(-12)">
      <rect x="-350" y="-280" width="710" height="560" fill="url(#blocks)"/>
      {[[0,-116],[116,58],[-174,-58],[-58,58],[-116,116],[116,-116],[58,0],[-58,-58],[174,0],[-116,0],[29,58],[145,-58],[0,-29],[-87,-116],[-58,116],[58,-58],[203,-87]].map(([x,y])=>
        <use key={x+'-'+y} href="#grove" transform={`translate(${x} ${y}) scale(.5)`}/>)}
      <path d="M75 292Q250 178 241 60T320 -186" stroke="#f8fffc" strokeWidth="58" fill="none"/>
      <path d="M75 292Q250 178 241 60T320 -186" stroke="#91cbd2" strokeWidth="42" fill="none"/>
      <circle r="116" fill="none" stroke="#1d6c86" strokeDasharray="6 5" strokeWidth="2"/>
      <path d="M-116 0L0 -116L116 0L0 116Z" fill="#3ab99f" fillOpacity=".18" stroke="#066958" strokeWidth="4" strokeLinejoin="round"/>
      {[0,90,180,270].map(angle=><g key={angle} transform={`rotate(${angle})`}>
        {[0,29,58,87].map(x=><circle key={x} cx={x} cy={x-116} r="5" stroke="#fff" strokeWidth="2" fill="#006956"/>)}
      </g>)}
      <path d="M0 0H58V-58" stroke="#f06736" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <circle r="10" fill="#006956" stroke="#fff" strokeWidth="4"/>
      <g transform="translate(58 -58) rotate(12)">
        <path d="M0 0Q-24 -23 -24 -36A24 24 0 1 1 24 -36Q24 -23 0 0" fill="#e55729" stroke="#fff" strokeWidth="3"/>
        <circle cy="-36" r="9" fill="#fff5da"/>
      </g>
    </g>
  </svg>
}

export function MeasureCover() {
  return <svg viewBox="0 0 480 320" className="ra-art" aria-hidden="true">
    <defs>
      <pattern id="draft" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" stroke="#b79556" strokeWidth=".8" fill="none" opacity=".36"/>
      </pattern>
      <linearGradient id="brass"><stop stopColor="#bb792f"/><stop offset=".5" stopColor="#f6d38a"/><stop offset="1" stopColor="#cb8c43"/></linearGradient>
    </defs>
    <g transform="translate(131 72) rotate(-8)">
      <rect x="-180" y="-95" width="600" height="460" fill="url(#draft)"/>
      <g stroke="#805026" fill="none" strokeWidth="1.25">
        <circle cx="88" cy="88" r="124.45" strokeDasharray="3 5"/>
        <path d="M-30 206L225 -49M-30 88H270M88 -45V215" strokeDasharray="5 6"/>
        <path d="M0 176V0H176V176Z" fill="#fff8dc" fillOpacity=".5" strokeWidth="2.3"/>
        <path d="M124.45 51.55L176 0L227.55 51.55L176 103.1Z" fill="#edb857" fillOpacity=".6" strokeWidth="2"/>
        <path d="M0 176L176 0M0 176L176 103.1" stroke="#984316" strokeWidth="2"/>
        <path d="M0 0A176 176 0 0 1 176 176" stroke="#c67d28" strokeDasharray="5 3" strokeWidth="2"/>
      </g>
      <g fill="#743d1b">{[[0,0],[0,176],[176,0],[176,176],[124.45,51.55],[176,103.1]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="4"/>)}</g>
      <g fill="#6b4423" fontFamily="Georgia,serif" fontSize="20" fontStyle="italic">
        <text x="-22" y="192">A</text><text x="184" y="194">B</text><text x="172" y="-12">C</text><text x="-23" y="-6">D</text><text x="82" y="198">a</text><text x="47" y="102">d</text>
      </g>
    </g>
    <g transform="translate(285 247) rotate(12)">
      <path d="M-15 6H228V48H-15Z" fill="#70411b" opacity=".12"/>
      <rect x="-15" width="243" height="41" rx="3" stroke="#b37b30" fill="#f4cd83"/>
      {Array.from({length:42},(_,i)=><path key={i} d={`M${i*5} 0v${i%5?8:17}`} stroke="#7b4c1c"/>)}
      {[0,1,2,3,4].map(i=><text key={i} x={50*i} y="32" textAnchor="middle" fontFamily="Georgia" fontSize="14" fill="#6b471d">{i}</text>)}
    </g>
    <g transform="translate(367 70) rotate(-9)" strokeLinejoin="round">
      <path d="M-3 0L-62 177L-37 14" fill="#6d3919" opacity=".13"/>
      {[-1,1].map(sign=><g key={sign} transform={`scale(${sign} 1)`}>
        <path d="M0 0L44 128L57 124L8 -4Z" stroke="#714526" fill="url(#brass)"/>
        <path d="M46 127L63 163L54 124Z" fill="#304655"/>
        <path d="M26 84L38 80L58 126L41 132Z" fill="#274659"/>
      </g>)}
      <path d="M-42 76H42" stroke="#25394c" strokeWidth="4"/>
      <rect x="-5" y="65" width="10" height="22" rx="3" fill="#956127"/>
      <rect x="-6" y="-39" width="12" height="32" rx="3" fill="#243c4a"/>
      <circle r="17" fill="#274659"/><circle r="10" fill="url(#brass)"/><circle r="5" fill="#956532"/>
    </g>
  </svg>
}
