# 杰出數材・高中數學虛擬教具大全（DEV_HANDOFF）

> **最後更新**：2026-12-15（HEAD：`1d59280` 之後）  
> **交接用途**：供換電腦或開啟新對話時快速接手。請搭配 [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) 一起閱讀，所有教育哲學、視覺字階與零位移鐵律皆以該檔為最高準則。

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
  - 3-1 舊合訂參考版：`#/book/lines-and-slope/classic`
  - 年級／單元教具探索：`#/grade/<gradeId>?unit=<unit>`
  - 獨立教具頁：`#/aid/<slug>`
  - 使用指南：`#/guide`

---

## 2. 專案現況（Release v2.4.1）

### 2.1 戰略架構：以「互動活課本」為知識骨幹，漸進整合「精選教具實驗室」
1. **互動活課本（Courses，`#/book`）— 台灣高中版 Mathigon v2.4.1 引擎**：
   - **暖紙地鐵進度骨幹（Plan B）**：側欄 `w-64` 貫穿縱向地鐵軌、即時 `20×20` SVG 順時針派餅進度圓（`0%` 空心圓 → 扇形 → `100%` 翠綠勾勾）、籌備中微課顯示交叉鐵鎚扳手圖示；頁眉採 `3px` 極細書籤進度軌＋右側襯線體百分比。
   - **優雅動效與智慧絲滑捲動**：
     - 首拍（Beat 0）靜態直接呈現，不晃動。
     - 後續解鎖大拍（`<StepReveal>`）採 840–880ms 緩呼吸方向性漂浮進場。
     - 拍內子步驟展開（`<SubReveal>`）搭配 `useSmartSilkScroll`，僅在內容低於視窗 68% 或被擠出底緣時，以 `900ms easeInOutCubic` 做最小距離微捲，且使用者一動滾輪／觸控／按鍵即刻讓位。
   - **已完稿章節：`3-1 直線方程式與斜率`（5 / 5 堂微課全部上線！）**：
     | 編號 | 路由 | 元件與圖檔 | 核心亮點與狀態 |
     | :--- | :--- | :--- | :--- |
     | `3-1.1` | `#/book/lines-and-slope/1` | `SlopeLesson1.tsx` + `SlopeLessonFigures.tsx` | 無障礙坡道、斜率計算、三點共線、旋轉直線；已全面升級 `<SubReveal>` |
     | `3-1.2` | `#/book/lines-and-slope/2` | `SlopeLesson2.tsx` + `PerpLessonFigures.tsx` | 平行與重合、90° 旋轉推導 $m_1 m_2 = -1$、中垂線；已全面升級 `<SubReveal>` |
     | `3-1.3` | `#/book/lines-and-slope/3` | `SlopeLesson3.tsx` + `LineFormLessonFigures.tsx` | 點斜式入場檢驗、兩點求直線、斜截式與象限判別；已全面升級 `<SubReveal>` |
     | `3-1.4` | `#/book/lines-and-slope/4` | `SlopeLesson4.tsx` + `InterceptLessonFigures.tsx` | 雙截距有號座標與面積、**80/20 亮點「常數拉進分母」代數變形劇場**、三禁區點圖、一般式與平行垂直快招 |
     | `3-1.5` | `#/book/lines-and-slope/5` | `SlopeLesson5.tsx` + `DistanceLessonFigures.tsx` | 垂距最短直覺、面積法推導距離公式、平行線係數對齊、**80/20 亮點「鏡紙翻摺 × 雷射最短路徑劇場」**、斜線求垂足與對稱點三部曲；末尾串聯互補沙盒 `point-symmetry-challenge` |

2. **精選教具實驗室（Interactive Aids，`#/grade/...`）**：
   - 共 **69 款**獨立單檔 HTML 互動教具（全部皆含 `960×540` 無頭 Chrome 實機封面圖於 `public/thumbnails/`）。
   - 定位為與活課本互補的高自由度沙盒、Euclidea 尺規挑戰與 3D 證明劇場；微課結尾採「寧缺勿濫」原則，只掛真正互補的教具。
   - **旗艦級教具陣容（19 支，零 CDN、POE、Web Audio）**：
     - **高一・數與式（10 支全旗艦 5★）**：`rational-compass-straightedge`（Euclidea v2）、`irrational-compass-straightedge`（Euclidea v2）、`repeating-decimal-gears`、`sqrt2-infinite-descent`、`abs-radar-interval`、`abs-sum-median-store`、`section-formula-lever`、`cubic-identity-3d`、`nested-radical-matcher`、`am-gm-inequality`
     - **高一・指數與常用對數（4 支全旗艦 5★）**：`cosmic-scale-scientific-notation`、`exponential-growth-bridge`、`log-slide-rule-lab`、`real-world-log-scales`
     - **高一・直線與圓（3 支 Stage-1-First 旗艦）**：`slope-master`、`point-symmetry-challenge`、`linear-programming-scanner`（線性規劃半平面裁切與平行線掃描器，可作為未來 `3-2` 微課互補沙盒）
     - **高一・三角比（2 支 Stage-1-First 證明劇場）**：`law-of-sines-circumcircle`、`law-of-cosines-area`

