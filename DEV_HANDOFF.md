# 杰出數材・高中數學虛擬教具大全（DEV_HANDOFF）

## 1. 專案現況（Release v2.4.1 — `3-1` 全章 5 堂活課本微課圓滿收官 × 暖紙地鐵進度骨幹 × 智慧絲滑捲動）

- **專案路徑**：`d:\GitHub\visual-aids`
- **GitHub 儲存庫**：https://github.com/houct/visual-aids
- **線上正式網址（GitHub Pages 自動部署）**：https://houct.github.io/visual-aids/
- **技術棧**：Vite 6 + React 18 + TypeScript + Tailwind CSS 3 + **離線 `katex`** + `lucide-react` + `qrcode`
- **核心演進架構（以活課本為知識骨幹）**：
  1. **互動活課本（Courses，`#/book`）**：已升級至 **React Mathigon v2.4 精裝活課本引擎**：
     - **暖紙地鐵進度骨幹（Plan B）**：`TextbookLayout.tsx` 內建貫穿側欄的縱向地鐵軌道、即時 `20×20` SVG 派餅進度圓（`0%` 空心圓 → 順時針扇形 → `100%` 翠綠勾勾）、籌備中微課顯示交叉鐵鎚扳手圖示，頂部頁眉採 `3px` 細線書籤進度軌＋襯線體百分比。
     - **優雅動效與智慧捲動**：首拍靜態直接呈現、後續解鎖拍採 840–880ms 緩呼吸方向性漂浮進場；`useSmartSilkScroll` 與 `<SubReveal>` 於拍內子步驟擠出視窗底部時執行最小距離絲滑捲動（使用者介入即刻讓位）。
     - **離線 KaTeX 與零位移標準**：全面改用本機打包 `katex`（`<Tex>`），嚴格遵守 `<= 0.5px` Zero Layout Shift（`FigureControlBar`、`FixedMathSlot`、`FixedStatusBadge`、`FixedToggleButton`、`scripts/verify-zero-shift.mjs`）。
     - **已上線微課（`3-1 直線方程式與斜率`，5/5 堂全章完稿）**：
       - `3-1.1 斜率：坡度的數學語言`（`SlopeLesson1.tsx`，已全面升級 `<SubReveal>`）
       - `3-1.2 點斜式與斜截式`（`SlopeLesson2.tsx`，已全面升級 `<SubReveal>`）
       - `3-1.3 平行與垂直：斜率的雙人舞`（`SlopeLesson3.tsx`，已全面升級 `<SubReveal>`）
       - `3-1.4 截距式與一般式：直線的大一統`（`SlopeLesson4.tsx` + `InterceptLessonFigures.tsx`，內含 80/20 畫龍點睛亮點「常數 12 拉進分母約分變身截距式」代數變形劇場、`0.00px` 零位移驗證通過）
       - **`3-1.5 最短距離與光線的捷徑：距離與對稱`**（`SlopeLesson5.tsx` + `DistanceLessonFigures.tsx`，含面積法推導、平行線係數對齊、`MirrorFoldTheater` 鏡紙翻摺雷射劇場、斜線求垂足與對稱點三部曲，並於末尾串聯互補教具 `point-symmetry-challenge`，所有互動元素 `0.00px` 位移與 0 SVG 裁切）
  2. **精選教具實驗室（Interactive Aids，`#/grade/...`）**：共 **69 款**獨立互動教具（含 `linear-programming-scanner` 與 960×540 實機封面圖），定位為與活課本互補的高自由度沙盒、尺規遊戲與 3D 證明劇場（微課末尾採「寧缺勿濫」原則，不掛重疊教具）。
- **零 CDN 教科書級數學排版**：全站外殼（`src/components/MathText.tsx`）、課本引擎（`Tex.tsx` / `MathFormula.tsx`）與旗艦教具皆採離線 KaTeX 或標準分式／頂線根號／上下標，嚴禁 `^`、`/`、裸 `√`。
- **5 星進度系統（Phase 1 本機暫存）**：
  - `src/utils/stars.ts` 透過 `localStorage`（`houct_visual_aids_stars_v1`）與 `window.parent.postMessage({ type: 'AID_STARS', slug, stars }, '*')` 接收具第二階段之教具回報。
- **旗艦級教具陣容（18 支，零 CDN、POE、Web Audio）**：
  - **高一・數與式（10 支全旗艦 5★）**：`rational-compass-straightedge`（Euclidea v2）、`irrational-compass-straightedge`（Euclidea v2）、`repeating-decimal-gears`、`sqrt2-infinite-descent`、`abs-radar-interval`、`abs-sum-median-store`、`section-formula-lever`、`cubic-identity-3d`、`nested-radical-matcher`、`am-gm-inequality`
  - **高一・指數與常用對數（4 支全旗艦 5★）**：`cosmic-scale-scientific-notation`、`exponential-growth-bridge`、`log-slide-rule-lab`、`real-world-log-scales`
  - **高一・直線與圓（子單元 1 完成 2 支 Stage-1-First 旗艦）**：`slope-master`（斜率、垂直與直線四式工坊）、`point-symmetry-challenge`（點到直線距離與對稱反射劇場）
  - **高一・三角比（2 支 Stage-1-First 證明劇場）**：`law-of-sines-circumcircle`、`law-of-cosines-area`
- **完整 108 課綱目錄**：`src/data/curriculum.ts` 涵蓋高一～高三乙與趣味遊戲所有標準單元與子單元（尚無教具者標示「籌備中」）。
- **靜態部署相容性**：`vite.config.ts` 已設定 `base: './'`，路由採 Hash Routing（`#/`、`#/grade/<id>`、`#/aid/<slug>`、`#/guide`），可直接部署於 GitHub Pages / Cloudflare Pages。

