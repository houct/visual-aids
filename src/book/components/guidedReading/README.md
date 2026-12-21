# 活課本逐拍伴讀

[ⅢA·3-1.1 向量的意義與坐標表示](https://houct.github.io/visual-aids/#/book/vector-combinations-a/1) 保留既有音檔編號，有 14 個可點聽的段落。第 18 拍「位置向量」後接例題 1 與隨堂練習 1，再用圖 3 認識零向量與反向量。第 23 拍講完就結束導讀，隨堂練習 2、3 由學生自讀。第 35 拍的整理可自行點聽。學生打開課文先自讀，點耳機只聽當下的概念，按「開始導讀」才由第 1 拍連播。三種讀法共同使用同一組圖形、答案與進度。舊試聽書籤會清除 guide 參數，其他查詢參數和課號照舊。

## 共用功能與各課分工

| 學生的動作 | 共用模組 | 微課提供 |
| --- | --- | --- |
| 開始、暫停、續聽或只聽這段 | [GuidedLesson 與 Listen](./GuidedLesson.tsx) 管理唯一的音訊、段落耳機和控制列 | 有序的 sections、導讀說明、聲音名稱 |
| 設定字幕、語速和答題音效 | [GuideSound](./GuideSound.tsx) 套用跨課偏好 | 課本本來的答題音效開關，必要時讀取舊偏好鍵 |
| 聽講解、思考、操作、訂正 | [useGuidedReading](./useGuidedReading.ts) 等語音、畫面或操作，處理提前作答、重試和暫停 | 每拍的內容、何時開放操作、判分與接續條件 |
| 看圖或移回講解處 | [focus](./focus.ts) 只在需要時移動，手動打斷就停 | 每個場景的 Anchor 和動畫對象 |
| 在原題旁看提示、逐步看示範 | [useStepHelp](../StepHelp.tsx) 管理開合、步序、重看和無障礙說明 | 題名、提示、示範步驟和對應的圖層 |
| 查詞、由圖找文、由文找圖 | [ReadingGlossary](./ReadingGlossary.tsx) 與 [FigureReferences](./FigureReferences.tsx) 管理圖卡、雙向定位、滑鼠與觸控 | 詞義、插圖、圖文識別碼和容器選擇器 |

## 下一堂微課怎麼套用

1. 先靜音走完課文、作圖、錯答、訂正和續讀。互動元件持有答案與進度。播放、查詞、對照和回看不代替學生提交答案。
2. 列出每個場景及其操作範圍。同一張圖使用相同的 `anchor.scene`。短螢幕用 `first` 和 `last` 圈住圖面與操作按鈕。上一場先說明接下來要看哪裡，畫面停穩再開口。
3. 建立 `steps` 和依起始拍排序的 `sections`。每個段落含 `from`、`title`、`start`。分別表示課文耳機的拍號、無障礙名稱、實際起始步驟。第一段也是全課入口。語音用 `speech`，思考用 `think`，操作用 `task`，需要結束畫面時使用 `done`，要直接交回自讀就回傳 `null`。依 `next(id, local)` 選下一步。局部點聽遇到未解題目或段落結束回傳 `null`。
4. 參考 [VectorBasics](../../volume3/VectorBasics.tsx) 把聲音設定放到課本現有位置。參考 [VectorGuide](../../volume3/VectorNarrator.tsx) 將分鏡和作答狀態接到共用元件。下例示範各參數的關係，題目的判斷留給微課。

```tsx
const sound = useGuideSound()
const g = useGuidedReading(steps, next, sound.prefs.speed)
const { task, report } = g.handoff(invitation)
return <GuidedLesson guide={g} sections={sections} voice="女聲 1"
  description="觀念導讀" note="隨堂練習由你自己完成。"
  layout={layout} captions={sound.prefs.captions} glossary={{diagram, describe}}>
  {focus => <LessonContent focus={focus} task={task} report={report} part={g.part} />}
</GuidedLesson>
```

5. `invitation` 是講解期間已可先做的任務。學生送出時呼叫 `report(任務, 回饋步驟)`。若老師還在說話，等這句講完才回饋。若學生改動草稿，以 `report(任務)` 取消尚未播放的提示。由狀態變化判斷結果時可用 `g.respond(回饋步驟)`。等拖曳放開或按下核對才判斷。範例見[去程與回程](../../volume3/vectorThird.ts)。
6. 課文用 `<Listen from={起始拍}/>`。用 `<FigureRef id="x">` 對應圖中的 `{...link("x")}`，由 `useLessonLinks()` 取得 link。多張圖時在目標 SVG 設 `data-refs="x y"`。在 layout 指定圖區 panels、需一起入鏡的 frame、優先返回的 preferredText，或某一題的 question。點圖可找回原句，點答題握把時只操作圖形。

## 錄音與字幕交付

1. 先寫學生應該聽到的臺灣華語口語稿。每段從看得到的圖或條件說起，分開提問、提示、訂正、解答與轉場。先試講最難銜接的一段。
2. 固定已核准的參考聲與合成設定，用 BreezyVoice 女聲 1 逐段合成。以步驟識別碼對照檔名。保留錄音來源、使用許可和生成設定供追溯。前端只需最終音檔。這個模組不會連線呼叫語音 API。
3. 原速聽單句再聽前後兩句。檢查口音、重音、破音、疊音、呼吸、句尾截斷與接續。必要時改讀法或拆句，重錄有問題的片段，再標時間。
4. 逐句起點 `at` 以秒計，首句為 0。校訂 `lines` 與 `keyPoints`，朗讀「三格」可顯示「3 格」，「一樣」保留中文。字幕與動畫使用實際音檔時鐘 `g.part`、`--vn-p`。每次改音都重查起點和末句。
5. 用 [guide-audit](../../../../scripts/guide-audit.mjs) 的 loadGuide 讀取教材分鏡，傳入 `auditGuide(page, {steps, sections, beats, audioRoot})`。用 `silentBeats` 列出純自讀拍號，使用 `autoClose: true` 驗證直接收起控制列的導讀。檢查實際配音範圍、時間順序、字幕數與音檔長度。通過後仍須用原速聽轉場和回饋。

## ⅢA·3-1.1 的實作要點

分鏡按教學內容拆成[箭頭與平移](../../volume3/vectorOpeningSteps.ts)、[坐標與長度](../../volume3/vectorContinuation.ts)、[例題示範](../../volume3/vectorExampleGuide.ts)、[零向量與反向量](../../volume3/vectorThird.ts)、[課末整理](../../volume3/vectorFinal.ts)。播放器只讀 `fullGuide`，練習用不到的舊音檔不載入。分段編輯和測試都使用相同的課程入口。

### 從示範交給學生

- [例題 1](../../volume3/VectorExample.tsx) 的題面、理由、算式和選用的附圖由 [WorkedExample](./WorkedExample.tsx) 一次排好。分鏡沿用原課拍號，在 18 和 19 之間插入 `18.5`，驗收以 `insertedBeats` 指定。依音檔中的句子起點帶讀各行，短螢幕分坐標與長度兩段取景。[附圖](../../volume3/VectorExampleFigure.tsx) 依 `marks` 同步標示，沿用該行解說。暫停、停止或自讀時保留全文，透過 `FigureRef` 和 `useLessonLinks` 雙向對照。
- 整堂導讀在例題講完後交給學生。第 1 題尚未完成時，由 `workPQ` 等學生列式並選對長度，作答全程無語音。完成才接圖 3。已完成的學生再聽時可直接接續。局部聆聽在原段落結束。
- [圖 3](../../volume3/VectorJourney.tsx) 固定使用同一個圖框、一列讀數和「去程、重合、回程」。拖曳中預覽，放手才判斷重合。學生可直接從重合切到回程。示範借用同一張圖，不寫入學生的進度。縮放至一半留給係數積，原第 24、25 拍的折返題不再使用。
- [隨堂練習 1](../../volume3/VectorCalculation.tsx) 與例題共用 `SolutionBlock`，沒有附圖。移動數字只編輯草稿，按「核對列式」才觸發回饋。保留正確的列，讓學生修正另一列。兩列正確後再選長度算式。

## 自讀與伴讀共用教材

課文和圖形只建立一次。學生按暫停時可繼續閱讀與操作，已完成的作答由教材保存。學生按「繼續聽」後，`useGuidedReading` 先回到原場景，再從原音檔的暫停位置接續。返回途中手動捲動，仍維持暫停。

- [ReadingGlossary](./ReadingGlossary.tsx) 管理同一堂課的字典圖卡。傳入 `reading` 和 `pause`，在已定義的名詞放一次 `<GlossaryWord id="向量"/>`。自讀時可懸停、點選或按 Enter。播放時只有主動點選或按鍵才會停下查詞。收起圖卡後由學生決定何時續聽。
- 共用詞條放在 [glossary.ts](../../../data/glossary.ts)。透過 `diagram` 提供學科插圖，`describe` 可省略稍後才教的公式。參見 [VectorGlossary](../../volume3/VectorGlossary.tsx)。圖卡不改課文行高，開啟前後要檢查詞條位置和手機底部伴讀列。
- 文圖對照另用 [FigureRef](./FigureReferences.tsx) 及同一識別碼的圖形點選區。讓數學名詞查定義，讓圖上的點、數字或算式找對應位置。兩種入口分開放。觸控區應涵蓋端點、箭頭尖端和標記，並避開拖曳握把。
- [ReadingQuestion](./ReadingQuestion.tsx) 將提問、唯一一組選項、回饋放在同一區。題意必須只讀圖旁文字就能懂。課文補上理由與推導，窄畫面需要時可連回原作答區。答錯與答對時，選項留在原位。

### 在原題提供協助

```tsx
const help = useStepHelp({
  label: '比較位移',
  hint: '先找兩支箭頭的起點，從哪裡開始數？',
  steps: ['先數橫向移動的格數。', '再數鉛直移動的格數。'],
})
return <figure>
  <Diagram demonstration={help.step} />
  <Answer />
  {help.controls}
</figure>
```

- 將 `help.controls` 放在對應的操作和回饋下方。示範步序從 1 開始，收起或只看提示時為 0。用 `label` 識別操作，任務切換時重置。提示可單獨使用，傳入空的 `steps` 即可。可用 `idle` 提供收起時的說明。未顯示的文字只參與高度計算，切換提示和示範時按鈕、題圖和後續課文應保持原位。
- [VectorHelp](../../volume3/VectorHelp.tsx) 利用 `onExplore` 在學生主動求助時暫停解說。示範路徑畫在原本的 SVG 上，保留原答案和作圖。需要區分錯誤方向和正確走法時分開畫，以免兩支箭頭重疊。
- 練習放在 [SelfStudy](../../volume3/VectorNarrator.tsx) 內。三題均沒有耳機或語音提示。只有已選擇整堂導讀的學生，完成第 1 題後才自動繼續。保留學生主動暫停的位置。

### 讓學生完成三道練習

- 第 28 拍與第 33 拍共用長度題。用 [LengthSketch](../../volume3/VectorTransfer.tsx) 並列位移和直角三角形，讓學生分清有正負號的分量與非負的邊長。選錯時提示留在原位，選對才顯示長度。
- 第 29～30 拍在 [MatchArrows](../../volume3/VectorReview.tsx) 核對複選結果。尚未完成時點箭頭是選取，完成後點箭頭可反查說明，保留原答案。只漏選、交換分量和方向相反各有不同回饋。
- 第 31～33 拍先算向量 AB，再設 D = (x, y)，先問平移後向量 CD 和 AB 有什麼關係。學生可以直接作答，提示才引出相等關係和兩條方程式。核對後呈現完整推導，最後求長度。輸入坐標與圖上選點共用同一份答案。不完整的數字可保留，但不畫出猜測的位置。示範不改動學生的數字卡、選項或終點。學生自己核對完成後才登記進度。
- 第 34～35 拍共用課末圖。學生可點「看平移示範」對照兩支箭頭，也可以從重點整理的耳機局部點聽。圖上的箭頭與輔助線可回查三條規則。

## 節奏與驗收

- `lead` 和 `rest` 使用毫秒，分別控制開口前和講完後的空白。預設 530、850 毫秒。移動視窗時無語音，移動完至少停 1150 毫秒。句中標示提前約 320 毫秒，動畫與字幕維持原本時點。學生手動打斷捲動時暫停。
- 調整音檔後重新檢查時點和多音字，配合真實操作原速聽一遍。題目、提示和答案使用獨立音檔。

在專案根目錄啟動本機站後，執行下列指令，連接埠換成實際值。所有測試都使用目錄中的課程。長時間連播建議對建置後的預覽站執行，避免其他編輯觸發開發站重載。

```sh
node scripts/verify-vector-guide.mjs http://127.0.0.1:5173
```

- [相容與錄音](../../../../scripts/verify-vector-narration.mjs) 檢查舊書籤、偏好、局部點聽、缺檔重試及所有使用中的音檔。
- [課本操作](../../../../scripts/verify-vector-basics.mjs) 檢查作圖、錯答、教師全展、進度續讀、重讀與回到目錄。
- [雙向對照](../../../../scripts/verify-vector-links.mjs) 與[自讀](../../../../scripts/verify-vector-reading.mjs) 檢查 12 張圖卡、圖文往返、查詞暫停與續聽。
- [全課連播](../../../../scripts/verify-vector-opening.mjs) 用真實音檔快轉至句尾，檢查思考停點、提早操作、錯答、修正、第 1 題完成後的接續，以及第 23 拍後交還自讀。三題練習必須沒有語音請求。檢查主動點聽才播放第 35 拍。