3. **5 星進度與微課進度暫存（Phase 1 本機 `localStorage`）**：
   - 獨立教具集星：`src/utils/stars.ts`（Key：`houct_visual_aids_stars_v1`，透過 `postMessage({ type: 'AID_STARS', slug, stars }, '*')` 接收回報）。
   - 活課本跨微課進度：`src/utils/bookProgress.ts`（驅動側欄地鐵派餅圓）。

---

## 3. 活課本引擎元件與不可違反之開發鐵律

### 3.1 核心元件清冊（`src/book/components/`）
- **`TextbookLayout.tsx`**：整頁外殼、暖紙側欄目錄、頂部細線進度條、`<StepReveal>`、`<SubReveal>`、`<EditorialRow>`、`<FramelessFigure>`、`useSmartSilkScroll`。
- **`MathFormula.tsx`**：離線 KaTeX 元件 `<Tex math="..." />`（預設自動將 `\frac` 轉 `\dfrac` 保持 100% 滿尺寸分數）與 `<EqBlock>`。
- **`FigureControls.tsx`**：零位移四寶——`<FigureControlBar>`（讀數列與按鈕／滑桿分層隔離）、`<FixedMathSlot>`（鎖定 `h-[46px]`）、`<FixedStatusBadge>`（CSS Grid 同格疊字鎖寬）、`<FixedToggleButton>`（CSS Grid 同格疊字鎖寬）。
- **`LessonBlocks.tsx`**：出版級 `<ExampleCard>`（範例）、`<PracticeCard>`（支援 3 變題換數字的隨堂練習）、`<PracticeWorkArea>`（左對齊輕底算式槽）。
- **`Interactions.tsx`**：`<InlineDropdown>`（Mathigon 湛藍 `???` 往下折紙展籤＋選錯填入 `[✕ | 錯項]`）、`<InlineScrubber>`（行內玫紅滑桿）、`<PredictCard>`（POE 預測卡）、`<DragMatch>`、`<HelpTriggerDot>` / `<HelpWhisperPanel>`。
- **`InlineMathPad.tsx`**：結構化分子／分母雙游標列式鍵盤（含 `C 清空`、`⇅` 切換、數值與分數等價比對，如 `16/5` 與 `3.2` 皆通過；**注意：僅支援整數、小數與分數，不解析根號輸入**）。
- **`CrossPill.tsx`**：純 `inline` 像素級基線鎖定聯動膠囊（與圖內元素雙向懸停高亮）。
- **`Term.tsx`**：預設往下長的緊湊琥珀折紙詞典（資料源 `src/data/glossary.ts`）。
- **`BearTutor.tsx`**：右下角純 SVG 台灣黑熊伴學導師與提示氣泡。

### 3.2 開發鐵律（詳見 `DESIGN_PHILOSOPHY.md` §6.3～§6.5）
1. **零版面位移（Zero Layout Shift `<= 0.5px`）**：
   - 所有狀態切換按鈕／徽章一律用 `FixedToggleButton` / `FixedStatusBadge`；條件按鈕用 `opacity-0 pointer-events-none` 保留佔位，嚴禁 `{cond && <button>}` 推擠鄰居。
   - `<Term>` 與 `<CrossPill>` 嚴禁互相巢狀，且懸停不改變 `padding` / `border-width` / `font-weight`。
2. **離線 KaTeX 與出版級數學排版**：
   - 全程使用 `<Tex>`，嚴禁外部 CDN、嚴禁 `^` / `/` / 裸 `√`。
   - 所有點座標（如 `P(4, 3)`）整組放進 `<Tex math="P(4, 3)" />`，不與 `<b>` 混搭。
