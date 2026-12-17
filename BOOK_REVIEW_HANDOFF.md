# 活課本精修交接

2026-12-17　從[開發手冊](DEV_HANDOFF.md)、[精修準則](BOOK_REVIEW.md)進入。正式課程共十冊 298 堂，其中 293 堂採用共用引導課，3-1 的五堂有各自的分鏡。兩篇延伸閱讀獨立於完課進度。

要精修單堂課，先看[共用元件與自動驗收盤點](#reuse-audit)。教學取捨見[作答方式](BOOK_REVIEW.md#answer-design)與[ⅢA·3-1.1 案例](BOOK_REVIEW.md#vector-example)。

## 第一階段　建立教材可信度

### 教師上課時可以看什麼

1. 先讓學生各自猜。選完只記下想法，完成觀察後才核對。請學生指出圖上的證據。老師全展可先備課，返回後以學生的紀錄為準。
2. 一組練習完成即可繼續。答對部分欄位可以累積進度，換題不會把同一組練習重複計滿。百分比表示閱讀進程。3-1.5 只計實際完課堂數，跳讀最後一堂不會取得全章完成標記。
3. 每章最後一堂先獨立算出一個量，再判斷原來的遷移題。若學生只會算，請他說出所算的量為什麼有用。若只答對選項，請追問換一個條件後原結論是否成立。全套 32 題的[題幹、提示與理由](src/book/checkpoints.ts)可直接用於備課。
4. 首頁的[沿街距離](https://houct.github.io/visual-aids/#/read/city-circle)適合接在距離單元後，[共同量尺](https://houct.github.io/visual-aids/#/read/common-measure)適合接在無理數後。可由首頁進入，也能直接分享連結。

### 可複查的修改

| 範圍 | 原有風險 | 複查重點 |
| --- | --- | --- |
| 全套預測 | 先看圖示或提示就知道猜對與否 | 猜錯也能進圖，觀察後再回顧。3-1.1、3-1.2 不讓黑熊代選。 |
| 探究與遷移 | 連續按同一位置也能通過多課 | 固定題庫排序，逐冊按選項數檢查。各位置次數最多相差 1，連續同位置最多 3 課。遷移題正解位置合計 133、128、32，第三格只出現在三選題。 |
| 1-1.1 至 1-2.2 | 負數方向、循環節、兩端界限與距離兩解容易只做一半 | 詳見[六堂紀錄](BOOK_REVIEW.md)。循環小數填整個最簡分數，木條題另外判讀端點，找兩解要寫齊。 |
| 2-1.3 至 2-1.5、2-2.1、4-3.4 | 問一個量，卻要學生自行推測倍率 | 直接收 1/9、2.67、0.0119、3.2、1.21、0.001、0.01 等題目所求。指定形式和一般數值題分開判定。 |
| Ⅱ·2-2.3、ⅣA·3-2.2 | 公式跳步、混淆條件母群 | 保留殘差和為零、平移與配方的論證。從兩個抽取方向寫出同一個交集，確認分母含兩倉。 |
| 乙上·2-4.1 | 把某點的邊際成本當成下一本報價 | 預測可選資料不足。得知模型後再算實付，請學生比較固定單價與二次成本。 |

逐課備課用 `node scripts/check-review.mjs --list`。清單從實際題庫產生，依課號搜尋即可對照先備、預測、操作、遷移與理由。3-1 請另讀[第三章手冊](CHAPTER3_HANDOFF.md)。數值等價檢查透過同一判答器測試不同寫法，無法證明題幹和答案本身正確。32 道章末題另以題目條件列式交叉驗算。

### 續讀與維護

保留原本的 localStorage 鍵。1-1.3 舊分子、分母都有填對才折算成一個完整分數。1-1.4、1-2.1、1-2.2 保留舊練習已開放的檢核，切換題意的欄位可補答。已完課者直接回讀章末推導，未完成者要通過新數值題。原題僅變更單位或選項排序時，既有已解紀錄繼續有效。清除瀏覽資料仍會遺失本機紀錄。

### 驗收紀錄

第一階段在本機 Chrome 分批跑完。合併首輪與補測的唯一課號及寬度，293 堂在 1360、390 共 586 組通過，另有 3-1 的 10 組。章末題 32 堂另測 768。舊紀錄回放涵蓋 1-1.3、1-1.4、1-2.1、1-2.2、4-4.4、3-1.5。等值算式涵蓋 1,525 個數值欄位。首頁測 1360、390，兩篇延伸閱讀測 1280、390、320。

### 複驗

在專案根目錄執行。預覽伺服器保持開啟，其餘命令另開終端機。Chrome 或 Edge 可用，Windows 預設安裝路徑見各腳本。

```powershell
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 5204 --strictPort
$site = "http://127.0.0.1:5204"
node scripts/check-review.mjs
node scripts/check-math-expression.mjs
node scripts/verify-chapter3.mjs $site --all
node scripts/verify-chapter3.mjs $site --all --finales --tablet --reduce
node scripts/verify-beats.mjs $site
node scripts/verify-review.mjs $site
node scripts/verify-readings.mjs $site
node scripts/verify-home.mjs
```

`--all` 走 293 堂共用課，可接空格分隔的課號縮小範圍。3-1 五堂用 `verify-beats`。平板指令只測 32 道章末題，去掉 `--reduce` 可另測正常動畫。瀏覽器尺寸模擬不能取代真機、數學教師逐題審閱或學生試教。課堂觀察建議記下首次卡住的位置、原話及是否能獨立解釋換條件後的答案。

<a id="representative-lessons"></a>

## 第二階段　精修代表性課程

第一階段基準為 [35fd235](https://github.com/houct/visual-aids/commit/35fd235d9b13025b2c46ed4d1036d2b4e2cfe3bf)。以下連結開啟學生課頁。備課時可按「老師全展」先看一組有代表性的結果，改動後切回，學生原本的操作不變。

| 課程 | 先聽學生怎麼想 | 在哪裡試 | 能說清楚的證據 |
| --- | --- | --- | --- |
| [1-1.1 放大數線](https://houct.github.io/visual-aids/#/book/real-numbers/1) | 兩個相鄰的百分位之間還有數嗎？ | 三一律後，選左半、右半，連做四次。 | 更負的數在左。每次中點都嚴格介於兩端，程式停止放大和數線性質是兩回事。 |
| [1-1.3 循環小數](https://houct.github.io/visual-aids/#/book/real-numbers/fractions) | 看到 27 就寫 27/99，從哪一位開始錯？ | 錯位相減後選分數，逐位對照。 | 27/99 在第三位分岔，27/90 在第一位就不同。只有 7 重複時，用 100x 減 10x 得 90x = 25。 |
| [3-1.5 距離與對稱](https://houct.github.io/visual-aids/#/book/lines-and-slope/5) | 鏡面縮短後，原來的最短路一定走得通嗎？ | 保留原翻摺。完課整理後，移動鏡子的左端。 | 拉直後總下降 6，抵達鏡面時只下降 2，水平也走了三分之一。交點在 3。左端超過 3，等號條件失效。 |
| [Ⅱ·2-2.3 迴歸直線](https://houct.github.io/visual-aids/#/book/two-variables/3) | 殘差和是零就能選出最佳線嗎？ | 從平移推到配方之前，比較斜率 0、1.5、3 的正方形。 | 三次殘差和都是零，平方和依序為 6、1.5、6。中間殘差固定，旁邊兩個平分 −1 時最佳。 |
| [ⅢA·1-2.2 正弦與餘弦](https://houct.github.io/visual-aids/#/book/trig-graphs-a/2) | 轉四分之一圈，哪一個坐標會變成高度？ | 在平移公式後，分別從第二、第三象限轉動。 | 2π/3 和 4π/3 的橫坐標同為 −1/2。逆時針轉 90° 後，兩個高度都等於 −1/2。再說明鏡射的效果。 |
| [ⅣA·3-2.2 貝氏定理](https://houct.github.io/visual-aids/#/book/bayes-a/2) | 已知藍標，分母該用 30、38 還是 100？ | 兩倉各自的藍標率不變，把件數換成 30、70。點選仍有可能的組別。 | 甲倉藍標有 24 件，乙倉有 14 件。甲倉在藍標中占 24/38，和甲倉內的藍標率 24/30 意義不同。 |
| [甲上·2-1.1 導數](https://houct.github.io/visual-aids/#/book/derivative-meaning-ma/1) | 拍得夠近就一定有瞬間速度嗎？ | 差商化簡後，讓同一時間差作用在拋物線與折線。 | 各自離第 2 秒 0.01 秒，兩側速度是 3.99 和 4.01。折線兩側則始終為 −1 和 1。用差商的左右極限說明，有限次取樣只提供線索。 |
| [乙下·3-3.1 線性規劃](https://houct.github.io/visual-aids/#/book/optimal-plans-mb/1) | 試過幾張班表，如何排除沒試過的方案？ | 並列最佳的推導後，調整工時與耗材限制的比重，配出甲每小時 125 元。 | 取工時式 75%、耗材式 25%，上界為 650 元。兩個比重皆正，必須同時取等，只有 (2, 4) 達到。 |

### 讀者狀態與複驗

- [八個探究](src/book/review/Reasoning.tsx)保留一個可重現圖形的值。七堂共用課寫在 `experiment`，鏡面寫在 `mirrorEdge`。預覽值只存在老師模式，重設後重新開始。舊紀錄沒有這兩個欄位也能開啟。
- [共用引導](src/book/chapter3/GuidedLesson.tsx)把操作放在規律和例題之間。必要理由分在 `proof[0]` 與可選欄位 `conclusion`，兩者都屬於可回讀的正文。1-1.3 另保留純循環、混循環的並排比較。3-1.5 在[課末整理](src/book/chapters/SlopeLesson5.tsx)之後才挑戰有限鏡面。
- 先看初讀，再改條件、回讀。這八個探究提供自我核對，進度不要求特定操作次數。教師追問可用上表最後一欄，避免把學生碰到一次正解當成已經理解。

```powershell
node scripts/verify-representatives.mjs $site --shots
node scripts/verify-chapter3.mjs $site --all 1-1.1 1-1.3 Ⅱ·2-2.3 ⅢA·1-2.2 ⅣA·3-2.2 甲上·2-1.1 乙下·3-3.1
node scripts/verify-beats.mjs $site 5
```

第一支在隔離瀏覽器中從前一拍載入，測試替代操作、提示、進度、老師模式、重整與重設。本機獨立建置在 1360、768、390、320 四種寬度各八組，共 32 組通過。768 使用一般動畫，其餘使用減少動態效果。可省略 `--shots`，加上它會把畫面存到本機的 `docs/review-screens`。後兩支從課首走到完課，補足前一支跳過的流程。代表課的桌機、手機主線及六組舊進度回放均通過。

下一輪試教請先觀察兩件事。學生能否在不打開老師全展時自己選一個能推翻原猜測的例子？關掉圖後，是否能把圖上的變化寫成一句理由或一行算式？目前未收集班級試教、實體觸控裝置或讀屏軟體的實測資料。

<a id="reuse-audit"></a>

## ⅢA·3-1.1 精修後的共用元件與自動驗收盤點

盤點基準為 [a366372](https://github.com/houct/visual-aids/commit/a3663720e90fabdcc74886f733d106843ba553fb)。下表區分已共用、本課已有及建議新增。先用現有工具解決本課的問題，遇到相同需求再抽取。保留各課自己的數學判準、情境、提示和節奏。

### 可以直接沿用的部分

| 需求 | 先查看 | 適用範圍 |
| --- | --- | --- |
| 閱讀節奏與圖文並排 | [TextbookLayout](src/book/components/TextbookLayout.tsx) 的 `StepReveal`、`SubReveal`、`EditorialRow`、`useSmartSilkScroll` | 需在解鎖後引導視線時使用。進場樣式在繪製前套用。並排圖是否吸頂應依內容高度與前後位置實測。 |
| 圖層與操作列 | [FigureCues](src/book/components/FigureCues.tsx)、[FigureControls](src/book/components/FigureControls.tsx) | 用 `FigureLayer`、`useFigureEntrance` 管理圖層和入鏡時機。固定尺寸的切換鈕、狀態標籤與算式位置可減少跳動。 |
| 作答與數學排版 | [Interactions](src/book/components/Interactions.tsx)、[LessonBlocks](src/book/components/LessonBlocks.tsx)、[MathAnswerField](src/book/components/MathAnswerField.tsx)、[MathFormula](src/book/components/MathFormula.tsx) | 下拉選擇、即時配對、練習外框、數值判答與公式顯示依任務搭配。先查能否沿用現有輸入與提示。 |
| 續讀與教師預覽 | [useLessonSession](src/book/components/useLessonSession.ts)、[進度計算](src/book/progress.ts) | 沿用儲存鍵、教師預覽副本及重設機制。各課提供初始資料、舊版轉換和完課判準。 |

### 值得抽成共用元件的部分

優先處理會讓學生遺失作答、讀到錯誤數值或無法操作的問題。下表是候選清單。抽取時先用原課重現一個已修過的錯誤，再用另一課的不同例子確認確實可以共用。

| 順序與候選 | 目前在哪裡 | 可共用的行為 | 留給各課決定與驗收 |
| --- | --- | --- | --- |
| 優先　可訂正的列式 | [Differences](src/book/volume3/VectorDifferences.tsx)、[moveCard](src/book/volume3/vectorModel.ts) | 牌與值分開、點選與拖放、跨列交換、取回、保留草稿與鎖定正確列 | 格式、運算、等價條件和錯因由題目提供。兩張 1 對調仍可答對。現有 `DragMatch` 適合立即配對，會拒絕錯放，不能直接替代可試錯的列式。 |
| 優先　課文、算式與物件對照 | [useLink](src/book/volume3/VectorReading.tsx)、[CrossPill](src/book/components/CrossPill.tsx)、[本課樣式](src/book/volume3/vectorBasics.css) | 共用指向、點選固定、聚焦、取消與淡底樣式，每張圖有獨立作用範圍 | 哪些量要連動、數值怎麼算由課程提供。檢查相鄰行底色與點擊範圍，對照前後讀值和已答內容不變。 |
| 優先　拖曳提示 | [DragPoint、Pulse](src/book/volume3/VectorPlane.tsx)、[斜率課 DragHandle](src/book/figures/SlopeLessonFigures.tsx) | 入鏡才提示、短暫呼吸、抓取與鍵盤焦點、減少動態效果 | 拖整體或單點、格點吸附、投影到線段、邊界與替代操作由各圖決定。提示不可洩漏方向或目標。 |
| 其次　隨閱讀展開 | [ReadingBeat、ReadThrough](src/book/volume3/VectorReading.tsx) | 讀到段末接續、已讀內容不重播、解除監聽 | 保留「純閱讀不再捲動」與「作答後引導視線」兩種情境。回讀、切教師模式和快速捲動時不可收回已讀內容。 |
| 其次　重播與課末整理 | [Triangle、Variant](src/book/volume3/VectorWork.tsx)、[Summary](src/book/volume3/VectorBasics.tsx) | 重播入口、動態偏好、分類與公式的響應式排版可分開沿用 | 動畫路徑、哪些量要保持不變、整理項數各自決定。重播不加進度，窄螢幕能讀完長式。 |

**先留在單課**　向量半箭頭、沿線段投影、起終點疊合、坐標差的正負號診斷、回程變式及本課進度配重保留在向量課。下一堂可以沿用「先建構再驗證」的教法，無須連同這些數值、圖形或題序一起搬過去。

### 自動驗收能做到哪裡

先把本課曾經漏掉的錯誤寫成能重現的案例，再看能否讓其他課共用操作與斷言。各課提供物件、操作、預期數學結果與允許改變的區域。預期值應以已知例子或獨立計算取得，避免用畫面本身的計算函式驗證自己。

| 項目 | 目前已有的檢查 | 建議下一步 |
| --- | --- | --- |
| 數學與判答 | [第三冊資料檢查](scripts/check-volume3.mjs)核對終點、列式順序、等值牌、鎖定列、相等向量集合及部分舊進度 | **優先**　共用正答、反例、漏答、重複、順序互換的測試方式。是否接受交換、化簡或近似由該題設定。 |
| 圖文一致 | [向量課瀏覽器測試](scripts/verify-vector-basics.mjs)試半程、零向量、回程、負號對照和變式錯答 | **優先**　改值後一併核對讀值、公式、文字、圖形位置及無障礙描述。圖 3 可遍歷第 0 至 20 格，去程為 (3k/20, 4k/20)，回程兩分量變號，長度皆為 k/4。k＝0 時禁用方向切換。 |
| 訂正與版面 | 向量課已試跨列交換、移回牌區、清空重填、保留正確列、答題前後位置與錯答進度 | **優先**　抽出「先錯、換位、重填、部分正確、完成」的操作序列。比較題幹、舊算式與控制項的文件座標，允許新內容向下延伸。另測觸控拖曳中斷與純鍵盤訂正。 |
| 續讀與教師 | 向量課已試中途重整、變式錯答還原、教師全展返回、完課與重設。桌機另試舊紀錄 | 共用初讀、部分完成、完課三組資料。切換預覽前後比對學生答案、進度和可讀範圍，重播不重複計分。 |
| 數學排版與尺寸 | [瀏覽器主程式](scripts/verify-chapter3.mjs)檢查橫向溢出、KaTeX 錯誤與圖中文字裁切。向量課另驗半箭頭、根號、選項尺寸、底紋與格線位置 | 補查能成功排版卻誤顯為英文字母的指令、相鄰行底色黏合、圖例遮擋。固定保留易出錯的窄版及教師全展截圖，再由人看可讀性。 |
| 動畫與提示 | 向量課已驗進場名稱、提示出現與移除、重播入口。逐幀觀察尚未納入固定腳本 | 以瀏覽器逐幀記錄新段落透明度與舊圖位置，抓出先全亮再消失的閃動。另測畫面外不播、入鏡才提示、操作即停止、減少動態效果仍有完整結論。 |

**覆蓋範圍**　[verify-beats](scripts/verify-beats.mjs) 與 [verify-zero-shift](scripts/verify-zero-shift.mjs) 的網址指向第一冊斜率課。可借用其分拍和量測方法，不能用它們的通過紀錄推定第三冊向量課或全書已通過。向量課的專用腳本由瀏覽器主程式呼叫。

### 重跑向量課

在專案根目錄執行。若已有提供本次版本的本機伺服器，可直接沿用其網址。否則先在另一個終端機依序執行 `npm.cmd run build` 和 `npm.cmd run preview -- --host 127.0.0.1 --port 5173 --strictPort`。

```powershell
$site = "http://127.0.0.1:5173"
node scripts/check-volume3.mjs
node scripts/verify-chapter3.mjs $site --volume3 ⅢA·3-1.1
node scripts/verify-chapter3.mjs $site --volume3 ⅢA·3-1.1 --tablet
node scripts/verify-chapter3.mjs $site --volume3 ⅢA·3-1.1 --narrow
```

第一行 Node 指令可單獨檢查資料，不需伺服器。瀏覽器預設跑 1360、390，平板跑 768，窄版跑 320。平板保留一般動畫，其餘預設減少動態效果。改動畫時另看一般動態下的桌機與手機。換課時先確認分冊、課號及專用測試入口，避免只換網址。

### 留給教師與學生試讀

編寫者先走完[送審前自評](BOOK_REVIEW.md#before-review)。交給老師時只列最值得觀察的片段，附操作位置與判斷依據。以圖 1 為例，先讓學生自行從 C 畫出相等向量，記下是否知道可以拖出終點。接著比較兩支同長箭頭，聽他如何解釋為何不能重合。最後口頭改問「若改從 (−2, 1) 出發，同樣的位移會到哪裡？」觀察學生能否獨立找出 (1, 3)。分開記錄「找到操作」「作答正確」「說得出理由」，再決定要改提示、判答或教學順序。
