# 選修數學乙上、乙下交接手冊

2026-12-16　[課本目錄](https://houct.github.io/visual-aids/#/book)　·　[章節規劃與課綱對照](ELECTIVE_B_PLAN.md#scope)　·　[開發手冊](DEV_HANDOFF.md#lesson-workflow)

| 冊別 | 三章微課數 | 節 | 微課 | 圖 | 練習 | 獨立檢核 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 乙上 | 極限 10，微分 11，積分 9 | 12 | 30 | 120 | 90 | 30 |
| 乙下 | 機率 9，複數 8，線性規劃 7 | 10 | 24 | 96 | 72 | 24 |

每堂有一個解完的例題和三道變題。各章末堂把獨立檢核換成整合任務，已計入表內。圖一、二可操作，圖三是範例的解題步驟，圖四在檢核後出現。一般課的後兩圖可對照原題與推導，章末的圖四可以直接改條件。

## 明天要上課，從哪裡開始

### 乙上　[多印一本，該看哪個數？](https://houct.github.io/visual-aids/#/book/marginal-cost-mb/1)

先請學生替社長做決定。20 本要 700 元，手上另有 50 元，只知道此時的邊際成本是每本 50 元。這些資料還不能確定下一本的實際報價。大家表態後才用本題的二次成本模型加一本，並追問換成固定單價時結果會不會一樣。若有人說「會計算錯」，請他指出收據上印的是總額還是斜率。

| 課堂停點 | 教師可以問 | 判斷依據 |
| --- | --- | --- |
| 圖一加到 21 本 | 要向社長多拿幾元？ | 兩單相差 51 元，手上的 50 元還差 1 元 |
| 圖二移到 $h=-1,0,1$ | 前一本、當下、後一本，三個數各指什麼？ | 前一本追加 49 元，當下邊際成本 50 元／本，後一本追加 51 元。0 處差商無定義 |
| 改固定費 | 哪些數會跟著變？ | 總額同加，差額和邊際成本不變 |
| [隔章回看](https://houct.github.io/visual-aids/#/book/total-average-mb/1) | 遮住收據，這 1 元在哪裡？ | 20 到 21 的梯形拆成高 50 的矩形和面積 1 的三角形。從邊際圖只能還原變化量，還須初值才知道總額 |

**收一張紙條**　換成 $K(q)=2q^2+6q+80$，10 本加到 11 本。學生應寫下 46 元／本是切線斜率，兩張單據相差 48 元。只寫「不夠」時請他補上用來結帳的那個式子。

### 乙下　[每小時賺多少，兩份排程才會並列最佳？](https://houct.github.io/visual-aids/#/book/optimal-plans-mb/1)

先確認時段可以分割。工時 $x+y\le6$，耗材 $2x+y\le8$，利潤 $px+y$ 百元。依次嘗試三張價牌，把「同分」「達到上限」「全部方案」分開問。

| $p$ | 應找到的方案 | 如何排除更好的方案 |
| --- | --- | --- |
| 1 | $(0,6)$ 到 $(2,4)$ 整段 | 利潤就是工時，至多 6。工時用滿後，耗材要求 $x\le2$ |
| 1.5 | $(2,4)$，利潤 7 | 兩限制相加除以二。兩式都用盡才取等。另兩張都賺 6，恰好能反駁「同分就最好」 |
| 2 | $(2,4)$ 到 $(4,0)$ 整段 | 目標就是耗材，至多 8。檢查時數與非負可得兩端 |

圖二保留原例 $p=1$ 的問題。將甲工時移到 2.5，耗材需要 8.5 份，超過上限。學生若只圈兩端，請他測中點。檢核把上限改成 7 和 10，整段從 $(3,4)$ 到 $(5,0)$。若改成整小時，才剩兩端和中間的 $(4,2)$。

## 章末任務如何批改

每題先在紙上寫理由再選答案。[六題的完整題幹、推導與四分評量](ELECTIVE_B_PLAN.md#tasks)可配合「老師全展」使用。下表列出要重看的畫面。課程進度 100% 代表完成頁面流程，書面理由仍由教師判讀。

| 末堂 | 圖四切換 | 要核對的關鍵 |
| --- | --- | --- |
| [乙上 1-4.2](https://houct.github.io/visual-aids/#/book/limit-reasons-mb/2) | 補點從 2 移到 3 | 級數和為 1。點值改了，左右極限仍為 2，函數不再連續 |
| [乙上 2-4.3](https://houct.github.io/visual-aids/#/book/marginal-cost-mb/3) | 限印 16 本 | 原本 17、18 本都賺 206 元，縮限後取右端 16 本賺 204 元 |
| [乙上 3-4.2](https://houct.github.io/visual-aids/#/book/market-surplus-mb/2) | 買方與賣方 | 均衡量 6、價 64，交易額 384。兩種剩餘為 144 和 72 元，需求側必須處理彎邊 |
| [乙下 1-4.2](https://houct.github.io/visual-aids/#/book/claim-check-mb/2) | 九題改為八題 | 右尾從 $11/1024$ 變為 $56/1024$。事先訂 5% 就只複查九題。不能據此斷定作弊 |
| [乙下 2-3.3](https://houct.github.io/visual-aids/#/book/unseen-roots-mb/3) | 一對虛根改為三重實根 | 兩圖實截點相同。原式另有 $1\pm2i$，改式只有三重根 2 |
| [乙下 3-3.3](https://houct.github.io/visual-aids/#/book/optimal-plans-mb/3) | 允許分批 | 連續上界 $77/3$ 百元，整批只能到 25 百元，$(4,3)$ 達到。逐欄核對也可給分 |

## 課程入口

### 乙上·1　無窮等比級數與函數極限

| 節次 | 課程入口 | 堂 | 課綱 | 第一個學習目標 |
| --- | --- | ---: | --- | --- |
| 乙上·1-1 | [一直加下去](https://houct.github.io/visual-aids/#/book/geometric-sums-mb/1) | 3 | N-12乙-2 | 從紙片面積展開求和記號，區分單項與部分和。 |
| 乙上·1-2 | [輸入、輸出與圖形](https://houct.github.io/visual-aids/#/book/function-views-mb/1) | 3 | F-12乙-1 | 由分段費率辨別輸入、輸出、端點與取整。 |
| 乙上·1-3 | [靠近一個點](https://houct.github.io/visual-aids/#/book/local-limits-mb/1) | 2 | F-12乙-2 | 分清左右極限、函數值與連續。 |
| 乙上·1-4 | [用已知的量作保證](https://houct.github.io/visual-aids/#/book/limit-reasons-mb/1) | 2 | F-12乙-2 | 用兩個趨近同值的界線夾出未知極限。 |

### 乙上·2　微分與邊際量

| 節次 | 課程入口 | 堂 | 課綱 | 第一個學習目標 |
| --- | --- | ---: | --- | --- |
| 乙上·2-1 | [從兩點走向一點](https://houct.github.io/visual-aids/#/book/secants-mb/1) | 3 | F-12乙-3 | 從割線兩側的斜率推到一點的導數。 |
| 乙上·2-2 | [把斜率寫成函數](https://houct.github.io/visual-aids/#/book/polynomial-rates-mb/1) | 2 | F-12乙-3 | 用差商留下的一次增量項解釋冪次公式。 |
| 乙上·2-3 | [讀懂一階與二階](https://houct.github.io/visual-aids/#/book/curve-signs-mb/1) | 3 | F-12乙-4 | 按一階導數的正負判斷單調與極值。 |
| 乙上·2-4 | [從邊際成本決定產量](https://houct.github.io/visual-aids/#/book/marginal-cost-mb/1) | 3 | F-12乙-4 | 分辨多印一本的實際追加款和邊際成本，說明兩者的單位。 |

### 乙上·3　積分、總量與剩餘

| 節次 | 課程入口 | 堂 | 課綱 | 第一個學習目標 |
| --- | --- | ---: | --- | --- |
| 乙上·3-1 | [把變化率倒回去](https://houct.github.io/visual-aids/#/book/reverse-rates-mb/1) | 2 | F-12乙-5 | 用微分驗算反導函數，靠起始值確定常數。 |
| 乙上·3-2 | [用兩端讀出中間](https://houct.github.io/visual-aids/#/book/net-change-mb/1) | 2 | F-12乙-5 | 從窄帶的平均高度理解基本定理，利用端點差算定積分。 |
| 乙上·3-3 | [還原總量與平均](https://houct.github.io/visual-aids/#/book/total-average-mb/1) | 3 | F-12乙-6 | 從邊際曲線還原追加款與總成本。 |
| 乙上·3-4 | [市場均衡與剩餘](https://houct.github.io/visual-aids/#/book/market-surplus-mb/1) | 2 | F-12乙-6 | 從供需讀出均衡價格、數量和交易額。 |

### 乙下·1　隨機變數與二項分布

| 節次 | 課程入口 | 堂 | 課綱 | 第一個學習目標 |
| --- | --- | ---: | --- | --- |
| 乙下·1-1 | [從試驗到分布](https://houct.github.io/visual-aids/#/book/outcome-values-mb/1) | 3 | D-12乙-1 | 將等可能的試驗結果依數值分組，寫出分布。 |
| 乙下·1-2 | [能不能一直照這樣抽](https://houct.github.io/visual-aids/#/book/repeat-trials-mb/1) | 2 | D-12乙-1 | 先定成功事件，再把多種結果重編成伯努力試驗。 |
| 乙下·1-3 | [數成功幾次](https://houct.github.io/visual-aids/#/book/success-counts-mb/1) | 2 | D-12乙-2 | 從成功卡的排法推導二項分布，檢查模型條件。 |
| 乙下·1-4 | [用機率檢查說法](https://houct.github.io/visual-aids/#/book/claim-check-mb/1) | 2 | D-12乙-2 | 先指定懷疑方向，再合計含觀察值的尾端。 |

### 乙下·2　複數與方程式的根

| 節次 | 課程入口 | 堂 | 課綱 | 第一個學習目標 |
| --- | --- | ---: | --- | --- |
| 乙下·2-1 | [實軸外的解](https://houct.github.io/visual-aids/#/book/complex-points-mb/1) | 3 | N-12乙-1 | 認識虛數單位、實部與虛部，辨認純虛數。 |
| 乙下·2-2 | [乘法、共軛與除法](https://houct.github.io/visual-aids/#/book/conjugate-tools-mb/1) | 2 | N-12乙-1 | 按分配律展開複數乘法，利用共軛消去虛部。 |
| 乙下·2-3 | [實圖沒顯示的根](https://houct.github.io/visual-aids/#/book/unseen-roots-mb/1) | 3 | A-12乙-2 | 配方解出非實根，對照實函數圖和複數平面。 |

### 乙下·3　線性規劃

| 節次 | 課程入口 | 堂 | 課綱 | 第一個學習目標 |
| --- | --- | ---: | --- | --- |
| 乙下·3-1 | [把文字變成可行域](https://houct.github.io/visual-aids/#/book/constraints-mb/1) | 2 | A-12乙-1 | 按資源寫出限制式，檢查變數單位和可分割性。 |
| 乙下·3-2 | [把同值的方案連成線](https://houct.github.io/visual-aids/#/book/level-lines-mb/1) | 2 | A-12乙-1 | 由目標函數建立平行直線系並找出增加方向。 |
| 乙下·3-3 | [方案會不會改變](https://houct.github.io/visual-aids/#/book/optimal-plans-mb/1) | 3 | A-12乙-1 | 以資源上限證明最佳值，找齊整段解，並提出同分卻落敗的反例。 |

## 操作與設計取捨

- 開場可先猜錯。選完先留下自己的預測，圖一達到觀察條件後才看對照。圖二改變條件，再用追問要求學生解釋。推導留在文中。例題完成後可選任一練習，做對一題可進入獨立檢核，另外兩題仍能補做。
- 直接操作依內容選用摺紙、放卡、翻紀錄、換價牌、改單據和拖曳取樣點。觸控可用原生滑桿，鍵盤聚焦後用方向鍵逐格調整。提示與黑熊示範可協助回到指定觀察量。教師開啟全展時不寫進度。
- 回頭動圖只改該圖。原例推導、後段題目及作答不跟著改。「回到原例」復原圖形，頁首重新閱讀則會重設該課。重整依完成狀態還原到課文指定值，探索中的每一步不另存。
- 分鏡中的口頭報價、書面證明與變式，分散到預測、兩次探究、練習和檢核。系統核對數值或選項。複數以實部、虛部或長度分欄，整段解和推論題留完整條件供核對。紙本評語留在教室。
- [二項分布](https://houct.github.io/visual-aids/#/book/success-counts-mb/2)的柱高是理論機率，圓圈為固定種子模擬 100 組的相對次數。切換參數再回來會復現相同樣本。[八次猜題](https://houct.github.io/visual-aids/#/book/claim-check-mb/2)使用預排示例，不能拿它估計真實命中率。
- 高一 [3-2](https://houct.github.io/visual-aids/#/book/linear-programming/1) 和[掃描教具](https://houct.github.io/visual-aids/#/aid/linear-programming-scanner)保留原入口。未做過高一選讀也能在乙下從文字建模開始。甲的進度、積分教具與幾何分布課程各自保留。

## 程式交接

| 修改範圍 | 先看這裡 |
| --- | --- |
| 冊別、章序、節名、網址 | [冊別](src/types/aid.ts)、[課綱](src/data/curriculum.ts)、[書架](src/data/bookshelf.ts)、[目錄](src/data/books.ts)。`elec-b` 代表上冊，`elec-b-lower` 代表下冊，兩者都是 `12乙`。三處章名要一致。網址代稱與堂次形成進度鍵，勿隨標題修改 |
| 懶載入、前後課、六章末堂 | [App](src/App.tsx)、[GuidedLesson](src/book/chapter3/GuidedLesson.tsx)、[VolumeReview](src/book/components/VolumeReview.tsx)。共同年級決定接讀，冊別決定回顧分母。注意第四冊兩版末堂的選讀連結 |
| 教材和圖形 | [乙冊目錄](src/book/electiveB/)由 `ElectiveB.tsx` 組合。先看 `pilots.ts` 和 `PilotArt.tsx`。其餘依序為 `limits`、`rates`、`totals`、`chance`、`numbers`、`plans` 與同章的 Art 檔。圖框沿用 [graphics](src/book/electiveA/graphics.tsx)，複數平面須等比例 |
| 圖內互動 | [Objects](src/book/electiveB/Objects.tsx) 管理物件按鈕與桌機位置換算。調整投影時一併檢查滑鼠定位、滑桿、最小刻度與觸控。圖一、二各有獨立狀態。[Review](src/book/electiveB/Review.tsx) 只切換章末圖四 |
| 內容、詞卡和驗算 | [Foundation](src/book/foundations/types.ts)、[辭典](src/data/glossary.ts)、[乙冊檢查](scripts/check-elective-b.mjs)。先獨立計算，再改答案鍵。動圖標示、選前提示、圖三四步驟文字用純文字，課文算式用一對美元符號 |

## 驗收

先依 [開發手冊](DEV_HANDOFF.md#lesson-workflow) 備妥 Node.js、專案相依套件及 Chrome 或 Edge。以下在根目錄使用 PowerShell 執行。

```powershell
node scripts/check-elective-b.mjs
node scripts/check-progress.mjs
node scripts/check-math-expression.mjs
npm.cmd run build
node scripts/verify-home.mjs
npm.cmd run preview -- --host 127.0.0.1 --port 4173
```

保留預覽，在另一個終端執行。逐課檢查完成前避免重建同一個輸出目錄。

```powershell
$base = 'http://127.0.0.1:4173'
node scripts/verify-chapter3.mjs $base --elective-b
node scripts/verify-chapter3.mjs $base --elective-b --tablet
node scripts/verify-foundation-layout.mjs $base --elective-b
node scripts/verify-lesson-info.mjs $base --elective-b
```

**本次紀錄**　54 堂、249 個數值答案、966 段課文算式。逐課流程包括老師全展返回、錯誤預測、兩圖操作、例題和練習、檢核、回看與重整。手機、平板使用 Chrome 模擬觸控。窄螢幕另查 320 像素全展。首頁檢查分冊進度、跨章和跨冊接讀。

**尚待現場試教**　實體裝置、讀屏、校網和學生理解仍需實測。先看學生能否自行開始，記下停住的那一拍。隔天給一道不同數字的題目，請他在紙上重建關鍵一步。若能操作卻說不出理由，先補那一步的說明。

| 課號 | 裝置與首次停住的位置 | 學生原話 | 曾用的提示 | 隔天能重建的理由 |
| --- | --- | --- | --- | --- |
| 乙上·2-4.1 | | | | |
| 乙下·3-3.1 | | | | |