---

## 2. 專案目錄結構

```text
d:\GitHub\visual-aids\
├── DESIGN_PHILOSOPHY.md     # 教育定位、標籤系統、單一教具頁標準
├── DEV_HANDOFF.md           # 本開發交接檔
├── public/
│   ├── aids/<slug>/index.html        # 66 個獨立原生 HTML 互動教具
│   └── thumbnails/<slug>.jpg         # 66 張 960×540 實機封面圖
├── scripts/
│   ├── generate-thumbnails.mjs       # Playwright 無頭 Chrome 自動截圖腳本
│   └── verify-zero-shift.mjs         # 無頭瀏覽器 Zero Layout Shift (<= 0.5px) 驗證腳本
├── src/
│   ├── types/aid.ts                  # 年級、單元、子單元、類型、適用對象、裝置型別
│   ├── data/curriculum.ts            # 台灣 108 課綱完整年級→單元→子單元樹
│   ├── data/aids.ts                  # 獨立教具的結構化中繼資料與 5 星旗標
│   ├── data/books.ts                 # 互動活課本章節與微課目錄（3-1 全 5 堂完稿上線、3-2～3-4 規劃中）
│   ├── data/glossary.ts              # 全站共用高中數學名詞小辭典
│   ├── book/
│   │   ├── components/               # Mathigon v2.4 課本引擎（TextbookLayout / SubReveal / Tex / FigureControls / LessonBlocks / CrossPill / Interactions / Term / InlineBlank / InlineMathPad / BearTutor / MathFormula）
│   │   ├── figures/                  # 各微課無框融頁互動插圖（SlopeLessonFigures / EquationLessonFigures / ParallelPerpLessonFigures / InterceptLessonFigures / DistanceLessonFigures）
│   │   └── chapters/                 # 互動活課本微課（SlopeLesson1..5.tsx）
│   ├── utils/stars.ts                # 5 星進度 localStorage 與 postMessage 介面
│   ├── utils/bookProgress.ts         # 互動活課本跨微課即時進度暫存（驅動側欄派餅進度圓）
│   ├── components/
│   │   ├── Navbar.tsx                # 精簡頂部導覽列（6 大年級分館色＋搜尋＋指南）
│   │   ├── HomePage.tsx              # 首頁 6 大年級數學幾何底紋入口與集星進度
│   │   ├── ExplorePage.tsx           # 單一單元聚焦檢視（左 108 課綱樹 / 右子單元容器）
│   │   ├── AidCard.tsx               # 16:9 乾淨縮圖卡片＋右上雙層描邊 5 星膠囊
│   │   ├── AidViewer.tsx             # 單一教具頁外殼（5 星徽章、全螢幕、QR Code、抽屜）
│   │   ├── GuidePage.tsx             # 使用指南與設計理念摘要
│   │   └── QrModal.tsx               # 離線產生高解析 QR Code 彈窗
│   ├── App.tsx                       # Hash 路由切換（首頁 / 年級探索 / 教具頁 / 指南）
│   └── index.css                     # Tailwind 與數學格點背景樣式
└── legacy-aids/                      # 原始抽離檔案備份與 manifest.json（不進 Git）
```

---

## 3. 常用指令（Windows PowerShell）

> 注意：
> - 本機 PowerShell 若限制腳本執行，請使用 `npm.cmd` 而非 `npm`。
> - `package.json` 已設定 `"overrides": { "rollup": "npm:@rollup/wasm-node@^4.24.0" }`，避免 Windows Application Control 封鎖原生 `.node` 模組。

- 安裝依賴：`npm.cmd install`
- 啟動本機開發伺服器：`npm.cmd run dev`
- 正式編譯檢查：`npm.cmd run build`
- 預覽正式建置：`npm.cmd run preview`
- 批次重產全部教具實機封面圖（需先啟動本機 dev server）：`node scripts/generate-thumbnails.mjs`

---

## 4. 新增一個教具的標準步驟

1. 將獨立單檔 HTML 教具存成 `public/aids/<new-slug>/index.html`。
2. 在 `src/data/aids.ts` 的 `AIDS` 陣列中新增一筆物件（指定 `slug`, `title`, `volume`, `grade`, `unit`, `types`, `audience`, `devices`, `summary`, `teacherGuide`, `studentGuide`, `entryPath`）。
3. 執行 `npm.cmd run build` 確認型別與建置通過。

---

## 5. Next Steps（後續優化清單）

1. ~~**自動化實機縮圖**~~：已完成！共 66 張 960×540 實機封面圖存於 `public/thumbnails/<slug>.jpg`，日後新增教具只需再執行 `node scripts/generate-thumbnails.mjs`。
2. ~~**高一「數與式」全旗艦 5★ 滿貫與雙尺規 Euclidea v2**~~：已完成（10 支全旗艦零舊版）！
3. **接續擴寫「直線與圓」後續活課本章節**：`3-1` 全 5 堂微課已完成！下一步依 `DESIGN_PHILOSOPHY.md` §6.3～§6.5 標準編寫 **`3-2 二元一次不等式與線性規劃`**（搭配已完成的 `linear-programming-scanner` 互補教具）、**`3-3 圓方程式`**、**`3-4 圓與直線的關係`**。
4. **人工校正標籤與教學引導**：可依實際教學經驗微調各教具的「手機直／橫向」與專屬教學提問。
5. **Phase 2 雲端集星登入（待定）**：未來有需要時只需擴充 `src/utils/stars.ts` 串接 Google 登入與 Firebase/Supabase，66 支教具無需更動。
6. ~~**GitHub Pages 自動部署**~~：已完成！推送 `main` 即透過 `.github/workflows/deploy.yml` 自動部署至 https://houct.github.io/visual-aids/ 。
