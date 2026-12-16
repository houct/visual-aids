# 第三階段　逐章深度精修交接

起點為 [298 堂逐課盤點](BOOK_PHASE3_AUDIT.md)，上一階段的進度相容與章末題見[前期手冊](BOOK_REVIEW_HANDOFF.md)。表格按驗收批次排列。點序號可查看該章的精修提交，點課號可開啟課頁，老師全展會顯示一組示範狀態。可切換其他值再返回學生模式。

## 怎麼讀這次的改動

- 各章沿用原課號與已完成狀態。A 級保留原設計，B、C 級逐課檢視圖一的目標和最後一題的理由，補出學生容易漏看的關係、錯因、算式或反例。3-1 五堂保留獨立的分鏡。
- 每章一堂在推導中提供可操作的變式。先看任務，再改變條件。選錯也可以反覆試，換例子後再回讀主文。教師可遮住結果，請學生預測下一次改動的影響。
- 教師示範、舊閱讀紀錄、額外探究值分開處理。探究不列入完課門檻。要驗證理解，請學生換一組數或畫出反例。

## 如何複驗

在專案根目錄先跑 `npm.cmd run build` 與 `node scripts/check-review.mjs`。再用 `node scripts/verify-depth.mjs 1` 驗收第一章，數字為下表序號，可以一次指定多章。腳本會在本機啟動預覽，自動讀取 298 堂盤點與實際目錄比對，另以 1360、390 寬度檢查各堂的遷移錯答、改答、完課和頁面溢位。3-1 五堂檢查老師全展，完整路徑另跑 `verify-beats.mjs`。章內探究遍歷各選項或各刻度，核對有不同結果、進度不受影響、老師切換、續讀及重設。

這些是瀏覽器模擬，從已讀到練習的狀態開始，未代替師生真機試教。數學複核請優先看下表的反例、單位與成立條件。驗證整堂從預測開始的流程請沿用前期手冊的指令。

以下指令在 Windows PowerShell 執行。第一行跑全部 32 章，第二行只測各章新增探究及該課的遷移題。需要檢查既有站台時，可先把 `SITE` 環境變數設為站台根網址。

```powershell
node scripts/verify-depth.mjs (1..32)
node scripts/verify-depth.mjs --focus-only (1..32)
```

## 驗收與再版

