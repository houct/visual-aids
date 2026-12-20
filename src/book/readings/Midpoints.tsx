import {Tex} from '../components/MathFormula';
import {FigureLink} from './ReadingLink';
import {CheckPoint} from './VectorTools';
import {FreeQuad,HalfArrows,DiagonalLab,CornerLab} from './MidpointLabs';
import {Originals,Reconstruct} from './MidpointInverse';

export function MidpointCover(){
  return <svg className="ra-art" viewBox="0 0 500 320" aria-hidden="true">
    <defs>
      <pattern id="mp-cover-grid" width="22.5" height="22.5" patternUnits="userSpaceOnUse">
        <path d="M22.5 0H0V22.5" fill="none" stroke="#3f8873" strokeWidth=".9" opacity=".32"/>
      </pattern>
    </defs>
    <rect width="500" height="320" fill="url(#mp-cover-grid)"/>
    <g strokeLinejoin="round">
      <path d="M134 249H406V69H134Z" fill="#ffefc9" fillOpacity=".55" stroke="#b75b23" strokeWidth="2.6" strokeDasharray="8 6"/>
      <path d="M88 215L452 283L360 35L180 103Z" stroke="#344f65" strokeWidth="3" fill="#fffefa" fillOpacity=".5"/>
      <path d="M270 249L406 159L270 69L134 159Z" fill="#5fc4a4" fillOpacity=".58" stroke="#006a5b" strokeWidth="3.5"/>
    </g>
    {[[88,215],[452,283],[360,35],[180,103]].map(([x,y])=><circle key={x} cx={x} cy={y} r="5" fill="#fffefa" stroke="#344f65" strokeWidth="2.8"/>)}
    {[[270,249,0,29],[406,159,22,7],[270,69,0,-16],[134,159,-21,7]].map(([x,y,dx,dy],i)=>
      <g key={i} transform={'translate('+x+' '+y+')'}>
        <circle r="12" fill="#087463" opacity=".18"/>
        <circle r="7.5" fill="#006554" stroke="#fffefa" strokeWidth="3"/>
        <text x={dx} y={dy} textAnchor="middle" fontSize="22" fontFamily="Georgia" fontStyle="italic" fill="#064e43">{'PQRS'[i]}</text>
      </g>)}
  </svg>;
}

