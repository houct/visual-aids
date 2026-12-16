import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Tex } from '../components/MathFormula';

import { Term } from '../components/Term';
import { Descent } from './Descent';

function Ruler() {
  const [n,setN] = useState(5);
  const diagonal = Math.SQRT2*n;
  const nearest = Math.round(diagonal);
  const error = diagonal-nearest;
  const scale = 286/diagonal;
  return <figure className="ra-panel">
    <div className="ra-ruler">
      <svg viewBox="0 0 350 224" role="img" aria-label={`邊長 ${n} 格，對角線約 ${diagonal.toFixed(4)} 格`}>
        {[['邊長',n,'#395578'],['對角線',diagonal,'#a64b17']].map(([name,count,color],i)=>
          <g key={name} transform={`translate(21 ${i*74+7})`}>
            <text y="15" fill={String(color)} fontSize="13" fontWeight="bold">{name}　{i?'約 '+diagonal.toFixed(4):n} 格</text>
            <rect y="30" width="309" height="24" rx="2" fill="#f9e7c2" stroke="#debc89"/>
            {Array.from({length:Math.floor(309/scale)+1},(_,k)=>
              <path key={k} d={`M${k*scale} 30v${k%5===0?19:12}`} stroke="#987142"/>)}
            <path d={`M0 27H${Number(count)*scale}`} stroke={String(color)} strokeWidth="4"/>
            <circle cx={Number(count)*scale} cy="27" r="4" fill={String(color)}/>
          </g>)}
        <g transform="translate(175 187)" fontSize="12" textAnchor="middle">
          <text y="-27" fill="#604a33">放大看　對角線的末端落在哪裡？</text>
          <path d="M-140 0H140" stroke="#987142"/>
          {Array.from({length:11},(_,i)=>
            <path key={i} d={'M'+(i-5)*28+' 0v'+(i%5===0?12:6)} stroke="#987142"/>)}
          <path d="M0 -15V12" stroke="#395578" strokeWidth="1.5"/>
          <path d={'M'+error*280+' 0l-5 -15h10Z'} fill="#bd4e13"/>
          {[-.5,0,.5].map(k=><text key={k} x={k*280} y="28" fill={k?'#765838':'#284a71'} fontWeight={k?'normal':'bold'}>{nearest+k}</text>)}
        </g>
      </svg>
      <label>一邊分成<input aria-label="一邊分成幾格" type="range" min="1" max="30" value={n} onChange={e=>setN(+e.target.value)}/><output>{n} 格</output></label>
      <div className="ra-presets">{[2,5,12,29].map(k=><button key={k} aria-pressed={n===k} onClick={()=>setN(k)}>{k} 格</button>)}</div>
      <div className="ra-reading" aria-live="polite">
        對角線比 {nearest} 格{error>0?'長':'短'}約 {Math.abs(error).toFixed(4)} 格。
        <div className="ra-squares"><span>{nearest}² = {nearest**2}</span><span>2 × {n}² = {2*n*n}</span></div>
        <strong>平方差　{nearest**2-2*n*n}</strong>
      </div>
    </div>
    <figcaption>圖 1　上方用同一把尺量兩段線。下方只看最接近的整數刻度，往左右各取半格。橘色尖端在藍線的哪一側？</figcaption>
  </figure>
}

const pairs=[[1,1]];
for (let i=1;i<=9;i++){
  const [m,n]=pairs[i-1];
  pairs.push([m+2*n,m+n]);
}

