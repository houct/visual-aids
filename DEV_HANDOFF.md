# 杰出數材・高中數學虛擬教具大全（DEV_HANDOFF）

## 1. 專案現況（Release v1.2 — 高一前兩單元 14 支 100% 全旗艦 5★ 滿貫 × 雙尺規 Euclidea v2）

- **專案路徑**：`d:\GitHub\visual-aids`
- **GitHub 儲存庫**：https://github.com/houct/visual-aids
- **線上正式網址（GitHub Pages 自動部署）**：https://houct.github.io/visual-aids/
- **技術棧**：Vite 6 + React 18 + TypeScript + Tailwind CSS 3 + `lucide-react` + `qrcode`
- **收錄規模**：共 **66 款**獨立互動教具（皆含 960×540 實機封面圖），其中 **14 款旗艦教具**支援雙階段 5 星挑戰進度（高一「數與式」**10 支全旗艦零舊版** ＋ 高一「指數與常用對數」**4 支全旗艦**）。
- **5 星進度系統（Phase 1 本機暫存）**：
  - `src/utils/stars.ts` 透過 `localStorage`（`houct_visual_aids_stars_v1`）與 `window.parent.postMessage({ type: 'AID_STARS', slug, stars }, '*')` 接收各教具回報，未來接入 Google 登入與雲端資料庫時 66 支教具免修改。
- **尺規作圖 Euclidea 引擎 v2 標準範式**：
  - 已全面落實於 `rational-compass-straightedge`（Lv.1 等角平行認證 → 解鎖平行線）與 `irrational-compass-straightedge`（Lv.1 垂線認證 → 解鎖垂線），並寫入 `DESIGN_PHILOSOPHY.md` §6.2：參數化相依圖（Parametric DAG）、統一手型工具（拖點連動 / 拖背景平移）、交點按需磁吸具象化、實心線段＋極淡延伸線、一鍵淡化輔助圓、擾動反作弊驗證。
- **完整 108 課綱目錄**：`src/data/curriculum.ts` 涵蓋高一～高三乙與趣味遊戲所有標準單元與子單元（尚無教具者標示「籌備中」）。
- **高一前兩單元 14 支旗艦級教具（零 CDN、雙階段、5 星回報、POE、Web Audio）**：
  - **數與式（10 支全旗艦）**：`rational-compass-straightedge`（Euclidea v2）、`irrational-compass-straightedge`（Euclidea v2）、`repeating-decimal-gears`、`sqrt2-infinite-descent`、`abs-radar-interval`、`abs-sum-median-store`、`section-formula-lever`、`cubic-identity-3d`、`nested-radical-matcher`、`am-gm-inequality`
  - **指數與常用對數（4 支全旗艦）**：`cosmic-scale-scientific-notation`、`exponential-growth-bridge`、`log-slide-rule-lab`、`real-world-log-scales`
- **標題與子單元規範**：全部 66 支教具皆已對齊台灣 108 課綱建立 `subUnit` 與 `curriculumCode`，並移除標題中重複的子單元前綴。
- **靜態部署相容性**：`vite.config.ts` 已設定 `base: './'`，路由採 Hash Routing（`#/`、`#/grade/<id>`、`#/aid/<slug>`、`#/guide`），可直接部署於 GitHub Pages / Cloudflare Pages，不需伺服器重寫規則。
- **已遷移教具**：從原 Google Sites（`sites.google.com/view/houct`）保留 **54 個單檔互動教具**（已下架重複／過時之舊版 `無理數顯微鏡`、`數線上動點到兩定點的距離和`，並原地重構 `有理數尺規作圖`、`算幾不等式`），加上 **12 支新建旗艦教具**，皆存放於 `public/aids/<slug>/index.html`，原始備份保留於 `legacy-aids/`（已列於 `.gitignore`）。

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
│   └── generate-thumbnails.mjs       # Playwright 無頭 Chrome 自動截圖腳本
├── src/
│   ├── types/aid.ts                  # 年級、單元、子單元、類型、適用對象、裝置型別
│   ├── data/curriculum.ts            # 台灣 108 課綱完整年級→單元→子單元樹
│   ├── data/aids.ts                  # 66 個教具的結構化中繼資料與 5 星旗標
│   ├── utils/stars.ts                # 5 星進度 localStorage 與 postMessage 介面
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
3. **逐批重構下一個單元教具**：依 [DESIGN_PHILOSOPHY.md](file:///d:/GitHub/visual-aids/DESIGN_PHILOSOPHY.md) 第 6.2 節旗艦規格，繼續推進高一「直線與圓」、「多項式函數」、「三角比」等單元。
4. **人工校正標籤與教學引導**：可依實際教學經驗微調各教具的「手機直／橫向」與專屬教學提問。
5. **Phase 2 雲端集星登入（待定）**：未來有需要時只需擴充 `src/utils/stars.ts` 串接 Google 登入與 Firebase/Supabase，66 支教具無需更動。
6. ~~**GitHub Pages 自動部署**~~：已完成！推送 `main` 即透過 `.github/workflows/deploy.yml` 自動部署至 https://houct.github.io/visual-aids/ 。
