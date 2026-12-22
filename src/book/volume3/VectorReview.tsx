import { Tex } from '../components/MathFormula';
import { AnswerReview } from './VectorTransfer';

export function Review(){
  return <section id="review">
    <h2>一支箭頭，三種問法</h2>
    <p className="book-prose">設始點 <Tex math="A=(x_1,y_1)"/>、終點 <Tex math="B=(x_2,y_2)"/>，位移 <Tex math="\overrightharpoon{AB}=(a,b)"/>。</p>
    <dl className="vb-table">
      <dt>已知始點和終點</dt><dd>求位移</dd><dd><Tex math="\overrightharpoon{AB}=(x_2-x_1,y_2-y_1)"/></dd>
      <dt>已知始點和位移</dt><dd>求終點</dd><dd><Tex math="B=(x_1+a,y_1+b)"/></dd>
      <dt>已知終點和位移</dt><dd>求始點</dd><dd><Tex math="A=(x_2-a,y_2-b)"/></dd>
    </dl>
    <p className="book-prose">把始點放在原點，終點就落在 <Tex math="(a,b)"/>。這支箭頭的長度是 <Tex math="\sqrt{a^2+b^2}"/>。把箭頭反過來，兩個分量都變號，長度不變。兩端重合時，得到零向量 <Tex math="(0,0)"/>。</p>
    <AnswerReview/>
    <aside className="vb-thought"><b>再往前想</b>　在圖 2 的平行四邊形 OPQS 中，從 O 到 Q 可以經過 P，也可以經過 S。怎麼用每一段的位移，求出全程的位移？</aside>
  </section>;
}