function Approximation(){
  const [index,setIndex]=useState(2);
  const [m,n]=pairs[index];
  const delta=m*m-2*n*n;
  const start=Math.max(0,Math.min(index-2,pairs.length-5));
  return <figure className="ra-panel ra-approx">
    <div className="ra-control-title">從一組整數走到下一組</div>
    <div className="ra-ratios">
      {pairs.slice(start,start+5).map(([p,q],i)=>
        <button key={q} onClick={()=>setIndex(start+i)} aria-pressed={start+i===index} aria-label={p+' 除以 '+q}>
          <Tex math={'\\frac{'+p+'}{'+q+'}'}/>
          <small>{p*p>2*q*q?'偏大':'偏小'}</small>
        </button>)}
    </div>
    <div className="ra-reading" aria-live="polite">
      <div><b>{m} ÷ {n}</b> ≈ {(m/n).toFixed(8)}</div>
      <div><b>平方差</b>　{m}² − 2 × {n}² = {delta>0?'+1':'−1'}</div>
      <div className="ra-error"><span>與 √2 的差距</span><strong>{Math.abs(m/n-Math.SQRT2).toFixed(9)}</strong></div>
    </div>
    {index<pairs.length-1?<div className="ra-calculate">
      <span>下一組</span>
      <Tex math={'\\frac{'+m+'+2\\times '+n+'}{'+m+'+'+n+'}=\\frac{'+(m+2*n)+'}{'+(m+n)+'}'}/>
    </div>:<p>再往下推一組，平方差會變成多少？</p>}
    <div className="ra-pager">
      <button disabled={!index} onClick={()=>setIndex(index-1)}><ChevronLeft size={16}/>往回遞降</button>
      <button onClick={()=>setIndex((index+1)%pairs.length)}>{index===pairs.length-1?'回到第一組':'反推下一組'}<ChevronRight size={16}/></button>
    </div>
    <figcaption>圖 3　分子是猜測的對角線格數，分母是邊長格數。由左往右，相鄰兩次猜測輪流落在 √2 的兩側。</figcaption>
  </figure>;
}

function Equation({num,math}:{num:number;math:string}){
  return <div id={'measure-eq-'+num} className="ra-equation" tabIndex={-1}>
    <Tex display math={math}/><span>({num})</span>
  </div>;
}
function EqLink({num}:{num:number}){
  return <button className="ra-cite" onClick={()=>{
    const eq=document.getElementById('measure-eq-'+num);
    eq?.focus({preventScroll:true});
    eq?.scrollIntoView({block:'center'});
  }}>式 ({num})</button>;
}

