import {Tex} from '../components/MathFormula';
import {FigureLink} from './ReadingLink';
import {CheckPoint} from './VectorTools';
import {FreeQuad,HalfArrows,DiagonalLab,CornerLab} from './MidpointLabs';
import {Originals,Reconstruct} from './MidpointInverse';
import {Region} from './MidpointRegion';
import {useSaved} from './ReadingMemory';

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
  const [initial]=useSaved('mp-first',-1);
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
      <details><summary>用國中的中點連線定理也能證明嗎？</summary>
        <p>在<FigureLink num={2}/>選「沿 AC」，讓箭頭回到兩條對邊。看三角形 ABC 和 ADC，PQ、SR 都平行於 AC，長度也都是 AC 的一半。只要有一組對邊平行且等長，就能判定四邊形是平行四邊形。你能換用 BD，再證一次嗎？</p>
      </details>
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
      <details><summary>凹四邊形切不下四個角，面積還是一半嗎？</summary>
        <p>選一條在圖形內部的對角線，假設是 AC。若是 BD，交換兩條對角線的角色即可。把 AC 當底，B、D 在直線 AC 的兩側，兩個三角形的高加起來，就是 BD 垂直於 AC 的分量長度。</p>
        <p>設兩條對角線所在直線的夾角為 <Tex math="\theta"/>，這個長度是 <Tex math="BD\sin\theta"/>。綠框的兩鄰邊長各減半，夾角的正弦值不變。</p>
        <Tex display math="\begin{aligned}{}[ABCD]&=\tfrac12 AC\cdot BD\sin\theta\\{}[PQRS]&=\tfrac{AC}{2}\cdot\tfrac{BD}{2}\sin\theta\end{aligned}"/>
        <p>所以凹四邊形的綠框面積也是原圖的一半。即使綠框有一部分伸到原圖外，比例仍然成立。</p>
      </details>
      <p>到這裡，給你四個中點，就知道原圖的兩條對角線各有多長、指向哪裡，還知道原圖的面積。這些線索夠不夠把原圖畫回來？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>先把難題拆成兩件事。給定 P、Q、R，第四個中點 S 有幾種選擇？等四個中點都找齊了，第一個頂點 A 又有幾種選擇？</p>
      <div className="mp-coordinates"><span>P (6, 2)</span><span>Q (9, 4)</span><span>R (6, 6)</span><span>S (？, ？)</span></div>
      <p>試著把 A 放在 (3, 2)。P 在 AB 的正中間，從 A 走到 P，再往同一方向走同樣遠，就到了 B。這叫作<strong>對 P 作點對稱</strong>。用小寫粗體字母表示各點的位置向量，就有</p>
      <Tex display math="\mathbf p=\frac{\mathbf a+\mathbf b}{2}\quad\Longrightarrow\quad\mathbf b=2\mathbf p-\mathbf a."/>
      <p>依序對 P、Q、R 作點對稱，找到 B、C、D。最後對你選的 S 作點對稱，走到 A′。先猜一個 S，若接不回去，試試「換起點 A」。</p>
      <Reconstruct/>
      <h3>換起點，為什麼補不了缺口？</h3>
      <p>選 S 在 (2, 5)，從 A 到 A′ 要向左走 2 格、向上走 2 格。換起點再走一次，缺口的大小和方向都沒變。把四步寫下來，找找看 A 是在哪裡消去的。</p>
      <Tex display math="\begin{aligned}\mathbf b&=2\mathbf p-\mathbf a\\\mathbf c&=2\mathbf q-\mathbf b\\\mathbf d&=2\mathbf r-\mathbf c\\\mathbf a'&=2\mathbf s-\mathbf d.\end{aligned}"/>
      <p>每走兩步，前一個負號會被下一個負號抵消。先把第一式代進第二式，再把第三式代進第四式。</p>
      <Tex display math="\begin{aligned}\mathbf c&=\mathbf a+2(\mathbf q-\mathbf p)\\\mathbf a'&=\mathbf c+2(\mathbf s-\mathbf r)\end{aligned}"/>
      <p>兩段位移相加，起點就消去了。缺口只由四個中點決定。</p>
      <Tex display math="\begin{aligned}\overrightarrow{AA'}&=\mathbf a'-\mathbf a\\&=2(\mathbf q+\mathbf s-\mathbf p-\mathbf r).\end{aligned}"/>
      <h3>為什麼剛好是四倍？</h3>
      <p>在<FigureLink num={5}/>選「比較缺口」。若原圖已閉合，先按「移錯 S」。把 PR 的中點叫作 U，QS 的中點叫作 V。從 A 開始，把藍色箭頭一支接一支排過去，要幾支才碰到 A′？</p>
      <Tex display math="\begin{aligned}\overrightarrow{UV}&=\tfrac{\mathbf q+\mathbf s}{2}-\tfrac{\mathbf p+\mathbf r}{2}\\&=\tfrac12(\mathbf q+\mathbf s-\mathbf p-\mathbf r).\end{aligned}"/>
      <div className="vr-theorem">
        <strong>四步的缺口，等於四支同向的箭頭</strong>
        <Tex display math="\overrightarrow{AA'}=4\overrightarrow{UV}"/>
        <p>作點對稱時，括號裡的向量乘以 2。求兩個中點的位移時，同一個向量除以 2。從一半到兩倍，剛好要乘以 4。</p>
      </div>
      <p>以 S 在 (2, 5) 為例，U 在 (6, 4)，V 在 (5.5, 4.5)。藍箭頭向左、向上各半格，四支合起來就各走 2 格。</p>
      <p>現在只移動 S。它每走 1 格，V 同向走半格，A′ 就同向走 2 格。所以把 S 向右、向下各移 1 格，就能消掉剛才的缺口。</p>
      <p>要讓 A′ 回到 A，恰好需要 <strong>U 和 V 重合</strong>，也就是 PR、QS 互相平分。U 已經固定，只要把 Q 對 U 作點對稱，就得到唯一的 S。</p>
      <Tex display math="\mathbf s=\mathbf p+\mathbf r-\mathbf q=(3,4)"/>
      <p>於是，S 選錯時，換任何起點都沒用。S 選對時，從哪裡出發都能閉合。可是<strong>能閉合，就一定能畫出凸四邊形嗎？</strong></p>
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
      <h3>再移半格，哪個角會消失？</h3>
      <p>在<FigureLink num={6}/>選「斜著移」，讓 A 的橫坐標保持 1.5，把縱坐標從 2.5 調到 3，再調到 3.5。哪一刻，凸四邊形變成了三角形？</p>
      <details><summary>用坐標找出消失的角</summary>
        <p>當 A 在 (1.5, 3)，C 在 (7.5, 7)，D 在 (4.5, 5)。把 A 和 C 的坐標取平均，正好得到 D。這時 D 角是平角。再把 A 向上移半格，D 就凹進去了。</p>
      </details>
      <h3>把所有能畫出凸四邊形的位置圈起來</h3>
      <p>以長方形的 A 為起點，向右移 u 格，向上移 v 格，往反方向就記負數。位移圖上的原點代表 A 在 (3, 2)，每個點都對應一種畫法。</p>
      <Tex display math="A=(3+u,\,2+v)"/>
      <p>先試 <Tex math="u=-1.5"/>，讓 v 從 0.5 走到 1.5。再換到另一側試試。猜猜綠色足跡的邊界是直線還是曲線，想好再揭曉。</p>
      <Region/>
      <p>比較「邊上」和「尖角」。前者有三點共線，後者有兩個頂點重合。這兩種情形都能閉合，卻都少了真正的四個角。要畫出凸四邊形，位移點只能放在<strong>菱形內部</strong>。</p>
      <details><summary>推導一　從兩條對角線的交點找出限制</summary>
        <p>對這一組中點，A、C 同向移動，B、D 反向移動。從長方形的四個頂點出發，可得</p>
        <Tex display math="\begin{aligned}A&=(3+u,2+v)\\ B&=(9-u,2-v)\\ C&=(9+u,6+v)\\ D&=(3-u,6-v).\end{aligned}"/>
        <p>凸四邊形的兩條對角線必在彼此內部相交。反過來，若交點 X 在兩條線段內部，A、C 分居直線 BD 兩側，B、D 也分居直線 AC 兩側。繞著 X 依序連起四個端點，就得到凸四邊形。</p>
        <p>從 A 沿 AC 走全程的 t 倍，從 B 沿 BD 走全程的 s 倍，都到達 X。兩條對角線的向量固定，所以 X 的位置向量可以寫成</p>
        <Tex display math="\begin{aligned}\mathbf x&=\mathbf a+t(6,4)\\&=\mathbf b+s(-6,4).\end{aligned}"/>
        <p>分別比較橫、縱坐標，移項後得到</p>
        <Tex display math="\begin{aligned}6(t+s)&=6-2u\\4(t-s)&=-2v.\end{aligned}"/>
        <p>兩式分別除以 6 和 4，再相加、相減。</p>
        <Tex display math="\begin{aligned}2t&=1-u/3-v/2\\2s&=1-u/3+v/2.\end{aligned}"/>
        <p>0 代表起點，1 代表終點。要讓兩條對角線在內部相交，就要同時滿足 <Tex math="0&lt;t&lt;1"/> 和 <Tex math="0&lt;s&lt;1"/>。</p>
        <p>試算「邊上」的位移 (−1.5, 1)。代入得 <Tex math="t=1/2"/>、<Tex math="s=1"/>，所以 X 既是 AC 的中點，又是 BD 的終點 D。這正是圖 6 消失的那個角。</p>
      </details>
      <details><summary>推導二　為什麼邊界恰好是菱形？</summary>
        <p>交點在兩條對角線內部，表示 2t 和 2s 都介於 0 與 2 之間，也就是它們與 1 的距離都小於 1。代入上面的兩式，得到</p>
        <Tex display math="\begin{aligned}\left|\tfrac u3+\tfrac v2\right|&amp;&lt;1,\\\left|\tfrac u3-\tfrac v2\right|&amp;&lt;1.\end{aligned}"/>
        <p>兩個絕對值中，較大的那個是多少？同號時相加，異號時相減，總有一種能把兩段長度加起來。只要檢查較大的那個就夠了。</p>
        <Tex display math="\frac{|u|}{3}+\frac{|v|}{2}&lt;1"/>
        <p>兩邊乘以 6，就是圖 7 用的判斷式。只看第一象限，邊界是直線 <Tex math="2u+3v=6"/> 在兩軸之間的線段，端點是 (3, 0) 和 (0, 2)。沿著兩軸鏡射，就拼出整個菱形。</p>
      </details>
      <div className="vr-theorem">
        <strong>這一組中點的凸四邊形可行區域</strong>
        <Tex display math="2|u|+3|v|&lt;6"/>
        <p>等號代表邊界，必須排除。在菱形外，試試「凹形」與「交叉」，比較需要延長幾條對角線才能找到 X。</p>
      </div>
      <details><summary>換成任何一個平行四邊形，都有無限多解嗎？</summary>
        <p>只要 PQRS 是一個面積大於零的平行四邊形，就可以。先找出 PR 和 QS 的共同中點 O。以 O 為原點，設 P、Q 的位置向量是 <Tex math="\mathbf p,\mathbf q"/>，R、S 的就分別是 <Tex math="-\mathbf p,-\mathbf q"/>。</p>
        <Tex display math="\begin{aligned}\mathbf a&=\mathbf p-\mathbf q,&\mathbf b&=\mathbf p+\mathbf q,\\\mathbf c&=-\mathbf p+\mathbf q,&\mathbf d&=-\mathbf p-\mathbf q.\end{aligned}"/>
        <p>相鄰兩項相加再除以 2，依序得到 P、Q、R、S 的位置向量。而且</p>
        <Tex display math="\begin{aligned}\overrightarrow{AB}=\overrightarrow{DC}&=2\mathbf q,\\\overrightarrow{BC}=\overrightarrow{AD}&=-2\mathbf p.\end{aligned}"/>
        <p>這兩個方向不平行，所以我們先得到了一個凸平行四邊形。</p>
        <p>再讓 A、C 加上 <Tex math="t\mathbf q"/>，B、D 減去 <Tex math="t\mathbf q"/>。只要 <Tex math="0&lt;t&lt;1"/>，AB 和 DC 仍然同向且長度都大於零，兩條底所在的平行線也沒變。這就造出了無限多個凸梯形。</p>
      </details>
      <h3>回到開頭的兩張作答紙</h3>
      {initial>=0&&<p>你在開頭選了「{['只能一張對','可能都對','還不確定'][initial]}」。現在能用兩個不同的位移，向同學解釋你的判斷嗎？</p>}
      <p>兩張圖確實可能都對。依序給定前三個中點，第四個中點只有一種選擇。四個中點都知道了，第一個頂點卻仍有無限多種選擇。菱形內的每一點都給出一個不同的凸四邊形，兩條對角線的方向、長度和外框面積全都相同。</p>
      <CheckPoint id="mp-last" question="已知依序排列的四個中點，還知道哪件事就能唯一找回原圖？" choices={['外框的面積','AC 的長度','頂點 A 的位置']}
        feedback={['圖 6 裡的外框面積全是 24，試著換一張底稿。','AC 的長度已經是 PQ 的兩倍，每張原圖都一樣。','對。給定原圖的 A，依次對 P、Q、R 作點對稱，B、C、D 都只有一個可能的位置。']}/>
    </section>
  </>;
}
