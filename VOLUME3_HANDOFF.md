# 第三冊　高二數學 A 與 B

兩版各三章，A 版 29 堂、B 版 17 堂，共 184 張互動圖解、138 題練習。從首頁選「第3冊A」或「第3冊B」，也可在第二冊末堂選讀。第三冊末堂可回顧各章進度或接讀同版[第四冊](VOLUME4_HANDOFF.md)。

| 節 | 首堂網址片段 | 試讀重點 |
| --- | --- | --- |
| ⅢA·1-1 弧度量 | `#/book/radians-a/1` | 同弧長與同角度、度與弧度換算、扇形面積 |
| ⅢA·1-2 三角函數的圖形 | `#/book/trig-graphs-a/1` | 從單位圓讀波形，區分正切交點超出畫面與不存在 |
| ⅢA·1-3 和角與倍角公式 | `#/book/angle-identities-a/1` | 分解轉角後的坐標，說明每一項的正負 |
| ⅢA·1-4 正餘弦函數的疊合 | `#/book/wave-sums-a/1` | 比較吊燈轉滿一圈和只准轉 90 到 180 度的最高點 |
| ⅢB·1-1 弧度量與扇形 | `#/book/sectors-b/1` | 從門把、刻度盤和雨刷辨認半徑及覆蓋範圍 |
| ⅢB·1-2 週期現象與正弦波 | `#/book/periodic-models-b/1` | 從摩天輪、潮位與燈光判斷方向、週期和計時起點 |
| ⅢA·2-1 指數函數及其圖形 | `#/book/exponential-graphs-a/1` | 連續時間、遞增遞減及兩個成長模型的交點 |
| ⅢA·2-2 對數與對數律 | `#/book/log-laws-a/1` | 正真數、積商與換底 |
| ⅢA·2-3 對數函數及其圖形 | `#/book/log-graphs-a/1` | 互逆、漸近線、訊號的整數取樣門檻 |
| ⅢA·3-1 向量的運算與線性組合 | `#/book/vector-combinations-a/1` | 平移、首尾相接與斜格退化 |
| ⅢA·3-2 向量的內積與不等式 | `#/book/dot-products-a/1` | 有向投影、夾角、柯西不等式取等條件 |
| ⅢA·3-3 面積與二階行列式 | `#/book/determinants-a/1` | 有向面積與三角地實測 |
| ⅢB·2-1 按比例成長與指數模型 | `#/book/growth-models-b/1` | 等量與等比、保留率、輪末檢查 |
| ⅢB·2-2 對數尺度與生活應用 | `#/book/log-scales-b/1` | 等距刻度、聲強比、零值標註 |
| ⅢB·3-1 平面向量與力的合成 | `#/book/resultant-vectors-b/1` | 分清路程與位移、力的合成與平衡 |
| ⅢB·3-2 黃金比例與設計應用 | `#/book/golden-ratio-b/1` | 裁切後相似、海報留白與等比縮放 |

## ⅢA·3-1.1　向量的意義與坐標表示

[本課](src/book/volume3/VectorBasics.tsx)從位移和向量記號開始。圖 1 可拖曳平移，再從 C (1, −1) 作圖。先試 D (3, 2)，疊合比較等長但不同向的兩支箭頭，再把 D 移到 (4, 1)。圖 2 點選坐標列出兩個差，由系統計算。試著將鉛直分量減反，確認水平列仍保留。圖 3 可讓兩點重合或交換起終點。練習要寫出完整向量和長度、在圖 4 選齊相等向量，最後獨立求終點及長度。

沿用原網址與進度鍵。舊紀錄保留先前解鎖的段落和完課狀態，舊版單一數值作答不代填新題。新增練習可自行補做。教師全展可按「重新畫」帶學生比較其他答案。

[瀏覽器驗收](scripts/verify-vector-basics.mjs)使用 `node scripts/verify-chapter3.mjs <本機網址> --volume3 ⅢA·3-1.1`，另加 `--tablet` 或 `--narrow`。已在 1360、768、390、320 像素寬度檢查作圖、錯答、列式、完整判答、續讀、教師預覽和重設。手機與平板使用瀏覽器觸控模擬，仍待實機與課堂試讀。

## 分冊與順序

[各節網址與堂數](src/book/volume3/plan.ts) 可用來核對[正式目錄](src/data/books.ts)與[課程架構](src/data/curriculum.ts)。

| 章 | A 版 | B 版 | 可共用的圖形操作 |
| --- | --- | --- | --- |
| 三角函數 | 弧度量 3、圖形 4、和角與倍角 3、疊合 2 | 弧度量與扇形 3、週期現象與正弦波 3 | 弧長量尺、圓上投影與展開的時間軸 |
| 指數與對數函數 | 指數圖形 3、對數律 3、對數圖形 3 | 比例成長 3、對數尺度 3 | 等比表、倍率調整、線性與對數刻度切換 |
| 平面向量 | 運算與線性組合 3、內積與不等式 3、面積與二階行列式 2 | 力的合成 3、黃金比例與設計 2 | 位移箭頭、首尾相接、平行四邊形 |
| 合計 | 10 節，29 堂 | 6 節，17 堂 | 題幹、變題與遷移檢核依版別編寫 |

現有 8 款第三冊獨立教具都歸在 A 版，三角函數 5 款、向量 3 款。B 版也可從課末連到共用教具。

## 首堂分鏡

