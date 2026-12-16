# 選修數學甲上、甲下交接手冊

2026-12-16　[課本目錄](https://houct.github.io/visual-aids/#/book)　·　[教學設計與課綱對照](ELECTIVE_A_PLAN.md)　·　[開發手冊](DEV_HANDOFF.md#lesson-workflow)

| 冊 | 章與堂數 | 節 | 微課 | 圖 | 練習 |
| --- | --- | ---: | ---: | ---: | ---: |
| 甲上 | 數列、函數與極限 13，微分與函數圖形 12，積分與累積量 11 | 12 | 36 | 144 | 108 |
| 甲下 | 隨機變數與機率分布 10，複數與多項式方程式 10，二次曲線 10 | 12 | 30 | 120 | 90 |

## 先用兩堂課認識學生的操作方式

**[甲上·2-1.1　縮短測速區間](https://houct.github.io/visual-aids/#/book/derivative-meaning-ma/1)**

先問學生「5 公尺／秒量的是哪一段？」等他指出兩張照片的時刻，再將第二張從 3 秒移到 2.1 秒。若學生說「那就直接疊在一起」，讓他在第二張圖試 $h=-0.1,0,0.1$。請他指出哪一個量消失了、哪一個量還能讀。零處的虛線代表切線的極限位置。此時位置仍是 4 公尺，差商沒有定義。兩側逼近的速度為 4 公尺／秒。

離開畫面前，換成 $s=t^2+3$，請學生寫出 $s-7=4(t-2)$。只寫出 4 的學生還須指出切點。若只剩五分鐘，保留這個追問和零處的操作。

**[甲下·1-4.1　同一串結果，什麼時候可以停](https://houct.github.io/visual-aids/#/book/geometric-testing-ma/1)**

讓學生先翻滿八張，圈出成功的位置 3、5、8。第二張圖把停止線移到第 3 張。這時「成功幾次」與「第幾次才成功」的數字恰好相同。先預測改掉第 8 張的影響，再依序試下面的情況。

| 已知紀錄 | 八次內成功數 | 首次成功次數 T |
| --- | ---: | --- |
| 原來八張 | 3 | 3 |
| 第 8 張改為失敗 | 2 | 3 |
| 前八張全失敗 | 0 | 只能斷言 $T>8$ |
| 第 9 張才成功 | 0 | 9 |

四組紀錄供重播比較。它們是事先排好的例子。別把這幾組當作估計成功率的隨機樣本。若有人把 $T\ge3$ 寫成前三次都失敗，請他找一列「第 3 次成功」的紀錄來測試等號。

## 一堂課怎麼讀、怎麼回看

- 第一拍只有預測和起始圖。預測答錯仍可探索。短示範後才開放操作，移到指定條件再讀觀察。圖一、圖二分開保留，後者用來改變條件或檢查反例。
- 第二張圖後的追問答對才揭開規律。需要更多推導時展開「再看一步推導與特殊情況」。完成後正文、推導與圖仍在原處。用「回到原例」對照紙筆計算。
- 圖三配合例題，依序驗算一或兩個量。每堂另有三道練習，做對任一道就能接著檢核，也可以換題補做。圖四在獨立檢核後出現。一般課回看解題步驟，六堂章末課能切換條件再比較。
- 「老師全展」可先看授課提示、先備課、追問與解答。返回後接續原作答。若只想重播一張圖，使用圖內按鈕。「重新閱讀本課」會重設整堂課。
- 系統檢查選擇、實數值與可接受的等值算式。自由書寫的切線、反例、推導與根集合由教師核對。完成率記錄閱讀與作答進度，無法替代紙筆評量。重整可恢復進度，臨時拖曳位置與改過的卡片回到課文的設定。

## 六道章末任務怎麼批改

每題可給四分。條件與建模、關鍵推理、計算或構造、驗算與解釋各一分。接受等價解法和不同排列順序。先收紙筆作答，再開圖四檢查。完整題幹及算式見[六題詳解](ELECTIVE_A_PLAN.md#tasks)。

| 課次 | 最少要看見的證據 | 追問或反例 |
| --- | --- | --- |
| [甲上·1-4.4](https://houct.github.io/visual-aids/#/book/function-limits-ma/4) | $x^3+x-1$ 連續。三輪後保留 $[5/8,3/4]$，估計 $11/16$，誤差至多 $1/16$。嚴格遞增才保證唯一。 | 換成有跳躍的圖，為何異號還不夠？ |
| [甲上·2-4.3](https://houct.github.io/visual-aids/#/book/newton-optimization-ma/3) | $V=x(12-2x)^2$，在允許區間檢查端點和駐點。剪 2 公分得 128 立方公分。 | 只能剪 3 到 4 時，為何最優解改在左端？ |
| [甲上·3-4.2](https://houct.github.io/visual-aids/#/book/solid-slices-ma/2) | 從槽底量高，截面積為 $\pi(6h-h^2)$。半高佔 $5/16$，$V'(2)=8\pi$ 平方公尺。 | 半滿時水深約 1.958 公尺。若問每秒進水量，還缺什麼？ |
| [甲下·1-4.3](https://houct.github.io/visual-aids/#/book/geometric-testing-ma/3) | 兩組分別依事前約定做單尾比較。$P(X\ge8)=56/1024>5\%$，$P(T\ge6)=1/32<5\%$。 | 只算剛好 8 次為何會改變判斷？能把機率反過來解讀嗎？ |
| [甲下·2-4.3](https://houct.github.io/visual-aids/#/book/polar-powers-ma/3) | 四根模皆為 2，從 45° 起每隔 90° 一根。共軛配對得 $x^2\pm2\sqrt2x+4$，兩式乘回為 $x^4+16$。 | 相反數配成一對時積還是實數嗎？ |
| [甲下·3-4.2](https://houct.github.io/visual-aids/#/book/conic-models-ma/2) | $28x=-56$，得 $(-2,\pm12)$。只留和與絕對差會多兩點。回代原距離並加北側條件才能唯一定位。 | 若連距離和也拿掉，剩哪條曲線？ |

## 備課索引

連結開啟該節第一堂。多個課綱碼時，第一個是網站索引的主碼，其餘列出共同涵蓋的內容。詳細對照見[課綱與內容邊界](ELECTIVE_A_PLAN.md#build)。

| 節 | 入口 | 堂數 | 課綱碼 | 開場問題 |
| --- | --- | ---: | --- | --- |
| 甲上·1-1 | [數列的極限](https://houct.github.io/visual-aids/#/book/sequence-limits-ma/1) | 3 | N-12甲-1 | 一次走進範圍就夠了嗎？ |
| 甲上·1-2 | [從有限和到無窮](https://houct.github.io/visual-aids/#/book/series-growth-ma/1) | 3 | N-12甲-2、N-12甲-1 | 利息一直拆分，會無限增長嗎？ |
| 甲上·1-3 | [把函數當成可操作的對象](https://houct.github.io/visual-aids/#/book/function-operations-ma/1) | 3 | F-12甲-1 | 同一個輸入，能有兩個輸出嗎？ |
| 甲上·1-4 | [函數的極限與連續](https://houct.github.io/visual-aids/#/book/function-limits-ma/1) | 4 | F-12甲-2 | 挪走中間那一點，附近變了嗎？ |
| 甲上·2-1 | [從平均變化到導函數](https://houct.github.io/visual-aids/#/book/derivative-meaning-ma/1) | 3 | F-12甲-3 | 縮短測速區間，最後能縮成零秒嗎？ |
| 甲上·2-2 | [微分法則](https://houct.github.io/visual-aids/#/book/derivative-rules-ma/1) | 3 | F-12甲-4、F-12甲-3 | 次方為什麼會跑到前面？ |
| 甲上·2-3 | [用導數讀圖](https://houct.github.io/visual-aids/#/book/derivative-graphs-ma/1) | 3 | F-12甲-4 | 斜率變成零，必然掉頭嗎？ |
| 甲上·2-4 | [求根與最佳化](https://houct.github.io/visual-aids/#/book/newton-optimization-ma/1) | 3 | F-12甲-4、N-12甲-1 | 能沿切線走到真正的根嗎？ |
| 甲上·3-1 | [從分割到定積分](https://houct.github.io/visual-aids/#/book/riemann-sums-ma/1) | 3 | F-12甲-5 | 流量一直變，水表怎麼算？ |
| 甲上·3-2 | [積分與微分的關係](https://houct.github.io/visual-aids/#/book/fundamental-theorem-ma/1) | 3 | F-12甲-6 | 回到起點，總共走了多遠？ |
| 甲上·3-3 | [面積與平均值](https://houct.github.io/visual-aids/#/book/area-average-ma/1) | 3 | F-12甲-7、F-12甲-6 | 有多少面積被抵消了？ |
| 甲上·3-4 | [截面與體積](https://houct.github.io/visual-aids/#/book/solid-slices-ma/1) | 2 | F-12甲-7 | 把薄片疊回球，哪一層最大？ |
| 甲下·1-1 | [從結果到分布](https://houct.github.io/visual-aids/#/book/random-variables-ma/1) | 2 | D-12甲-1 | 兩枚骰子有 36 個結果，點數和有幾種？ |
| 甲下·1-2 | [風險與獨立性](https://houct.github.io/visual-aids/#/book/spread-independence-ma/1) | 2 | D-12甲-1 | 平均相同，哪個遊戲比較穩？ |
| 甲下·1-3 | [固定次數的成功數](https://houct.github.io/visual-aids/#/book/binomial-ma/1) | 3 | D-12甲-2、D-12甲-1 | 每次只有成功或失敗，就能套二項分布嗎？ |
| 甲下·1-4 | [等到第一次成功](https://houct.github.io/visual-aids/#/book/geometric-testing-ma/1) | 3 | D-12甲-2 | 同一串結果，什麼時候可以停？ |
| 甲下·2-1 | [虛數單位與複數運算](https://houct.github.io/visual-aids/#/book/complex-arithmetic-ma/1) | 2 | A-12甲-1、N-12甲-3 | $x^2+1=0$ 的解可以放在哪裡？ |
| 甲下·2-2 | [方程式的根](https://houct.github.io/visual-aids/#/book/complex-roots-ma/1) | 2 | A-12甲-1 | 三次圖形只穿過橫軸一次，還有根嗎？ |
| 甲下·2-3 | [複數的幾何意涵](https://houct.github.io/visual-aids/#/book/complex-plane-ma/1) | 3 | N-12甲-3 | 兩個複數相減，長度在量什麼？ |
| 甲下·2-4 | [乘冪與開根](https://houct.github.io/visual-aids/#/book/polar-powers-ma/1) | 3 | A-12甲-1、N-12甲-3 | 同一個轉動做十次，能一步算完嗎？ |
| 甲下·3-1 | [拋物線](https://houct.github.io/visual-aids/#/book/parabola-ma/1) | 3 | G-12甲-1 | 距離燈塔與直岸一樣遠的點在哪？ |
| 甲下·3-2 | [橢圓](https://houct.github.io/visual-aids/#/book/ellipse-ma/1) | 3 | G-12甲-1 | 兩枚圖釘和一條線，什麼長度才能畫成一圈？ |
| 甲下·3-3 | [雙曲線](https://houct.github.io/visual-aids/#/book/hyperbola-ma/1) | 2 | G-12甲-1 | 兩站接到訊號的時間差能決定左右嗎？ |
| 甲下·3-4 | [變換與定位](https://houct.github.io/visual-aids/#/book/conic-models-ma/1) | 2 | G-12甲-1 | 轉動橢圓，為什麼式子多了 $xy$？ |

## 開發與維護

| 要修改的內容 | 位置與檢查 |
| --- | --- |
| 冊別、章、節、網址 | [冊別](src/types/aid.ts)、[書架](src/data/bookshelf.ts)、[課綱](src/data/curriculum.ts)、[課本](src/data/books.ts)。年級都是 `12甲`。`elec-a` 留給甲上，`elec-a-lower` 對應甲下。舊課的 slug 和 id 關係到本機進度。 |
| 課文與答案 | [課程目錄](src/book/electiveA/)內的 `pilots.ts` 放最先試作的兩課。其餘依章分在 `limits.ts`、`derivatives.ts`、`integrals.ts`、`chance.ts`、`complex.ts`、`conics.ts`。資料欄位見 [Foundation](src/book/foundations/types.ts)。先獨立算出四組答案，再維護 [check-elective.mjs](scripts/check-elective.mjs)。 |
| 圖和操作 | [Elective.tsx](src/book/electiveA/Elective.tsx) 按課號選圖，每章對應一支 Art 檔。[graphics.tsx](src/book/electiveA/graphics.tsx) 提供圖框、座標與圖層。幾何、角度、鏡射採等比例坐標。改圖的投影時一併核對 [locate.ts](src/book/electiveA/locate.ts) 的指標換算。 |
| 卡片和章末比較 | [PilotArt.tsx](src/book/electiveA/PilotArt.tsx) 的卡片只改圖內狀態。[Review.tsx](src/book/electiveA/Review.tsx) 在已通過檢核後才出現，切換不重寫答案。共用流程見 [Lab](src/book/chapter3/Lab.tsx) 和 [GuidedLesson](src/book/chapter3/GuidedLesson.tsx)。 |
| 跨冊接讀 | 第四冊 A、B 的末堂各有甲上選讀入口。甲上末堂顯示 36 堂回顧並接讀甲下，甲下末堂顯示 30 堂回顧。兩冊共用年級但 [回顧](src/book/components/VolumeReview.tsx) 以冊別計數。 |

**新增題目時**　預測選項、預測回饋、圖內操作指令、步驟圖使用純文字。主文、推導、追問及詳解的數式用一對美元符號包住。提示避免直接給答案。數值解答可接受等值算式，根式或複數題可以改收平方、係數或分量，但同頁要留下完整解。`motion` 的示範停點與指定目標應不同。角度 0° 和 360°、首度成功與超過指定次數、分母變零及軌跡退化都要另測。

**四個延伸實驗**　[上和與下和](https://houct.github.io/visual-aids/#/aid/riemann-sum-upper-lower)、[極限過程](https://houct.github.io/visual-aids/#/aid/integral-limit-process) 接甲上 3-1.2、3-1.3，主碼 F-12甲-5。[有向面積](https://houct.github.io/visual-aids/#/aid/definite-integral-signed-area)、[基本定理](https://houct.github.io/visual-aids/#/aid/fundamental-theorem-calculus-proof) 接 3-2.1、3-2.3，主碼 F-12甲-6。保留原教具網址和集星鍵。基本定理教具示意正步長，課文另補負步長。舊教具有外部腳本，校網如限制載入，先用課內圖上課。

## 驗收與試教

新環境先按 [DEV_HANDOFF.md](DEV_HANDOFF.md) 安裝相依套件。以下指令使用 Windows PowerShell，在專案根目錄執行。逐課測試需要本機 Chrome 或 Edge。預覽埠若調整，請同步更改第二個終端的網址。

```powershell
node scripts/check-elective.mjs
node scripts/check-progress.mjs
node scripts/check-math-expression.mjs
npm.cmd run build
node scripts/verify-home.mjs
npm.cmd run preview -- --host 127.0.0.1 --port 4173
```

保留預覽，在第二個終端執行。逐課檢查期間不要重新建置，以免既有的頁面拿到不同版本的題目。

```powershell
$base = 'http://127.0.0.1:4173'
node scripts/verify-chapter3.mjs $base --elective
node scripts/verify-chapter3.mjs $base --elective --tablet
node scripts/verify-foundation-layout.mjs $base --elective
node scripts/verify-lesson-info.mjs $base --elective
```

**本次驗收**　66 堂的 400 個數值欄位與 1,491 段課文公式通過核對。桌機與手機模式逐課檢查首拍、全展返回、猜錯後續作、例題、練習、遷移、回看、重整與回目錄。768 像素平板模式另跑一般動畫及觸控流程。圖文校對包含滑桿各刻度與 320 像素窄螢幕。四個延伸實驗另由課文開啟，檢查 QR、載入與滑桿。驗收使用 Chrome 模擬裝置。

**試教紀錄**　自動化能找出無法前進、判答錯誤、圖形失效和頁面溢出。是否理解仍須聽學生說明。實體手機、平板、讀屏及真實班級試教尚待安排。先試讀兩堂樣課，隔天收一道未看過的題目。

| 課號及裝置 | 第一次停住的拍 | 學生原話 | 用過的提示 | 隔天換題的理由 | 擬調整處 |
| --- | --- | --- | --- | --- | --- |
| 甲上·2-1.1 | | | | | |
| 甲下·1-4.1 | | | | | |
