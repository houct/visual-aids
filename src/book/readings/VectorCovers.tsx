const paper = '#fffef3';
export function BoundaryCover(){
  const points=[[115,255],[421,255],[421,51],[268,204],[115,51]];
  return <svg className="ra-art" viewBox="0 0 500 320" aria-hidden="true">
    <defs>
      <pattern id="parcel-grid" width="51" height="51" x="13" patternUnits="userSpaceOnUse">
        <path d="M51 0H0V51" fill="none" stroke="#478476" opacity=".33"/>
      </pattern>
      <pattern id="parcel-shade" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <path d="M0 0V9" stroke="#c66835" strokeWidth="3"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#parcel-grid)"/>
    <path d="M115 51H421V255H115Z" fill={paper} fillOpacity=".45" stroke="#60988d" strokeWidth="1.5" strokeDasharray="6 6"/>
    <path d="M115 255L421 51V255Z" fill="#6abbaa" opacity=".56"/>
    <path d="M115 255L268 204L115 51Z" fill="#e3bc60" opacity=".6"/>
    <path d="M115 255L421 51L268 204Z" fill="url(#parcel-shade)" stroke="#c7632a" strokeWidth="2"/>
    <path d="M115 255H421V51L268 204L115 51Z" fill="none" stroke="#0b594f" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M252 248l14 7-14 7M414 157l7-14 7 14M186 132l-4-14 14 4" fill="none" stroke="#0b594f" strokeWidth="3"/>
    {points.map(([x,y],i)=><g key={i}>
      <circle cx={x} cy={y} r="5" fill={paper} stroke="#0b594f" strokeWidth="3"/>
      <text x={x+[-16,6,7,2,-16][i]} y={y+[25,25,-10,-14,-10][i]} fontSize="21" fontFamily="Georgia" fontStyle="italic" fill="#124e44">{'ABCDE'[i]}</text>
    </g>)}
    <g stroke="#12665b" strokeWidth="1.5">
      <path d="M268 89V65M265 82l3-10 4 10"/>
      {[[-22,0,14],[20,-5,17],[0,5,21]].map(([x,y,r])=><circle key={x} cx={268+x} cy={92+y} r={r} fill="#8ec1a1"/>)}
    </g>
  </svg>;
}
export function EulerCover(){
  // O=(0,0), A=(-4,-3), B=(4,-3), C=(3,4) at 27 pixels per unit.
  return <svg className="ra-art" viewBox="0 0 500 320" aria-hidden="true">
    <g transform="translate(267,155)" fill="none">
      {[45,90,135].map(r=><circle key={r} r={r} stroke="#a06934" strokeWidth={r===135?1.7:1} opacity={r===135 ? .85 : .28} strokeDasharray={r===135?'':'3 5'}/>)}
      <path d="M-108 81H108L81 -108Z" fill="#efce83" fillOpacity=".38" stroke="#684426" strokeWidth="2.5"/>
      <path d="M-108 81L94.5 -13.5M108 81L-13.5 -13.5M81 -108L0 81" stroke="#127468" strokeWidth="1.4" strokeDasharray="5 4"/>
      <path d="M-108 81L103.68 50.76M108 81L0 -27M81 -108V81" stroke="#a84c25" strokeWidth="1.4"/>
      <path d="M-173 -115.333L177 118" stroke="#344e78" strokeWidth="2.4"/>
      {[[0,0,0],[27,18,1],[81,54,2]].map(([x,y,i])=><g key={i}>
        <circle cx={x} cy={y} r="6.4" fill={['#31588c','#127468','#ae4824'][i]} stroke={paper} strokeWidth="2"/>
        <text x={x+[-20,-9,10][i]} y={y+[20,-13,-9][i]} fontFamily="Georgia" fontStyle="italic" fontSize="22" fill="#3a3026" stroke="#fcf3de" strokeWidth="4" paintOrder="stroke">{'OGH'[i]}</text>
      </g>)}
      {[[-108,81],[108,81],[81,-108]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="#694427"/>)}
    </g>
  </svg>;
}