本次從 `057038e` 開始，先以 [2a1f5cf](https://github.com/houct/visual-aids/commit/2a1f5cf) 留下 298 堂的原始盤點。A 級保留 15 堂。其餘 283 堂中，281 堂調整圖一任務和遷移題的解說或提示，另兩堂改寫斜率的引導。32 個章內探究包含在這 283 堂之內。原先的編號圖、推導與可重做練習仍保留。

| 檢查 | 範圍與判準 |
|---|---|
| 逐章建置 | 每章單獨建置並核對資料，再按課號進入本機預覽頁面。用獨立的專案副本排除編輯中的首頁與延伸閱讀。 |
| 判答 | 1,525 個數值等值式、32 章章末題的獨立計算，另檢查算式優先順序與無效輸入。 |
| 逐課驗收 | 1360 與 390 兩種寬度。293 堂從練習進度進入，檢查遷移錯答與改答。3-1 五堂檢查全展，另走分鏡。 |
| 探究判準 | 32 個探究共 173 個可選位置，兩種寬度共 346 次。另檢查教師示範、錯答回讀和清除進度。 |
| 整堂操作 | 每章重點課從首次預測到完課與重設，32 堂各跑桌機、手機，共 64 次。3-1 另測五堂的逐拍流程。 |
| 相容性 | 6 組舊版進度，第二階段 8 堂代表課以 1360、768、390、320 四種寬度複查。 |

逐章提交後的複查調整包括[斜率引導](https://github.com/houct/visual-aids/commit/24267f1)、[從尚未對摺的第一項數起](https://github.com/houct/visual-aids/commit/b7da069)、[補出公平獨立假設與點數配對](https://github.com/houct/visual-aids/commit/5fa2408)、[標明同頻與合成振幅](https://github.com/houct/visual-aids/commit/6354ed3)、[統一向量比例並補方向](https://github.com/houct/visual-aids/commit/a5de7d8)、[分開反向重疊的力箭頭](https://github.com/houct/visual-aids/commit/47c397b)、[改由直線參數判斷整線是否在面內](https://github.com/houct/visual-aids/commit/7c7bffc)、[讓牛頓法的零點刻度清晰可讀](https://github.com/houct/visual-aids/commit/359b2ba)。

要重跑整堂流程，先用 `npm.cmd run preview -- --host 127.0.0.1 --port 5208 --strictPort` 啟動預覽。另開 PowerShell 執行以下指令。

```powershell
$base = 'http://127.0.0.1:5208'
$codes = Get-ChildItem -LiteralPath src/book/depth/scenes -Filter '*.tsx' | Select-Object -ExpandProperty BaseName
node scripts/verify-chapter3.mjs $base --all $codes
node scripts/verify-beats.mjs $base
node scripts/verify-review.mjs $base
node scripts/verify-representatives.mjs $base
```

### 下一次試教怎麼觀察

先選學生已學過的內容。讓學生看到第一張圖，先別示範操作，請他說「我想弄清楚什麼」。操作後換一組數，收起圖，請他解釋結論何時會失效。教師可記下卡住的那一拍、學生的原話，以及他有沒有回到圖中找理由。

- 若只會把滑桿停在指定數字，先改問題。像單車調度可追問「兩站都沒少車，為什麼還看得到車在移動？」並要求學生說出兩個方向的流量。
- 若把算對一步當作整個方法可行，請他追蹤牛頓法從 0 走四步，寫下每步位置，再判斷是否逼近方程式的根。
- 若找到一個方案就停，回到最後一章，先讓他找出第二個答案，最後追問如何保證沒有第四個。

## 逐章交接

| 序號 | 章別與主題 | 堂數 | 推導中的操作 | 課堂追問與判準 |
|---:|---|---:|---|---|
| [1](https://github.com/houct/visual-aids/commit/f79eb16) | 1　數與式 | 13 | [1-3.5　哪一個常數會讓解消失？](https://houct.github.io/visual-aids/#/book/expressions/5) | 常數為 4 時唯一候選解為 2，原分母為零，故無解。 |
| [2](https://github.com/houct/visual-aids/commit/df0abca) | 2　指數與對數 | 8 | [2-1.5　降了兩成，漲兩成能復原嗎？](https://houct.github.io/visual-aids/#/book/powers/5) | 先縮兩成再漲兩成只有 96。第二次增加 25% 才回到 100。 |
| [3](https://github.com/houct/visual-aids/commit/0182a50) | 3　直線與圓 | 19 | [3-2.4　把兩個小數都四捨五入，訂單就能做嗎？](https://houct.github.io/visual-aids/#/book/linear-programming/4) | 各三盒兩種材料都超用。三張中 A 三盒、B 兩盒可行且賺 130 元。 |
| [4](https://github.com/houct/visual-aids/commit/9f97a46) | 4　多項式函數 | 19 | [4-4.3　碰到零就一定換邊嗎？](https://houct.github.io/visual-aids/#/book/polynomial-inequalities/3) | 二次折返、三次穿越。即使切線水平也可能變號。 |
| [5](https://github.com/houct/visual-aids/commit/1324a81) | Ⅱ·1　數列與級數 | 13 | [Ⅱ·1-2.3　只漏了一個接力步驟](https://houct.github.io/visual-aids/#/book/recursion/3) | 第 5 項要另有證據。接著改問若只能每次跳兩步，需要幾個起點。 |
| [6](https://github.com/houct/visual-aids/commit/9b9bc45) | Ⅱ·2　數據分析 | 7 | [Ⅱ·2-1.2　盒子一模一樣，八筆資料也會一樣嗎？](https://houct.github.io/visual-aids/#/book/one-variable/2) | 把 4、6 換成 3、7。還能怎麼改資料而保留五數摘要？ |
| [7](https://github.com/houct/visual-aids/commit/12ac65b) | Ⅱ·3　排列組合與機率 | 9 | [Ⅱ·3-4.1　兩個點數和，哪個更值得押？](https://houct.github.io/visual-aids/#/book/probability/1) | 和 4、10 各三格。用每顆點數變成 7 減原點數來解釋一一對應。 |
| [8](https://github.com/houct/visual-aids/commit/899d210) | Ⅱ·4　三角比 | 8 | [Ⅱ·4-3.1　一條測距記錄能定位嗎？](https://houct.github.io/visual-aids/#/book/triangle-laws/1) | 半徑與垂距比較，判斷直線上可能有零、一、兩站。改成射線須再查方向。 |
| [9](https://github.com/houct/visual-aids/commit/3f2b453) | ⅢA·1　三角函數 | 12 | [ⅢA·1-4.2　兩個波峰能一起到嗎？](https://houct.github.io/visual-aids/#/book/wave-sums-a/2) | 同相、相差四分之一圈、反相對應振幅 7、5、1。 |
| [10](https://github.com/houct/visual-aids/commit/b0a7f6b) | ⅢA·2　指數與對數函數 | 9 | [ⅢA·2-1.1　填回消失的中間一格](https://houct.github.io/visual-aids/#/book/exponential-graphs-a/1) | 25.5 平分差，12 才平分倍率。分別驗算兩段的商。 |
| [11](https://github.com/houct/visual-aids/commit/425c194) | ⅢA·3　平面向量 | 8 | [ⅢA·3-1.3　兩個方向何時只剩一個？](https://houct.github.io/visual-aids/#/book/vector-combinations-a/3) | 兩個平行向量組成的每一步都缺少鉛直分量。反問橫軸上的點有幾種走法。 |
| [12](https://github.com/houct/visual-aids/commit/bdf6077) | ⅢB·1　週期性現象 | 6 | [ⅢB·1-2.3　亮度相同，是正亮起來還是暗下去？](https://houct.github.io/visual-aids/#/book/periodic-models-b/3) | 兩個片頭從 50 出發，只有下降的一段在第 2 秒到達 20。 |
| [13](https://github.com/houct/visual-aids/commit/597a8a7) | ⅢB·2　指數與對數應用 | 6 | [ⅢB·2-2.3　直線是資料給的，還是尺給的？](https://houct.github.io/visual-aids/#/book/log-scales-b/3) | 改變縱軸而不改資料。每期翻倍不代表每期增加同樣件數。 |
| [14](https://github.com/houct/visual-aids/commit/fa7a49a) | ⅢB·3　向量與面積 | 5 | [ⅢB·3-1.2　兩人都用力，車子能不動嗎？](https://houct.github.io/visual-aids/#/book/resultant-vectors-b/2) | 夾角達 180 度才能抵消。若兩個力的大小不同，還有可能嗎？ |
| [15](https://github.com/houct/visual-aids/commit/4451a37) | ⅣA·1　空間向量 | 7 | [ⅣA·1-1.2　從上面看交叉，真的能換道嗎？](https://houct.github.io/visual-aids/#/book/space-coordinates-a/2) | 調成零高差才相交。遮住側視圖，說明為什麼只看俯視不能下結論。 |
| [16](https://github.com/houct/visual-aids/commit/dd8c77c) | ⅣA·2　空間直線與平面 | 5 | [ⅣA·2-2.2　沒有唯一交點，還有幾種可能？](https://houct.github.io/visual-aids/#/book/space-lines-a/2) | 方向平行後還要代起點，區分沒有交點與整線在面內。 |
| [17](https://github.com/houct/visual-aids/commit/56dee06) | ⅣA·3　條件機率 | 4 | [ⅣA·3-1.2　兩件事不能一起發生，會彼此無關嗎？](https://houct.github.io/visual-aids/#/book/conditional-a/2) | 比較重疊一張與不重疊。最後把 A 改成空集合，檢查哪項前提失效。 |
| [18](https://github.com/houct/visual-aids/commit/e6d431a) | ⅣA·4　矩陣 | 8 | [ⅣA·4-3.2　先轉再翻，終點一樣嗎？](https://houct.github.io/visual-aids/#/book/linear-maps-a/2) | 交換次序後分別到達不同象限。矩陣乘積從右邊的操作先讀。 |
| [19](https://github.com/houct/visual-aids/commit/4a2f5b9) | ⅣB·1　空間觀念 | 6 | [ⅣB·1-2.2　同一個盒子，攤哪兩面走得最短？](https://houct.github.io/visual-aids/#/book/perspective-b/2) | 比較三個展開矩形的對角線平方，區分表面最短路和穿過內部的空間對角線。 |
| [20](https://github.com/houct/visual-aids/commit/1776f54) | ⅣB·2　數學與生活 | 6 | [ⅣB·2-2.3　站裡數量沒變，車子有沒有移動？](https://houct.github.io/visual-aids/#/book/transition-b/3) | 分配 80 和 40，流量都是 20。區分狀態不變和沒有移動。 |
| [21](https://github.com/houct/visual-aids/commit/e05f97d) | 甲上·1　極限與函數 | 13 | [甲上·1-4.1　補哪個點，才真的連起來？](https://houct.github.io/visual-aids/#/book/function-limits-ma/1) | 移動點值無法改變兩側極限。只有補在共同極限的高度才連續。 |
| [22](https://github.com/houct/visual-aids/commit/df01d12) | 甲上·2　導數與應用 | 12 | [甲上·2-4.1　切線每次都畫對，為何找不到根？](https://houct.github.io/visual-aids/#/book/newton-optimization-ma/1) | 0 與 1 都非根，卻每兩步回到原處。問學生為何只檢查導數非零還不夠。 |
| [23](https://github.com/houct/visual-aids/commit/ce6c617) | 甲上·3　積分與應用 | 11 | [甲上·3-2.1　回到起點就沒有走路嗎？](https://houct.github.io/visual-aids/#/book/fundamental-theorem-ma/1) | 回程 3 公尺時位移為零，路程為 6。請用速度圖指出哪部分應取絕對值。 |
| [24](https://github.com/houct/visual-aids/commit/b5fb938) | 甲下·1　機率分布 | 10 | [甲下·1-2.2　獎金相同，配對不同](https://houct.github.io/visual-aids/#/book/spread-independence-ma/2) | 重疊 0、1、2 張，總獎金變異數分別為 0、0.5、1。兩人各自的分布沒變。 |
| [25](https://github.com/houct/visual-aids/commit/5a03415) | 甲下·2　複數與方程式 | 10 | [甲下·2-4.2　除以三以前，先多繞一圈呢？](https://houct.github.io/visual-aids/#/book/polar-powers-ma/2) | 依次得到 60、180、300、420 度。最後一個與第一個重合。 |
| [26](https://github.com/houct/visual-aids/commit/c74581a) | 甲下·3　二次曲線 | 10 | [甲下·3-4.2　第三站應該蓋在哪一側？](https://houct.github.io/visual-aids/#/book/conic-models-ma/2) | 第三站不能再落在兩個候選點的中垂線。兩個原始距離要按站別驗回。 |
| [27](https://github.com/houct/visual-aids/commit/8cdb1b5) | 乙上·1　極限與函數 | 10 | [乙上·1-2.1　這份價目表，每件包裹都只收一次嗎？](https://houct.github.io/visual-aids/#/book/function-views-mb/1) | 左段含端點也能構成函數，但不符「滿 2 公斤加價」。區分定義和題意。 |
| [28](https://github.com/houct/visual-aids/commit/2ebe2c8) | 乙上·2　微分與應用 | 11 | [乙上·2-3.3　只靠符號，拼回上升和下降](https://houct.github.io/visual-aids/#/book/curve-signs-mb/3) | 中間要下降，兩側上升。整圖上移仍能滿足同一張符號表。 |
| [29](https://github.com/houct/visual-aids/commit/5b52a82) | 乙上·3　積分與應用 | 9 | [乙上·3-3.2　把三桶水重新分平](https://houct.github.io/visual-aids/#/book/total-average-mb/2) | 每桶 3 公升才守住總量。把離散的三桶改成流量曲線，追問水平長方形面積。 |
| [30](https://github.com/houct/visual-aids/commit/7aa98c7) | 乙下·1　機率與統計 | 9 | [乙下·1-4.1　只算剛好命中，會漏掉什麼？](https://houct.github.io/visual-aids/#/book/claim-check-mb/1) | 圈入 3 與 4，機率為 5/16。再問若事先懷疑偏低，該從哪一端加。 |
| [31](https://github.com/houct/visual-aids/commit/81da883) | 乙下·2　複數與方程式 | 8 | [乙下·2-2.1　哪一格讓答案差了 12？](https://houct.github.io/visual-aids/#/book/conjugate-tools-mb/1) | 右下格是負 6，將它當正 6 恰差 12。追問哪兩格決定虛部。 |
| [32](https://github.com/houct/visual-aids/commit/89dbbc0) | 乙下·3　線性規劃 | 7 | [乙下·3-3.3　最多能裝幾批？有幾種裝法？](https://houct.github.io/visual-aids/#/book/optimal-plans-mb/3) | 先用資源總量排除 7 批，再代回兩式證明 6 批恰有三種排法。 |
