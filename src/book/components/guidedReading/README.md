# 活課本逐拍伴讀

[ⅢA·3-1.1 向量的意義與坐標表示](https://houct.github.io/visual-aids/#/book/vector-combinations-a/1) 共 35 拍、18 個可點聽的段落。學生打開課文先自讀，點耳機只聽當下的概念，按「開始導讀」才由第 1 拍連播。三種讀法共同使用同一組圖形、答案與進度。舊試聽書籤會清除 guide 參數，其他查詢參數和課號照舊。

## 共用功能與各課分工

| 學生的動作 | 共用模組 | 微課提供 |
| --- | --- | --- |
| 開始、暫停、續聽或只聽這段 | [GuidedLesson 與 Listen](./GuidedLesson.tsx) 管理唯一的音訊、段落耳機和控制列 | 有序的 sections、總拍數、聲音名稱 |
| 設定字幕、語速和答題音效 | [GuideSound](./GuideSound.tsx) 套用跨課偏好 | 課本本來的答題音效開關，必要時讀取舊偏好鍵 |
| 聽講解、思考、操作、訂正 | [useGuidedReading](./useGuidedReading.ts) 等語音、畫面或操作，處理提前作答、重試和暫停 | 每拍的內容、何時開放操作、判分與接續條件 |
| 看圖或移回講解處 | [focus](./focus.ts) 只在需要時移動，手動打斷就停 | 每個場景的 Anchor 和動畫對象 |
| 查詞、由圖找文、由文找圖 | [ReadingGlossary](./ReadingGlossary.tsx) 與 [FigureReferences](./FigureReferences.tsx) 管理圖卡、雙向定位、滑鼠與觸控 | 詞義、插圖、圖文識別碼和容器選擇器 |

## 下一堂微課怎麼套用

1. 先靜音走完課文、作圖、錯答、訂正和續讀。互動元件持有答案與進度。播放、查詞、對照和回看不代替學生提交答案。
2. 列出每個場景及其操作範圍。同一張圖使用相同的 `anchor.scene`。短螢幕用 `first` 和 `last` 圈住圖面與操作按鈕。上一場先說明接下來要看哪裡，畫面停穩再開口。
3. 建立 `steps` 和依起始拍排序的 `sections`。每個段落含 `from`、`title`、`start`。分別表示課文耳機的拍號、無障礙名稱、實際起始步驟。第一段也是全課入口。語音用 `speech`，思考用 `think`，操作用 `task`，全課只設一個 `done`。依 `next(id, local)` 選下一步。局部點聽遇到未解題目或段落結束回傳 `null`。
4. 參考 [VectorBasics](../../volume3/VectorBasics.tsx) 把聲音設定放到課本現有位置。參考 [VectorGuide](../../volume3/VectorNarrator.tsx) 將分鏡和作答狀態接到共用元件。下例示範各參數的關係，題目的判斷留給微課。

```tsx
const sound = useGuideSound()
const g = useGuidedReading(steps, next, sound.prefs.speed)
const { task, report } = g.handoff(invitation)
return <GuidedLesson guide={g} sections={sections} beats={beats} voice="女聲 1"
  layout={layout} captions={sound.prefs.captions} glossary={{diagram, describe}}>
  {focus => <LessonContent focus={focus} task={task} report={report} part={g.part} />}
</GuidedLesson>
```

5. `invitation` 是講解期間已可先做的任務。學生送出時呼叫 `report(任務, 回饋步驟)`。若老師還在說話，等這句講完才回饋。若學生改動草稿，以 `report(任務)` 取消尚未播放的提示。由狀態變化判斷結果時可用 `g.respond(回饋步驟)`。等拖曳放開或按下核對才判斷。範例見[長度題](../../volume3/VectorPractice.tsx)。
6. 課文用 `<Listen from={起始拍}/>`。用 `<FigureRef id="x">` 對應圖中的 `{...link("x")}`，由 `useLessonLinks()` 取得 link。多張圖時在目標 SVG 設 `data-refs="x y"`。在 layout 指定圖區 panels、需一起入鏡的 frame、優先返回的 preferredText，或某一題的 question。點圖可找回原句，點答題握把時只操作圖形。

## 錄音與字幕交付

1. 先寫學生應該聽到的臺灣華語口語稿。每段從看得到的圖或條件說起，分開提問、提示、訂正、解答與轉場。先試講最難銜接的一段。
2. 固定已核准的參考聲與合成設定，用 BreezyVoice 女聲 1 逐段合成。以步驟識別碼對照檔名。保留錄音來源、使用許可和生成設定供追溯。前端只需最終音檔。這個模組不會連線呼叫語音 API。
3. 原速聽單句再聽前後兩句。檢查口音、重音、破音、疊音、呼吸、句尾截斷與接續。必要時改讀法或拆句，重錄有問題的片段，再標時間。
4. 逐句起點 `at` 以秒計，首句為 0。校訂 `lines` 與 `keyPoints`，朗讀「三格」可顯示「3 格」，「一樣」保留中文。字幕與動畫使用實際音檔時鐘 `g.part`、`--vn-p`。每次改音都重查起點和末句。
5. 用 [guide-audit](../../../../scripts/guide-audit.mjs) 的 loadGuide 讀取教材分鏡，傳入 auditGuide(page, {steps, sections, beats, audioRoot})。檢查每拍有聲音、時間遞增、字幕數與音檔長度。通過後仍須用原速聽轉場和回饋。

## ⅢA·3-1.1 的實作要點

分鏡按教學內容拆成[箭頭與平移](../../volume3/vectorOpeningSteps.ts)、[坐標與長度](../../volume3/vectorContinuation.ts)、[零向量與反向量](../../volume3/vectorThird.ts)、[練習與整理](../../volume3/vectorFinal.ts)。播放時只讀一份 fullGuide。第 31、33 拍各有多段音檔，查找時使用步驟識別碼。分段編輯和測試都使用相同的課程入口。

### 從示範交給學生

- [圖 3](../../volume3/VectorJourney.tsx) 用另一支箭頭示範縮短，保留學生的終點。拖曳中更新預覽，放手才判斷是否重合。按鈕、鍵盤和拖曳共用同一個位置。回程完成後，先讓學生想想零向量，按「聽老師解釋」再繼續。
- 第 24 拍讓學生先判斷去程與回程。答錯時針對方向提問，答對才畫出回程的兩個分量。兩邊的輔助線各自連回對應文句。
- [第 26～27 拍](../../volume3/VectorCalculation.tsx) 在同一張圖列式與核對。移動數字只編輯草稿，按「核對列式」才觸發回饋。保留正確的列，讓學生修正另一列。兩列正確後才講分量，長度留給學生接著算。

## 自讀與伴讀共用教材

課文和圖形只建立一次。學生按暫停時可繼續閱讀與操作，已完成的作答由教材保存。學生按「繼續聽」後，`useGuidedReading` 先回到原場景，再從原音檔的暫停位置接續。返回途中手動捲動，仍維持暫停。

- [ReadingGlossary](./ReadingGlossary.tsx) 管理同一堂課的字典圖卡。傳入 `reading` 和 `pause`，在已定義的名詞放一次 `<GlossaryWord id="向量"/>`。自讀時可懸停、點選或按 Enter。播放時只有主動點選或按鍵才會停下查詞。收起圖卡後由學生決定何時續聽。
- 共用詞條放在 [glossary.ts](../../../data/glossary.ts)。透過 `diagram` 提供學科插圖，`describe` 可省略稍後才教的公式。參見 [VectorGlossary](../../volume3/VectorGlossary.tsx)。圖卡不改課文行高，開啟前後要檢查詞條位置和手機底部伴讀列。
- 文圖對照另用 [FigureRef](./FigureReferences.tsx) 及同一識別碼的圖形點選區。讓數學名詞查定義，讓圖上的點、數字或算式找對應位置。兩種入口分開放。觸控區應涵蓋端點、箭頭尖端和標記，並避開拖曳握把。
- [ReadingQuestion](./ReadingQuestion.tsx) 將提問、唯一一組選項、回饋放在同一區。題意必須只讀圖旁文字就能懂。課文補上理由與推導，窄畫面需要時可連回原作答區。答錯與答對時，選項留在原位。

### 讓學生完成三道練習

- 第 28 拍與第 33 拍共用長度題。用 [LengthSketch](../../volume3/VectorTransfer.tsx) 並列位移和直角三角形，讓學生分清有正負號的分量與非負的邊長。選錯時提示留在原位，選對才讀出數值。
- 第 29～30 拍在 [MatchArrows](../../volume3/VectorReview.tsx) 核對複選結果。尚未完成時點箭頭是選取，完成後點箭頭可反查說明，保留原答案。只漏選、交換分量和方向相反各有不同回饋。
- 第 31～33 拍區分列式、找點與長度。只有核對結果才能推進導讀，拖曳格點、編輯數字、取消選取時，用 `report(任務)` 清除未播放的錯誤提示。若學生在邀請尚未結束時完成操作，用 `report(任務, 回饋)` 記下結果，等語音說完再接續。暫停中答題也要等學生按繼續。
- 第 34～35 拍共用同一張課末圖。動畫只移動複製的箭頭，學生放好的終點留在原處。圖上的兩支箭頭與輔助線可回查三條規則。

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
- [全課連播](../../../../scripts/verify-vector-opening.mjs) 用真實音檔快轉至句尾，檢查思考停點、提早操作、錯答、修正及第 35 拍收束。原速另聽第 9 到 10、18 到 19、27 到 28 拍，以及第 31 和 33 拍的核對前後。
