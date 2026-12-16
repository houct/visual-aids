# 第三章　直線與圓｜授課與開發交接手冊

更新於 2026-12-16　·　[開啟微課目錄](https://houct.github.io/visual-aids/#/book)　·　[開發手冊](DEV_HANDOFF.md)　·　[逐拍設計](DESIGN_PHILOSOPHY.md#beat-design)

## 1　先決定這堂課要學生留下什麼

本章共 19 堂，77 張互動圖。3-1 原有五堂與 20 張圖保留。3-2、3-3、3-4 新增 14 堂、57 張圖、14 道範例、42 道變題與 14 道獨立檢核。目錄分鐘數是備課估計，尚未以學生實測校準。

- **初讀**　先選預測，等示範停下，再照圖下的一句話操作。只做當前這一步即可。黑熊可以提示，正在探究的兩張圖也能示範。
- **回讀**　做完的圖仍在原段落。換參數後按「回到原例」，可對照課文當時的數字。範例可切回原圖，已解變題可展開重看。重整會還原學習進度和已完成的原例，暫時拖動的位置不會儲存。
- **授課**　「老師全展」顯示提示、推導、答案與核對標準。可先在備課時看過，再切回學生模式投影提問。全展中變題和操作不改學生答案。按「重新閱讀本課」才會清除這一堂的作答。
- **評量**　進度 100% 代表走完指定步驟，其中可以使用提示。課末請收一張有列式、圖或文字理由的紙。先看理由，再核對選項。

### 選課路線

1. 從 [3-1.1](https://houct.github.io/visual-aids/#/book/lines-and-slope/1) 開始，直線的五堂依序建立斜率、平行垂直、列式、一般式與距離。若已熟悉直線，直接進入 [3-2.1](https://houct.github.io/visual-aids/#/book/linear-programming/1)。不會求點到直線的距離，回 [3-1.5](https://houct.github.io/visual-aids/#/book/lines-and-slope/5)。
2. 高一主線讀 3-2.1、3-2.2，按「先讀 3-3.1 圓方程式」，接著讀 3-3、3-4。3-4.5 的輔助圓用於定位切點，不要求學會一般兩圓位置的判別。3-4.6 末題只需要半平面、圓和距離。
3. 想延伸建模時，再讀 3-2.3、3-2.4。先讓學生解釋一整段為何能同分，再引入盒數必須為整數。可用 [目標線掃描器](https://houct.github.io/visual-aids/#/aid/linear-programming-scanner) 自選例子。

課程範圍對照國教院《數學領域課程手冊》的 [G-10-2 二元一次不等式](https://www.naer.edu.tw/upload/1/16/doc/2021/%E6%95%B8%E5%AD%B8%E9%A0%98%E5%9F%9F%E8%AA%B2%E7%A8%8B%E6%89%8B%E5%86%8A%EF%BC%88112%E5%B9%B45%E6%9C%88%E6%9B%B4%E6%96%B0%E7%89%88%EF%BC%89.pdf#page=526) 與 [G-10-3、G-10-4 圓及直線與圓](https://www.naer.edu.tw/upload/1/16/doc/2021/%E6%95%B8%E5%AD%B8%E9%A0%98%E5%9F%9F%E8%AA%B2%E7%A8%8B%E6%89%8B%E5%86%8A%EF%BC%88112%E5%B9%B45%E6%9C%88%E6%9B%B4%E6%96%B0%E7%89%88%EF%BC%89.pdf#page=530)。[線性規劃列在選修數學乙 A-12Z-1](https://www.naer.edu.tw/upload/1/16/doc/2021/%E6%95%B8%E5%AD%B8%E9%A0%98%E5%9F%9F%E8%AA%B2%E7%A8%8B%E6%89%8B%E5%86%8A%EF%BC%88112%E5%B9%B45%E6%9C%88%E6%9B%B4%E6%96%B0%E7%89%88%EF%BC%89.pdf)，所以在這裡標為延伸。整數訂單是本站設計的應用活動。授課順序、課次切分與評分建議皆為本站編排。

## 2　逐堂備課索引

可直接點課號。右欄是教師要聽見的理由，適合在全展前先請學生說一遍。

| 課次 | 可停下來問的問題 | 判斷是否理解 |
| --- | --- | --- |
| [3-2.1](https://houct.github.io/visual-aids/#/book/linear-programming/1) 半平面 | 原點落在邊界，還能用它選邊嗎？ | 用線外點測試。$-2x>0$ 取左側，$x=0$ 畫虛線。 |
| [3-2.2](https://houct.github.io/visual-aids/#/book/linear-programming/2) 交集 | 兩條線交於 $(4,5)$，它就是可行頂點嗎？ | 要逐條驗算。$4+5>6$，有交點仍可能無解。 |
| [3-2.3](https://houct.github.io/visual-aids/#/book/linear-programming/3) 目標線 | 紅白同分時，只報兩個頂點夠嗎？ | 實數解下從 $(1,5)$ 到 $(4,2)$ 整段最佳。改成 $x+y<4$ 時，4 只能逼近。 |
| [3-2.4](https://houct.github.io/visual-aids/#/book/linear-programming/4) 整數訂單 | 為什麼只比較每欄的最高點？ | B 的單盒利潤為正。四欄利潤依序為 60、90、100、110 元。最佳為 A 三盒、B 一盒。 |
| [3-3.1](https://houct.github.io/visual-aids/#/book/circle-equations/1) 定距 | 圓心能在灑水範圍內，也能在圓周上嗎？ | 正半徑時圓心在內部。能區分距離平方等於 9 和不超過 9。 |
| [3-3.2](https://houct.github.io/visual-aids/#/book/circle-equations/2) 配方 | 拼出一個邊長 3 的角，等式另一邊怎麼辦？ | 兩側同加 9，或同側加 9 再減 9。配方後右邊為 0 得單點，為負則無實數點。 |
| [3-3.3](https://houct.github.io/visual-aids/#/book/circle-equations/3) 直徑 | 直徑式代入端點也成立，為何直角軌跡要去掉端點？ | 端點處有一條零長度線段，角沒有定義。上下兩段弧都要保留。 |
| [3-3.4](https://houct.github.io/visual-aids/#/book/circle-equations/4) 三點定圓 | 三點共線和其中一點重複有何不同？ | 三個相異共線點無解。只有兩個相異點，圓心可在整條中垂線上。 |
| [3-4.1](https://houct.github.io/visual-aids/#/book/circle-and-line/1) 交點與實根 | 把圖 2B 停在 $t=3$。左右兩張圖如何讀出同一件事？ | $y^2=0$ 只給一個相異解，交點是 $(3,0)$。半徑須為正才套用一般圓的切線判準。 |
| [3-4.2](https://houct.github.io/visual-aids/#/book/circle-and-line/2) 弦長 | 池半徑 5、橋離中心 4，算出的 3 是哪一段？ | 兩個直角三角形斜邊相等且共用一股。3 是半弦，橋長 6。 |
| [3-4.3](https://houct.github.io/visual-aids/#/book/circle-and-line/3) 已知切點 | 在 $(5,0)$ 怎麼寫切線？ | 要先確認切點在圓上。半徑水平，切線為 $x=5$，用斜率式會漏解。 |
| [3-4.4](https://houct.github.io/visual-aids/#/book/circle-and-line/4) 指定方向 | 兩條切線的常數相差 20，為何直徑只有 4？ | 兩式先統一係數，除以 $\sqrt{3^2+4^2}=5$ 才是實際間距，半徑為 2。 |
| [3-4.5](https://houct.github.io/visual-aids/#/book/circle-and-line/5) 圓外作切線 | 已找到 $x=3$，另一條線要過哪兩道檢查？ | $-7x+24y=75$ 通過 $(3,4)$，原點到它的距離是 3。能保留鉛直解。 |
| [3-4.6](https://houct.github.io/visual-aids/#/book/circle-and-line/6) 距離與選址 | 為什麼原本只有一個最近點，加了限制卻有兩個？ | 最近的 $(5,0)$ 被排除，剩下的圓弧兩端並列。請用下面的推導說明其餘點都不會更近。 |

### 章末任務的紙筆評分建議

先暫停在「第三章整合任務」，不要開全展。每列可給一分。等距圓或其他能完整證明最短的解法同樣接受。

| 證據 | 可接受的作答 |
| --- | --- |
| 由已知條件建式 | 直徑端點 $(-5,0),(5,0)$，圓心是原點，湖岸滿足 $x^2+y^2=25$。 |
| 表示限制 | 岸上取 $x\le 3$，圈出含兩端點的左側大弧。不能走進湖內，也不能直接選 $(5,0)$。 |
| 證明沒有更短的方案 | $P=(8,0)$，$Q=(x,y)$。代入湖岸條件得 $PQ^2=(x-8)^2+y^2=89-16x\ge41$。等號恰在 $x=3$。 |
| 找齊並驗算 | 代回圓方程式得 $y=\pm4$。兩處都可行，距離皆為 $\sqrt{41}$。 |

**追問**　用圖 4 把界線調成 $x\le c$。若 $-5<c<5$，有兩個最近點。$c=-5$ 時只剩一點可行，$c=5$ 時整圈可行，最近點也只有一個。最後用紙筆把限制改成 $x<3$，這次兩個端點都不能取。讓 $x$ 從左側逐漸接近 3，距離可以一直縮短，沒有最小值。

### 第一次試教可以怎麼記

選一堂讓學生自己讀，教師先不提示。在哪一拍第一次停下來？學生能指出要移動的量嗎？能回到原圖重現剛才的結論嗎？隔天換成半徑 13、圓心離橋 5 的例子，若能自己說明為何橋長為 24，才有理由相信他掌握了半弦。記下原話和作品，再決定增刪哪一拍。

## 3　開發接手

| 要改的內容 | 入口與注意事項 |
| --- | --- |
| 目錄與網址 | [books.ts](src/data/books.ts) 的 `unit` 依列順序產生課號與網址。既有網址和存檔依賴課號，避免直接重排。另核對 [課綱分類](src/data/curriculum.ts)、[目錄](src/components/HomePage.tsx)、[分冊與續讀](src/data/bookshelf.ts) 與 [App.tsx](src/App.tsx) 的延遲載入和切課 key。 |
| 課文與作答資料 | [欄位定義](src/book/chapter3/types.ts)、[3-2](src/book/chapter3/linear.ts)、[3-3](src/book/chapter3/circles.ts)、[3-4](src/book/chapter3/relations.ts)。選項索引從 0 開始。`practice` 三題各自儲存作答步數。 |
| 數學排版 | [Text.tsx](src/book/chapter3/Text.tsx) 在支援的欄位將 `$…$` 交給本機 KaTeX，`[[詞條]]` 對應 [glossary.ts](src/data/glossary.ts)。TS 字串內反斜線要跳脫。圖下操作指示、預測按鈕與 SVG 標籤用短純文字。 |
| 節奏與回讀 | [GuidedLesson.tsx](src/book/chapter3/GuidedLesson.tsx) 管預測、觀察、再探究、說理、範例、任一練習、獨立檢核七項進度。預測允許答錯。每堂的額外推導在完課與老師全展時展開。 |
| 圖的生命週期 | [Lab.tsx](src/book/chapter3/Lab.tsx) 的 `investigations` 是第二張圖的操作目標。`moves` 把滑鼠位置換成參數。手機使用原生滑桿，保留手指上下捲頁。調整投影比例也要核對滑鼠座標。`Sketch` 管原圖與推導圖。 |
| 圖形與樣式 | [座標與繪圖](src/book/chapter3/drawing.tsx) 使用等比例座標。各節見 [LinearArt](src/book/chapter3/LinearArt.tsx)、[CircleArt](src/book/chapter3/CircleArt.tsx)、[RelationArt](src/book/chapter3/RelationArt.tsx)。3-4.1 另有 [RootComparison](src/book/chapter3/RootComparison.tsx)。[樣式](src/book/chapter3/chapter.css) 限定在課文區。 |
| 3-1 | 仍由 [chapters](src/book/chapters) 與 [figures](src/book/figures) 維護。3-1.5 結尾通往 3-2.1。舊合訂版書籤仍轉到第一堂。 |

[useLessonSession](src/book/components/useLessonSession.ts) 以 `visual-aids-book-v1:<slug>-<id>` 儲存新課的作答。[bookProgress](src/utils/bookProgress.ts) 另以 `houct_book_lesson_progress_v1` 儲存目錄比例。兩者都在瀏覽器本機。切換電腦、網域或清除站台資料後，進度不會跟過去。改格式需考慮既有存檔。

<a id="adding"></a>

### 新增課次檢查表

1. 先寫學生要解釋的新題、可接受的證據，再倒推必須保留的原圖、反例與推導。若需要不同的敘事順序，可獨立寫課程元件。
2. 同步更新目錄、課文、圖形分派、目標值、先備回顧、前後課、辭典和課綱註記。圖數按實際圖版計，圖層不另算。若新增別章，要一併調整章節分派、章末導覽與兩支測試目前的章節範圍。
3. 手算範例、三道變題、獨立題和邊界值，更新 [數學檢查](scripts/check-chapter3.mjs) 的獨立預期值及 [瀏覽器流程](scripts/verify-chapter3.mjs) 的 `targets`。錯答、重試、回看舊圖、全展返回與重整都要走一次。

<a id="verification"></a>

## 4　驗收與部署

在專案根目錄安裝鎖檔相依套件後執行下列指令。瀏覽器測試使用 `playwright-core` 及本機 Chrome 或 Edge。測試網址要對應 Vite 實際輸出的埠號。

```powershell
npm.cmd run build
node scripts/check-chapter3.mjs
npm.cmd run dev -- --host 127.0.0.1
```

保持伺服器執行，換到另一個終端機。

```powershell
node scripts/verify-chapter3.mjs http://127.0.0.1:5173
node scripts/verify-chapter3.mjs http://127.0.0.1:5173 --tablet
node scripts/verify-beats.mjs http://127.0.0.1:5173
node scripts/verify-zero-shift.mjs http://127.0.0.1:5173
```

| 2026-12-16 本機驗收 | 覆蓋範圍與限制 |
| --- | --- |
| 建置與題庫 | TypeScript 與 Vite 建置通過。檢查 81 個數值答案，解析課文資料中 568 個 KaTeX 式子，另測整數最佳方案、鉛直與斜切線、湖岸端點等。自動化無法取代逐題審稿。 |
| 新課 42 條流程 | 14 堂各測 1360×860、390×844 與 768×1024。前兩者設定減少動態，平板用一般動畫。測全展返回、預測、兩圖、誤答與重試、輸入、解答圖、回讀、重整及重設。桌機做三組變題，觸控模擬做第一組。 |
| 舊課 | 3-1 桌機與手機共 10 條學生流程，另有 60 項桌機版面與互動檢查。詳見 [開發手冊 §5.4](DEV_HANDOFF.md#lesson-workflow)。 |
| 待驗證 | 尚未以學生試教、教師評閱或實體手機與平板驗證。SVG 邊界檢查抓不到所有標籤相互遮蔽的情況。滑桿端點和指定值測試也不代表全參數掃描。 |

發布前先看 `git diff --cached --check` 和暫存清單。推送 `main` 會觸發 [部署工作流程](https://github.com/houct/visual-aids/actions/workflows/deploy.yml)。以同一個 commit 核對工作流程結果，再用新瀏覽器工作階段開啟正式目錄、節次連結及章末，確認課文和互動均載入。`dist/` 是建置產物，不列入提交。
