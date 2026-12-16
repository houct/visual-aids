import { blue, fmt, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from '../foundations/visuals';
import { guidedChapter, type Illustration } from '../foundations/guidedChapter';
import { arrange } from './arrange';
import { chance } from './chance';

const choose=(n:number,k:number):number=>k>n?0:k===0?1:choose(n-1,k-1)*n/k;
const venn:Illustration=(v,alt,show)=>{
  const both=alt?3:v,n=alt?v:20;
  return stage('全班 '+n+' 人',<>
    {box(24,47,392,201,grey,.025,10)}
    {[blue,teal].map((c,i)=><g key={i}>
      <circle cx={165+i*110} cy="142" r="84" fill={c} fillOpacity=".1" stroke={c} strokeWidth="2"/>
      {label(126+i*188,108,i?'B':'A',c,18)}
      {label(128+i*184,158,String((i?6:8)-both),c,24)}
    </g>)}
    {label(220,158,String(both),gold,24)}
    {label(376,231,'圈外 '+(n-14+both),grey)}
  </>,`聯集 ${14-both} 人`,`只在 A 有 ${8-both} 人，只在 B 有 ${6-both} 人。`,show);
};
const menu:Illustration=(v,alt,show)=>{
  const counts=alt?[3,v]:[v,v];
  return stage('主食與飲料',<>
    {dot(64,146)}
    {counts.map((n,i)=>{
      const y=95+102*i,c=i?teal:blue;
      return <g key={i}>
        {line(64,146,174,y,c)}
        {seq(n).map(j=>{
          const t=y+24*(j-(n-1)/2);
          return <g key={j}>{line(174,y,312,t,c)}{dot(312,t,c)}
            {label(351,t+5,'飲料 '+(j+1),c,14)}</g>;
        })}
        {label(174,y+6,i?'麵':'飯',c,18)}
      </g>;
    })}
  </>,`${counts[0]} ＋ ${counts[1]} 份選擇`,`共 ${counts[0]+counts[1]} 種套餐。`,show);
};

// The same matrix supports ordered roles, unordered pairs, dice, and ticket draws.
function matrix(n:number, mark:(row:number,col:number)=>string,numeric=false) {
  const size=180/n, digit=(i:number)=>numeric?String(i+1):'ABCDEF'[i];
  return seq(n).map(i=><g key={i}>
    {label(130+size*(i+.5),58,digit(i),grey)}
    {label(111,70+size*(i+.5),digit(i),grey)}
    {seq(n).map(j=>{
      const color=mark(i,j),x=130+j*size,y=65+i*size;
      return <g key={j}>
        {box(x,y,size-4,size-4,color||'#cbc7bf',color ? .18:.05,5)}
        {color?label(x+size/2-2,y+size/2+3,numeric?String(i+j+2):digit(i)+digit(j),color,14):
          line(x+5,y+size-9,x+size-9,y+5,'#c7c2bb',1.5)}
      </g>;
    })}
  </g>);
}
const jobs:Illustration=(v,alt,show)=>stage(alt?'兩格代碼':'隊長 × 副隊長',
  matrix(v,(i,j)=>i===j?(alt?gold:''):blue),`${v} × ${alt?v:v-1}`,`共 ${v*(alt?v:v-1)} 種。`,show);

const cards:Illustration=(v,alt,show)=>{
  if(alt)return stage('移動唯一的一張 B',<>
    {seq(v+1).map(i=><g key={i}>
      {seq(v+1).map(j=><g key={j}>{label(220+39*(j-v/2),76+31*i,i===j?'B':'A',i===j?gold:blue,19)}</g>)}
    </g>)}
  </>,`B 有 ${v+1} 個位置`,`共 ${v+1} 種不同字串。`);
  return stage('擦掉 A 的標號',<>
    {seq(3).map(i=><g key={i}>
      {['A₁ A₂','A₂ A₁'].map((s,j)=>{
        const chars=(i<v?'A A':s).split(' ');
        chars.splice(i,0,'B');
        return <g key={j}>{box(47+j*196,55+i*65,150,50,i<v?teal:blue,.07,8)}
          {label(122+j*196,87+i*65,chars.join('　'),i<v?teal:blue,19)}</g>;
      })}
      {label(220,87+i*65,i<v?'＝':'≠',gold,18)}
    </g>)}
  </>,`已合併 ${v} 對`,`剩下 ${6-v} 種字串。`,show);
};

const groups:Illustration=(v,alt,show)=>{
  if(alt)return stage('同一份名單的兩面',<>
    {seq(6).map(i=><g key={i}>
      {dot(80+56*i,100,i<v?blue:teal)}
      {label(80+56*i,140,'ABCDEF'[i],i<v?blue:teal,18)}
    </g>)}
    {label(126,202,`選 ${v} 人`,blue,19)}{label(314,202,`留 ${6-v} 人`,teal,19)}
  </>,`${choose(6,v)} 種　＝　${choose(6,6-v)} 種`,'交換入選與落選，選法數相同。');
  return stage('只留下上三角',matrix(v,(i,j)=>i<j?teal:''),`${v} × ${v-1} ÷ 2`,`共 ${choose(v,2)} 組。`,show);
};

const binomial:Illustration=(v,alt,show)=>{
  if(alt)return stage('巴斯卡三角形',<>
    {seq(v+1).map(i=><g key={i}>{seq(i+1).map(j=><g key={j}>
      {label(220+50*(j-i/2),61+30*i,String(choose(i,j)),i===v&&j===2?gold:i===v-1&&(j===1||j===2)?blue:grey,18)}
    </g>)}</g>)}
  </>,`二次項係數 ${choose(v,2)}`,'觀察藍色兩數與下一排的橙色數。');
  const rows=seq(16).filter(n=>n.toString(2).split('1').length===v+1);
  return stage('從四個括號裡選 x',<>
    {rows.map((mask,i)=><g key={i}>
      {seq(4).map(j=>{
        const picked=mask&(1<<j),x=123+j*51,y=48+i*34;
        return <g key={j}>{box(x,y,42,29,picked?teal:grey,picked ? .22:.02,6)}
          {label(x+21,y+20,picked?'x':'1',picked?teal:grey,16)}</g>;
      })}
    </g>)}
  </>,`一共 ${rows.length} 種`,`每列選 ${v} 個 x。`,show);
};

const dice:Illustration=(v,alt,show)=>{
  let count=0;
  const grid=matrix(6,(i,j)=>{
    if(alt?i+j+2<=v:i+j+2===v){count++;return teal;}
    return '';
  },true);
  return stage(alt?'點數和不超過 '+v:'點數和等於 '+v,grid,`${count} 格 ／ 36 格`,`機率為 ${count}/36。`,show);
};
const tickets:Illustration=(v,alt,show)=>{
  if(alt){
    const all=choose(6,v),empty=choose(4,v);
    return stage('六張中有兩張獎票',<>
      {seq(all).map(i=><g key={i}>{box(84+(i%5)*56,64+Math.floor(i/5)*46,46,34,i<empty?grey:teal,i<empty ? .04:.42,5)}</g>)}
    </>,`空白格 ${empty}　綠色格 ${all-empty}`,`抽 ${v} 張，共 ${all} 組。`);
  }
  return stage('從 A 起依序放入獎票',<>
    {seq(6).map(i=><g key={i}>{label(66+i*61,68,'ABCDEF'[i],i<v?gold:grey,19)}</g>)}
    {seq(5).flatMap(i=>seq(5-i).map(j=>{
      const x=80+(i+j)*57,y=85+32*i;
      return <g key={i+'-'+j}>
        {box(x,y,49,27,i<v?teal:grey,i<v ? .3:.03,5)}
        {label(x+24,y+19,'ABCDEF'[i]+'ABCDEF'[i+j+1],i<v?teal:grey)}
      </g>;
    }))}
  </>,`全空 ${choose(6-v,2)} 組`,`至少一張中獎有 ${15-choose(6-v,2)} 組。`,show);
};
const fair:Illustration=(v,alt,show)=>{
  const price=alt?3:v,wins=alt?v:2;
  return stage('八張等機會的票',<>
    {seq(8).map(i=>{
      const x=52+86*(i%4),y=62+80*Math.floor(i/4),c=i<wins?gold:grey;
      return <g key={i}>
        {box(x,y,76,64,c,.1,9)}
        {label(x+38,y+27,i<wins?'12':'0',c,20)}
        {label(x+38,y+49,'代幣',c,14)}
      </g>;
    })}
    {center(239,`八次付費 ${8*price}　總獎額 ${12*wins}`,ink,16)}
  </>,`平均淨值 ${fmt(12*wins/8-price)} 枚`,`每次付 ${price} 枚，平均領 ${12*wins/8} 枚。`,show);
};
export default guidedChapter({...arrange,...chance},{
  'Ⅱ·3-1.1':venn,'Ⅱ·3-1.2':menu,'Ⅱ·3-2.1':jobs,'Ⅱ·3-2.2':cards,'Ⅱ·3-3.1':groups,
  'Ⅱ·3-3.2':binomial,'Ⅱ·3-4.1':dice,'Ⅱ·3-4.2':tickets,'Ⅱ·3-4.3':fair,
});