export function CommonMeasure({titles}:{titles:readonly string[]}) {
  return <>
    <p className="ra-abstract"><strong>摘要</strong>　用一把尺、一張正方形紙，證明邊與對角線找不到共同的刻度。最後把證明倒過來，竟能造出一串愈來愈接近 <Tex math="\sqrt2"/> 的分數。</p>
    <section tabIndex={-1}>
      <h2><span>01</span>{titles[0]}</h2>
      <p>6 公分和 10 公分的紙條，用同一段 2 公分的短棒量，分別排 3 次和 5 次，正好量完。換成正方形的一邊與對角線呢？</p>
      <p>一邊分成 5 格，對角線比 7 格多一點。試試 12 格和 29 格。橘點幾乎壓在刻度上，為什麼還能確定它沒對齊？</p>
      <Ruler/>
      <p>一邊分成 <Tex math="n"/> 格，對角線長度的平方就是 <Tex math="2n^2"/>。若對角線正好是 <Tex math="m"/> 格，畢氏定理給出</p>
      <Equation num={1} math="m^2-2n^2=0."/>
      <p>試 29 格時，<Tex math="41^2=1681"/>，而 <Tex math="2\times29^2=1682"/>。用猜的格數平方減去實際長度平方，得到 −1。負號表示猜小了，對角線比 41 格略長。可是，試過三十種分法，怎麼排除第三十一種、第三百種，甚至所有分法？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>02</span>{titles[1]}</h2>
      <div className="ra-statement"><strong>定義 1　兩段長度可公度</strong>
        <p>對兩段正長度 <Tex math="d,a"/>，若存在一段正長度 <Tex math="u"/> 和兩個正整數 <Tex math="m,n"/>，使得 <Tex math="d=mu"/>、<Tex math="a=nu"/>，就稱兩段長度<strong>可公度</strong>。這段 <Tex math="u"/> 就是共同量尺。</p>
      </div>
      <div className="ra-statement claim"><strong>命題 1　可公度的判準</strong>
        <p>兩段正長度可公度，當且僅當它們的比值是<Term id="有理數"/>。</p>
      </div>
      <p><b>由尺得到比。</b> 共同量尺長 <Tex math="u"/>，兩段長度相除，<Tex math="d/a=mu/(nu)=m/n"/>，得到整數比。</p>
      <p><b>由比做出尺。</b> 若 <Tex math="d/a=m/n"/>，把長度 <Tex math="a"/> 分成 <Tex math="n"/> 等份。每份長 <Tex math="u=a/n"/>，恰好 <Tex math="m"/> 份就能拼出 <Tex math="d"/>。<span aria-label="證畢">□</span></p>
      <p>正方形的對角線和邊的長度比是 <Tex math="\sqrt2"/>。於是「能否用同一把尺量完」和「根號二能否寫成分數」，其實是同一個問題。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>03</span>{titles[2]}</h2>
      <p>在正方形 ABCD 上記 <Tex math="AB=a"/>、<Tex math="AC=d"/>。沿著對角線截去一段邊長，剩下的 <Tex math="d-a"/> 就拿來當小正方形的一邊。它的對角線藏在哪裡？</p>
      <Descent/>
      <p>關鍵是把三條線段連起來。沿 AF 摺疊，直角三角形 ABF 與 AEF 的斜邊共用、另有一股相等，所以兩三角形全等。於是 <Tex math="BF=EF"/>。再看 <Tex math="\triangle ECF"/>，兩個銳角都是 45°，所以 <Tex math="EF=EC"/>。</p>
      <p>現在就能把新正方形 ECGF 的邊與對角線，寫成原來兩個長度的差。</p>
      <Equation num={2} math="\begin{aligned} EC &= AC-AE=d-a,\\ CF &= BC-BF\\ &=a-(d-a)=2a-d.\end{aligned}"/>
      <p>如果大正方形的邊與對角線是某把尺的整數倍，<strong>兩者相減依然是整數倍</strong>。於是這把尺也能量完小正方形的邊與對角線。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>04</span>{titles[3]}</h2>
      <div className="ra-statement claim"><strong>定理 1　正方形的不可公度性</strong>
        <p>正方形的邊與對角線不可公度。等價地，<Tex math="\sqrt2"/> 是<Term id="無理數"/>。</p>
      </div>
      <p><b>證明　無窮遞降法。</b> 假設有一把共同量尺。固定這把尺，從所有能用它量完邊與對角線的正方形中，挑一個<strong>邊長格數最少</strong>的。一定能挑到，因為任何非空的正整數集合都有最小值。</p>
      <p>設對角線為 <Tex math="m"/> 格、邊為 <Tex math="n"/> 格。依<EqLink num={2}/>，作圖之後的格數按「對角線、邊」順序變為</p>
      <Equation num={3} math="(m,n)\longmapsto(2n-m,\,m-n)."/>
      <p>正方形的對角線比邊長，又短於兩邊之和，所以 <Tex math="n<m<2n"/>。新對角線 <Tex math="2n-m"/> 是正整數，新邊長也滿足</p>
      <Tex display math="0<m-n<n."/>
      <p>這把尺居然量出一個邊長格數更少的正方形，與最初的選擇矛盾。因此共同量尺不存在。<span aria-label="證畢">□</span></p>
      <details><summary>正方形本來就能一直縮小，矛盾在哪裡？</summary>
        <p>線段可以一直縮小。可是量尺始終不換，每次縮小後的邊長還必須是正整數格。從 5 格開始，嚴格下降的正整數最多只能再走四步，絕不可能走下去。</p>
      </details>
      <details><summary>另一種證明　為什麼分子、分母都會是偶數？</summary>
        <p>若根號二能寫成最簡分數 <Tex math="m/n"/>，依<EqLink num={1}/>，<Tex math="m^2=2n^2"/>。奇數的平方仍是奇數，所以 <Tex math="m"/> 必是偶數。寫成 <Tex math="m=2k"/> 代回，得到 <Tex math="n^2=2k^2"/>，<Tex math="n"/> 也是偶數。兩者都能除以 2，這與分數已約到最簡矛盾。</p>
      </details>
      <details><summary>推廣　不是完全平方數的正整數，開根號會如何？</summary>
        <p>正整數 N 若不是完全平方數，質因數分解中必有一個質數的次方是奇數。若 <Tex math="\sqrt N=m/n"/>，則 <Tex math="m^2=Nn^2"/>。左側該質數的次方是偶數，右側卻是奇數，矛盾。這也給了 <Tex math="N=2"/> 的第三種證法。</p>
      </details>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>還記得圖 1 的 5、12、29 格嗎？試著把<EqLink num={3}/>倒過來解。用 <Tex math="(M,N)"/> 表示大正方形的對角線和邊長格數，<Tex math="(m,n)"/> 表示小正方形的格數。</p>
      <Tex display math="\begin{aligned}m&=2N-M,\\n&=M-N.\end{aligned}"/>
      <p>兩式相加得到 <Tex math="N=m+n"/>，代回第二式就有 <Tex math="M=N+n=m+2n"/>。這樣就找到了反推的規則。</p>
      <Equation num={4} math="(m,n)\longmapsto(m+2n,\,m+n)."/>
      <p>我們剛剛已經證明，沒有一對正整數能精確表示對角線和邊。現在改拿一對<strong>近似值</strong>試算。從 (7, 5) 出發，用<EqLink num={4}/>得到 (17, 12)。再按一次，會出現哪一對？</p>
      <Approximation/>
      <p>原來新舊兩組的平方差，剛好只差一個負號。把平方展開就看得出來。</p>
      <Tex display math="\begin{aligned}&(m+2n)^2-2(m+n)^2\\&=m^2+4mn+4n^2\\&\quad-2m^2-4mn-2n^2\\&=-(m^2-2n^2).\end{aligned}"/>
      <p>從 (1, 1) 的 −1 開始，平方差在 −1 和 +1 之間輪流出現，永遠到不了 0。那麼，<strong>差距怎麼反而愈來愈小？</strong></p>
      <details><summary>把平方差換成分數和 √2 的距離</summary>
        <p>用平方差公式，先分解再同除以正數。</p>
        <Tex display math="\begin{aligned}|m^2-2n^2|&=1,\\|m-n\sqrt2|(m+n\sqrt2)&=1.\end{aligned}"/>
        <Tex display math="\left|\frac mn-\sqrt2\right| =\frac{1}{n(m+n\sqrt2)}."/>
        <p>每反推一次，兩個正整數都變大。分子固定為 1，分母卻可以一直變大，所以差距會愈來愈小，卻始終大於零。</p>
      </details>
      <blockquote>同一個構造，往下走排除了精確整數比，倒著走卻給了我們一串愈來愈好的近似分數。</blockquote>
    </section>
    <section tabIndex={-1}>
      <h2><span>06</span>{titles[5]}</h2>
      <p>在歐幾里得《幾何原本》第七卷裡，數是由單位集合而成的。到了第十卷，問題換成了兩段量能不能由同一個單位量完。兩段線都能畫出來，卻未必能同時數成整數格。</p>
      <p>拿開頭的兩條紙帶，長的減掉短的，保留短的和餘下那段，再重複。</p>
      <Tex display math="(10,6)\to(6,4)\to(4,2)."/>
      <p>最後 2 能量完 4。倒推回去，2 也能量完 6 和 10。因為每次相減都保留所有共同量尺，所以 2 公分正是最長的一把。把連續幾次減法合成一次除法取餘數，就是熟悉的輾轉相除法。</p>
      <p>第十卷命題 2 給出另一種可能：輾轉相減時，餘量始終不能整除前一段，這兩個量就不可公度。命題 9 則把線段能否公度與面積比能否寫成兩個平方數的比連在一起。回頭看<EqLink num={1}/>，這裡的面積比恰好是 2 比 1。</p>
      <div className="ra-statement"><strong>從古典問題帶走三個結果</strong>
        <ol><li>共同量尺存在，等價於兩段長度的比是有理數。</li><li>固定量尺後，正整數格數不可能無限遞降。</li><li>沒有精確整數比，仍能用整數運算造出任意接近的分數。</li></ol>
      </div>
      <aside className="ra-sources">
        <strong>史料與延伸閱讀</strong>
        <p>以下連至 D. E. Joyce 整理的《幾何原本》英文版。圖 2 的作圖、整數遞降與反向遞迴是本文的現代推導。這些命題沒有指認最早的發現者。</p>
        {[['VII/defVII1','第七卷・定義 1、2　單位與數'],['VII/propVII2','第七卷・命題 2　最大公度數'],['X/defX.I','第十卷・定義 1　可公度量'],['X/propX2','第十卷・命題 2　反覆相減的判準'],['X/propX9','第十卷・命題 9　線段與平方比']].map(([slug,name])=>
          <a key={slug} href={'https://mathcs.clarku.edu/~djoyce/java/elements/book'+slug+'.html'} target="_blank" rel="noreferrer">{name}<ExternalLink size={14}/></a>)}
      </aside>
    </section>
  </>;
}
