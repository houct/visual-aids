import {Tex} from '../components/MathFormula';
import {CheckPoint} from './VectorTools';
import {FigureLink} from './ReadingLink';
import {AreaProof,FindPoint,Ratios,SignLab,Transversal,TwoPoints} from './CevaLabs';
import {green,ink,orange,Segment,triangle} from './CevaBoard';

export function CevaCover(){
  const {A,B,C,D,E,F,P,T}=triangle([9,6],true);
  return <svg className="ra-art" viewBox="-24 -6 405 285" aria-hidden="true">
    <defs>
      <pattern id="cv-cover-dots" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r=".95" fill="#b89160" opacity=".42"/>
      </pattern>
    </defs>
    <rect x="-24" y="-6" width="405" height="285" fill="url(#cv-cover-dots)"/>
    <g transform="translate(36 7) scale(.94)">
      <polygon points={[A,B,C].join(' ')} fill="#fffefa" fillOpacity=".67" stroke={ink} strokeWidth="2.3"/>
      <polygon points={[A,P,C].join(' ')} fill="#37a594" opacity=".15"/>
      <polygon points={[T!,A,E].join(' ')} fill="#de8540" opacity=".18"/>
      <Segment a={T!} b={A} dash/>
      <Segment a={A} b={D} color={green}/><Segment a={B} b={E} color={green}/>
      <Segment a={C} b={F} color={green}/><Segment a={T!} b={D} color={orange} w={2.7}/>
      {[A,B,C,D,E,P,F,T!].map(([x,y],i)=>{
        const [u,v]=[[-7,25],[7,25],[0,-13],[18,-5],[-18,-3],[17,3],[0,25],[0,25]][i];
        return <g key={i} transform={'translate('+x+' '+y+')'} fill={i===7?orange:i>4?green:ink}>
          {i>4&&<circle r="11" fillOpacity=".16"/>}
          <circle r={i>4?5.7:4} stroke="#fffefa" strokeWidth="1.6"/>
          <text x={u} y={v} fontSize="19" stroke="#f8eed9" strokeWidth="3" paintOrder="stroke" textAnchor="middle" fontFamily="Georgia" fontWeight="bold" fontStyle="italic">{'ABCDEPF'[i]??'F′'}</text>
        </g>;
      })}
    </g>
  </svg>;
}