3. **辭典不劇透＆同頁去重**：`<Term>` 只用於已學或已定義名詞，同一名詞在同一課最多出現 1 次。
4. **80/20 畫龍點睛原則**：每堂微課 80% 採沉穩標準互動語彙，只為最關鍵的 **1 個「啊哈瞬間」**打造專屬亮點劇場（例如 3-1.4 代數變形劇場、3-1.5 鏡紙翻摺雷射劇場）。
5. **自動化驗收閘門**：每寫完一堂微課，必跑無頭 Chrome（`playwright-core` + 本機 Chrome）驗證：0 Console/Page Error、按鈕／滑桿／Term 位移 `<= 0.5px`、SVG `<text>` 零裁切，並人工檢視實機截圖。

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
│   └── verify-zero-shift.mjs          # 4-in-1 零位移／辭典／CrossPill／SVG 裁切自動化稽核腳本
├── src/
│   ├── types/aid.ts                   # 年級、單元、子單元、類型、適用對象、裝置型別
│   ├── data/curriculum.ts             # 台灣 108 課綱完整年級→單元→子單元樹
│   ├── data/aids.ts                   # 69 個教具的結構化中繼資料與 5 星旗標
│   ├── data/books.ts                  # 互動活課本章節與微課目錄（3-1 全 5 堂 live；3-2～3-4 upcoming）
│   ├── data/glossary.ts               # 全站共用高中數學名詞小辭典（含 KaTeX）
│   ├── book/
│   │   ├── components/                # BearTutor / CrossPill / FigureControls / InlineBlank / InlineMathPad / Interactions / LessonBlocks / MathFormula / Term / TextbookLayout
│   │   ├── figures/                   # SlopeLessonFigures / PerpLessonFigures / LineFormLessonFigures / InterceptLessonFigures / DistanceLessonFigures / LinesFigures
│   │   └── chapters/                  # SlopeLesson1..5.tsx / LinesAndSlopeChapter.tsx
│   ├── utils/
│   │   ├── stars.ts                   # 獨立教具 5 星進度 localStorage 與 postMessage
│   │   └── bookProgress.ts            # 活課本跨微課進度暫存
│   ├── components/                    # Navbar / HomePage / ExplorePage / CoursesPage / AidCard / AidViewer / GuidePage / QrModal / MathText
│   ├── App.tsx                        # Hash 路由入口
│   └── index.css                      # Tailwind、暖紙字體、.book-prose 與緩呼吸動畫 keyframes
└── .github/workflows/deploy.yml       # main 分支自動部署 GitHub Pages
```

---

## 5. 新增微課與常用指令（Windows PowerShell）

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
- 批次重產全部獨立教具縮圖：`node scripts/generate-thumbnails.mjs`

### 新增一堂活課本微課的標準 SOP
1. 在 `src/book/figures/` 建立專屬互動圖組（使用 `FigureControlBar`、`FixedMathSlot`、`FixedToggleButton`、`FixedStatusBadge` 與 `<Tex>`）。
2. 在 `src/book/chapters/` 建立微課元件（參考 `SlopeLesson4.tsx` / `SlopeLesson5.tsx`：首拍靜態呈現、拍內展開一律用 `<SubReveal>`、`PracticeCard` 搭配 3 變題與 `InlineMathPad`）。
3. 在 `src/App.tsx` 註冊路由，並在 `src/data/books.ts` 更新該章／該課的 `status: 'live'`、`figureCount`、`readingMinutes` 與前後微課導覽按鈕。
4. 執行 `npm.cmd run build`，再以無頭 Chrome 驗證零錯誤、零位移（`<= 0.5px`）、SVG 零裁切與截圖視覺檢查。
5. 更新本檔 `DEV_HANDOFF.md` 後 `git commit` 並 `git push origin main`。

---

## 6. Next Steps（後續開發路線圖）

1. **開啟高一「直線與圓」第二章：`3-2 二元一次不等式與線性規劃`**（優先推薦）：
   - 依 `DESIGN_PHILOSOPHY.md` §6.3～§6.5 拆分為 3～4 堂自學微課：
     - `3-2.1` 二元一次不等式與半平面（同側異側檢驗、法向量指向）
     - `3-2.2` 聯立不等式與凸多邊形可行解區域
     - `3-2.3` 目標函數平行掃描線與頂點最佳解（80/20 亮點：平行掃描線推進劇場）
     - `3-2.4` 格子點整數解與生活應用（末尾可自然串聯已完成的互補沙盒 `linear-programming-scanner`！）
2. **接續編寫 `3-3 圓方程式` 與 `3-4 圓與直線的關係`**：
   - `3-3` 亮點：判別式三態奇觀（實圓 → 點圓 → 虛圓）與直徑式直角軌跡。
   - `3-4` 亮點：圓心距 $d$ 與半徑 $r$ 三態切換、弦長畢氏三角形、圓外切線輔助圓與鉛直切線防呆。
3. **擴充 `scripts/verify-zero-shift.mjs`**：將 `3-1.4` 與 `3-1.5` 的零位移與 SVG 裁切檢查併入全站一鍵回歸腳本。
4. **獨立教具細節微調與 Phase 2 雲端集星（待定）**：日後若需要 Google/FB 帳號登入同步學生紀錄，僅需擴充 `src/utils/stars.ts` 與 `src/utils/bookProgress.ts`，所有現有教具與微課無需改寫。
