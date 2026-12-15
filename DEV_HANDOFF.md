# 杰出數材・高中數學虛擬教具大全（DEV_HANDOFF）

> **最後更新**　2026-12-16。第三章 19 堂的選課、數學檢核與維護方法見 [第三章交接手冊](CHAPTER3_HANDOFF.md)，測試紀錄見 §5.4，部署狀態請查看 [GitHub Actions](https://github.com/houct/visual-aids/actions/workflows/deploy.yml)。
>
> **交接用途**：供換電腦或開啟新對話時快速接手。請搭配 [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) 一起閱讀，所有教育哲學、視覺字階與零位移鐵律皆以該檔為最高準則。

**接手新微課**請先讀 [§6.6 數學教學設計準則](DESIGN_PHILOSOPHY.md#lesson-design)，續讀 [§6.7 逐拍閱讀與圖內分鏡](DESIGN_PHILOSOPHY.md#beat-design)，和 [§6.8 完課後的回讀](DESIGN_PHILOSOPHY.md#review-design)，再用 [本手冊 §5](#lesson-workflow) 的 `3-2.1` 範例填寫設計表。§2 記錄目前功能，§6 列出待辦與構想。

---

## 1. 專案總覽與連線資訊

- **本機路徑**：`d:\GitHub\visual-aids`
- **GitHub 儲存庫**：https://github.com/houct/visual-aids （分支：`main`）
- **線上正式網址（GitHub Pages 自動部署）**：https://houct.github.io/visual-aids/
  - 每次 `git push origin main` 會自動觸發 `.github/workflows/deploy.yml` 建置並部署。
- **技術棧**：Vite 6 + React 18 + TypeScript + Tailwind CSS 3 + **本機離線 `katex`** + `lucide-react` + `qrcode`
- **路由模式**：Hash Routing（`vite.config.ts` 已設 `base: './'`）
  - 首頁：`#/`
  - 互動活課本目錄：`#/book`
  - 單一微課頁：`#/book/<chapter-slug>/<lesson-id>`（例：`#/book/lines-and-slope/5`）
  - 3-1 只維護五堂微課。舊合訂版已移除，舊書籤 `#/book/lines-and-slope/classic` 會改到第一堂 `/1`。
  - 年級／單元教具探索：`#/grade/<gradeId>?unit=<unit>`
  - 獨立教具頁：`#/aid/<slug>`
  - 使用指南：`#/guide`

---

## 2. 專案現況（第三章 19 堂，77 張互動圖）

### 2.1 戰略架構：以「互動活課本」為知識骨幹，漸進整合「精選教具實驗室」
1. **互動活課本（Courses，`#/book`）— 台灣高中版 Mathigon v2.4.1 引擎**：
   - **暖紙地鐵進度骨幹（Plan B）**：側欄 `w-64` 貫穿縱向地鐵軌、即時 `20×20` SVG 順時針派餅進度圓（`0%` 空心圓 → 扇形 → `100%` 翠綠勾勾）、籌備中微課顯示交叉鐵鎚扳手圖示；頁眉採 `3px` 極細書籤進度軌＋右側襯線體百分比。
   - **優雅動效與智慧絲滑捲動**：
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

## 3. 活課本引擎元件與不可違反之開發鐵律

### 3.1 核心元件清冊（`src/book/components/`）
- **`TextbookLayout.tsx`**：整頁外殼、暖紙側欄目錄、頂部細線進度條、`<StepReveal>`、`<SubReveal>`、`<EditorialRow>`、`<FramelessFigure>`、`useSmartSilkScroll`。
- **`FigureCues.tsx`** 讓同一張圖分層出現。用 `useFigureEntrance` 等圖進入視窗，`FigureLayer` 管 SVG 圖層，`cue` 管標記與操作。分鏡範例見 [§6.7](DESIGN_PHILOSOPHY.md#beat-design)。
- **`useLessonSession.ts`** 共用學生作答存取、老師預覽、重設和 `useAdvanceWhen`。舊存檔沿用各課原鍵；新增欄位須設初值。區分儲存的學習進度與暫時的圖上位置。
- **`MathFormula.tsx`**：離線 KaTeX 元件 `<Tex math="..." />`（預設自動將 `\frac` 轉 `\dfrac` 保持 100% 滿尺寸分數）與 `<EqBlock>`。
- **`FigureControls.tsx`**：零位移四寶——`<FigureControlBar>`（讀數列與按鈕／滑桿分層隔離）、`<FixedMathSlot>`（鎖定 `h-[46px]`）、`<FixedStatusBadge>`（CSS Grid 同格疊字鎖寬）、`<FixedToggleButton>`（CSS Grid 同格疊字鎖寬）。
- **`LessonBlocks.tsx`**：出版級 `<ExampleCard>`（範例）、`<PracticeCard>`（支援 3 變題換數字的隨堂練習）、`<PracticeWorkArea>`（左對齊輕底算式槽）。
- **`Interactions.tsx`**：`<InlineDropdown>`（Mathigon 湛藍 `???` 往下折紙展籤＋選錯填入 `[✕ | 錯項]`）、`<InlineScrubber>`（行內玫紅滑桿）、`<PredictCard>`（POE 預測卡）、`<DragMatch>`、`<HelpTriggerDot>` / `<HelpWhisperPanel>`。
- **`InlineMathPad.tsx`**：結構化分子／分母雙游標列式鍵盤（含 `C 清空`、`⇅` 切換、數值與分數等價比對，如 `16/5` 與 `3.2` 皆通過；**注意：僅支援整數、小數與分數，不解析根號輸入**）。
- **`CrossPill.tsx`**：純 `inline` 像素級基線鎖定聯動膠囊（與圖內元素雙向懸停高亮）。
- **`Term.tsx`**：預設往下長的緊湊琥珀折紙詞典（資料源 `src/data/glossary.ts`）。
- **`BearTutor.tsx`**：右下角純 SVG 台灣黑熊伴學導師與提示氣泡。

### 3.2 開發鐵律（詳見 `DESIGN_PHILOSOPHY.md` §6.3～§6.8）
1. **零版面位移**（名詞懸停時相鄰段落 `0px`，切換控制項時滑桿與圖說位移 `≤ 0.5px`）：
   - 所有狀態切換按鈕／徽章一律用 `FixedToggleButton` / `FixedStatusBadge`；條件按鈕用 `cue(visible)` 保留位置。互斥的操作可共用一個格子。
   - `<Term>` 與 `<CrossPill>` 嚴禁互相巢狀，且懸停不改變 `padding` / `border-width` / `font-weight`。
2. **離線 KaTeX 與出版級數學排版**：
   - 全程使用 `<Tex>`，嚴禁外部 CDN、嚴禁 `^` / `/` / 裸 `√`。
   - 所有點座標（如 `P(4, 3)`）整組放進 `<Tex math="P(4, 3)" />`，不與 `<b>` 混搭。
3. **辭典不劇透＆同頁去重**：`<Term>` 只用於已學或已定義名詞，同一名詞在同一課最多出現 1 次。
4. **80/20 畫龍點睛原則**：每堂微課 80% 採沉穩標準互動語彙，只為最關鍵的 **1 個「啊哈瞬間」**打造專屬亮點劇場（例如 3-1.4 代數變形劇場、3-1.5 鏡紙翻摺雷射劇場）。
5. **共用元件優先**。字階、算式槽高與控制項尺寸沿用 §3.1 元件及 `src/index.css`。同一張圖的算式、標記和讀數從同一組數學參數推算，避免拖曳後各自顯示不同結果。更動共用元件時一起檢查既有課程。
6. **教學與工程分開驗收**。每堂微課依 §5.3 檢查數學內容、學生操作與老師全展。用無頭 Chrome 驗證版面、錯誤與裁切，再人工檢視截圖。現有腳本的涵蓋範圍見 §5.4。

---

## 4. 專案目錄結構（已核對）

```text
d:\GitHub\visual-aids\
├── DESIGN_PHILOSOPHY.md               # 教育理念、字階規範、零位移鐵律（最高設計憲法）
├── DEV_HANDOFF.md                     # 本交接文件
├── public/
│   ├── aids/<slug>/index.html         # 69 個獨立單檔 HTML 互動教具
│   └── thumbnails/<slug>.jpg          # 69 張 960×540 無頭實機封面圖
├── scripts/
│   ├── generate-thumbnails.mjs        # Playwright 無頭 Chrome 批次封面圖截圖腳本
│   ├── check-chapter3.mjs             # 3-2～3-4 題庫數值、公式與邊界
│   ├── verify-chapter3.mjs            # 3-2～3-4 預覽、作答、回讀、續讀
│   ├── verify-beats.mjs               # 五堂桌機與手機學生流程
│   └── verify-zero-shift.mjs          # 4-in-1 零位移／辭典／CrossPill／SVG 裁切自動化稽核腳本
├── src/
│   ├── types/aid.ts                   # 年級、單元、子單元、類型、適用對象、裝置型別
│   ├── data/curriculum.ts             # 台灣 108 課綱完整年級→單元→子單元樹
│   ├── data/aids.ts                   # 69 個教具的結構化中繼資料與 5 星旗標
│   ├── data/books.ts                  # 互動活課本章節與微課目錄（3-1 到 3-4 共 19 堂 live）
│   ├── data/glossary.ts               # 全站共用高中數學名詞小辭典（含 KaTeX）
│   ├── book/
│   │   ├── components/                # BearTutor / CrossPill / FigureControls / FigureCues / useLessonSession / InlineBlank / InlineMathPad / Interactions / LessonBlocks / MathFormula / Term / TextbookLayout
│   │   ├── chapter3/                  # 3-2～3-4 逐拍課文、互動圖、授課提示和習題
│   │   ├── figures/                   # SlopeLessonFigures / PerpLessonFigures / LineFormLessonFigures / InterceptLessonFigures / DistanceLessonFigures
│   │   └── chapters/                  # SlopeLesson1..5.tsx
│   ├── utils/
│   │   ├── stars.ts                   # 獨立教具 5 星進度 localStorage 與 postMessage
│   │   └── bookProgress.ts            # 活課本跨微課進度暫存
│   ├── components/                    # Navbar / HomePage / ExplorePage / CoursesPage / AidCard / AidViewer / GuidePage / QrModal / MathText
│   ├── App.tsx                        # Hash 路由入口
│   └── index.css                      # Tailwind、暖紙字體、.book-prose 與緩呼吸動畫 keyframes
└── .github/workflows/deploy.yml       # main 分支自動部署 GitHub Pages
```

---

<a id="lesson-workflow"></a>

## 5. 新增微課與驗收流程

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
- 測試 14 堂新課用 `node scripts/verify-chapter3.mjs http://localhost:5173`。網址後可加 `3-3.2 3-4.6` 指定課次，加 `--tablet` 改測平板尺寸與一般動畫。

### 5.1 動筆前的微課設計表

複製下表，將右欄換成新課內容。先寫「學習目標」和「獨立檢核」，再選最需要動態呈現的一步。下例為 [3-2.1 目前使用的課文](src/book/chapter3/linear.ts)。

| 欄位 | 範例・二元一次不等式與半平面 |
| --- | --- |
| 學習目標 | 給一個新的二元一次不等式，學生能選出解的區域，並解釋邊界是否包含在內。 |
| 開場問題 | 看到 $x-2y \le 2$ 中的「小於等於」，就能斷定解在直線下方嗎？ |
| 先備知識 | 回顧 `3-1.3` 代入檢驗、`3-1.4` 直線一般式。能把不等式中的等號畫成直線。 |
| 第一張圖 | 固定 $x=0$，移動測試點找 $x-2y=2$ 的位置。停在 $(0,-1)$ 後，往上試原點。原圖留在課文中。 |
| 迷思與反例 | 第一題解在上方，第二題解在下方。請學生用同一個測試點 $(0,2)$ 比較兩式，說明為何只看不等號會選錯。 |
| 邊界與提示 | 第二張圖用同一個點對照三式。嚴格小於時邊界改虛線。若把排除邊界當作換邊，提示先把 $(0,-1)$ 代回。 |
| 鷹架漸撤 | 範例已整理出 $y>-3$，學生找第一個合格的整數。練習改為自行代入，末題要用線外點說明。 |
| 獨立檢核與判準 | 請畫出 $-2x>0$ 的解。能指出左半平面、畫出不含在解內的虛線 $x=0$，並用 $(-1,0)$ 等點說明。原點恰在邊界，可檢查是否會另選測試點。 |
| 銜接下一課 | 加上第二個限制，問哪些點能同時滿足兩式，引入 `3-2.2` 的交集。 |

### 5.2 實作與交接

1. 對照 [課綱目錄](src/data/curriculum.ts) 與 [微課目錄](src/data/books.ts) 確認課次、先備知識和前後課。用 [設計準則 §6.6](DESIGN_PHILOSOPHY.md#lesson-design) 審稿，先手算範例、變題和特殊值的預期結果。
2. 先依 [§6.7](DESIGN_PHILOSOPHY.md#beat-design) 為關鍵圖寫一列一拍的分鏡表。每列交代「觸發條件、保留什麼、新增或退場什麼、學生現在能做什麼、如何回看」。參考 `src/book/figures/` 或 `src/book/chapter3/` 建立互動圖組，沿用 §3.1 的控制項與公式元件。先驗證核心互動，再加入標準練習。
3. 3-2～3-4 的結構可參考 [GuidedLesson.tsx](src/book/chapter3/GuidedLesson.tsx) 與 [新增課次檢查表](CHAPTER3_HANDOFF.md#adding)。若教學順序有別，可在 `src/book/chapters/` 建立微課，參考 [SlopeLesson4.tsx](src/book/chapters/SlopeLesson4.tsx) 或 [SlopeLesson5.tsx](src/book/chapters/SlopeLesson5.tsx)。首拍靜態呈現，拍內用 `<SubReveal>`。用 `PracticeCard ready={...}` 等範例關鍵步驟完成，再接練習。搭配三組變題與 `InlineMathPad`，非數值答案另選適合的互動。
4. 在 [App.tsx](src/App.tsx) 核對路由與切課時的 React key，在微課元件串接前後課與返回目錄。同步更新 `books.ts` 的課名、`figureCount`、`readingMinutes` 和章／課狀態。仍在籌備的內容保留 `upcoming`。
5. 執行 `npm.cmd run build`，依 §5.3 驗收新課與受影響的舊課。交接時更新 §2 和 §6，附上 §5.4 的實測紀錄。發布沿用 §1 的部署流程。

### 5.3 交付前檢查清單

**教學與數學**

- [ ] 核對每組題目的解法、正確答案及可接受的等價形式。測一個常見錯答和一個適用邊界，例如分母為零、兩線重合或嚴格不等號。
- [ ] 在學生畫面確認題幹、選項、圖說和辭典沒有提前給出結論。答錯後的提示能引導下一步，使用示範後仍能繼續。
- [ ] 留一道改變條件的新題，寫出學生應能說明的理由。記錄「已審題」或「已試教」及觀察，未試教時不宣稱學生成效。

**操作與畫面**

- [ ] **學生逐步解鎖**。以無進度的測試環境從頭走到小結，檢查錯答重試、換題、提示、示範、重整續作、切課返回及重設。核對作答內容、可見步驟與側欄比例。
- [ ] **老師全展**。從部分完成的狀態開啟再關閉，檢查能直接看到完整教材，返回後仍保留學生原來的進度。
- [ ] **跨裝置**。建議以桌機 `1360×860`、平板 `768×1024`、手機 `390×844` 檢查。記錄實際尺寸，測試拖曳、觸控捲動、行內鍵盤與辭典，確認文字、算式和 SVG 無裁切。
- [ ] **穩定度**。用無頭瀏覽器記錄 Console 與 Page Error，兩者均應為零。依 §3.2 實測名詞懸停、按鈕切換與滑桿全範圍位移，另看文圖高亮與實機截圖。

### 5.4 自動檢查範圍與驗收紀錄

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

以上為本機瀏覽器驗收。建置 `npm.cmd run build` 通過，改用分段載入後，這次建置的入口 JS 約 340 kB（壓縮傳輸前）。

---

## 6. Next Steps（後續開發路線圖）

1. **先試讀再調分拍**。挑 3-2.1、3-3.2 和 3-4.6，記錄學生第一次停住、回看、試錯和口述理由的地方。用隔天的新題檢查能否遷移。
2. **請授課教師複核**。先看 3-2 延伸選讀的切入點、3-3 直角軌跡排除端點、3-4 切線漏解與章末評分規準，逐題核對學校採用的版本。
3. **擴充驗收**。在實體平板與手機檢查觸控、字級放大、讀屏及長課滾動。增加辨識 SVG 文字相互遮擋的測試。
4. **教學功能**。依學生錯因調整黑熊提示，驗證跨課辭典跳轉與返回原處續作。
5. **獨立教具細節微調與 Phase 2 雲端集星（待定）**。若日後需要跨裝置同步，再評估 `src/utils/stars.ts`、`src/utils/bookProgress.ts` 與各課作答狀態的整合方式。
