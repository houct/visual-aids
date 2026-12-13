# 杰出數材・高中數學虛擬教具大全（DEV_HANDOFF）

## 1. 專案現況（Prototype v0.5 — 「數與式」旗艦示範區完成）

- **專案路徑**：`d:\GitHub\visual-aids`
- **GitHub 儲存庫**：https://github.com/houct/visual-aids
- **線上正式網址（GitHub Pages 自動部署）**：https://houct.github.io/visual-aids/
- **技術棧**：Vite 6 + React 18 + TypeScript + Tailwind CSS 3 + `lucide-react` + `qrcode`
- **收錄規模**：共 **61 款**獨立互動教具（原 56 款遷移 ＋ 5 款新建旗艦，另有 1 款「有理數尺規作圖」已完成旗艦重構）。
- **「數與式」6 支旗艦級高規格教具（零外部 CDN、雙模式、POE、Web Audio）**：
  1. `public/aids/rational-compass-straightedge/index.html`（有理數尺規作圖：7 步可控等角演示 ＋ Euclidea 6 關自由解法挑戰）
  2. `public/aids/irrational-compass-straightedge/index.html`（無理數尺規作圖：半圓子母相似 √ab / 畢氏螺旋 √n ＋ Euclidea 挑戰含黃金比例 φ）
  3. `public/aids/cubic-identity-3d/index.html`（高次乘法公式 3D 拆解機：360° 旋轉爆炸拆解 `(a+b)³`、`a³-b³`、`(a+b)²` ＋ 積木快找挑戰）
  4. `public/aids/nested-radical-matcher/index.html`（雙重根號拆解配對機：面積拼圖 ＋ 三階機關闖關含係數搬移與補分母）
  5. `public/aids/abs-sum-median-store/index.html`（超商選址最佳化：街道拔河淨力、即時折線圖、平均數迷思破除 ＋ 5 關選址挑戰）
  6. `public/aids/section-formula-lever/index.html`（分點公式槓桿實驗室：真實力矩傾角物理天平 ＋ 平衡調校挑戰）
- **年級分館導覽架構**：
  1. 頂部主導覽：`首頁` ｜ `高一` ｜ `高二A` ｜ `高二B` ｜ `高三甲` ｜ `高三乙` ｜ `趣味遊戲` ｜ `指南` ＋ 跨年級搜尋。
  2. `#/grade/<grade>` 年級分館頁：左側只顯示該年級單元，預設聚焦單一單元，右側依 108 課綱子單元分組。
- **標題與子單元規範**：56 支教具皆已對齊台灣 108 課綱建立 `subUnit` 與 `curriculumCode`，並移除標題中重複的子單元前綴。
- **靜態部署相容性**：`vite.config.ts` 已設定 `base: './'`，路由採 Hash Routing（`#/` 與 `#/aid/<slug>`），可直接部署於 GitHub Pages / Cloudflare Pages，不需伺服器重寫規則。
- **已遷移教具**：已從原 Google Sites（`sites.google.com/view/houct`）完整抽離 **56 個不重複單檔互動教具**，存放於 `public/aids/<slug>/index.html`，原始備份保留於 `legacy-aids/`（已列於 `.gitignore`）。

---

## 2. 專案目錄結構

```text
d:\GitHub\visual-aids\
├── DESIGN_PHILOSOPHY.md     # 教育定位、標籤系統、單一教具頁標準
├── DEV_HANDOFF.md           # 本開發交接檔
├── public/
│   └── aids/<slug>/index.html   # 56 個獨立原生 HTML 互動教具
├── src/
│   ├── types/aid.ts         # 冊別、年級、教具類型、適用對象、裝置型別與常數
│   ├── data/aids.ts         # 56 個教具的結構化中繼資料（標籤、簡介、教學引導）
│   ├── components/
│   │   ├── Lobby.tsx        # 大廳（冊別導覽、聯動單元、多維度篩選、即時搜尋）
│   │   ├── AidCard.tsx      # 教具預覽卡片
│   │   ├── AidViewer.tsx    # 單一教具頁外殼（全螢幕、QR Code、教學資訊抽屜）
│   │   └── QrModal.tsx      # 離線產生高解析 QR Code 彈窗
│   ├── App.tsx              # Hash 路由切換（大廳 / 單一教具頁）
│   └── index.css            # Tailwind 與數學格點背景樣式
└── legacy-aids/             # 原始抽離檔案備份與 manifest.json（不進 Git）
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

1. ~~**自動化實機縮圖**~~：已完成！共 61 張 960×540 實機封面圖存於 `public/thumbnails/<slug>.jpg`，日後新增教具只需再執行 `node scripts/generate-thumbnails.mjs`。
2. **人工校正標籤與教學引導**：可依實際教學經驗微調各教具的「手機直／橫向」與專屬教學提問。
3. **逐批重構其他單元教具**：依 [DESIGN_PHILOSOPHY.md](file:///d:/GitHub/visual-aids/DESIGN_PHILOSOPHY.md) 第 6.2 節旗艦規格，繼續推進「直線與圓」、「多項式」、「三角比」等單元。
4. ~~**GitHub Pages 自動部署**~~：已完成！推送 `main` 即透過 `.github/workflows/deploy.yml` 自動部署至 https://houct.github.io/visual-aids/ 。