兩版都從第二冊 Ⅱ·4-2.1 的旋轉方向出發。核心問題是換了半徑以後，單看弧長能否決定轉角。兩張圖各有一個滑桿；同一張圖的兩個圓必須使用相同的長度比例尺。兩個面板的數值各自保存，避免改變第二張圖時把第一張圖的證據洗掉。

| 拍 | ⅢA·1-1.1　兩段弧一樣長，轉角就一樣嗎？ | ⅢB·1-1.1　兩扇門打開得一樣大嗎？ |
| --- | --- | --- |
| 預測 | 比較半徑 3、6 公分的轉盤，記號各走 6 公分 | 比較離軸 60、90 公分的把手，兩扇門同角 |
| 動手量 | 甲半徑固定 3。乙從 3 示範到 4，交給學生調到 6。沿弧標出每一個半徑長 | 甲固定 60。乙從 60 示範到 70，再調到 90。沿兩條弧同步標出把手位置 |
| 換條件 | 乙固定 1 弧度，半徑與弧長從 6 同步放大至 18，圓心角不動 | 乙半徑固定 90，將弧長從 90 縮到 60，與甲的 1 弧度比較 |
| 揭示 | 比較 6 ÷ 3 和 6 ÷ 6，再比較 6 ÷ 6 和 18 ÷ 18 | 分辨同角與同弧長，拿門軸到把手的長度作量尺 |
| 遷移 | 半徑 4 變 8，弧長 8 變 12。能解釋角由 2 縮小到 1.5 弧度 | 同扇門的兩點距門軸 30 與 90。能解釋外側路徑為內側三倍 |

初始圖先畫已知條件，預測後才出現弧長與半徑的比值。保留弧和弦的區別。甲乙兩圓的半徑長度標線不可與弧重疊。重播、回到原例、黑熊示範與老師全展沿用 [Lab](src/book/chapter3/Lab.tsx)。既有 [弧度量動態展開器](public/aids/radian-unroller/index.html) 的首屏含定義，並引用外部字體與數學排版套件，安排在課後。

## 開發與接讀

- [TrigFunctionsLesson](src/book/volume3/TrigFunctionsLesson.tsx) 按章延遲載入。弧度量與扇形共用 [ArcArt](src/book/volume3/ArcArt.tsx)，圖形和週期模型共用 [WaveArt](src/book/volume3/WaveArt.tsx)，A 版公式與疊合使用 [IdentityArt](src/book/volume3/IdentityArt.tsx)。角度進入三角函數前先換成弧度，小數僅在顯示時取近似。
- 第二章 [GrowthLesson](src/book/volume3/GrowthLesson.tsx) 使用 [GrowthArt](src/book/volume3/GrowthArt.tsx) 和 [ModelArt](src/book/volume3/ModelArt.tsx)，第三章 [VectorLesson](src/book/volume3/VectorLesson.tsx) 使用 [VectorArt](src/book/volume3/VectorArt.tsx) 與 [DesignArt](src/book/volume3/DesignArt.tsx)。向量圖的橫縱軸等長，零向量顯示空心圈。
- [GuidedLesson](src/book/chapter3/GuidedLesson.tsx) 以年級與組別取得前後課，先備知識可跨冊回看。第一冊能直接接讀第二冊，第二冊末堂提供 A、B 兩個入口。兩版各在第三章末堂顯示本冊學習紀錄，按章找第一堂未完成的課。以不同網址儲存作答和進度。
- 精確答案包含 π 時，將 π 放在輸入框外，請學生輸入係數或使用選項。試教時可先遮住讀數，讓學生口述改變的量及維持不變的量，再以新情境檢核。

## 本機驗收

在專案根目錄執行 `npm run build`，再用 `npm run preview -- --host 127.0.0.1 --port 4198` 供下列瀏覽器測試使用。若使用其他埠號，請同步更換測試網址。

```powershell
node scripts/check-volume3-plan.mjs
node scripts/check-volume3.mjs
node scripts/check-progress.mjs
node scripts/verify-home.mjs
node scripts/verify-lesson-info.mjs http://127.0.0.1:4198 --volume3
node scripts/verify-foundation-layout.mjs http://127.0.0.1:4198 --volume3
node scripts/verify-chapter3.mjs http://127.0.0.1:4198 --volume3
node scripts/verify-chapter3.mjs http://127.0.0.1:4198 --volume3 --tablet ⅢA·1-1.1 ⅢA·2-3.3 ⅢA·3-3.2 ⅢB·1-2.1 ⅢB·2-2.3 ⅢB·3-2.2
```

- 核對 16 節、46 堂課、8 款教具入口。全冊 46 堂的 229 個數值答案與 765 個 KaTeX 算式通過檢查。進度測試涵蓋全站 172 堂使用共用引導流程的課。
- 1360×860 桌機與 390×844 模擬觸控各走完 46 堂。檢查老師全展、學生作答、重新載入、重設、回目錄及 A、B 進度隔離。桌機另測每堂兩題換題。768×1024 平板模擬抽測上列 6 堂。
- 1338、390、320 像素核對各課時間、圖數、題數、目錄與進度。1338×901 檢查所有滑桿刻度、圖中文字與控制列位置。另驗證正切在 85、90、95 度的讀值、吊燈最高點從 13 降至 11 公尺，以及摩天輪第 1 和第 5 分鐘同高 17 公尺。
- 以上為本機驗收結果，尚未做實機、學生試讀或獨立教具完整播放測試。正式站狀態依[部署紀錄](https://github.com/houct/visual-aids/actions/workflows/deploy.yml)核對。