export function Midpoints({titles}:{titles:readonly string[]}){
  return <>
    <section tabIndex={-1}>
      <h2><span>01</span>{titles[0]}</h2>
      <p>把兩張作答紙疊在一起，四個綠點完全吻合。一張畫的是長方形，另一張的四條邊卻全都歪了。先把你的判斷留下來，讀到最後再查案。</p>
      <CheckPoint id="mp-first" question="同一組中點，兩張圖有可能都對嗎？" choices={['只能一張對','可能都對','還不確定']}
        feedback={['你猜四點足以決定原圖。想想看，第一個頂點該從哪裡下筆？','要說服同學，你能畫出兩個不同的例子嗎？','先觀察外框改變時，哪些中點會跟著移動。']}/>
      <p>先從完整的四邊形 ABCD 開始。在 AB、BC、CD、DA 上依序標出中點 P、Q、R、S，再沿著這個順序連成綠色的內框。</p>
      <FreeQuad/>
      <p>只移動 A，沒有碰到 B 和 D，從 Q 到 R 的位移也跟著保持不變。奇怪的是，P 和 S 明明都移動了，從 P 到 S 的位移也沒改變。兩支箭頭為什麼總是相同？</p>
      <details><summary>這裡說的「四邊形」包括哪些圖？</summary>
        <p>本篇依序連接四個不同的頂點，邊不自交，任三點不共線。凹四邊形也算。凹進去時，綠框的一部分可能跑到外面，所以「內框」只是方便辨認的暱稱。</p>
      </details>
    </section>
    <section tabIndex={-1}>
      <h2><span>02</span>{titles[1]}</h2>
      <p>先看 P 到 Q。從 P 繞道 B 再到 Q，前半段走的是 AB 的一半，後半段走的是 BC 的一半。</p>
      <Tex display math="\begin{aligned}\overrightarrow{PQ}&=\overrightarrow{PB}+\overrightarrow{BQ}\\&=\tfrac12(\overrightarrow{AB}+\overrightarrow{BC})\\&=\tfrac12\overrightarrow{AC}.\end{aligned}"/>
      <p>改從 S 繞道 D 到 R，得到的又是 AC 的一半。留意箭頭要從 <strong>S 指向 R</strong>。把它們平移一下，看看兩支接起來能走多遠。</p>
      <HalfArrows/>
      <p>沿另一條對角線看，從 Q 經 C 到 R，或從 P 經 A 到 S，走的都是 BD 的一半。這也解開了第一張圖的疑問，兩條路線的結果只跟 B、D 有關。</p>
      <div className="vr-theorem">
        <strong>中點四邊形定理（瓦里農定理）</strong>
        <p>依序連接四邊形各邊的中點，得到一個平行四邊形。</p>
        <Tex display math="\begin{aligned}\overrightarrow{PQ}=\overrightarrow{SR}&=\tfrac12\overrightarrow{AC}\\\overrightarrow{QR}=\overrightarrow{PS}&=\tfrac12\overrightarrow{BD}\end{aligned}"/>
      </div>
      <p>兩組對邊都等長且平行。剛才用到的只有中點和位移相加，即使有一個角凹進去，這些向量等式也成立。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>03</span>{titles[2]}</h2>
      <p>你的任務是讓綠框變成正方形。有人建議先把兩條對角線調成等長。先試試這個辦法，還缺什麼？</p>
      <DiagonalLab/>
      <p>PQ 和 QR 各承接一條對角線的方向，長度都減半。原本對角線之間的關係，就這樣轉成了綠框相鄰兩邊的關係。</p>
      <div className="mp-rules">
        <div><strong>AC ⟂ BD</strong><span>相鄰兩邊垂直，得到矩形。</span></div>
        <div><strong>AC = BD</strong><span>相鄰兩邊等長，得到菱形。</span></div>
        <div><strong>兩者兼具</strong><span>四邊等長且有直角，得到正方形。</span></div>
      </div>
      <p>這些判斷也能反過來用。若綠框是正方形，原圖的對角線一定等長且垂直，但原圖本身一定是正方形嗎？</p>
      <details><summary>看圖 3 裡的反例</summary>
        <p>在<FigureLink num={3}/>選「兩者都有」。交點把 BD 分成 2.7 和 3.3 兩段。正方形的兩條對角線會互相平分，所以這個外框已經是一個反例。</p>
      </details>
    </section>
    <section tabIndex={-1}>
      <h2><span>04</span>{titles[3]}</h2>
      <p>接下來先限定外框是<strong>凸四邊形</strong>，這樣四個角都能從原圖切下來。沿 AC 切開，看 B 旁邊的小三角形 BPQ。它的面積是三角形 BAC 的幾分之幾？</p>
      <CornerLab/>
      <p>BP 與 BQ 分別是 BA 與 BC 的一半，夾角相同。兩個三角形相似，底和高都縮為一半，面積就剩四分之一。對面 D 旁邊的小三角形也一樣。</p>
      <p>用方括號表示面積。藍色的兩塊合起來，恰好占整個外框的四分之一。</p>
      <Tex display math="\begin{aligned}&[BPQ]+[DRS]\\&=\tfrac14([BAC]+[DAC])\\&=\tfrac14[ABCD].\end{aligned}"/>
      <p>換沿 BD 切開，橘色的兩塊也占四分之一。扣完四個角，剩下的正是綠框。</p>
      <Tex display math="[PQRS]=\left(1-\tfrac14-\tfrac14\right)[ABCD]"/>
      <blockquote>綠框的面積恰好是外框的一半。如果兩位同學畫出的都是凸四邊形，四個中點又相同，他們畫的外框面積就必須相同。</blockquote>
      <p>面積相同，形狀也得一樣嗎？現在把原來的四個頂點擦掉。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>紙上只剩下依序標明的四個中點。</p>
      <div className="mp-coordinates"><span>P (6, 2)</span><span>Q (9, 4)</span><span>R (6, 6)</span><span>S (3, 4)</span></div>
      <p>試著把 A 放在 (3, 2)。P 在 AB 的正中間，從 A 走到 P，再往同一方向走同樣遠，就到了 B。這叫作<strong>對 P 作點對稱</strong>。用小寫粗體字母表示各點的位置向量，就有</p>
      <Tex display math="\mathbf p=\frac{\mathbf a+\mathbf b}{2}\quad\Longrightarrow\quad\mathbf b=2\mathbf p-\mathbf a."/>
      <p>依序對 P、Q、R、S 作點對稱。最後先把走到的點叫作 A′，別急著假設它就是 A。</p>
      <Reconstruct/>
      <h3>接不回去，換個起點會有用嗎？</h3>
      <p>把 S 改成 (2, 5)，你會向左差 2 格、向上差 2 格。換起點再走一次，缺口竟然沒有變。把四步寫下來，就能看出原因。</p>
      <Tex display math="\begin{aligned}\mathbf b&=2\mathbf p-\mathbf a\\\mathbf c&=2\mathbf q-\mathbf b\\\mathbf d&=2\mathbf r-\mathbf c\\\mathbf a'&=2\mathbf s-\mathbf d.\end{aligned}"/>
      <p>每走兩步，前一個負號會被下一個負號抵消。先把第一式代進第二式，再把第三式代進第四式。</p>
      <Tex display math="\begin{aligned}\mathbf c&=\mathbf a+2(\mathbf q-\mathbf p)\\\mathbf a'&=\mathbf c+2(\mathbf s-\mathbf r)\end{aligned}"/>
      <div className="vr-theorem">
        <strong>繞一圈的缺口</strong>
        <Tex display math="\overrightarrow{AA'}=2(\mathbf q+\mathbf s-\mathbf p-\mathbf r)"/>
        右邊只剩四個中點。移動 S 一格，缺口就跟著改變兩格。移動 A，缺口完全不變。
      </div>
      <p>要讓 A′ 回到 A，必須而且只要 <Tex math="\mathbf p+\mathbf r=\mathbf q+\mathbf s"/>。兩邊同除以 2，意思是 <strong>PR 和 QS 的中點重合</strong>。這恰好是平行四邊形的對角線互相平分。</p>
      <p>於是問題反過來了。當缺口是零，這四步無論從哪裡出發都會閉合。可是每次都能得到合格的四邊形嗎？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>06</span>{titles[5]}</h2>
      <p>先用「留下底稿」記住長方形，再把 A 往右上方拖動。先別看數字，猜猜 B 要往哪裡走，才能把 P 留在原地。</p>
      <Originals/>
      <p>若 A 的位置向量增加 <Tex math="\mathbf t"/>，為了讓 AB 的中點不動，B 就要減去 <Tex math="\mathbf t"/>。同樣的理由一路傳下去，C 要加，D 要減。最後一邊 DA 恰好也一加一減。</p>
      <div className="mp-shifts"><span>A、C　加上 <Tex math="\mathbf t"/></span><span>B、D　減去 <Tex math="\mathbf t"/></span></div>
      <p>這也直接證明了有<strong>無限多個解</strong>。例如，只把 A 水平向右移 t 格，讓 <Tex math="0&lt;t&lt;1"/>。上、下底分別長 <Tex math="6+2t"/> 和 <Tex math="6-2t"/>，高仍是 4。</p>
      <Tex display math="\frac{(6+2t)+(6-2t)}{2}\times 4=24"/>
      <p>這段範圍內的每一個實數 t 都能給出不同的凸四邊形。滑桿每次移動 0.1 格，兩個刻度之間卻還有無限多個位置。</p>
      <details><summary>再移半格，哪個角會消失？</summary>
        <p>在<FigureLink num={6}/>選「斜著移」，讓 A 的橫坐標保持 1.5，把縱坐標從 2.5 調到 3。這時 A 是 (1.5, 3)，C 是 (7.5, 7)，D 是 (4.5, 5)。算算看，D 是不是正好落在 AC 的中點？</p>
        <p>四步仍能閉合，D 卻成了一個平角。再把 A 向上移半格，D 就凹進去了。這也說明為什麼只檢查能否閉合還不夠。</p>
      </details>
      <details><summary>換成任何一個平行四邊形，都有無限多解嗎？</summary>
        <p>只要 PQRS 是一個面積大於零的平行四邊形，就可以。先找出 PR 和 QS 的共同中點 O。以 O 為原點，設 P、Q 的位置向量是 <Tex math="\mathbf p,\mathbf q"/>，R、S 的就分別是 <Tex math="-\mathbf p,-\mathbf q"/>。</p>
        <Tex display math="\begin{aligned}\mathbf a&=\mathbf p-\mathbf q,&\mathbf b&=\mathbf p+\mathbf q,\\\mathbf c&=-\mathbf p+\mathbf q,&\mathbf d&=-\mathbf p-\mathbf q.\end{aligned}"/>
        <p>相鄰兩項相加再除以 2，依序得到 P、Q、R、S 的位置向量。而且</p>
        <Tex display math="\begin{aligned}\overrightarrow{AB}=\overrightarrow{DC}&=2\mathbf q,\\\overrightarrow{BC}=\overrightarrow{AD}&=-2\mathbf p.\end{aligned}"/>
        <p>這兩個方向不平行，所以我們先得到了一個凸平行四邊形。</p>
        <p>再讓 A、C 加上 <Tex math="t\mathbf q"/>，B、D 減去 <Tex math="t\mathbf q"/>。只要 <Tex math="0&lt;t&lt;1"/>，AB 和 DC 仍然同向且長度都大於零，兩條底所在的平行線也沒變。這就造出了無限多個凸梯形。</p>
      </details>
      <h3>回到開頭的兩張作答紙</h3>
      <p>兩張圖確實可能都對。四個中點能決定對角線的方向和長度，也能決定凸外框的面積，卻沒有指定第一個頂點。</p>
      <CheckPoint id="mp-last" question="已知依序排列的四個中點，還知道哪件事就能唯一找回原圖？" choices={['外框的面積','AC 的長度','頂點 A 的位置']}
        feedback={['圖 6 裡的外框面積全是 24，試著換一張底稿。','AC 的長度已經是 PQ 的兩倍，每張原圖都一樣。','對。給定原圖的 A，依次對 P、Q、R 作點對稱，B、C、D 都只有一個可能的位置。']}/>
    </section>
  </>;
}
