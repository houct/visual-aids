import { type Scene, blue, teal, red, round, Plot, line, dot, tag } from '../model';

export default {
  title:'兩人都用力，車子能不動嗎？',
  ask:'兩人各拉 5 牛頓。車原本靜止，在水平面上只受這兩股水平力。把兩個力首尾相接，改變夾角讓合力為零。',
  start:90, goal:180,
  range:['夾角（度）',0,180,15],
  draw:n=>{
    const angle=n*Math.PI/180,x=150+75*Math.cos(angle),y=109-75*Math.sin(angle);
    const r=round(10*Math.cos(angle/2));
    return <Plot h={168} label={'藍色向右，橙色轉過 '+n+' 度，合力 '+r+' 牛頓'}>
      {line(75,109,x,y,teal,true)}
      <path d="M75 109H150M139 102L150 109L139 116" fill="none" stroke={blue} strokeWidth="3"/>
      <g opacity={n===180?0:1} transform={'translate(150 109) rotate('+(-n)+')'}>
        <path d="M0 0H75M66 -5L75 0L66 5" stroke={red} strokeWidth="2.7" fill="none"/>
      </g>
      <circle cx="75" cy="109" r="8" stroke={blue} strokeWidth="1.5" fill="white"/>{dot(x,y,teal)}
      {n===180&&<path d="M150 109H75M84 104L75 109L84 114" fill="none" stroke={red} strokeWidth="2" transform="translate(0 -8)"/>}
      {tag(112,134,'① 向右',blue)}
      {tag(150,17,n===180?'② 向左回到起點':'② 相差 '+n+'°',red)}
      {tag(150,161,(n===0||n===180?'合力 ':'合力約 ')+r+' 牛頓',teal)}
    </Plot>;
  },
  explain:n=>n===180?'兩支箭頭等長反向，終點剛好回到起點。兩力相抵，合力為零。':'看綠點和起點相距多遠。把夾角加大，兩點的距離怎麼變？',
} satisfies Scene;
