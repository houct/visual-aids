import { type Scene, teal, red, Plot, line, tag, box } from '../model';

export default {
  title:"把三桶水重新分平",
  ask:"三個等長時段各流入 1、2、6 公升。把水分成三等份，哪條水平線能讓多出和缺少的水量相等？",
  start:2, goal:3,
  range:["每桶目標公升數",1,6],
  draw:n=>{
    const a=[1,2,6];
    const extra=a.reduce((s,v)=>s+Math.max(v-n,0),0);
    return <Plot h={164} label={'多出 '+extra+'，缺少 '+(extra+3*n-9)}>
      {a.map((v,i)=><g key={i}>
        {box(26+92*i,120-16*v,66,16*v)}
        {box(26+92*i,120-16*Math.max(v,n),66,16*Math.abs(v-n),v>n?teal:red)}
        {tag(59+i*92,141,v+' L')}
      </g>)}
      {line(15,120-16*n,284,120-16*n,teal,true)}
      {tag(150,162,'多出 '+extra+' L　缺少 '+(extra+3*n-9)+' L')}
    </Plot>;
  },
  explain:n=>n===3?'最後一桶多出 3 公升，正好補上前兩桶的 2 公升與 1 公升。把總量除以等長的三段，就得到平均。':n>3?'缺口比較多，試著把水位線降低。':'多出來的水還沒分完，可以再升高一點。',
} satisfies Scene;
