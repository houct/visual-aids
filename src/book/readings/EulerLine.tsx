import {Tex} from '../components/MathFormula';
import {Formula,FormulaRef} from './LabTools';
import {FigureLink} from './ReadingLink';
import {CheckPoint} from './VectorTools';
import {ConstructX,GuessH,PickOrigin,ThreeCenters,Twice} from './EulerLabs';

export function EulerLine({titles}:{titles:readonly string[]}){
  return <>
    <section tabIndex={-1}>
      <h2><span>01</span>{titles[0]}</h2>
      <p>在同一個三角形裡，沿著兩條邊的中垂線找到外心 O，改畫兩條中線找到重心 G。再從 A、B 各向對邊所在的直線作垂線，這兩條高的交點記作 H。</p>
      <p>現在擦掉所有輔助線，只留下 O 和 G。你會把 H 標在哪裡？先試著猜，再畫兩條高核對。</p>
      <GuessH/>
      <p>一張圖可以給我們猜想。要把猜想變成定理，還得解決兩件事。從 C 畫出的第三條高也經過 H 嗎？更換三角形之後，O、G、H 仍在同一條直線上嗎？</p>
      <blockquote>把問題倒過來想。先找一個點 X，使它同時滿足三條高的條件，再看這個點和重心有什麼關係。</blockquote>
    </section>
    <section tabIndex={-1}>
      <h2><span>02</span>{titles[1]}</h2>
      <p>要寫出一個點的位置向量，先得選定從哪裡出發。從 A 出發，A 自己的位置向量變成零，很方便。但如果要同時處理三個頂點，能不能讓三支向量享有同一個性質？</p>
      <p>先把從所選原點指向 B、C 的向量暫記作 <Tex math="\mathbf b,\mathbf c"/>。比較它們的長度平方差。為什麼要看平方？兩個平方相減會讓人想到「和乘差」。</p>
      <Tex display math="(\mathbf b+\mathbf c)\cdot(\mathbf c-\mathbf b)=|\mathbf c|^2-|\mathbf b|^2"/>
      <p>選三個不同的原點，觀察右邊何時變成零。再想想看，若要換成另外兩對頂點也都等於零，原點應該放在哪裡？</p>
      <PickOrigin/>
      <p>外心在每一邊的中垂線上，所以到三個頂點等距。接下來一律選外心 O 當原點，記</p>
      <Tex display math="\mathbf a=\overrightarrow{OA},\quad \mathbf b=\overrightarrow{OB},\quad \mathbf c=\overrightarrow{OC}."/>
      <p>若外接圓半徑為 R，我們馬上得到一個對三個頂點同樣有用的條件。</p>
      <Formula n={1} math="|\mathbf a|=|\mathbf b|=|\mathbf c|=R"/>
    </section>
    <section tabIndex={-1}>
      <h2><span>03</span>{titles[2]}</h2>
      <p>如果 X 在過 A 的高上，從 A 走向 X 的位移就必須和沿 BC 的方向做內積得到零。已知 <Tex math="\overrightarrow{BC}=\mathbf c-\mathbf b"/>，先把要找的箭頭留空。</p>
      <div className="vr-theorem">
        <Tex display math="\underbrace{\boxed{\phantom{\mathbf b+\mathbf c}}}_{\overrightarrow{AX}}\cdot(\mathbf c-\mathbf b)=0"/>
        能不能讓這個內積恰好變成兩個半徑的平方差？
      </div>
      <p>先在圖上比較差向量與和向量。找到方向後，把藍箭頭平移到 A。再挑戰從 B 和 C 各走一次，讓三支箭頭停在同一點。</p>
      <ConstructX/>
      <p>設 M 為 BC 的中點。由中點公式，<Tex math="\mathbf b+\mathbf c=2\overrightarrow{OM}"/>。當 O 和 M 不重合時，OM 就在 BC 的中垂線上。從 O 走到 M 再走同樣遠，得到的正是一支垂直於 BC 的箭頭。</p>
      <p>用內積再看一次。將兩支向量做內積，交叉項一正一負，剛好抵消。剩下兩個長度的平方，由<FormulaRef n={1}/>也相等。</p>
      <Tex display math="\begin{aligned}&(\mathbf b+\mathbf c)\cdot(\mathbf c-\mathbf b)\\&=\mathbf b\cdot\mathbf c-|\mathbf b|^2\\&\quad+|\mathbf c|^2-\mathbf c\cdot\mathbf b\\&=R^2-R^2=0.\end{aligned}"/>
      <p>把和向量的起點移到 A，終點叫 X。從 O 先走到 A，再走這支箭頭，得到 X 的位置向量。</p>
      <Formula n={2} math="\mathbf x=\overrightarrow{OX}=\mathbf a+\mathbf b+\mathbf c"/>
      <p>這個走法讓三個頂點的位置向量各出現一次。先檢查這樣走能不能找到垂心，再回頭問，走別的倍數行不行？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>04</span>{titles[3]}</h2>
      <p>先試著從 B 出發。由<FormulaRef n={2}/>扣掉 <Tex math="\mathbf b"/>，還剩下哪兩支向量？</p>
      <p>在<FigureLink num={3}/>選「平移到頂點」，分別試試從 B、C 出發。如果紅箭頭落在 Y，請比較 Y 和 X 差了哪一支向量。圖中的 M 每次都取新對邊的中點。三次的終點相同，檢查的卻是三條不同的直線。</p>
      <Tex display math="\overrightarrow{BX}=\mathbf x-\mathbf b=\mathbf a+\mathbf c"/>
      <p>例如這一支箭頭與 <Tex math="\overrightarrow{CA}=\mathbf a-\mathbf c"/> 做內積，就只剩 <Tex math="|\mathbf a|^2-|\mathbf c|^2"/>。三次驗證合在一起看。</p>
      <div className="vr-proof">
        <Tex display math="\overrightarrow{AX}\cdot\overrightarrow{BC}=|\mathbf c|^2-|\mathbf b|^2=0"/>
        <Tex display math="\overrightarrow{BX}\cdot\overrightarrow{CA}=|\mathbf a|^2-|\mathbf c|^2=0"/>
        <Tex display math="\overrightarrow{CX}\cdot\overrightarrow{AB}=|\mathbf b|^2-|\mathbf a|^2=0"/>
      </div>
      <p>第一式說 X 在過 A 且垂直於 BC 的直線上。其餘兩式也分別讓 X 落在另兩條高所在的直線上。三個頂點不共線，前兩條高就有唯一交點。因此 X 正是 H，三條高確實共點。這個交點稱為<strong>垂心</strong>。</p>
      <Formula n={3} math="\overrightarrow{OH}=\mathbf a+\mathbf b+\mathbf c"/>
      <details><summary>如果 BC 是直徑，和向量等於零怎麼辦？</summary>
        <p>此時 <Tex math="\mathbf b=-\mathbf c"/>，於是 <Tex math="\mathbf x=\mathbf a"/>，X 就是 A。零向量沒有方向，不能拿它畫一支定方向的箭頭。但 A 一定在過 A 的高上，第一個內積條件仍成立。另外兩條高沿著兩股，也都通過 A。</p>
      </details>
      <h3>沿著高走，該走多遠？</h3>
      <p>剛才從 A 走了兩倍的 <Tex math="\overrightarrow{OM}"/>。只走一倍，終點也在同一條高上。<strong>如果三個頂點都改走一倍，還能相遇嗎？</strong></p>
      <p>把 BC、CA、AB 的中點分別記作 <Tex math="M_a,M_b,M_c"/>。從外心 O 到對邊中點的向量，算作各自的「一步」。從 A、B、C 出發，把各自的一步乘上同一個倍率 k，終點分別記作 X、Y、Z。</p>
      <Tex display math="\begin{aligned}\overrightarrow{AX}&=k\overrightarrow{OM_a}\\\overrightarrow{BY}&=k\overrightarrow{OM_b}\\\overrightarrow{CZ}&=k\overrightarrow{OM_c}\end{aligned}"/>
      <p>下一張圖把 C 沿外接圓移了一點，讓三條路徑更容易分辨。先選「從 A 出發」看清楚一步有多長，再切回「三個終點」。慢慢把 k 從 1 推到 3，留意 X 和 Y 何時交換左右位置。</p>
      <Twice/>
      <div className="vr-k-proof">
        <h3>從 X 到 Y，繞道 A 和 B</h3>
        <p>從 X 到 Y，可以先退回 A，沿 AB 走到 B，再走到 Y。退回 A 的那一段，就把剛才走的向量取負。</p>
        <Tex display math="\begin{aligned}\overrightarrow{XY}&=-\overrightarrow{AX}+\overrightarrow{AB}+\overrightarrow{BY}\\&=\overrightarrow{AB}+k(\overrightarrow{OM_b}-\overrightarrow{OM_a}).\end{aligned}"/>
        <p>兩個中點都用到 C。把它們的位置向量相減，含有 <Tex math="\mathbf c"/> 的項恰好消掉。</p>
        <Tex display math="\begin{aligned}\overrightarrow{OM_b}-\overrightarrow{OM_a}&=\frac{\mathbf c+\mathbf a}{2}-\frac{\mathbf b+\mathbf c}{2}\\&=\frac{\mathbf a-\mathbf b}{2}\\&=-\tfrac12\overrightarrow{AB}.\end{aligned}"/>
        <p>每把 k 增加 1，<Tex math="\overrightarrow{XY}"/> 就減去同一支向量 <Tex math="\tfrac12\overrightarrow{AB}"/>。走兩步，恰好抵消原來的整支 <Tex math="\overrightarrow{AB}"/>。把中點的計算代回上式，就能看出為什麼只有這一種走法。</p>
        <div className="vr-theorem">
          <Tex display math="\overrightarrow{XY}=\left(1-\frac{k}{2}\right)\overrightarrow{AB}"/>
          因為 A、B 是不同的點，只有 <Tex math="1-\tfrac k2=0"/> 時，X 和 Y 才會重合。解出 <strong>k = 2</strong>。
        </div>
        <p>把 A、B 換成 B、C，同樣得到 <Tex math="\overrightarrow{YZ}=(1-\tfrac k2)\overrightarrow{BC}"/>。所以走兩倍時，Z 也到達同一點。由<FormulaRef n={3}/>，這個點正是垂心 H。</p>
        <details><summary>只知道 XY 長 4，能確定倍率嗎？</summary>
          <p>回到<FigureLink num={4}/>，AB 長 8。取向量的長度時，係數要取絕對值。</p>
          <Tex display math="4=\left|1-\frac{k}{2}\right|\times 8"/>
          <p>係數可能是 <Tex math="\tfrac12"/> 或 <Tex math="-\tfrac12"/>，所以 k 可以是 1 或 3。兩次的距離一樣，從 X 指向 Y 的方向卻相反。只量長度，會漏掉這個差別。</p>
        </details>
      </div>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>接著找重心。從 A 沿中線 AM 走，走到哪裡才會對三個頂點一視同仁？走完全程的 t 倍，位置向量是</p>
      <Tex display math="(1-t)\mathbf a+\frac t2\mathbf b+\frac t2\mathbf c."/>
      <p>要讓三支向量的係數相同，就解 <Tex math="1-t=\tfrac t2"/>，得 <Tex math="t=\tfrac23"/>。此時三個係數都是三分之一。</p>
      <Tex display math="\mathbf a+\frac23\overrightarrow{AM}=\frac{\mathbf a+\mathbf b+\mathbf c}{3}"/>
      <p>把 A 換成 B 或 C，沿各自的中線走三分之二，右邊完全一樣。三條中線都到達這個點，它就是重心 G。</p>
      <Formula n={4} math="\overrightarrow{OG}=\frac{\mathbf a+\mathbf b+\mathbf c}{3}"/>
      <p>比較<FormulaRef n={3}/>和<FormulaRef n={4}/>，先猜兩段長度的比，再到圖上核對。小心，第二段從 G 量起。</p>
      <ThreeCenters/>
      <div className="vr-theorem">
        <strong>歐拉線定理</strong>
        <Tex display math="\overrightarrow{OH}=3\overrightarrow{OG}"/>
        當 O 和 G 不重合時，O、G、H 依序共線，且 <Tex math="OG:GH=1:2"/>。這條直線稱為歐拉線。
      </div>
      <p>因為 <Tex math="\overrightarrow{GH}=\overrightarrow{OH}-\overrightarrow{OG}=2\overrightarrow{OG}"/>，從 O 走一份到 G，還要再往同一方向走兩份才到 H。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>06</span>{titles[5]}</h2>
      <p>回到<FigureLink num={5}/>，改看「高」。直角三角形的垂心就在直角頂點。鈍角三角形的垂心跑到外面，得延長邊才能看到兩個垂足。這兩種情況都保留了剛才的長度比。</p>
      <p>再選正三角形。每一條中線同時也是中垂線與高，三心重合。向量等式成了 <Tex math="\mathbf 0=3\mathbf 0"/>，依然成立。但 <Tex math="0:0"/> 沒有意義，一個點也決定不了唯一的直線。</p>
      <details><summary>反過來，三心重合就一定是正三角形嗎？</summary>
        <p>若 O 和 G 重合，<Tex math="\mathbf a+\mathbf b=-\mathbf c"/>。兩邊取長度平方，得到</p>
        <Tex display math="2R^2+2\mathbf a\cdot\mathbf b=R^2."/>
        <p>因此 <Tex math="\mathbf a\cdot\mathbf b=-R^2/2"/>，另外兩對也相同。於是</p>
        <Tex display math="AB^2=|\mathbf a-\mathbf b|^2=3R^2."/>
        <p>同理，BC、CA 的長度平方也都是 <Tex math="3R^2"/>，所以三邊等長。</p>
      </details>
      <details><summary>延伸挑戰　C 繞圓一圈，H 也畫圓嗎？</summary>
        <p>在<FigureLink num={5}/>選銳角，勾選「畫出 H 的軌跡」並移動 C。由<FormulaRef n={3}/>扣掉 <Tex math="\mathbf c"/>，得到 <Tex math="\overrightarrow{CH}=\mathbf a+\mathbf b"/>。只要 A、B 固定，這個向量就不變。</p>
        <p>圖中以 O 為原點，A 是 (−4, −3)，B 是 (4, −3)。因此 H 恆在 C 正下方 6 單位，軌跡是原圓向下平移 6 單位，再去掉 (−4, −9) 和 (4, −9)。這兩點分別對應到 C 和 A、B 重合，此時不成三角形。</p>
      </details>
      <details className="vr-history"><summary>數學史　給你三個中心，能畫回三角形嗎？</summary>
        <p>從三角形找中心，有三種很不同的想法。外心談距離，重心談平均，垂心談垂直。剛才我們用同一組向量把這三個觀點串在一起。十八世紀的歐拉還把問題反過來問。</p>
        <p>歐拉在 1763 年寫成、1767 年刊出的論文中，從三邊長出發，研究垂足與幾個中心的位置。接著他考慮一個逆向問題。假如已知垂心、重心和內心的位置，可以找回原來的三角形嗎？</p>
        <p>留意第三個點。內心是內切圓的圓心，到三邊的距離相等。如果把它換成外心，已知垂心和重心後，外心的位置就已經由歐拉線定理決定了。三個點提供的線索，原來可能有重複。</p>
        <p>本文用高中向量重新推導三心關係。想對照歐拉當年的研究，可以閱讀<a className="vr-source" href="https://scholarlycommons.pacific.edu/euler-works/325/" target="_blank" rel="noopener noreferrer">歐拉典藏 E325 的摘要與原文</a>。</p>
      </details>
      <h3>最後一題　把原點還給坐標紙</h3>
      <p>新圖上只留下 <Tex math="O=(1,2)"/>、<Tex math="G=(3,1)"/>。這次外心離開了坐標原點，你還能找回 H 嗎？</p>
      <CheckPoint id="last-h" question="選出垂心的坐標。" choices={['(9, 3)','(6, −3)','(7, −1)']} feedback={[
        '你把 G 的坐標直接乘了 3。要放大三倍的是從外心 O 出發的位移。','這是從 O 到 H 的位移。再把它加回外心的坐標。','正確。從 O 到 G 是 (2, −1)，走三倍得到 (6, −3)。從 (1, 2) 出發，就到了 (7, −1)。']}/>
      <details><summary>再想一步　換了原點，哪些量不會改變？</summary>
        <p>選外心讓三個平方差同時消失。換到<a className="vr-source" href="#/read/shoelace?part=5&amp;figure=3">鞋帶公式的地界圖</a>，任選一條邊再移動原點。為什麼那一項會變，總面積卻不變？</p>
      </details>
    </section>
  </>;
}
