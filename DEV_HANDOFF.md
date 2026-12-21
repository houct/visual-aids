# 杰出數材・高中數學互動活課本與數學實驗室（DEV_HANDOFF）

> **最後更新**　2026-12-20。第一冊 59 堂、[第二冊](VOLUME2_HANDOFF.md) 37 堂、[第三冊](VOLUME3_HANDOFF.md) A 版 29 堂與 B 版 17 堂、[第四冊](VOLUME4_HANDOFF.md) A 版 24 堂與 B 版 12 堂，[選修數學甲](ELECTIVE_A_HANDOFF.md)上冊 36 堂、下冊 30 堂，[選修數學乙](ELECTIVE_B_HANDOFF.md)上冊 30 堂、下冊 24 堂。第一冊參見[數與式、指數與對數備課手冊](FOUNDATIONS_HANDOFF.md)、[第三章交接手冊](CHAPTER3_HANDOFF.md)及[多項式與第一冊整合任務](CHAPTER4_HANDOFF.md)。測試紀錄見各章手冊與 §5.4，部署狀態請查看 [GitHub Actions](https://github.com/houct/visual-aids/actions/workflows/deploy.yml)。
>
> **交接用途**　供換電腦或開啟新對話時快速接手。新課與精修共用[品質底線、成熟做法與自由探索](BOOK_REVIEW.md#design-choices)。[設計理念](DESIGN_PHILOSOPHY.md#book-principles)說明各種做法的適用情境，本手冊說明怎麼實作與驗收。

**接手新微課**　先想學生學完能做出什麼判斷、哪裡可能想錯，再探索教法。選定值得試的做法後，才查 [§3 元件與工程檢查](#book-components)及 [§5 開發流程](#lesson-workflow)。§2 的課例、數量與動畫時序是現況紀錄，§6 是待辦與構想。

---

**精修舊課**　從[學生遇到的困難](BOOK_REVIEW.md#explore-design)出發，按需要查閱[分鏡與試教](BOOK_PHASE4_HANDOFF.md)、[32 章交接表](BOOK_PHASE3_HANDOFF.md)、[298 堂盤點](BOOK_PHASE3_AUDIT.md)或[判答與舊進度](BOOK_REVIEW_HANDOFF.md)。延伸閱讀另見[規劃](BOOK_EXTENSION_PLAN.md)，從首頁進入，和正式課程分開計算。

## 1. 專案總覽與連線資訊

- **本機路徑**：`d:\GitHub\visual-aids`
- **GitHub 儲存庫**：https://github.com/houct/visual-aids （分支：`main`）
- **線上正式網址（GitHub Pages 自動部署）**：https://houct.github.io/visual-aids/
  - 每次 `git push origin main` 會自動觸發 `.github/workflows/deploy.yml` 建置並部署。
- **技術棧**　Vite 6、React 18、TypeScript、Tailwind CSS 3、KaTeX、MathLive、Lucide React、QRCode。
- **路由模式**：Hash Routing（`vite.config.ts` 已設 `base: './'`）
  - 首頁：`#/`
  - 互動活課本目錄：`#/book`
  - 單一微課頁：`#/book/<chapter-slug>/<lesson-id>`（例：`#/book/lines-and-slope/5`）
  - 3-1 只維護五堂微課。舊合訂版已移除，舊書籤 `#/book/lines-and-slope/classic` 會改到第一堂 `/1`。
  - 年級／單元教具探索：`#/grade/<gradeId>?unit=<unit>`
  - 獨立教具頁：`#/aid/<slug>`
  - 使用指南：`#/guide`

---

## 2. 專案現況（第一至四冊含 A、B 兩版及選修數學甲、乙，共 298 堂）

[選修數學乙上、乙下](ELECTIVE_B_HANDOFF.md)共 6 章、22 節、54 堂、216 張圖與 162 題練習。先從[印刷報價](https://houct.github.io/visual-aids/#/book/marginal-cost-mb/1)讀邊際成本，再由[積分還原追加款](https://houct.github.io/visual-aids/#/book/total-average-mb/1)。下冊用[工坊排程](https://houct.github.io/visual-aids/#/book/optimal-plans-mb/1)區分同分與最佳。第四冊 A、B 末堂都能選讀甲上或乙上。乙上讀完接乙下，乙下末堂回目錄。章末題詳解與四項評分見[編寫規劃](ELECTIVE_B_PLAN.md#tasks)。

[選修數學甲上、甲下](ELECTIVE_A_HANDOFF.md)共 6 章、24 節、66 堂、264 張圖與 198 題練習。建議先讀[兩張照片測速](https://houct.github.io/visual-aids/#/book/derivative-meaning-ma/1)和[八張卡片的停止規則](https://houct.github.io/visual-aids/#/book/geometric-testing-ma/1)。上冊從極限走到微分和積分，下冊以機率分布、複數和二次曲線為主。第四冊 A、B 的末堂都有選讀入口。甲上末堂可直接接讀甲下，兩冊分開統計進度。

[第三冊](VOLUME3_HANDOFF.md)涵蓋三角函數、指數與對數函數及平面向量。從首頁或第二冊末堂選讀 A、B 版，讀完可直接進入同版[第四冊](VOLUME4_HANDOFF.md)。第四冊 A 版從空間向量進到平面與直線、條件機率與貝氏定理、矩陣。B 版以球面坐標、透視、圓錐截痕、列聯表和轉移矩陣為主。兩版的進度分開記錄，冊末可回各章第一堂未完成的課。兩冊共 82 堂、328 張圖與 246 題練習。

第二冊可從首頁「第2冊」或第一冊拱門任務結尾進入。課號以 Ⅱ· 開頭，四章依序為數列與級數 13 堂、數據分析 7 堂、排列組合與機率 9 堂、三角比 8 堂，合計 148 張圖。各冊最後一堂只統計本冊進度。章節入口、教學設計與驗收見[第二冊手冊](VOLUME2_HANDOFF.md)。

### 第一冊內容

首頁與 `#/book` 共用 HomePage。課內按「目錄」回到剛才的冊、章與節，並標出最近閱讀的課。第一章 13 堂，第二章 8 堂。這 21 堂在 src/book/foundations/，共 42 張參數探究圖與 42 張範例和檢核圖，沿用第三章逐拍引擎。第三章有 19 堂與 77 張圖。第四章有 19 堂與 76 張圖。全冊共 237 張圖。從 3-4.6 可接讀 4-1.1，4-4.4 拱門任務之後可以查看各章進度並接讀未完成的課。

### 第一冊微課估時與目錄資訊

估時以學生第一次自行完成一堂課的主要流程為準，含閱讀、預測、操作、紙筆推導、例題、必要練習與遷移檢核。換題加練、延伸實驗和老師帶全班討論的時間另計。這是備課估計，尚未以學生試讀校準。進度圓環反映預估已完成的學習量，時間區間在作答前後保持相同。

| 預估時間 | 依據 | 數與式 | 指數與對數 | 直線與圓 | 多項式 | 全冊堂數 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 約 8～12 分鐘 | 單一概念、直接讀圖或代入，如 4-1.1 招牌面積 | 2 | 1 | 2 | 3 | 8 |
| 約 12～15 分鐘 | 改變條件、比較表徵或驗算，如 4-1.3 綜合除法 | 5 | 3 | 5 | 7 | 20 |
| 約 15～20 分鐘 | 多步推導、分類討論或建模，如 4-1.2 長除法 | 4 | 3 | 7 | 8 | 22 |
| 約 20～25 分鐘 | 跨概念整合或多組獨立練習，如 3-1.5 距離與對稱、4-4.4 校慶拱門 | 1 | 1 | 5 | 1 | 8 |

在 [books.ts](src/data/books.ts) 逐課設定 `studyTime`，區間統一由 `STUDY_MINUTES` 管理。章、節只合計已開放的堂數與圖數。標題下的「3 題練習」指共用流程的三道變題，完成其中一題即可進入遷移檢核。3-1 的五堂課則依獨立練習卡，分別標示 4、3、3、2、4 組。換數字不重複計組。

### 2.1 戰略架構：以「互動活課本」為知識骨幹，漸進整合「精選教具實驗室」
1. **互動活課本（Courses，`#/book`）— 台灣高中版 Mathigon v2.4.1 引擎**：
   - **課內進度**　頁首只顯示連續進度條與百分比，手機的進度條放在頁首下緣。側欄和目錄的圓形進度圖示共用相同比例。老師全展時隱藏頁首進度，保留學生紀錄。
   - **估算方式**　[progress.ts](src/book/progress.ts) 將必讀文字和公式的估計閱讀時間加上作答與操作的估計時間。每個閱讀任務在完成相關操作或按下繼續時入帳。共用課程依教材內容估算，3-1 的五堂手寫課程由各課標註閱讀秒數。預設每秒 4 個字，每個公式另加 1 秒，選擇、操作圖形、數值填答與書寫理由分別加 12、25、30、40 秒。權重供相對比較，尚未用實際試讀校準。換題加練不累加，選讀不影響完課。執行 `node scripts/check-progress.mjs` 可檢查第一冊 53 堂共用課程，另用 `verify-beats.mjs` 驗證 3-1。
   - **教材精修**　新增或修訂微課時，參考[精修準則與待查案例](BOOK_REVIEW.md)。優先檢查學生能否看懂問題、正確輸入並在答錯後自行修正。
   - **既有逐拍課的進場與捲動範例**
     - 首拍（Beat 0）靜態直接呈現，不晃動。
     - 後續解鎖大拍（`<StepReveal>`）採 840–880ms 緩呼吸方向性漂浮進場。
     - 拍內用 `SubReveal`。新段落太低時，`useSmartSilkScroll` 最多往下移半屏以內（48vh），學生一操作就停止。保留上一個答案和圖的脈絡。
   - **3-1 直線方程式與斜率**共五堂、20 張互動圖（含兩座劇場）。網址前綴為 `#/book/lines-and-slope/`，以下為本次調整重點。

     | 課次 | 先看或先做 | 接著出現 | 圖檔 |
     | --- | --- | --- | --- |
     | 3-1.1 斜率與共線 | 猜兩座坡道的陡度 | 延長坡面、比較高度，再開放拖曳。旋轉直線掃過鉛直方向後才歸納範圍 | `SlopeLessonFigures.tsx` |
     | 3-1.2 平行與垂直 | 移動兩條同斜率直線直到重合 | 預測旋轉後的斜率，轉到 90° 再討論分子分母的變化和乘積 | `PerpLessonFigures.tsx` |
     | 3-1.3 點斜式與斜截式 | 把 P 放到線上 | 用代入檢驗引出點斜式。先改截距，再改斜率 | `LineFormLessonFigures.tsx` |
     | 3-1.4 截距式與一般式 | 預測負的橫截距 | 直線移到定位後，分開問有號座標與底長。代數變形逐步進行，法向量另供選讀 | `InterceptLessonFigures.tsx` |
     | 3-1.5 距離與對稱 | 選落腳點 | 畫 PH、標直角、移 Q，一起看 PQ 變短。換底推距離，鏡射分成翻摺和拉直，最後分步求垂足和對稱點 | `DistanceLessonFigures.tsx` |

   - **3-2～3-4** 共 14 堂、57 張互動圖。由 [目錄](https://houct.github.io/visual-aids/#/book) 跳至節或課，續讀百分比取自此瀏覽器。開課才載入各課程式。每堂留下多張可分別操作的圖、推導、範例和已做過的變題。教師可全展讀授課提示，學生可先試錯再核對理由。

     | 節次 | 堂數與圖數 | 網址前綴 | 主要概念 |
     | --- | --- | --- | --- |
     | 3-2 二元一次不等式與線性規劃 | 4 堂、16 圖 | `#/book/linear-programming/` | 半平面、交集、目標線、整數方案。後兩堂為延伸，3-2.2 可直接前往 3-3.1 |
     | 3-3 圓方程式 | 4 堂、16 圖 | `#/book/circle-equations/` | 定距、配方、直徑、三點定圓 |
     | 3-4 圓與直線的關係 | 6 堂、25 圖 | `#/book/circle-and-line/` | 交點與實根、弦長、三種切線、距離與湖岸選址 |

2. **精選教具實驗室（Interactive Aids，`#/grade/...`）**：
   - 共 **69 款**獨立單檔 HTML 互動教具（全部皆含 `960×540` 無頭 Chrome 實機封面圖於 `public/thumbnails/`）。
   - 定位為與活課本互補的高自由度沙盒、Euclidea 尺規挑戰與 3D 證明劇場；微課結尾採「寧缺勿濫」原則，只掛真正互補的教具。
   - **旗艦級教具陣容（19 支，零 CDN、POE、Web Audio）**：
     - **高一・數與式（10 支全旗艦 5★）**：`rational-compass-straightedge`（Euclidea v2）、`irrational-compass-straightedge`（Euclidea v2）、`repeating-decimal-gears`、`sqrt2-infinite-descent`、`abs-radar-interval`、`abs-sum-median-store`、`section-formula-lever`、`cubic-identity-3d`、`nested-radical-matcher`、`am-gm-inequality`
     - **高一・指數與常用對數（4 支全旗艦 5★）**：`cosmic-scale-scientific-notation`、`exponential-growth-bridge`、`log-slide-rule-lab`、`real-world-log-scales`
     - **高一・直線與圓（3 支 Stage-1-First 旗艦）**：`slope-master`、`point-symmetry-challenge`、`linear-programming-scanner`（線性規劃半平面裁切與平行線掃描器，由 `3-2.4` 連往自由探索）
     - **高一・三角比（2 支 Stage-1-First 證明劇場）**：`law-of-sines-circumcircle`、`law-of-cosines-area`

3. **5 星進度與微課進度暫存（Phase 1 本機 `localStorage`）**：
   - 獨立教具集星：`src/utils/stars.ts`（Key：`houct_visual_aids_stars_v1`，透過 `postMessage({ type: 'AID_STARS', slug, stars }, '*')` 接收回報）。
   - 活課本跨微課進度由 [bookProgress.ts](src/utils/bookProgress.ts) 儲存解鎖比例，供側欄顯示。老師全展時顯示 100%，不將這個顯示值寫回學生進度。各課另行管理作答狀態，驗收時要分開檢查「進度圓」和「重整後能否接著作答」。

---

<a id="book-components"></a>

## 3. 活課本共用元件與工程驗收

課內可以改變敘事、版面、圖形、操作和節奏。跨課要讓學生找得到目錄、看得懂進度、能接續原來的學習。以下元件依教學需要選用。

### 3.1 核心元件清冊（`src/book/components/`）
- **`TextbookLayout.tsx`**：整頁外殼、暖紙側欄目錄、頂部細線進度條、`<StepReveal>`、`<SubReveal>`、`<EditorialRow>`、`<FramelessFigure>`、`useSmartSilkScroll`。
- **`FigureCues.tsx`** 讓同一張圖分層出現。用 `useFigureEntrance` 等圖進入視窗，`FigureLayer` 管 SVG 圖層，`cue` 管標記與操作。分鏡範例見 [§6.7](DESIGN_PHILOSOPHY.md#beat-design)。
- **`useLessonSession.ts`** 共用學生作答存取、老師預覽、重設和 `useAdvanceWhen`。舊存檔沿用各課原鍵；新增欄位須設初值。區分儲存的學習進度與暫時的圖上位置。
- **`MathFormula.tsx`**：離線 KaTeX 元件 `<Tex math="..." />`（預設自動將 `\frac` 轉 `\dfrac` 保持 100% 滿尺寸分數）與 `<EqBlock>`。
- **`FigureControls.tsx`** 提供讀數與操作分列的 `FigureControlBar`、預留算式高度的 `FixedMathSlot`，以及切換文字時鎖定寬度的 `FixedStatusBadge` 與 `FixedToggleButton`。
- **`LessonBlocks.tsx`**：出版級 `<ExampleCard>`（範例）、`<PracticeCard>`（支援 3 變題換數字的隨堂練習）、`<PracticeWorkArea>`（左對齊輕底算式槽）。
- **`Interactions.tsx`**：`<InlineDropdown>`（Mathigon 湛藍 `???` 往下折紙展籤＋選錯填入 `[✕ | 錯項]`）、`<InlineScrubber>`（行內玫紅滑桿）、`<PredictCard>`（POE 預測卡）、`<DragMatch>`、`<HelpTriggerDot>` / `<HelpWhisperPanel>`。
- **`InlineMathPad.tsx`** 在第一個數值填答出現時載入 `MathAnswerField.tsx`。MathLive 負責根式、上下分數與上標的編輯，字型沿用本機 KaTeX。桌機用 `MathSymbols.tsx` 的八個 SVG 符號鍵，按 Tab 跳到下一個空格，按右方向鍵移出根式，按 Enter 或框內的確認鍵送出。觸控裝置可在數字與符號間切換。黑熊導師從 `AnswerContext` 取得目前欄位的解答動作，教師預覽不提供代填。數值判定沿用 `src/utils/mathExpression.ts`，可用 `node scripts/check-math-expression.mjs` 驗證。
- **`CrossPill.tsx`**：純 `inline` 像素級基線鎖定聯動膠囊（與圖內元素雙向懸停高亮）。
- **`Term.tsx`**：預設往下長的緊湊琥珀折紙詞典（資料源 `src/data/glossary.ts`）。
- **`BearTutor.tsx`** 提供台灣黑熊導師與提示氣泡。需要持續對照的錯因和下一步可留在作答處。
- **[`StepHelp.tsx`](src/book/components/StepHelp.tsx)** 提供題旁提示與選用的分步示範。只需要一句線索時，可用原有回饋區或傳入空的 `steps`。用法見[隨堂練習](#practice-workflow)。
- **[`guidedReading/`](src/book/components/guidedReading/README.md)** 提供播放、停點、字幕與語速設定、字典圖卡及雙向文圖對照。分鏡、詞義、學科圖解與判答由各課提供。

### 3.2 不同設計都要通過的工程檢查

下表將[品質底線](BOOK_REVIEW.md#design-choices)對應到可實測的行為。採用其他元件或版面時，仍用相同條件驗收。

| 驗收對象 | 要保住的結果 | 可採用的做法 |
| --- | --- | --- |
| [視線與操作](#focus-stability) | 查詞、核對、訂正、拖曳或切換時能連續閱讀與操作。保住手邊的控制、當前讀值與對照物。 | 依互動選取要量測的元素。刻意移動的數學物件另驗路徑與終點。 |
| 數學與讀值 | 公式以本機資源排版，分數、根號、上標與點坐標清晰完整。圖形、文字、算式、回饋與報讀同步反映當前值。 | 正文用本機 KaTeX 的 `Tex`，如 `P(4,3)` 整組排版。圖內讀數與正文共用計算結果，不依賴外部 CDN。 |
| 提示與無障礙 | 學生能識別可操作物件，鍵盤與觸控能完成同一判斷。查詞或對照不改參數、不提前揭答。 | 可直接標註或連結圖文。查詞與對照分開觸發，避免巢狀互動元件。以文字、圖形或線型補足色彩。 |
| 作答與續讀 | 送出、訂正、重播、換題與老師全展各自維持正確的回饋和進度。已完成的步驟、學生草稿與播放狀態分開處理。 | 沿用課號、路由與儲存鍵。修改資料結構時驗證既有部分完成與完課紀錄。 |
| 跨裝置與中斷 | 桌機、平板、手機都能讀完與作答。手動操作可打斷自動捲動，減少動態、停聽或音檔失敗仍能理解與續作。 | 按內容調整排列。可將動態比較換成前後並列，讓文字補足變化的理由。 |

<a id="focus-stability"></a>

#### 3.2.1 先找出會中斷閱讀或操作的變動

按[版面穩定與自然展開](BOOK_REVIEW.md#reading-stability)決定範圍。課文內的填答、圖上特有的控制和題旁提示一併考慮。

1. **先試最容易失去位置的過程。** 連做一次「錯答 → 核對 → 改一格 → 再核對」或「展開 → 切換 → 收起」。同時看正在讀的行、操作目標與下方可見的對照物。焦點消失、誤觸、遮住題目或被迫捲回都優先處理。
2. **按內容決定做法。** 短回饋可以就地替換、共用一格或按實際換行預留少量空間。長推導及下一題可以接在完成處往下長。換場、重排或動畫若有教學價值，保留共同參照和回看途徑。避免用整頁定高、大量留白、裁字或強制捲動掩蓋跳動。相同問題反覆出現再抽成共用元件。
3. **針對風險驗收。** 在桌機與窄螢幕挑代表性操作，固定起始捲動位置，等字型載入後比較操作前後的視窗座標、捲動量及鍵盤焦點。必要時查看過程中的畫面。雙欄要試貼頂或接近欄底時，單欄要試回饋換行。可對指定按鈕或圖框設像素容差，整頁高度不作通用門檻。

例如 ⅢA·3-1.1，切換橘箭頭時看圖 1 下方的課文，答對鉛直分量時看圖 2 和剛按的選項。後續推導可以展開，不必事先為它保留一整欄的高度。

### 3.3 何時沿用、改造或另做

- 共用元件能完整表達學生的決定時，直接沿用。例如選擇不等號的方向，可用既有短選項。
- 如果只差一個圖層、標籤或操作方式，先在課內組合。若元件會替學生做掉關鍵判斷，可另做。例如要學生比較兩種錯誤列式，就應讓錯牌留在原處供他核對。
- 先在有需要的課試用。不同課出現相同需求時，再抽出共同的操作與狀態管理，保留個別的數學條件與回饋。改動共用行為時，連同原課與其他受影響課程一起複驗。
- 舊測試若只認某個按鈕名稱、動畫名稱或圖數，改為檢查該設計要保障的行為。仍須保留能抓出數學錯誤、提前揭答、位移與進度遺失的測試。

---

## 4. 專案目錄結構（已核對）

```text
d:\GitHub\visual-aids\
├── DESIGN_PHILOSOPHY.md               # 教學設計、版面穩定度與排版參考
├── DEV_HANDOFF.md                     # 本交接文件
├── public/
│   ├── aids/<slug>/index.html         # 69 個獨立單檔 HTML 互動教具
│   └── thumbnails/<slug>.jpg          # 69 張 960×540 無頭實機封面圖
├── scripts/
│   ├── generate-thumbnails.mjs        # Playwright 無頭 Chrome 批次封面圖截圖腳本
│   ├── check-chapter3.mjs             # 3-2～3-4 題庫數值、公式與邊界
│   ├── check-chapter4.mjs             # 4-1～4-4 題庫與第一冊目錄檢查
│   ├── check-volume4.mjs              # 第四冊分版章節、題庫與公式
│   ├── check-elective-b.mjs           # 選修數學乙課序、判答、公式與章末檢查
│   ├── check-elective.mjs             # 選修數學甲兩冊課序、判答、公式與延伸實驗
│   ├── verify-chapter3.mjs            # 各冊預覽、作答、回讀、續讀
│   ├── verify-beats.mjs               # 五堂桌機與手機學生流程
│   └── verify-zero-shift.mjs          # 4-in-1 零位移／辭典／CrossPill／SVG 裁切自動化稽核腳本
├── src/
│   ├── types/aid.ts                   # 年級、單元、子單元、類型、適用對象、裝置型別
│   ├── data/curriculum.ts             # 台灣 108 課綱完整年級→單元→子單元樹
│   ├── data/aids.ts                   # 69 個教具的結構化中繼資料與 5 星旗標
│   ├── data/books.ts                  # 互動活課本各冊章節與微課目錄
│   ├── data/bookshelf.ts              # 冊別、章節與上次閱讀位置
│   ├── data/glossary.ts               # 全站共用高中數學名詞小辭典（含 KaTeX）
│   ├── book/
│   │   ├── components/                # BearTutor / CrossPill / FigureControls / FigureCues / useLessonSession / InlineBlank / InlineMathPad / Interactions / LessonBlocks / MathFormula / Term / TextbookLayout
│   │   ├── chapter3/                  # 共用逐拍引擎、3-2～3-4 逐拍課文、互動圖、授課提示和習題
│   │   ├── chapter4/                  # 多項式四節、互動圖及冊末拱門任務
│   │   ├── foundations/               # 第一、二章課文、互動圖、計算機、授課提示和習題
│   │   ├── volume3/                   # 第三冊 A、B 版課文、圖形與課程配置
│   │   ├── volume4/                   # 第四冊 A、B 版空間、機率與矩陣課程
│   │   ├── electiveB/                 # 乙上、乙下的課文、操作、圖與章末比較
│   │   ├── electiveA/                 # 甲上、甲下的課文、圖與六章對照任務
│   │   ├── figures/                   # SlopeLessonFigures / PerpLessonFigures / LineFormLessonFigures / InterceptLessonFigures / DistanceLessonFigures
│   │   └── chapters/                  # SlopeLesson1..5.tsx
│   ├── utils/
│   │   ├── stars.ts                   # 獨立教具 5 星進度 localStorage 與 postMessage
│   │   └── bookProgress.ts            # 活課本跨微課進度暫存
│   ├── components/                    # Navbar / HomePage / ExplorePage / AidCard / AidViewer / GuidePage / QrModal / MathText
│   ├── App.tsx                        # Hash 路由入口
│   └── index.css                      # Tailwind、暖紙字體、.book-prose 與緩呼吸動畫 keyframes
└── .github/workflows/deploy.yml       # main 分支自動部署 GitHub Pages
```

---

<a id="lesson-workflow"></a>

## 5. 新增微課與驗收流程

**教學本質 → 學習障礙 → 創意探索 → 方案評析 → 模組整合 → 品質驗收**

先找出能顯示學生想法的問題，再考慮工具。需要比較方案時，可參考[向量加法的三種構想](BOOK_REVIEW.md#explore-design)。修正單一錯誤可以直接重現、修正並複驗，無須重做整課設計。

> **環境注意事項**：
> - 本機 PowerShell 若受執行原則限制，請使用 `npm.cmd`（勿直接打 `npm`）與 `.\node_modules\.bin\tsc.cmd`。
> - `package.json` 已設 `"overrides": { "rollup": "npm:@rollup/wasm-node@^4.24.0" }`，防止 Windows Application Control 封鎖原生 `.node` 模組。
> - 擷取實機截圖與 UI 驗證一律使用 **Node.js + `playwright-core`（無頭 Chrome）**，不開啟會跳 `Allow` 授權窗的互動瀏覽器工具。

### 常用指令
- 安裝依賴：`npm.cmd install`
- 啟動本機開發：`npm.cmd run dev`
- 型別檢查：`.\node_modules\.bin\tsc.cmd -b`
- 正式編譯建置：`npm.cmd run build`
- 執行既有零位移自動化稽核（需先啟動本機 server）：`node scripts/verify-zero-shift.mjs http://localhost:5173`
- 測試五堂學生流程（同一個 server）：`node scripts/verify-beats.mjs http://localhost:5173`。網址後加 `2 5` 可只測第二、五堂。
- 批次重產全部獨立教具縮圖：`node scripts/generate-thumbnails.mjs`

- 檢查 3-2～3-4 的題庫與數學式可單獨執行 `node scripts/check-chapter3.mjs`。
- 第四章用 `node scripts/check-chapter4.mjs`。瀏覽器腳本加 `--chapter4`，詳見[多項式備課手冊](CHAPTER4_HANDOFF.md)。
- 第一冊目錄和 59 堂課的標題資訊可用 `node scripts/verify-lesson-info.mjs http://127.0.0.1:5173` 在 1338、390、320 像素寬度下核對。
- 測試 14 堂新課用 `node scripts/verify-chapter3.mjs http://localhost:5173`。網址後可加 `3-3.2 3-4.6` 指定課次，加 `--tablet` 改測平板尺寸與一般動畫。

### 5.1 從教學問題到可試用的片段

新課可以先畫一張草圖、試講一句關鍵提問，或做出一段能操作的原型。舊課先重現學生卡住的位置，保留可用的圖文與推理。若有多個構想，拿同一個新情境測試，看看哪一種最能讓學生自己作判斷、說出理由，又不必費力尋找操作位置。

**設計表選用。** 下表以 [3-2.1 二元一次不等式與半平面](src/book/chapter3/linear.ts)示範可記錄的取捨。可只用相關欄位、直接引用既有分鏡或以原型代替。欄位順序不限制上課順序，題數、圖數、拍數與旁白長度由內容決定。

| 欄位 | 範例・二元一次不等式與半平面 |
| --- | --- |
| 學習目標 | 給一個新的二元一次不等式，學生能選出解的區域，並解釋邊界是否包含在內。 |
| 開場問題 | 看到 $x-2y \le 2$ 中的「小於等於」，就能斷定解在直線下方嗎？ |
| 先備知識 | 回顧 `3-1.3` 代入檢驗、`3-1.4` 直線一般式。能把不等式中的等號畫成直線。 |
| 第一張圖 | 固定 $x=0$，移動測試點找 $x-2y=2$ 的位置。停在 $(0,-1)$ 後，往上試原點。原圖留在課文中。 |
| [自讀、伴讀與停點](#narration-workflow) | 自讀可拖點對照代入式。局部伴讀只解釋 $(0,-1)$ 為何在邊界上。完整解說問「把點往上移到原點，代回去還成立嗎？」就停。讓學生決定並代入，核對時才標出符合的半平面。停聽時保留測試點。 |
| 迷思與反例 | 第一題解在上方，第二題解在下方。請學生用同一個測試點 $(0,2)$ 比較兩式，說明為何只看不等號會選錯。 |
| 邊界與提示 | 第二張圖用同一個點對照三式。嚴格小於時邊界改虛線。若把排除邊界當作換邊，提示先把 $(0,-1)$ 代回。 |
| [隨堂練習與引導取捨](#practice-workflow) | 範例已整理出 $y>-3$，學生找第一個合格的整數。練習改為自行代入，末題要用線外點說明。 |
| 獨立檢核與判準 | 請畫出 $-2x>0$ 的解。能指出左半平面、畫出不含在解內的虛線 $x=0$，並用 $(-1,0)$ 等點說明。原點恰在邊界，可檢查是否會另選測試點。 |
| 銜接下一課 | 加上第二個限制，問哪些點能同時滿足兩式，引入 `3-2.2` 的交集。 |

### 同一年級分成上下冊時

1. 在 [冊別表](src/types/aid.ts) 分開冊別，保留共同年級。用 [bookshelf.ts](src/data/bookshelf.ts) 明列每冊的章名，和 [curriculum.ts](src/data/curriculum.ts) 及 [books.ts](src/data/books.ts) 對照。選修數學甲保留原有 `elec-a` 給上冊，`elec-a-lower` 給下冊。兩者都屬 `12甲`。選修數學乙的 `elec-b` 與 `elec-b-lower` 都屬 `12乙`。同年級依章名分冊，換章名同步查書架、課綱與課本。學期切分與開放的獨立教具數量無關。
2. 改課名時保持 slug 與課內 id 穩定。共用閱讀順序按年級算，冊末回顧按冊別算。增刪課程須同步 [GuidedLesson](src/book/chapter3/GuidedLesson.tsx) 的章末、冊末與跨冊入口，以及 [VolumeReview](src/book/components/VolumeReview.tsx) 的回顧問題。用空白和部分完成兩種紀錄測試。
3. [LessonKit](src/book/foundations/LessonKit.ts) 可提供 `locate` 將圖上位置換為數值，`controls` 增加當拍的操作，`transfers` 保留換條件後的對照圖。先留一個可用鍵盤及觸控的主操作。若圖內已有相同讀數，設 `readInFigure`，讓讀屏仍可聽到更新。操作舊圖不應改動已通過的題目。
4. 章末先請學生在紙上交代推理。數值欄位各自檢查一個可判定的量，另以反例或換條件題檢查解釋。複數根的順序、證明是否完整與單位是否合理由教師依[章末評分依據](ELECTIVE_A_PLAN.md#tasks)核對。

### 5.2 實作與交接

1. 對照 [課綱目錄](src/data/curriculum.ts) 與 [微課目錄](src/data/books.ts) 確認課次、先備知識和前後課。用 [設計準則 §6.6](DESIGN_PHILOSOPHY.md#lesson-design) 審稿，先手算範例、變題和特殊值的預期結果。
2. 先試最容易誤解的片段。比較兩種解法時可讓它們始終並列。需要追蹤連續變化時，參考[逐拍閱讀](DESIGN_PHILOSOPHY.md#beat-design)，用草圖、程式或分鏡表記下觸發、參照物、學生能做的決定與回看方式。確認學生靜音也讀得懂後，再處理需要的[伴讀與停點](#narration-workflow)。
3. 依 §3.3 選用工具。3-2～3-4 的共用流程見 [GuidedLesson.tsx](src/book/chapter3/GuidedLesson.tsx) 與[新增課次檢查表](CHAPTER3_HANDOFF.md#adding)。自訂流程可參考 [SlopeLesson4.tsx](src/book/chapters/SlopeLesson4.tsx) 或 [SlopeLesson5.tsx](src/book/chapters/SlopeLesson5.tsx)。`SubReveal` 可分步揭示，`PracticeCard` 可安排變題，`InlineMathPad` 適合輸入數值。建構、推理、辨錯與比較可以在原圖或原式中檢核。
4. 在 [App.tsx](src/App.tsx) 核對路由與切課時的 React key，在微課元件串接前後課與返回目錄。同步更新 `books.ts` 的課名、`figureCount`、`studyTime`、`practice` 和章／課狀態。仍在籌備的內容保留 `upcoming`。
5. 修改程式後執行 `npm.cmd run build`，依 §5.3 驗收新課與受影響的舊課。交接時記下改動理由、實測範圍和仍待確認之處，可直接連到現有紀錄。有影響到專案現況、待辦或驗收範圍時，再更新 §2、§6 或 §5.4。發布沿用 §1 的部署流程。

<a id="narration-workflow"></a>

#### 5.2.1 AI 語音教學分鏡與實作

**何時加入語音**　先以自讀走完圖文、操作、訂正與檢核。若口語指認、轉場或錯答回饋有幫助，再依[伴讀準則](BOOK_REVIEW.md#narration-review)決定哪些段落值得點聽、是否需要全課導讀。標出局部講完的位置、需等學生判斷的問題與停聽後要保留的內容。可以口述試拍。純自讀課無須補錄音、播放器或語音分鏡。

**共用講稿**　每段從學生看得到的條件說起，讓中途點聽的人也知道在說哪一步。固定的概念與推導可預錄，常見選值或錯答依當下狀態選用短句。可任意拖曳或輸入時，採用「比較前後兩段的倍率」這類不限定數值的追問，具體數字由圖文即時呈現。完整解說串接同一組片段，沿用原課文的提問與核對條件。

**分鏡範例**　取自[ⅢA·2-1.1 的選值探究](src/book/depth/scenes/ⅢA·2-1.1.tsx)。下表示範可後補的講解。依學生當前選值走對應分支，選讀探究維持原有的完課規則。

| 觸發與畫面變化 | 教師口語與指認對象 | 留給學生的決定與接續條件 |
| --- | --- | --- |
| 初次進圖，起點 3、終點 48 | 「每秒乘同一個數。你要怎麼檢查中間這一格？」指向前後兩段 | 等學生自行選值。圖上的初始示例不能當成他的答案。 |
| 選 25.5，保留三個值，先後強調兩段箭頭 | 「從 3 到 25.5，再到 48，兩段一樣的是增加量，還是倍率？」若學生再要提示，才提醒用各段末值除以起值。 | 留在比較畫面，讓學生重選或提出理由。若中途改選，停止舊句及其強調效果。 |
| 選 12，對照 $12/3$ 與 $48/12$ | 「這兩段各乘了多少？你怎麼看出來的？」兩個商分開指認 | 可口述驗算。只記實際選值，不能由音檔播完推定學生已解釋。 |
| 回看推導，設正的中間值為 $m$ | 先對照 $m/3=48/m$，再說「因為 $m$ 是正數，兩邊同乘 $3m$」，呈現 $m^2=144$ | 保留前式。接著追問為何只取正根，核對後才收束。重播不改已完成的作答。 |

**共用逐拍伴讀**　[開發手冊與套用範例](src/book/components/guidedReading/README.md)說明段落耳機、播放與續聽、字幕設定、焦點、字典及文圖對照。每堂課只設一個正式入口，單一播放器服務整課與局部伴讀。各課保留分鏡、圖形、答案、操作條件和回饋。歷史試聽由 Git 取回，無須在教材內設版本切換。

**錄音與驗收**　先訂稿與試講，再分段合成。核對臺灣華語讀音、數字字幕和轉場停頓，依實際音檔標出逐句起點。共用檢查見[音檔與分鏡驗收](scripts/guide-audit.mjs)。參考課使用 `node scripts/verify-vector-guide.mjs http://127.0.0.1:5173`，網址換成實際的本機站。缺檔、暫停與重讀須保有閱讀和作答能力。

**接入語音時**　以下是設計與驗收約定。現有的[圖層進場](src/book/components/FigureCues.tsx)、[學習紀錄](src/book/components/useLessonSession.ts)和[黑熊示範](src/book/components/BearTutor.tsx)可供銜接，音效開關與教師旁白各自控制。

1. **分開保存**　書面教材保留完整定義、條件與推導。以穩定的課號、圖號和拍次對應口語稿、字幕、選用音檔及強調對象。三種方式共用原課程的圖形、判答與學習紀錄。播放方式、片段位置、語速與暫停狀態另管。聽完、跳過或重播都不送出答案、不增減學習進度。
2. **從數學狀態取值**　課程負責目前題目、候選值、已提交的答案與已揭曉範圍。圖、算式、字幕、提示和報讀共用這組資料。強調物件只改外觀。拖曳預覽、教師示範和學生送出要分開處理。播放含數值的句子前核對題目版本與參數。若學生從 12 改選 24，立刻停掉「兩次都乘 4」及其字幕和標記，讓學生比較現在的 $24/3$ 與 $48/24$。
3. **依選擇接續**　預設自讀，學生主動點聽才啟動旁白與對應圖層。局部伴讀只播當前已開放的概念，段末就停，視窗只在需要對準本段圖文時移動。完整語音解說可從課首或當前位置開始，純講解拍等所需的語音與動畫都完成才接續，避免用固定秒數猜播放長度。兩者遇到預測、探究、作答或獨立檢核都要停。只在原課程允許時才揭答或接續，選讀活動仍可略過。學生先操作時立即更新畫面，不必等旁白。
4. **中斷與回看**　暫停時同步停下語音與配套動畫，保留自由操作。重播或跳到當拍結尾只顯示已開放內容。切換方式、停聽、改值、換題、切課、重設或切換老師全展時，取消過期的音訊、字幕、標記和回呼，避免舊的完成事件推動下一拍。切回自讀時保留當前閱讀位置、圖形參數、輸入草稿、作答與進度。續讀依原學習紀錄還原。
5. **失敗時仍可讀**　關閉語音、缺檔、載入逾時或播放失敗時，解除音訊等待，回到可操作的圖文。偏好減少動態時直接呈現當拍可見的圖與文字理由。兩種情況都保留學生的思考停點。

<a id="worked-example-workflow"></a>

#### 從例題示範銜接隨堂練習

備課時先寫出學生最後要能獨立完成的解法。圈出最值得示範的一步，例如選公式、列出兩量的關係，或處理負號。若探索已有相同的完整解法，就地整理即可。常見安排是**一個例題配 1～3 道練習或類題**，可依目標增減、跨例題整合，或在辨認概念時直接練習。詳見[精修準則](BOOK_REVIEW.md#worked-example)。

| 設計時機 | 可採用的做法 |
| --- | --- |
| 先做自讀版 | 題目給足條件，解法能獨立回讀。保留關鍵理由、必要的中間式與結論。沿用探索的數據能幫學生專心看解法，換數據則可突出另一個條件。按需要選擇短文、算式、圖解或並列解法。 |
| 值得配音時 | 讓老師說明下筆的理由。依實際音檔標記當行，短式可合講，難點可停留。字幕和課文用數學記號，為發音調整的字詞留在錄音稿。避免隱去已讀的行、逐行捲動或要求點按才能看完解法。 |
| 換學生做 | 讓下一題改變一個有意義的條件，交還選方法、判符號或驗算的機會。練習可靜音進行。局部點聽在例題結尾停下，整課導讀依該課設計交接，播放和重聽不代答、不增加作答進度。 |

一般例題可用 [`ExampleCard`](src/book/components/LessonBlocks.tsx)。需要逐行伴讀時，可用 [`WorkedExample`](src/book/components/guidedReading/WorkedExample.tsx) 排題目、文字、等式與行旁提醒。題面用 `problem`，解題各行給穩定的 `id`。以 `from` 接上原有耳機，從播放器傳入當行的 `active`。暫停或自讀時清除強調即可。長解法可依推理段落分組，先在短螢幕核對題目、前式與當行是否看得見，再決定何時挪動畫面。

<a id="practice-workflow"></a>

#### 5.2.2 隨堂練習的實作取捨

先依[精修準則](BOOK_REVIEW.md#practice-design)找出這一題要學生自行判斷的關係。試做時，讓已經會的學生先走一遍最直接的解法，再看常見錯法需要什麼支援。下列做法按題選用，題數、位置、提示層數與互動形式都可調整。

| 設計時遇到的情況 | 可以怎麼做 |
| --- | --- |
| 例題已完整示範 | 依檢核目標決定要收哪些答案。練習坐標相減的順序時，可讓學生排出算式。已知位移反求終點時，可直接填坐標。若只為提醒學生回想一個關係，問一句即可。 |
| 只有部分學生需要協助 | 在作答處保留草稿，依錯因指出可檢查的地方。需要時用 `useStepHelp`，由學生決定是否進入示範。`step` 可驅動原圖標記或算式強調，示範與學生答案分開，開合不送出、不計分。 |
| 圖形能幫忙驗證 | 可用同一份草稿同步輸入欄與圖上的點，核對一次即可。若親手構造或追蹤變化才是學習目標，保留相應的操作與回看。 |
| 學生已完成判斷 | 就地保留答案，用關鍵式、短句或對照圖整理可再用的方法。若看過完整示範，且本課需要獨立檢核，可在後續變式或口述中確認。 |

**把開發時間留給有教學價值的互動。** 優先試用現有判答、提示和圖層。若新增動畫能顯示靜圖難以看出的變化，或讓學生辨別兩種解法的差異，就值得另做。若只是重播例題，可讓學生就近回看，省下另一套圖解、配音與控制項的製作及維護成本。

**課例　ⅢA·3-1.1**　「位置向量」後的[例題 1](src/book/volume3/VectorExample.tsx)示範從 A 到 B 向左、向上的位移。自讀或暫停時可在算式和附圖之間雙向對照。[女聲 1](src/book/volume3/vectorExampleGuide.ts)逐行講解，附圖只做同步標示。緊接的[隨堂練習 1](src/book/volume3/VectorPractice.tsx)沿用題幹與「解」的版式，撤去附圖，讓學生自行判斷向右、向下的兩個分量。整課導讀[等學生列式、選對長度才接圖 3](src/book/volume3/vectorThird.ts)，已有完成紀錄時可直接續講。

<a id="independent-workflow"></a>

#### 5.2.3 獨立檢核的實作與驗收

依[精修準則](BOOK_REVIEW.md#independent-check)選擇需要的作答證據。以下流程可按題裁剪，圖形、欄位數、提示層數、解法數與是否要求紙筆都由教學目標決定。

1. **先做出最直接的解題路徑。** 只需核對結果時，可讓學生自行列式，網頁收最後數值。要看推理就收關鍵式或請學生解釋。若檢核的是作圖、讀圖或探索，讓學生直接操作必要的圖。先檢查首屏、預設圖層、無障礙描述和選項有沒有洩漏關鍵判斷。
2. **把支援放在需要的地方。** 線索可依序從關係、設未知數到關鍵列式。完整詳解可在答對或學生明確要求時展開。保留原稿，查看提示或解法不代填、不送出、不自動續播或取得作答進度。
3. **分開處理草稿、核對和完成。** 多欄可一次送出，保留已確認的部分，回饋盡量只指出一個下一步。依題意決定能否分欄計分。看過解法再填對可算完成訂正，不能據此聲稱已獨立掌握。核對後可整理方法、條件或另一種更短的思路。

**可重用的實作**　多欄數值題可用 [`NumericCheck`](src/book/components/NumericCheck.tsx)。題目提供欄位布局、答案、錯因、提示和解法，元件沿用數值解析與 `useStepHelp`。課程保存 `NumericWork` 並決定進度。檢查負號、等值算式、局部訂正、提示開合、重整、老師全展和舊版進度。若要查列式結構或證明，另選合適的輸入與評量方式。

**課例　ⅢA·3-1.1 第 3 題**　[找終點](src/book/volume3/VectorTransfer.tsx)只收 D 的兩個坐標與向量長度，移除預設圖、數字牌及選擇題。第一層提示才問 CD 和 AB 的關係。答對後可對照設未知數與直接使用位移兩種思路。[課內狀態](src/book/volume3/vectorModel.ts)保留已核對的終點和長度，尚未核對的坐標只作草稿。開放課末整理時仍要檢查前兩題及第 3 題的三個答案。

### 5.3 交付前檢查清單

按功能和改動範圍選用。驗收要涵蓋相關的品質底線，不因少用某個元件就要求補做該功能。保留學生已在使用的功能與學習紀錄。

**教學與數學**

- [ ] 核對每組題目的解法、正確答案及可接受的等價形式。測一個常見錯答和一個適用邊界，例如分母為零、兩線重合或嚴格不等號。
- [ ] **[例題示範](#worked-example-workflow)**　自讀能從題意讀到結論，類題保留學生要做的判斷。若有配音，試點聽、整課銜接、暫停及重聽，確認當行不被控制列遮住，練習草稿和進度不因播放改變。
- [ ] **[隨堂練習](#practice-workflow)**　先不開提示直接解題，確認題幹、選項、預設圖與辭典保留關鍵判斷。再試一次典型錯答，檢查能否局部訂正，核對後能否看出方法與適用條件。
- [ ] **[獨立檢核](#independent-workflow)**　分別試直接完成、提示後訂正及只看詳解。檢查作答與進度是否相符。學生能否在條件改變後獨立判斷並說明理由？可用既有題目、反例、作圖或口述。分清審稿、模擬操作與學生試讀的證據。

**操作與畫面**

- [ ] **無聲自讀**　關閉聲音，從初讀到檢核、訂正與續讀都能獨立完成。對需要停留的推理，確認學生有時間看清楚，能回到前面的條件。
- [ ] **有伴讀時測切換**　先改圖或輸入半個算式，試課程提供的點聽與導讀。段末與提問處依設計停下，學生提早操作時仍能接手。停聽後核對位置、參數、草稿、答案與進度。
- [ ] **有伴讀時測中斷**　若有配套動畫，分別讓旁白和動畫先結束。試暫停、重播、講到一半改值、切換全展及缺檔。確認沒有舊句殘留、提前揭答、重複計進度或卡在等待狀態。核對字幕、數學讀法與減少動態時的畫面。
- [ ] **學生操作**　從無進度走到完課。按實際設計試錯答重試、換題、提示、示範、重整續作、切課返回及重設。核對作答、可見內容與側欄比例。
- [ ] **有題旁提示時**　先填一部分，再展開提示、切換示範、收起。比較操作前後的捲動位置、題圖、輸入欄與按鈕位置，確認草稿、已答對的部分和進度都保留。若有多種作答方式，試著中途切換，確認判答一致且無須重做。
- [ ] **老師全展**。從部分完成的狀態開啟再關閉，檢查能直接看到完整教材，返回後仍保留學生原來的進度。
- [ ] **跨裝置**。建議以桌機 `1360×860`、平板 `768×1024`、手機 `390×844` 檢查。記錄實際尺寸，測試拖曳、觸控捲動、行內鍵盤與辭典，確認文字、算式和 SVG 無裁切。
- [ ] **穩定度**　以無頭瀏覽器確認 Console 與 Page Error 均無錯誤。依 [§3.2.1](#focus-stability)抽測課文和圖中容易中斷操作的地方，記錄要保住的參照物與允許展開的內容。人工檢視截圖、文圖高亮與實際排版。分列模擬尺寸與真機檢查結果。

### 5.4 自動檢查範圍與驗收紀錄

#### 各冊交接檢查

在新環境使用與 [Pages 工作流程](.github/workflows/deploy.yml) 相同的 Node.js 20。以下以 Windows PowerShell 示範，瀏覽器測試使用本機 Chrome 或 Edge。

```powershell
npm.cmd ci
node scripts/check-math-expression.mjs
node scripts/check-volume3-plan.mjs
node scripts/check-progress.mjs
npm.cmd run build
node scripts/verify-home.mjs
```

**單堂入口**　直接從單堂網址試讀一次。先看學生能不能用眼前的圖和條件開始，再補必要的推導。以[舞臺吊燈](src/book/story/scenes/ⅢA·1-4.2.tsx)為例，先讓兩個馬達的讀數沿同一時刻移動，停下來才給學生拖動橘波。第一次讀到 5 就能就地展開和角推導。另一種相位的延伸比較可在 `depth` 場景標示 `optional: true`，教師全展和已有選擇的學生會直接看到內容。

**圖上操作**　把原生滑桿的把手對準 SVG 中可拖曳的點，保留鍵盤與焦點提示。驗收時從圖上的點開始拖，確認讀數、位置、解鎖三者一致。只在測試程式填滑桿數值，無法看出把手與手指錯位。若學生要從圖推算答案，圖面和讀屏說明都先保留問題，答對後再顯示答案。

**第四階段學習體驗實驗**　先看[六堂的分鏡與驗收](BOOK_PHASE4_HANDOFF.md)。重做圖前，說出學生要藉它做哪一個判斷。把不需要的讀數延後，在原來的圖 1、圖 2 裡安排前後對照。沿用已解鎖的圖文與黑熊示範。既有的專用課如車站可直接修改專用圖。

通用課的分鏡圖由 [Lab](src/book/chapter3/Lab.tsx) 依課號延遲載入 `src/book/story/scenes/<課號>.tsx`。沒有專用分鏡時仍用原來的圖。參考 [Stage](src/book/story/Stage.tsx)，用 `useStage(props,起始值,原例值,播放毫秒)` 取得同一張圖的數學狀態。先寫出紙筆算式，再用同一組參數繪製圖和讀數。動畫只在進入視窗後啟動，`p` 表示開場進度，操作到位用 `move(參數,true)`。重播不清空已完成的正文。儲存數學選擇，不寫入動畫時間。教師預覽和學生紀錄沿用獨立狀態。

六堂的還原條件見[實驗交接表](BOOK_PHASE4_HANDOFF.md)。`mainDiagram`、`secondDiagram` 分開儲存。吊燈圖 1 記 `[橘波右移度數, 1]`，第二個值標示新版。舊的單值是讀圖時刻，載入時改看原波。圖 2 仍記起點度數。車站記位置與是否對摺，刻度尺記格數與放大層次，獎票按票號逐位記錄，空間圖記參數、視角和起點，差商記原步長和減半次數。修改陣列含義時要保留舊值語意或另寫升級。教師進入時用原例值，退出後回到學生選擇。不要把示範操作當成學生已能獨立解題。

改圖時要讓測試能找到學生真正會用的控制。檢查「回到原例」要找按鈕名稱，票卡要用實際翻面與鍵盤操作。幾何圖除了讀文字，還要用座標另算斜率、交點或長度。以[微分圖](src/book/story/scenes/甲上·2-1.2.tsx)為例，左右割線都要通過各自的點與共同原點。參數為零時不連線。

建置後跑 `node scripts/verify-stories.mjs`，或附上交接表序號逐堂驗收。腳本使用獨立瀏覽器紀錄，已啟動的站台可設定 `SITE`。指定 `STORY_SHOTS` 可存圖。除了看懂答案，也要檢查預測前是否洩題、圖在手機上是否清楚、驗證後能否回頭改條件。

**第三階段逐章精修**　見[逐課盤點](BOOK_PHASE3_AUDIT.md)與[交接及驗收](BOOK_PHASE3_HANDOFF.md)。用 [Depth](src/book/depth/Depth.tsx) 按課號載入 `src/book/depth/scenes/<課號>.tsx`。從 [Scene 型別](src/book/depth/model.tsx) 選一種操作。要比較不同模型時用 `choices`，要找臨界值時用 `range`，需保留先後次序時用 `sequence`。以同一個值產生圖像、讀數和推理。學生第一次看到任務和起始圖，動手後才顯示對應的理由。老師全展用 `goal` 示範，可另操作而不寫入學生進度。圖片需有隨狀態變化的替代文字。目標若有多解，明列 `accepts`，並讓其他答案也能提供線索。

可參考[牛頓法](src/book/depth/scenes/甲上·2-4.1.tsx)與[複數的根](src/book/depth/scenes/甲下·2-4.2.tsx)。逐步演示從 `start:0` 開始，`sequence` 記錄前進按鈕的文字與最多步數。用目前步數重畫歷程，讓學生退回一步也能核對。教師用 `previewValue`，學生用 `investigationValue`，兩者都不參與進度計分。換例時保留原來的主圖、證明、原課號和練習結果。

改題後除了核對 `goal`，還要更新 [verify-depth.mjs](scripts/verify-depth.mjs) 裡的 `expected`。答案須從題設另算，按鈕由 0 起算，另給一段足以辨認正確理由的關鍵詞。若是多解，列出所有合法位置。逐課盤點保留精修前的原文供比較。

每章發布前先跑建置、全套資料核對，再跑 `node scripts/verify-depth.mjs 1`（將 1 換成章序）。如需存圖，將環境變數 `DEPTH_SHOTS` 設成暫存目錄。改寫操作時要保留可停靠的刻度或明確可辨的條件。先讓學生知道要比較的量，再指出如何驗證。解答應能單獨讀懂。

**第二階段八堂代表課**　用[課堂提問與操作表](BOOK_REVIEW_HANDOFF.md#representative-lessons)備課，參照 [Reasoning.tsx](src/book/review/Reasoning.tsx) 實作。先決定要讓學生推翻哪個誤解。若改動一個角、比重或組別就能看出差異，讓學生直接操作那個量。保持主圖、前後推導和已解題目可回讀。小探究不另加通關步驟，案例如下。

- 讓單位圓轉四分之一圈，保留原橫坐標，再對照新高度。讓學生從不同象限找到相同結果。
- 讓兩種運動共用同一時間差，讀出左右差商。保留折線的反例，指出逼近的兩個值不同時沒有導數。

共用課可在 `rule` 和 `proof[0]` 後安排局部操作，以 `conclusion` 接回推理。不可省略的理由要在主文出現。保留 `proof.slice(1)` 給額外推導。讀者的試驗值隨 `useLessonSession` 保存，預覽用獨立值。以 `node scripts/verify-representatives.mjs http://127.0.0.1:5204` 檢查操作、老師返回、重新載入與重設。

全套檢查先跑 `node scripts/check-review.mjs`，加 `--list` 可列出課號、先備、操作、遷移與判定依據。修題時請遵守下列約定。

- 首次猜測只記選擇，聲音、圖示、黑熊和無障礙說明都等到學生完成觀察再回應。核對後保留原猜測與觀察依據。
- 選項在題庫固定排列。修改 `probe` 或 `transfer` 時同步移動正解索引與各選項的錯因提示，按冊與選項數查分布。不要為了平均而犧牲數字順序或選項意義。
- 章末題在 `src/book/checkpoints.ts`。先收獨立數值再判斷，提示只給可檢查的條件。在 `scripts/check-review.mjs` 另寫算式驗證，老師全展與舊完課都可直接讀推理。用 `verify-chapter3.mjs` 的 `--all --finales` 驗收。
- 改欄位數量或意義時需核對舊紀錄。以 `GuidedLesson.tsx` 的升級函式為例，保留已取得的通行權，新題要能重新作答，不能憑舊數值推定新欄位已答對。重整、換題、老師全展返回及重設都要試。

`check-progress.mjs` 會載入各冊的題庫與公式測試，檢查 293 堂共用引導課的進度。另 5 堂斜率課依下表驗收。換題、手寫推導與獨立教具播放仍需個別檢視。

| 範圍 | 已驗收 | 後續核對 |
| --- | --- | --- |
| [第三冊](VOLUME3_HANDOFF.md) 46 堂 | 桌機與手機模擬全課流程，平板抽測 6 堂。核對 229 個數值答案、765 個公式 | 兩版分別從最後一堂接到同版第四冊 |
| [第四冊](VOLUME4_HANDOFF.md) 36 堂 | 桌機與手機模擬全課流程，平板抽測 6 堂。核對 180 個數值答案、407 個公式 | 冊末分別測試未讀完、全冊完成和返回目錄 |
| [選修數學乙](ELECTIVE_B_HANDOFF.md) 54 堂 | 249 個數值答案。跑 `node scripts/check-elective-b.mjs` 和三支附 `--elective-b` 的瀏覽器測試 | 另測乙上與乙下分冊回顧、同分反例、六幅章末變式、猜測尚未驗證時的畫面 |
| [選修數學甲](ELECTIVE_A_HANDOFF.md) 66 堂 | 400 個數值答案，含 66 個例題與 198 道練習。新增課程時跑 `node scripts/check-elective.mjs` 及三支附 `--elective` 的瀏覽器測試 | 另測第四冊選讀、上下冊進度、四個積分教具及 QR |
| [目錄與續讀](src/data/bookshelf.ts) | 兩版進度隔離，接讀、章末回顧與重設均已在本機驗證 | 實機觸控、讀屏與學生試讀尚待安排 |

每次推送後，在 [GitHub Actions](https://github.com/houct/visual-aids/actions/workflows/deploy.yml) 以提交雜湊核對建置與部署結果。用新的瀏覽器工作階段從[正式目錄](https://houct.github.io/visual-aids/#/book)試讀[第三冊 A](https://houct.github.io/visual-aids/#/book/radians-a/1)、[第三冊 B](https://houct.github.io/visual-aids/#/book/sectors-b/1)、[第四冊 A](https://houct.github.io/visual-aids/#/book/space-coordinates-a/1)和[第四冊 B](https://houct.github.io/visual-aids/#/book/globe-b/1)，並從[甲上末堂](https://houct.github.io/visual-aids/#/book/solid-slices-ma/2)接到[甲下首堂](https://houct.github.io/visual-aids/#/book/random-variables-ma/1)，確認圖形、作答與返回目錄可用。

#### 第一冊斜率課紀錄

- [3-2～3-4 的驗收與待試教項目](CHAPTER3_HANDOFF.md#verification) 另列。以下兩支腳本專測 3-1。
- [verify-zero-shift.mjs](scripts/verify-zero-shift.mjs) 以 `1360×860` 檢查五堂老師全展、辭典卡、正文 SVG 可見文字邊界、詞圖高亮和指定控制項的位移。裁切檢查無法判斷文字彼此重疊。
- [verify-beats.mjs](scripts/verify-beats.mjs) 以 `1360×860` 滑鼠及 `390×844` 模擬觸控走過五堂。檢查舊網址轉向、初始進度、老師全展返回、分段解鎖、練習、完課、重新整理和重設。部分步驟使用黑熊示範與自動填答。
- 兩支腳本都將 Console error 和 Page Error 列為失敗。仍需另測各變題、自由拖曳、錯答提示和真機瀏覽，另行觀察學生能否獨立說明原因。

交接時按實際結果填寫下表。未測的項目寫「未測」並說明缺口，區分腳本、人工檢視及學生試做。

| 課次／版本 | 模式與視窗 | 測試方式及操作 | 預期結果 | 實際結果與證據 | 待處理事項 |
| --- | --- | --- | --- | --- | --- |
| 3-1 全五堂，2026-12-16 | 學生，1360×860、390×844 | `verify-beats`，含示範與自動填答 | 逐步解鎖並能續讀 | 桌機與模擬觸控共 10 條流程完成，重整保留 100%，重設回 0% | 未逐題測試所有變題 |
| 同上 | 老師全展，1360×860 | `verify-zero-shift` | 無錯誤、指定切換時版面穩定 | 60 項通過，受測位移均為 0px | 其他尺寸需另測 |
| 同上 | 學生首屏，360、390、768、1360px 寬 | 量測並抽看無頭 Chrome 截圖 | 標題不拆開關鍵詞，圖說貼近圖形 | 390px 寬時五堂標題皆一行。第五堂在 360px 寬依語意分行 | 平板僅看首屏，未做真機試教 |
| 3-1.4、3-1.5 | 1360×860、390×844 | 補測中途重整、錯答、重播、拖曳與老師全展 | 可重試，預覽不改動進度 | 第四堂恢復負截距，底長選 −3 可重試。第五堂拖曳後切回學生仍在 17%，390px 偏好減少動態時可直接見結果 | 尚待學生試讀 |

以上為本機瀏覽器驗收。四冊建置 `npm.cmd run build` 通過，入口 JS 約 357 kB。按需載入的 `MathAnswerField` 約 831 kB，傳輸壓縮後約 231 kB，仍有 Vite 大型檔案警告。後續可在低速連線下量測首次開啟數學輸入框的等候時間。

---

## 6. Next Steps（後續開發路線圖）

選修數學乙先試教印刷社與工坊。在圖一記錄預測，完成觀察後才比對正誤。換題回看保留原題數值。維護時分別查 `electiveB/Objects.tsx` 的座標、`PilotArt.tsx` 的報價和 `Review.tsx` 的章末比較。若修改圖框範圍，也要驗證滑鼠定位和觸控替代操作。部署後從[乙上末堂](https://houct.github.io/visual-aids/#/book/market-surplus-mb/2)試走到[乙下首堂](https://houct.github.io/visual-aids/#/book/outcome-values-mb/1)。

選修數學甲先試教兩張照片和八張卡。記下學生首次停住的拍、原話，以及隔天能否在換題後說清理由。教師可用[交接手冊](ELECTIVE_A_HANDOFF.md)六道任務的核對表複核條件、推導、計算與解釋。

第三、四冊試教時，可請學生解釋內積與外積為零各有何意義、已知條件改變後要用哪個分母，以及租借站的車數穩定時為何仍有車輛流動。修改後執行 `node scripts/check-volume3-plan.mjs`、`node scripts/check-volume3.mjs`、`node scripts/check-volume4.mjs` 與 `node scripts/check-progress.mjs`，再依兩冊手冊驗證操作。

第二冊優先試教 Ⅱ·1-1.1、Ⅱ·2-2.2、Ⅱ·3-4.2、Ⅱ·4-3.1 及冊末任務。記錄學生能否說明反例、抽樣條件與幾何邊界，並核對校本教材的四分位數算法。

1. **先試讀再調分拍**。挑 3-2.1、3-3.2 和 3-4.6，記錄學生第一次停住、回看、試錯和口述理由的地方。用隔天的新題檢查能否遷移。
2. **請授課教師複核**。先看 3-2 延伸選讀的切入點、3-3 直角軌跡排除端點、3-4 切線漏解與章末評分規準，逐題核對學校採用的版本。
3. **擴充驗收**。在實體平板與手機檢查觸控、字級放大、讀屏及長課滾動。增加辨識 SVG 文字相互遮擋的測試。
4. **教學功能**。依學生錯因調整黑熊提示，驗證跨課辭典跳轉與返回原處續作。
5. **獨立教具細節微調與 Phase 2 雲端集星（待定）**。若日後需要跨裝置同步，再評估 `src/utils/stars.ts`、`src/utils/bookProgress.ts` 與各課作答狀態的整合方式。
