import { blue,gold,teal,grey,graph,fmt,frame,series,tile,label,center,line } from '../electiveA/graphics';

const z=(a:number,b:number)=>fmt(a)+(b<0?' − ':' + ')+fmt(Math.abs(b))+'i';
const unit=['1','i','−1','−i'];
export function drawNumbers(id:string,v:number,b:boolean,show:boolean){
  const g=graph(-5,5,-5,5,true);
  switch(id){
    case '2-1.1':
      return b?frame('實部為 0',<>
        {tile(113,144,fmt(v)+'i')}{label(220,150,'平方 →',grey)}
        {tile(332,144,fmt(-v*v),gold)}
      </>,'虛部 '+fmt(v)+'　平方 '+fmt(-v*v),show):
      frame('每步多乘一次 i',series(v+1,i=><>{tile(60+i%5*80,99+Math.floor(i/5)*99,unit[i%4],i===v?gold:blue,64)}
        {label(60+i%5*80,56+Math.floor(i/5)*99,i+' 次',grey,14)}</>),
      '第 '+v+' 次方為 '+unit[v%4],show);
    case '2-1.2':
      return frame('橫軸實部　縱軸虛部',g.area(
        b&&g.seg(0,0,3,-4,grey,true),b&&g.at(3,-4,blue,true),
        g.seg(0,0,3,0,teal),g.seg(3,0,3,v,teal,true),g.seg(0,0,3,v,gold),
        g.at(3,v,gold),label(77,104,'實部 3'),label(77,143,'虛部 '+fmt(v),gold),
        label(351,152,'實'),label(221,56,'虛')),
        z(3,v)+'　長度 '+(Number.isInteger(Math.hypot(3,v))?'':'約 ')+fmt(Math.hypot(3,v)),show);
    case '2-1.3':{
      const p=graph(-1,7,-1,7,true),x=b?v:1,dx=b?3:v;
      return frame('從藍點出發　／　終點減起點',p.area(
        p.seg(x,1,x+dx,1,teal,true),p.seg(x+dx,1,x+dx,5,teal,true),
        p.seg(x,1,x+dx,5,blue),p.at(x,1),p.at(x+dx,5,gold),
        label(77,102,'起點'),label(77,128,z(x,1),blue),
        label(365,182,'終點'),label(365,208,z(x+dx,5),gold)),
        '位移 '+z(dx,4)+'　長度 '+(Number.isInteger(Math.hypot(dx,4))?'':'約 ')+fmt(Math.hypot(dx,4)),show);
    }
    case '2-2.1':{
      const rows=b?['4',fmt(-2*v)+'i',fmt(2*v)+'i',String(v*v)]:['2','−4i','3i','−6i² = 6'];
      return frame(b?'(2 + bi)(2 − bi)':'(2 + 3i)(1 − 2i)',<>
        {label(169,62,b?'2':'1')}{label(321,62,b?fmt(-v)+'i':'−2i')}
        {label(57,122,'2')}{label(57,203,b?fmt(v)+'i':'3i')}
        {series(4,i=>tile(169+i%2*152,116+Math.floor(i/2)*81,b||i<v?rows[i]:'？',i===1||i===2?gold:blue,131))}
      </>,b?'實數乘積 '+(4+v*v):v===4?'合併後 8 − i':'已展開 '+v+' 格',show);
    }
    case '2-2.2':
      return b?frame('商乘回除數',<>
        {tile(87,137,z(1,v))}{label(154,143,'×')}{tile(221,137,'1 − i',teal)}
        {label(290,143,'=')}{tile(358,137,z(1+v,v-1),gold)}
      </>,v===2?'回到原分子 3 + i':'與 3 + i 比較',show):
      frame('上下同乘 '+z(1,v),<>
        {label(105,119,'3 + i',blue,21)}{line(47,146,163,146)}{label(105,181,'1 − i',blue,21)}
        {label(208,153,'=',grey,24)}
        {label(321,119,z(3-v,1+3*v),gold,21)}{line(241,146,401,146)}
        {label(321,181,z(1+v,v-1),gold,21)}
      </>,v===1?'分母成為實數':'分母仍含 i',show);
    case '2-3.1':{
      const p=graph(-2,4,-2,9);
      return b?frame('複數平面　／　縱軸是虛部',g.area(
        g.seg(1,-5,1,5,grey,true),g.at(1,Math.sqrt(v)),g.at(1,-Math.sqrt(v),gold),
        label(80,90,'實部 1'),label(351,152,'實'),label(220,56,'虛')),
        v?'虛部 ±√'+v:'重根 1',show):
      frame('實函數圖　／　縱軸是函數值',p.area(p.plot(x=>(x-1)**2+v),
        p.at(1,v,gold),v<=0&&p.at(1-Math.sqrt(-v),0),v<=0&&p.at(1+Math.sqrt(-v),0)),
        '頂點 (1, '+fmt(v)+')　實截點 '+(v>0?0:v===0?1:2)+' 個',show);
    }
    case '2-3.2':{
      const a=b?v:3,k=b?-v:v;
      return frame('共同實部 2',g.area(g.seg(2,a,2,k,grey,true),g.at(2,a),g.at(2,k,gold),
        label(90,98,z(2,a),blue),label(90,207,z(2,k),gold)),
        b?'二次因式 x² − 4x + '+(4+v*v):'兩根的和 '+z(4,a+k),show);
    }
    default:{
      const p=graph(-2,2,-9,9);
      return b?frame('三個根的位置　／　按重數',<>
        {series(3,i=>tile(83+137*i,129,!i||!v?'0':(i===1?'+':'−')+'√'+v+' i',i?gold:blue))}
        {center(221,'x (x² + '+v+') = 0')}</>,
        v?'一實根與一對共軛虛根':'同一實根占三格',show):
      frame('灰線 x³　藍線 x³ + '+v+'x',p.area(p.plot(x=>x**3,grey),p.plot(x=>x**3+v*x),p.at(0,0,gold)),
      '橫軸截點只有原點',show);
    }
  }
}