export function Ceva({titles}:{titles:readonly string[]}){
  return <>
    <section tabIndex={-1}>
      <h2><span>01</span>{titles[0]}</h2>
      <p>把三角形 ABC 的三條中線畫出來，它們會交在重心。現在把 BC 上的中點往 C 推一點，從 A 畫出的線也要跟著轉。第三條線還能從 C 穿過新的交點嗎？</p>
      <p>在 BC、CA 上分別取內分點 D、E，讓 AD 和 BE 交於 P。把 AB 當成一把長 12 的尺。<strong>只移動尺上的 F，讓 CF 恰好通過 P。</strong></p>
      <FindPoint/>
      <p>第一題中，D 把 BC 分成 2 比 1，E 把 CA 分成 1 比 1。對準 P 時，F 卻把 AB 分成 1 比 2。這兩個顛倒過來的比，是巧合嗎？</p>
      <CheckPoint id="cv-predict" question="如果 BD : DC 和 CE : EA 都是 2 : 1，你猜 AF : FB 是多少？"
        choices={['1 : 2','1 : 4','4 : 1']} feedback={['兩個分點都變了。試著讓它們各貢獻一個 2。','把圖 2 的兩個滑桿都調到 2 : 1，檢查你的猜想。','先看 F 靠近 A 還是 B。若靠近 A，AF 應該比較短。']}/>
    </section>
    <section tabIndex={-1}>
      <h2><span>02</span>{titles[1]}</h2>
      <p>這一次固定作圖規則。先找到交點 P，再從 C 經過 P 畫到 AB，得到 F。無論 D、E 怎麼移動，三條線都會共點。</p>
      <p>讀比值時，沿著三角形的邊走一圈，依序從 B 走到 C、從 C 走到 A、再從 A 走到 B。每一段都用<strong>先走的長度除以後走的長度</strong>。</p>
      <Ratios/>
      <p>當前兩個比都是 2，第三個比就是 <Tex math="\tfrac14"/>。AB 長 12，所以 AF 長 <Tex math="12\times\tfrac15=2.4"/>。F 甚至不在圖 1 的整數刻度上，這也說明了為什麼光靠目測會有困難。</p>
      <div className="vr-theorem">
        <strong>西瓦定理（Ceva’s theorem）</strong>
        <p>在三角形 ABC 的三邊 BC、CA、AB 上分別取內分點 D、E、F。直線 AD、BE、CF 共點，若且唯若</p>
        <Tex display math="\frac{BD}{DC}\cdot\frac{CE}{EA}\cdot\frac{AF}{FB}=1."/>
      </div>
      <p>「若且唯若」包含兩個方向。知道共點，可以推出乘積等於 1。反過來，只要量出三個比，也能判斷三條線是否共點。接下來分別證明。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>03</span>{titles[2]}</h2>
      <p>先假設三線交於 P。連接 P 和三個頂點，三角形被分成三塊。用方括號表示面積，依照每塊所靠的邊命名。</p>
      <div className="cv-defs"><span>x ＝ [PBC]</span><span>y ＝ [PCA]</span><span>z ＝ [PAB]</span></div>
      <AreaProof/>
      <h3>為什麼 BD 和 DC 能量出兩塊面積的比？</h3>
      <p>選第一個比。藍色的 PAB 和橘色的 PAC 有共同的底 AP，所以只要比高。從 B、C 向直線 AD 作垂線，垂足分別是 H、K。</p>
      <p>兩個直角三角形 BDH、CDK 在 D 處的角相等，因此相似，對應斜邊是 BD、DC。於是</p>
      <Tex display math="\frac{[PAB]}{[PAC]}=\frac{BH}{CK}=\frac{BD}{DC}."/>
      <p>若 AD 恰好垂直 BC，兩個垂足都在 D，高就直接是 BD 和 DC。換用 BP、CP 當共同的底，也能做出另外兩個比。</p>
      <Tex display math="\begin{aligned}\frac{BD}{DC}&amp;=\frac{z}{y},\\[4pt]\frac{CE}{EA}&amp;=\frac{x}{z},\\[4pt]\frac{AF}{FB}&amp;=\frac{y}{x}.\end{aligned}"/>
      <p>每一塊面積恰好在分子、分母各出現一次，三個比相乘就全部約掉了。</p>
      <Tex display math="\frac{z}{y}\cdot\frac{x}{z}\cdot\frac{y}{x}=1"/>
      <h3>逆命題的關鍵是分點的唯一性</h3>
      <p>現在只知道三個比的乘積為 1。先遮住 F，讓 AD 和 BE 交於 P，延長 CP 交 AB 於另一個待核對的點 G。由剛證完的方向，G 也使乘積為 1。</p>
      <Tex display math="\frac{AG}{GB}=\frac{AF}{FB}"/>
      <p>若這個比是正數 q，把 AB 分成 <Tex math="q:1"/> 的內分點，從 A 量起必在全長的 <Tex math="\tfrac{q}{1+q}"/> 處。因此 G 和 F 重合，CF 確實經過 P。</p>
      <details><summary>為什麼不能只靠圖 2 證明逆命題？</summary>
        <p>圖 2 每次都先讓三條線共點，再讀出比值。逆命題卻是有人先交給你三個分點，你要保證量到乘積為 1 時，第三條線不會偏掉。上面用 G 找回 F 的一步，正好補足這個保證。</p>
      </details>
    </section>
    <section tabIndex={-1}>
      <h2><span>04</span>{titles[3]}</h2>
      <p>留著 D、E，把剛才三條綠線擦掉。現在只畫一條直線 DE，讓它和直線 AB 相交，這個新交點記作 F′。</p>
      <p>D、E 都在邊的內部。直線 DE 已經從三角形的一邊穿入、另一邊穿出。它如果碰到直線 AB，交點一定在 AB 的延長線上。</p>
      <Transversal/>
      <h3>用一條直線量出三個距離</h3>
      <p>在<FigureLink num={4}/>選第一組，按「畫出三條垂線」。設 A、B、C 到直線 DE 的距離分別為 <Tex math="h_A,h_B,h_C"/>。先看 BC，它在 D 處被橘線截開。</p>
      <p>從 B 和 C 量到橘線的兩個高度，都是把各自到 D 的距離乘上同一個夾角的正弦。因此 <Tex math="BD/DC=h_B/h_C"/>。對 CA 和直線 AB 也做同樣的事。</p>
      <Tex display math="\begin{aligned}\frac{BD}{DC}&amp;=\frac{h_B}{h_C},\\[4pt]\frac{CE}{EA}&amp;=\frac{h_C}{h_A},\\[4pt]\frac{AF'}{F'B}&amp;=\frac{h_A}{h_B}.\end{aligned}"/>
      <p>A、B 雖然在橘線的同一側，從 F′ 看向它們時，用到的仍是同一個角。把三個比相乘，這回消去的是三個距離。</p>
      <div className="vr-theorem">
        <strong>孟氏定理（Menelaus’s theorem）</strong>
        <p>取 BC、CA 的內分點 D、E，以及 AB 延長線上的點 F′。三點 D、E、F′ 共線，若且唯若</p>
        <Tex display math="\frac{BD}{DC}\cdot\frac{CE}{EA}\cdot\frac{AF'}{F'B}=1."/>
      </div>
      <p>這裡仍用普通長度，所以乘積也是 1。要證明反方向，還得回答兩個問題。外分點只有一個嗎？如果 DE 平行 AB，會不會誤判？</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>05</span>{titles[4]}</h2>
      <p>把 A 當成 0、B 當成 1，沿 AB 的方向向右為正。設 T 的坐標為 t。用 <Tex math="\overline{AT}"/> 表示從 A 到 T 的<strong>有向長度</strong>，也就是終點坐標減去起點坐標。</p>
      <Tex display math="\overline{AT}=t,\qquad\overline{TB}=1-t"/>
      <SignLab/>
      <p>當 T 在 AB 之間，兩支箭頭同向。當 T 跑到外面，恰好有一支箭頭反向。這就是負號的來源。換一條邊時，分子與分母仍用同一個正方向。</p>
      <div className="cv-laws">
        <div><strong>西瓦定理　共點</strong><span>三個內分點</span>
          <Tex display math="\frac{\overline{BD}}{\overline{DC}}\cdot\frac{\overline{CE}}{\overline{EA}}\cdot\frac{\overline{AF}}{\overline{FB}}=+1"/>
        </div>
        <div><strong>孟氏定理　共線</strong><span>兩個內分點，一個外分點</span>
          <Tex display math="\frac{\overline{BD}}{\overline{DC}}\cdot\frac{\overline{CE}}{\overline{EA}}\cdot\frac{\overline{AF'}}{\overline{F'B}}=-1"/>
        </div>
      </div>
      <p>這兩式沿用前面約定的分點位置。若題目只寫普通長度，先看清楚第三點在哪一段，才能知道乘積為 1 表示什麼。</p>
      <h3>補完孟氏定理的逆命題</h3>
      <p>設前兩個長度比的乘積是 <Tex math="r"/>。若給定的外分點使三個長度比的乘積為 1，它的有向比就必須是 <Tex math="-1/r"/>。把條件寫成坐標式。</p>
      <Tex display math="\frac{t}{1-t}=-\frac1r\quad\Longrightarrow\quad(1-r)t=1"/>
      <p>若 <Tex math="r=1"/>，等式變成 <Tex math="0=1"/>，沒有解。其實，若 DE 平行 AB，A、B 到 DE 的距離相等，前兩個比相乘就是 <Tex math="h_B/h_A=1"/>。所以有外分點符合條件時，DE 一定與 AB 相交。</p>
      <p>這個交點依剛才的距離證明，也滿足同一個方程式。而 <Tex math="r\ne1"/> 時，方程式只有一個解。給定的外分點就是交點，三點必共線。</p>
    </section>
    <section tabIndex={-1}>
      <h2><span>06</span>{titles[5]}</h2>
      <p>把兩張圖疊在一起。對同一組 D、E，綠色的 F 使三線共點，橘色的 F′ 使三點共線。先猜猜看，當 F 向中點靠近，F′ 也會靠近嗎？</p>
      <Tex display math="r=\frac{BD}{DC}\cdot\frac{CE}{EA}"/>
      <TwoPoints/>
      <p>仍把前兩個比的乘積記作 r。對內分點，解 <Tex math="t/(1-t)=1/r"/>。對外分點，右邊多一個負號。兩個答案可以並排來看。</p>
      <Tex display math="t_F=\frac{1}{1+r},\qquad t_{F'}=\frac{1}{1-r}"/>
      <p>例如，圖 6 的「左外分」給出 <Tex math="r=3"/>。F 在 <Tex math="1/4"/>，F′ 在 <Tex math="-1/2"/>。從 F 到 A、B 的距離比是 1 比 3，從 F′ 量也一樣。</p>
      <h3>外分點跑到哪裡去了？</h3>
      <p>選「兩中點」，把 D 向 C 挪一格，再退回去，接著向 B 挪一格。當 r 從大於 1 變成小於 1，F′ 從左方遠處換到右方遠處。正好等於 1 時，F 落在中點，DE 平行 AB。</p>
      <p>這件事也能反過來想。如果 <Tex math="r=1"/> 而 DE 不平行 AB，就會有一個外分點到 A、B 一樣遠。但在直線 AB 上，只有中點才做得到。</p>
      <CheckPoint id="cv-finish" question="若 BD : DC ＝ 2 : 1，CE : EA ＝ 1 : 2，哪個判斷正確？"
        choices={['F′ 在 A 左側','DE 平行 AB','F′ 在 B 右側']}
        feedback={['左外分要讓 r 大於 1。把這兩個比乘起來試試。','正確。選圖 6 的「另組平行」核對。D、E 都不是中點，F 仍是中點。','右外分要讓 r 小於 1。注意這兩個比互為倒數。']}/>
      <details><summary>向量證明　兩條直線的條件，差在哪個符號？</summary>
        <p>取 C 為原點，令 <Tex math="\mathbf a=\overrightarrow{CA}"/>、<Tex math="\mathbf b=\overrightarrow{CB}"/>。因為兩向量不平行，平面上每個點 X 都有唯一的係數 u、v。</p>
        <Tex display math="\overrightarrow{CX}=u\mathbf a+v\mathbf b"/>
        <p>在這套坐標下，A 是 (1, 0)，B 是 (0, 1)，直線 AB 的方程式是 <Tex math="u+v=1"/>。點 X 在 AB 上時，v 就是從 A 走向 B 的比例 t，所以有向比為 <Tex math="v/u"/>。</p>
        <p>記 <Tex math="p=BD/DC"/>、<Tex math="q=CE/EA"/>，所以 <Tex math="r=pq"/>。由分點公式，</p>
        <Tex display math="D=\left(0,\frac1{1+p}\right),\quad E=\left(\frac q{1+q},0\right)."/>
        <p><strong>共點。</strong>把兩端點坐標代入，就能核對 AD、BE 的方程式。交點 P 的係數同時滿足</p>
        <Tex display math="\begin{aligned}u+(1+p)v&amp;=1,\\ (1+1/q)u+v&amp;=1.\end{aligned}"/>
        <p>兩式相減，得到 <Tex math="pv=u/q"/>。從 C 沿著 CP 走到 F，兩個係數同乘一個數，所以比例不變。</p>
        <Tex display math="\frac vu=\frac1{pq}=\frac1r"/>
        <p><strong>共線。</strong>改求 DE 和 AB 的交點 F′。由 D、E 的坐標核對第一式，再減掉第二式。</p>
        <Tex display math="\begin{aligned}(1+1/q)u+(1+p)v&amp;=1,\\ u+v&amp;=1.\end{aligned}"/>
        <p>這回得到 <Tex math="pv=-u/q"/>，所以</p>
        <Tex display math="\frac vu=-\frac1{pq}=-\frac1r."/>
        <p>若 <Tex math="pq=1"/>，相減會要求 <Tex math="u+v=0"/>，與第二式矛盾。向量算法也替我們找到了平行的特例。</p>
      </details>
      <details><summary>進階補充　這一對內、外分點叫作調和分割</summary>
        <p>當 F、F′ 分別內分、外分 AB，且兩個長度比相同，我們就說 F、F′ 調和分割 AB。用有向比表示，就是把這兩個比再相除，得到 −1。</p>
        <Tex display math="\frac{\overline{AF}}{\overline{FB}}\div\frac{\overline{AF'}}{\overline{F'B}}=-1"/>
        <p>回到<FigureLink num={6}/>，只看 AB 上的四個點。把 D 或 E 移到另一格，只要 DE 不平行 AB，這個值都不變。</p>
      </details>
      <blockquote>三線共點時，消去的是三塊面積。三點共線時，消去的是三個距離。把兩張圖疊在一起，才看清同一個長度比如何決定一內一外兩個點。</blockquote>
    </section>
  </>;
}
