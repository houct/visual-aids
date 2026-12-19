import {Tex} from '../components/MathFormula';
import {FigureLink} from './ReadingLink';
import {Formula} from './LabTools';
import {CheckPoint} from './VectorTools';
import {BowTie,CancelEdges,Laces,MovingD,Surveys} from './ShoelaceLabs';

export function Shoelace({titles}:{titles:readonly string[]}){
  return <>
    <section tabIndex={-1}>
      <h2><span>01</span>{titles[0]}</h2>
      <p>學校打算把一塊長 6 公尺、寬 4 公尺的空地改成菜園。北側有棵大樹，大家決定留一塊三角形空地，讓人可以走到樹下。</p>
      <p>沿著菜園走一圈，從左下角 A 出發，依序經過 B、C、D、E，再回到 A。小綺量了外框和凹口。阿展則站在 A，拉了兩條繩子，分別連到 C 和 D。</p>
      <Surveys/>
      <p>兩個人都會用底乘高除以二。即使每一個三角形的面積都算對了，能不能直接把它們加起來？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>02</span>{titles[1]}</h2>
      <p>在<FigureLink num={1}/>選「拆開 ABC 核對」。沿著 BD 剪開後，把兩張清單放在一起看。用方括號表示三角形的普通面積。</p>
      <div className="vr-ledger">
        <div>原來的 12 <span>[ABD] ＋ [BCD] <b>＋ [ACD]</b></span></div>
        <div>菜園的面積 <span>[ABD] ＋ [BCD] <em>＋ [ADE]</em></span></div>
      </div>
      <details><summary>不用行列式，怎麼算出斜線區的 3？</summary>
        <p>ABD 以 AB 為底，底長 6、高 1，面積是 3。BCD 以直立的 BC 為底，底長 4，從 D 水平量到 BC 的距離是 3，面積是 6。從 ABC 拿掉這兩塊，就剩下斜線區。</p>
        <Tex display math="[ACD]=12-3-6=3"/>
      </details>
      <p>注意斜線區 ACD 跨過了菜園的邊界。一部分落在空地，另一部分和黃色的 ADE 重疊。既然最後要加上<strong>完整的 ADE</strong>，就得讓 ABC 只留下 ABD 和 BCD。換句話說，要從 12 裡扣回整個 ACD。</p>
      <p>如果只刪掉額外加上的 3，仍有 18。試著在圖中選「改為 −3」，看看剩下的三塊如何拼在一起。</p>
      <Tex display math="12\underbrace{-\,3}_{\text{扣回 ACD}}+6=15"/>
      <p>把 <Tex math="+3"/> 改成 <Tex math="-3"/>，一次就少了 6。假如改天樹下的通道換了位置，還要在同一項前面寫負號嗎？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>03</span>{titles[2]}</h2>
      <p>把 A 定為原點，B、C、E 的坐標依序為 (6, 0)、(6, 4)、(0, 4)。讓 D 沿著離底邊 1 公尺的水平線滑動，寫成 <Tex math="D=(x,1)"/>。</p>
      <p>先不動手。想像 D 滑到最右邊，三角形 CDE 的底和高會改變嗎？再試試看，哪一張測量單上的數字跟著跑？</p>
      <MovingD/>
      <p>AC 的方程式是 <Tex math="y=\tfrac23 x"/>。代入 <Tex math="y=1"/> 得到 <Tex math="x=1.5"/>。在這裡，從 A 看出去，AC 和 AD 正好指向同一個方向。</p>
      <blockquote>凹口一直都在，負號卻只在 D 越過 AC 後才出現。真正改變的是從 AC 轉向 AD 的方向。</blockquote>
    </section>
    <section tabIndex={-1}>
      <h2><span>04</span>{titles[3]}</h2>
      <p>站在原點 O，依序望向兩點 <Tex math="U=(u,v)"/> 和 <Tex math="V=(s,t)"/>。從第一支向量轉向第二支，取小於半圈的轉角。逆時針把面積記為正，順時針記為負，共線時記為零。這就是三角形 OUV 的<strong>有向面積</strong>。</p>
      <p>把兩個坐標交叉相乘，再拿第一個乘積減掉第二個，得到二階行列式。它正好是有向面積的兩倍。</p>
      <Formula n={1} math="\det(U,V)=\begin{vmatrix}u&v\\s&t\end{vmatrix}=ut-vs"/>
      <details><summary>為什麼交叉相乘會算到面積？</summary>
        <p>先假設 <Tex math="U\ne O"/>。把向量 <Tex math="(u,v)"/> 逆時針轉 90° 得到 <Tex math="(-v,u)"/>。除以底長 <Tex math="L=\sqrt{u^2+v^2}"/>，就是朝底邊左側的單位法向量。</p>
        <p>將 <Tex math="(s,t)"/> 投影到這個方向，可得帶正負號的高。底乘高便是平行四邊形的有向面積。</p>
        <Tex display math="L\cdot\frac{(-v,u)\cdot(s,t)}{L}=ut-vs"/>
        <p>三角形只占一半。若 U 就是 O，底長和交叉乘積之差都等於零，結果也成立。</p>
      </details>
      <p>回到菜園。對 C → D 這條邊，從 A 看出去得到</p>
      <Tex display math="\frac{6\cdot 1-4x}{2}=3-2x."/>
      <h3>從五個行列式，穿出兩排鞋帶</h3>
      <p>先把 D 放回 (3, 1)。沿地界走一圈，每條邊都和原點 O 圍出一個三角形。假如 O 就在 A，第一塊和最後一塊面積是零，中間三塊恰好是剛才的 12、−3 和 6。</p>
      <p>把 A 到 E 依序編成第 1 到第 5 點，坐標仍從 O 量起。設五塊的有向面積之和為 S，先把 2S 的五項逐行寫開。最後一行怎麼又用到了第 1 點？</p>
      <div className="vr-expand">
        <div><b>邊</b><b>2S</b><b className="vr-forward">↘ 第一個積</b><b> </b><b className="vr-backward">↙ 第二個積</b></div>
        {[1,2,3,4,5].map((i)=>{
          const j=i%5+1;
          return <div key={i}>
            <span>{'ABCDE'[i-1]} → {'ABCDE'[j-1]}</span>
            <span>{i===1?'=':'+'} (</span>
            <Tex className="vr-forward" math={'x_'+i+'y_'+j}/>
            <span>−</span>
            <Tex className="vr-backward" math={'y_'+i+'x_'+j}/>
            <span>)</span>
          </div>;
        })}
      </div>
      <p>第五條邊由 E 回到 A，所以出現 <Tex math="x_5y_1-y_5x_1"/>。把括號拆開，綠色那一欄乘積的和記為 P，橘色那一欄的和記為 Q。代回菜園的坐標試試。</p>
      <div className="vr-formulas">
        <b className="vr-forward">↘ 左上乘右下</b>
        <Tex display math="P=0+24+6+12+0=42"/>
        <b className="vr-backward">↙ 右上乘左下</b>
        <Tex display math="Q=0+0+12+0+0=12"/>
        <Tex display math="S=\frac{42-12}{2}=15"/>
      </div>
      <p>把坐標上下排列，兩個方向的乘法會交叉成鞋帶的樣子。換成任意一個邊界不自交的 n 邊形，做法一樣。從第一點 <Tex math="(x_1,y_1)"/> 依序繞到第 n 點，最後一項要從第 n 點接回第一點。這就是<strong>鞋帶公式</strong>的展開式。</p>
      <div className="vr-formulas">
        <Tex display math="P=x_1y_2+x_2y_3+\cdots+x_ny_1"/>
        <Tex display math="Q=y_1x_2+y_2x_3+\cdots+y_nx_1"/>
        <Tex display math="S=\frac{P-Q}{2},\qquad \text{面積}=|S|"/>
      </div>
      <p>拿<FigureLink num={3}/>的 D → E 和 E → A 練習。勾選「隱藏答案」，先心算再核對。即使最後一項剛好是 0，也別漏掉回程。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>一次只改一件事。先反向走一圈，再換一個起點。最後把原點移到凹口裡的 (3, 3)。哪些數字改變了？</p>
      <Laces/>
      <p>反向走，兩排乘積互換，S 變號。改從 B 出發，只是把第一項挪到最後一項。移動原點更有意思，每條邊算出來的值都可能改變，整圈的和卻不動。</p>
      <h3>為什麼只算外框就夠了？</h3>
      <p>回到<FigureLink num={1}/>拆好的三塊地。把每個三角形都逆時針走一遍。每條內邊都會被走兩次，恰好一去一回。</p>
      <CancelEdges/>
      <p>例如 <Tex math="\det(B,D)=-\det(D,B)"/>，所以 BD 的兩項相消，AD 也一樣。剩下五項，正好從 A 繞菜園一圈。</p>
      <p>還差一個理由。原點可以遠在田外，為什麼每個三角形的三條邊加起來仍會給出正確面積？以逆時針的 ABC 為例，用字母代表各點相對於任意原點的位置向量。把底和另一邊都從 A 量起。利用行列式對向量加減的分配律、交換次序會變號，以及兩列相同時值為零，得到</p>
      <Tex display math="\begin{aligned}&\det(B-A,C-A)\\&=\det(B,C)-\det(B,A)\\&\quad-\det(A,C)+\det(A,A)\\&=\det(A,B)+\det(B,C)\\&\quad+\det(C,A).\end{aligned}"/>
      <p>左邊只用兩個坐標差，換原點也不變。右邊就是三條邊的貢獻。每個簡單多邊形都能沿內部對角線分割成三角形，因此同樣的抵消適用於任意邊數。<strong>整圈加完，最後才取絕對值。</strong></p>
      <p>這也解釋了為何可以放心把原點移到凹口裡。原點移動時，每個三角形的三條邊各自貢獻多少會變，三項的總和卻是同一個底和高所決定的。</p>
      <details className="vr-advanced"><summary>進階補充　把鞋帶公式寫短</summary>
        <p>大寫希臘字母 Σ 在這裡代表「依次相加」。下方的 <Tex math="i=1"/> 是第一項，上方的 n 是最後一項。輪到第 n 項時，約定 <Tex math="(x_{n+1},y_{n+1})=(x_1,y_1)"/>。</p>
        <Tex display math="S=\frac12\sum_{i=1}^{n}(x_i y_{i+1}-y_i x_{i+1})"/>
        <p>試把 i 換成 1、2，直到 n。每一項都對應到表裡的一個叉。把正、負兩組分開，就得到前面的 P 和 Q。</p>
      </details>
    </section>
    <section tabIndex={-1}>
      <h2><span>06</span>{titles[5]}</h2>
      <p>假如測量單只留下四個坐標，卻弄丟了走訪順序，會有什麼麻煩？把同一組點連成蝴蝶結，再和沿外框走的結果比較。</p>
      <BowTie/>
      <p>蝴蝶結的兩瓣底長都是 4，高都是 2，各占 4 平方單位。上瓣逆時針，下瓣順時針。鞋帶公式算出的零，說的是<strong>兩瓣的有向面積互相抵消</strong>。要量兩瓣共占多少地方，得在交點拆開來算。</p>
      <h3>換一塊地試試</h3>
      <p>依序連起 (1, 1)、(5, 1)、(5, 4)、(3, 2)、(1, 4)，再回到起點。最後一條邊的交叉乘積之差是多少？</p>
      <CheckPoint id="closing" question="選出閉合邊對 2S 的貢獻。" choices={['−3','0','+3']} feedback={[
        '對。最後一列接回第一列，得到 1 × 1 − 4 × 1 = −3。','這次起點離開了原點。別漏掉 (1, 4) 走回 (1, 1) 的這條邊。','這是從起點走向最後一點的值。請把順序倒過來。']}/>
      <details><summary>核對整圈與反向的答案</summary>
        <Tex display math="2S=-4+15-2+10-3=16"/>
        <p>原方向的有向面積為 8，反向為 −8。也可用外框驗算，長方形面積 12 減去凹口的 4，正好是 8 平方單位。</p>
      </details>
      <details><summary>再想一步　原點放哪裡都一樣嗎？</summary>
        <p>量土地時，選哪裡當原點都不影響面積。如果問題換成「怎麼用內積找出三角形的垂心」，有個位置能讓計算格外簡單。到<a className="vr-source" href="#/read/euler-line?part=2">歐拉線專題的原點實驗</a>試試看。</p>
      </details>
    </section>
  </>;
}
