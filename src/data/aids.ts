import type { AidItem } from '../types/aid';

export const AIDS: AidItem[] = [
  {
    "slug": "rational-compass-straightedge",
    "title": "有理數尺規作圖",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "數與數線",
    "curriculumCode": "N-10-1",
    "types": [
      "construction",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "結合「可控步驟等角作圖演示」與「Euclidea v2 動態幾何挑戰」，先通過等角作平行認證解鎖平行線快捷，再闖關 1/3、3/5、5/3、-2/3 集滿 5 顆星。",
    "teacherGuide": "先在「教學演示」關閉 POE 眼睛停在步驟 4～5 提問「為何這兩線平行？」；再進「Euclidea 挑戰」用真正參數化手型工具拖動自由點驗算！",
    "studentGuide": "先完成第 1 關「等角平行認證」解鎖平行線快捷工具，再一路挑戰 1/3、3/5、5/3、-2/3 拿滿 5 顆星！交點採按需浮現，靠近交叉處會自動磁吸。",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/rational-compass-straightedge/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數與式/有理數尺規作圖",
    "thumbnailPath": "thumbnails/rational-compass-straightedge.jpg",
    "hasStars": true
  },
  {
    "slug": "irrational-compass-straightedge",
    "title": "無理數尺規作圖",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "數與數線",
    "curriculumCode": "N-10-1",
    "types": [
      "construction",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "「半圓子母相似法 √ab」與「畢氏螺旋法 √n」雙演示，搭配 Euclidea v2 動態尺規挑戰：先完成垂線認證解鎖快捷，再闖關 √2、√5、√3 與黃金比例 φ 集滿 5★。",
    "teacherGuide": "演示模式可切換「半圓子母相似法」與「畢氏螺旋法」，先關閉 POE 標記問學生為何 OP = √n；進挑戰模式可透過手型工具拖動天藍動點驗算幾何恆成立。",
    "studentGuide": "先用純尺規通過第 1 關「垂線認證」解鎖垂線快捷工具，再一路挑戰 √2、√5、√3 與黃金比例 φ 拿滿 5 顆星！交點採按需浮現，靠近交叉處會自動磁吸。",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/irrational-compass-straightedge/index.html",
    "thumbnailPath": "thumbnails/irrational-compass-straightedge.jpg",
    "hasStars": true
  },
  {
    "slug": "repeating-decimal-gears",
    "title": "循環小數齒輪機（餘數軌跡與錯位相減）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "數與數線",
    "curriculumCode": "N-10-1",
    "types": [
      "experiment",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "用「餘數星形圓盤」視覺化長除法抽屜原理（有限撞 0、純循環星形、混循環尾巴），並以「錯位相減數字帶」一刀消除無限尾巴，附 5★ 分母判別與化簡闖關。",
    "teacherGuide": "推薦依序展示 1/8（撞中心 0）、1/7（滿載 6 邊星形）與 1/6（尾巴+迴圈），再切到「錯位相減」示範分母幾個 9 幾個 0 的由來。",
    "studentGuide": "觀察餘數在圓盤上走出的幾何造型，熟練後挑戰 5★ 關卡：分母質因數判別、抽屜極限與混循環化最簡分數！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/repeating-decimal-gears/index.html",
    "thumbnailPath": "thumbnails/repeating-decimal-gears.jpg",
    "hasStars": true
  },
  {
    "slug": "sqrt2-infinite-descent",
    "title": "√2 無理數無窮遞降劇場",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "數與數線",
    "curriculumCode": "N-10-1",
    "types": [
      "proof",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "Tennenbaum 正方形幾何無字反證法！兩塊 q×q 塞入 p×p 對角竟自動生出更小整數解 (2q−p)² = 2(p−q)²，附真實 Pell 分數破綻實測與 5★ 反證闖關。",
    "teacherGuide": "先關閉 POE 標註把兩塊 q×q 塞進對角，問全班「重疊橘區與兩塊綠空角面積有何關係？」再連按遞降展示正整數撞地板矛盾；別錯過第 5 關「為何對 √4=2 失效」的思辨！",
    "studentGuide": "拖動滑桿拼貼正方形並按下「遞降一階」看正整數如何無窮縮小，再到「真實整數實測」親眼看 17/12 → 7/5 → 3/2 → 1/1 徹底穿幫！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/sqrt2-infinite-descent/index.html",
    "thumbnailPath": "thumbnails/sqrt2-infinite-descent.jpg",
    "hasStars": true
  },
  {
    "slug": "abs-radar-interval",
    "title": "絕對值雷達區間機（中心半徑與距離差）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "絕對值與分點公式",
    "curriculumCode": "N-10-2",
    "types": [
      "experiment",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "以「中心 a ＋ 雙向雷達半徑 r」雙向翻譯絕對值不等式與區間（含係數 ×2 變形），並附「距離差 |x−a|−|x−b| 的 Z 字階梯折線」與 5★ 雷達闖關。",
    "teacherGuide": "在「雷達半徑」關閉解答讓學生看數線反推 |x−a|<r，再點「係數 ×2」示範 |2x−6|≤4 為何要先除以 2；「距離差」頁可對比超商選址的 U 字圖！",
    "studentGuide": "直接拖動中心錨點 a 與左右邊界點觀察不等式變化，並挑戰 5 關（含係數還原陷阱、距離差頂點與雙絕對值不等式解）！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/abs-radar-interval/index.html",
    "thumbnailPath": "thumbnails/abs-radar-interval.jpg",
    "hasStars": true
  },
  {
    "slug": "abs-sum-median-store",
    "title": "超商選址最佳化（絕對值和與中位數）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "絕對值與分點公式",
    "curriculumCode": "N-10-2",
    "types": [
      "experiment",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "用「街道拔河淨力」與即時折線圖直觀呈現為何 Σ|x-aᵢ| 的極小值永遠落在中位數，一鍵對比平均數迷思並內建 5 關選址挑戰。",
    "teacherGuide": "推薦點選「偏態迷思」並打開「平均數 x̄」，問學生「一位同學住超遠 11 號，超商該往他那邊搬嗎？」，再用拔河人數與下方折線圖一秒破除迷思。",
    "studentGuide": "觀察超商上方左右拔河人數箭頭：當左右拉力平衡時就是總步行距離最小值！切到「選址挑戰」在隱藏折線圖下親手挑戰 5 關。",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/abs-sum-median-store/index.html",
    "thumbnailPath": "thumbnails/abs-sum-median-store.jpg",
    "hasStars": true
  },
  {
    "slug": "section-formula-lever",
    "title": "分點公式槓桿實驗室",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "絕對值與分點公式",
    "curriculumCode": "N-10-1",
    "types": [
      "experiment",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "以真實力矩傾角物理天平視覺化數線分點公式，讓學生一眼看懂為何短力臂要掛大砝碼、公式 P = (nA + mB)/(m+n) 必須交叉相乘。",
    "teacherGuide": "先關閉頂部「公式」眼睛開關，將比例切到 3:1 並按自動找平衡點，請學生觀察「支點靠 B 很近，哪一端砝碼比較重？」，再揭曉交叉相乘公式。",
    "studentGuide": "拖動支點 P 讓天平水平平衡，觀察左右力矩相等的條件；熟練後切到「平衡調校挑戰」累積連勝！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/section-formula-lever/index.html",
    "thumbnailPath": "thumbnails/section-formula-lever.jpg",
    "hasStars": true
  },
  {
    "slug": "cubic-identity-3d",
    "title": "高次乘法公式 3D 拆解機",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "式的運算與根式",
    "curriculumCode": "A-10-1",
    "types": [
      "demo",
      "proof",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "可 360° 旋轉與平滑爆炸拆解的 3D 積木引擎，視覺化 (a+b)³ = a³+3a²b+3ab²+b³ 與立方差 a³-b³ 三塊等厚 (a-b) 切分，並附積木快找挑戰。",
    "teacherGuide": "先關閉 POE 眼睛隱藏展開式，拉開拆解滑桿讓學生 360° 轉動數數看各種積木有幾塊；切到 a³-b³ 展示抽掉角落 b³ 後剩下的三塊厚度皆為 (a-b)。",
    "studentGuide": "點擊公式中的任一項可高亮對應 3D 積木，也可以直接點積木看它的長寬高！試著進入「積木快找挑戰」考驗空間感。",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/cubic-identity-3d/index.html",
    "thumbnailPath": "thumbnails/cubic-identity-3d.jpg",
    "hasStars": true
  },
  {
    "slug": "nested-radical-matcher",
    "title": "雙重根號拆解配對機",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "式的運算與根式",
    "curriculumCode": "A-10-1",
    "types": [
      "demo",
      "experiment",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "用正方形面積拼圖一眼看穿雙重根號中「2」的由來，並透過三階機關闖關（標準型、係數塞進／抽出變形型、奇數補分母型）徹底攻克化簡痛點。",
    "teacherGuide": "先在「面積直覺探索」拉動面積 a、b 與切換加減號（展示為何相減必須 √大 − √小），再讓學生掃 QR Code 挑戰 Lv.2 係數變形與 Lv.3 補分母關卡。",
    "studentGuide": "闖關時先操作「機關①」把內根號前係數調成 2（亮綠燈解鎖），再調整 a、b 讓和與積同時亮綠燈完成拆解！",
    "techs": [
      "SVG",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/nested-radical-matcher/index.html",
    "thumbnailPath": "thumbnails/nested-radical-matcher.jpg",
    "hasStars": true
  },
  {
    "slug": "am-gm-inequality",
    "title": "算幾不等式",
    "volume": "vol-1",
    "grade": "10",
    "unit": "數與式",
    "subUnit": "算幾不等式",
    "curriculumCode": "N-10-3",
    "types": [
      "proof",
      "demo",
      "experiment",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "半圓「半徑 ≥ 半弦」無字證明（含子母相似 △AQB 開關）同步聯動「定和最大矩形／定積最小周長」，內建 5★ 極值挑戰（含靠牆三面圍欄與禁區等號陷阱！）。",
    "teacherGuide": "先關閉 POE 公式拖動 P 點問學生何時紅線與紫線重疊，打開 △子母相似證出 PQ=√ab；挑戰模式的「② 靠牆菜園 (x=2y)」與「⑤ 禁區陷阱 (x≥4)」直擊段考痛點！",
    "studentGuide": "在半圓、定和與定積三個視角感受等號成立條件 a = b，再進 5★ 挑戰破除「忘記檢查等號點是否在定義域內」的最大段考陷阱！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/am-gm-inequality/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數與式/算幾不等式",
    "thumbnailPath": "thumbnails/am-gm-inequality.jpg",
    "hasStars": true
  },
  {
    "slug": "cosmic-scale-scientific-notation",
    "title": "宇宙尺度縮放儀（科學記號飛梭）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "指數與常用對數",
    "subUnit": "指數與科學記號",
    "curriculumCode": "N-10-3",
    "types": [
      "demo",
      "experiment",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "從質子 10⁻¹⁵ m 一路無縫縮放至可觀測宇宙 10²⁶ m，直覺建立科學記號、零指數與負指數觀念，內建 5 星闖關挑戰。",
    "teacherGuide": "可先點選「人類 → 地球 → 銀河」讓學生感受每次 ×10 的尺度變化，再透過 ÷10 倒退到 10⁰ 與負指數，最後切至第二階段 5★ 挑戰。",
    "studentGuide": "拖曳底部滑桿或按 ×10／÷10 穿梭微觀與巨觀世界，熟練後挑戰第二階段 5 道科學記號關卡集滿 5 顆星！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "hasStars": true,
    "entryPath": "aids/cosmic-scale-scientific-notation/index.html",
    "thumbnailPath": "thumbnails/cosmic-scale-scientific-notation.jpg"
  },
  {
    "slug": "exponential-growth-bridge",
    "title": "指數爆炸：摺紙到月球 × 分數指數平滑橋",
    "volume": "vol-1",
    "grade": "10",
    "unit": "指數與常用對數",
    "subUnit": "指數與科學記號",
    "curriculumCode": "N-10-3",
    "types": [
      "demo",
      "experiment",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "一邊體驗對摺 42 次紙張直達月球的指數爆炸，一邊用幾何中項逐步細分見證分數指數如何將離散點接成平滑曲線。",
    "teacherGuide": "先在「摺紙到月球」問學生「對摺 42 次到月球，幾次到一半？」製造認知衝突；再切到「分數指數平滑橋」逐步按細分展示 2^(1/2)=√2。",
    "studentGuide": "輪流操作兩個實驗分頁後，進入第二階段 5★ 挑戰考驗你對負指數與分數指數的掌握度！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "hasStars": true,
    "entryPath": "aids/exponential-growth-bridge/index.html",
    "thumbnailPath": "thumbnails/exponential-growth-bridge.jpg"
  },
  {
    "slug": "log-slide-rule-lab",
    "title": "對數計算尺實驗室（乘法變加法的魔法）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "指數與常用對數",
    "subUnit": "常用對數與生活應用",
    "curriculumCode": "N-10-4",
    "types": [
      "demo",
      "experiment",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "親手拖曳真實雙對數計算尺與紅游標，視覺化 log a + log b = log(ab) 的幾何長度疊加，並附首尾數位數估算機與 5★ 挑戰。",
    "teacherGuide": "先關閉「log 長度」開關讓學生拉下尺發現 2×3=6，再打開 POE 長度條揭示底層線性相加原理；第二頁籤可即時演示 2³⁰ 幾位數與首位數字。",
    "studentGuide": "直接在畫面上左右拖曳黃色下尺與紅色游標感受乘法變加法，再到第二階段挑戰 5 題常用對數核心關卡！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "hasStars": true,
    "entryPath": "aids/log-slide-rule-lab/index.html",
    "thumbnailPath": "thumbnails/log-slide-rule-lab.jpg"
  },
  {
    "slug": "real-world-log-scales",
    "title": "生活對數儀表板（地震 × 分貝 × pH 值）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "指數與常用對數",
    "subUnit": "常用對數與生活應用",
    "curriculumCode": "N-10-4",
    "types": [
      "experiment",
      "demo",
      "game"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "互動體驗台灣學測最愛考的三大生活對數尺度：芮氏地震能量倍數、兩台吹風機 73dB 分貝迷思、酸鹼 pH 濃度差與 5★ 素養題。",
    "teacherGuide": "推薦用「聲音分貝」先問學生「兩台 70 分貝吹風機一起開是幾分貝？」再拖動台數破除 140 dB 迷思；接著進 5★ 素養挑戰即時檢核。",
    "studentGuide": "三個生活主題各有互動滑桿與對比動畫，玩懂後挑戰 5 道學測級對數素養題拿滿 5 顆星！",
    "techs": [
      "SVG",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "hasStars": true,
    "entryPath": "aids/real-world-log-scales/index.html",
    "thumbnailPath": "thumbnails/real-world-log-scales.jpg"
  },
  {
    "slug": "slope-master",
    "title": "斜率、垂直與直線四式工坊",
    "volume": "vol-1",
    "grade": "10",
    "unit": "直線與圓",
    "subUnit": "直線方程式與斜率",
    "curriculumCode": "G-10-2",
    "types": [
      "worksheet",
      "demo",
      "proof",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "全站首支 Mathigon 主動式閱讀捲軸旗艦！透過畫布拖曳實驗、90° 旋轉無字證明與公式內嵌填空，循序點亮 ★1～★5 並附老師一鍵全展開與自由沙盒。",
    "teacherGuide": "課堂投影可點右上角「老師全展開」自由跳轉 5 大章節，或切到「自由探索沙盒」開啟 ⊥ 顯示垂線；讓學生掃 QR Code 自學即可依序體驗 Mathigon 漸進展開與 5★ 集星！",
    "studentGuide": "邊在左圖動手拖點與旋轉，邊完成右側漸進展開的互動學習單：滑鼠移到內文色字會讓左圖同步發光，完成 5 大章節即可集滿 5 顆星！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "hasStars": true,
    "entryPath": "aids/slope-master/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/直線與圓/斜率大師",
    "thumbnailPath": "thumbnails/slope-master.jpg"
  },
  {
    "slug": "point-symmetry-challenge",
    "title": "點到直線距離與對稱反射劇場",
    "volume": "vol-1",
    "grade": "10",
    "unit": "直線與圓",
    "subUnit": "直線方程式與斜率",
    "curriculumCode": "G-10-2",
    "types": [
      "demo",
      "proof",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "免向量高一幾何神推導！以輔助直角三角形面積法導出點到直線距離公式 d = |ax₀+by₀+c|/√(a²+b²)，銜接鏡像翻摺對稱點與費馬光線最短路徑。",
    "teacherGuide": "步驟 2～4 用鉛直與水平兩股直接導出距離公式，完全不需先學向量；步驟 5～6 可滑動鏡像翻摺並拖動反射點 Q，直觀連結對稱點與最短路徑。",
    "studentGuide": "先走完 6 步推導劇場，再切到「自由探索」拖動藍點 P 切換對稱軸（x 軸、y 軸、y = x、斜線），或玩光線最短路徑沙盒！",
    "techs": [
      "Canvas",
      "WebAudio"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/point-symmetry-challenge/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/直線與圓/點的對稱大挑戰",
    "thumbnailPath": "thumbnails/point-symmetry-challenge.jpg"
  },
  {
    "slug": "linear-programming-scanner",
    "title": "線性規劃：半平面裁切與平行線掃描器",
    "volume": "vol-1",
    "grade": "10",
    "unit": "直線與圓",
    "subUnit": "二元一次不等式與線性規劃",
    "curriculumCode": "G-10-2",
    "types": [
      "demo",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "7 步自然邏輯逐步示範！從拖曳測試點判斷半平面、逐條裁切出凸多邊形可行解區域，到平行目標線掃描揭示「為何極值一定在頂點」與「平行邊無窮多解」陷阱。",
    "teacherGuide": "開頁即進入 7 步「逐步示範」（支援鍵盤左右鍵／簡報筆）：步驟 1 可拖曳測試點 T 跨越直線；步驟 5 播放平行線掃描直覺看懂頂點法；步驟 6 演示目標線平行邊 AB 時整條邊發亮的多解情形。",
    "studentGuide": "依序走完 7 步推導後，切到「自由探索」自訂目標函數係數 p、q（可設負數！）並直接拖動畫布上的平行線，切換經典四邊形、平行邊多解與五邊形產能案例驗證。",
    "techs": [
      "HTML5 Canvas",
      "Zero-CDN"
    ],
    "hasLeaderboard": false,
    "hasStars": false,
    "entryPath": "aids/linear-programming-scanner/index.html",
    "thumbnailPath": "thumbnails/linear-programming-scanner.jpg"
  },
  {
    "slug": "long-to-synthetic-division",
    "title": "長除法如何演變成綜合除法",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "多項式的運算與除法",
    "curriculumCode": "A-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/long-to-synthetic-division/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/長除法如何演變成綜合除法",
    "thumbnailPath": "thumbnails/long-to-synthetic-division.jpg"
  },
  {
    "slug": "synthetic-division-demo",
    "title": "綜合除法動態演示機",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "多項式的運算與除法",
    "curriculumCode": "A-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/synthetic-division-demo/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/綜合除法動態演示機",
    "thumbnailPath": "thumbnails/synthetic-division-demo.jpg"
  },
  {
    "slug": "synthetic-division-demo-v2",
    "title": "綜合除法動態演示機（二代）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "多項式的運算與除法",
    "curriculumCode": "A-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/synthetic-division-demo-v2/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/綜合除法動態演示機_二代",
    "thumbnailPath": "thumbnails/synthetic-division-demo-v2.jpg"
  },
  {
    "slug": "repeated-synthetic-division",
    "title": "連續綜合除法動態演示機",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "多項式的運算與除法",
    "curriculumCode": "A-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/repeated-synthetic-division/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/連續綜合除法動態演示機",
    "thumbnailPath": "thumbnails/repeated-synthetic-division.jpg"
  },
  {
    "slug": "remainder-theorem-demo",
    "title": "餘式定理動態說明",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "多項式的運算與除法",
    "curriculumCode": "A-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/remainder-theorem-demo/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/餘式定理動態說明",
    "thumbnailPath": "thumbnails/remainder-theorem-demo.jpg"
  },
  {
    "slug": "linear-function-features",
    "title": "一次函數的圖形特徵",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "一次與二次函數圖形",
    "curriculumCode": "F-10-1",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/linear-function-features/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/一次函數的圖形特徵",
    "thumbnailPath": "thumbnails/linear-function-features.jpg"
  },
  {
    "slug": "completing-the-square-visual",
    "title": "配方法幾何視覺化",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "一次與二次函數圖形",
    "curriculumCode": "F-10-1",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/completing-the-square-visual/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/配方法幾何視覺化",
    "thumbnailPath": "thumbnails/completing-the-square-visual.jpg"
  },
  {
    "slug": "quadratic-translation-dance",
    "title": "二次函數的平移舞步",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "一次與二次函數圖形",
    "curriculumCode": "F-10-1",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/quadratic-translation-dance/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/二次函數的平移舞步",
    "thumbnailPath": "thumbnails/quadratic-translation-dance.jpg"
  },
  {
    "slug": "quadratic-discriminant-roots",
    "title": "二次函數的判別式與根",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "一次與二次函數圖形",
    "curriculumCode": "F-10-1",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/quadratic-discriminant-roots/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/二次函數的判別式與根",
    "thumbnailPath": "thumbnails/quadratic-discriminant-roots.jpg"
  },
  {
    "slug": "farmer-fence-optimization",
    "title": "農夫圍籬笆最佳化問題",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "一次與二次函數圖形",
    "curriculumCode": "F-10-1",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/farmer-fence-optimization/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/農夫圍籬笆最佳化問題",
    "thumbnailPath": "thumbnails/farmer-fence-optimization.jpg"
  },
  {
    "slug": "cubic-global-local-features",
    "title": "f(x) = ax³ + px 的圖形特徵（廣域／局部）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "三次多項式函數圖形",
    "curriculumCode": "F-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/cubic-global-local-features/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/fx-ax-px-的圖形特徵廣域局部",
    "thumbnailPath": "thumbnails/cubic-global-local-features.jpg"
  },
  {
    "slug": "cubic-depressing-shift",
    "title": "三次多項式配立方（消去二次項）",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "三次多項式函數圖形",
    "curriculumCode": "F-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "MathJax",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/cubic-depressing-shift/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/三次多項式配立方-消去二次項",
    "thumbnailPath": "thumbnails/cubic-depressing-shift.jpg"
  },
  {
    "slug": "cubic-graph-transformations",
    "title": "三次多項式圖形變換",
    "volume": "vol-1",
    "grade": "10",
    "unit": "多項式",
    "subUnit": "三次多項式函數圖形",
    "curriculumCode": "F-10-2",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「多項式」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/cubic-graph-transformations/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/多項式/三次多項式圖形變換",
    "thumbnailPath": "thumbnails/cubic-graph-transformations.jpg"
  },
  {
    "slug": "hanoi-recursion",
    "title": "河內塔遞迴關係",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數列與級數",
    "subUnit": "遞迴關係與數學歸納法",
    "curriculumCode": "N-10-6",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數列與級數」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/hanoi-recursion/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數列與級數/遞迴關係-河內塔",
    "thumbnailPath": "thumbnails/hanoi-recursion.jpg"
  },
  {
    "slug": "hanoi-3d-recursion",
    "title": "河內塔 3D 遞迴解說版",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數列與級數",
    "subUnit": "遞迴關係與數學歸納法",
    "curriculumCode": "N-10-6",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「數列與級數」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "Three.js",
      "KaTeX",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/hanoi-3d-recursion/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數列與級數/遞迴關係-河內塔3d遞迴解說版",
    "thumbnailPath": "thumbnails/hanoi-3d-recursion.jpg"
  },
  {
    "slug": "mathematical-induction-dominoes",
    "title": "骨牌效應實驗室",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數列與級數",
    "subUnit": "遞迴關係與數學歸納法",
    "curriculumCode": "N-10-6",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數列與級數」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "KaTeX",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/mathematical-induction-dominoes/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數列與級數/數學歸納法-骨牌效應實驗室",
    "thumbnailPath": "thumbnails/mathematical-induction-dominoes.jpg"
  },
  {
    "slug": "sum-natural-numbers",
    "title": "自然數的和",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數列與級數",
    "subUnit": "常用級數求和公式",
    "curriculumCode": "N-10-6",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數列與級數」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "KaTeX",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/sum-natural-numbers/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數列與級數/常用級數求和公式-自然數的和",
    "thumbnailPath": "thumbnails/sum-natural-numbers.jpg"
  },
  {
    "slug": "sum-of-squares",
    "title": "自然數的平方和",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數列與級數",
    "subUnit": "常用級數求和公式",
    "curriculumCode": "N-10-6",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數列與級數」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "KaTeX"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/sum-of-squares/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數列與級數/常用級數求和公式-自然數的平方和",
    "thumbnailPath": "thumbnails/sum-of-squares.jpg"
  },
  {
    "slug": "sum-of-cubes",
    "title": "自然數的立方和",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數列與級數",
    "subUnit": "常用級數求和公式",
    "curriculumCode": "N-10-6",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數列與級數」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "KaTeX",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/sum-of-cubes/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數列與級數/常用級數求和公式-自然數的立方和",
    "thumbnailPath": "thumbnails/sum-of-cubes.jpg"
  },
  {
    "slug": "stats-1d-linear-transform",
    "title": "線性調整與平均值、標準差的關係",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數據分析",
    "subUnit": "一維數據分析",
    "curriculumCode": "D-10-2",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數據分析」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/stats-1d-linear-transform/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數據分析/一維數據分析-線性調整與平均值及標準差的關係",
    "thumbnailPath": "thumbnails/stats-1d-linear-transform.jpg"
  },
  {
    "slug": "correlation-guess-challenge",
    "title": "相關係數估算大挑戰",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數據分析",
    "subUnit": "二維數據分析",
    "curriculumCode": "D-10-3",
    "types": [
      "game",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數據分析」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "Chart.js",
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/correlation-guess-challenge/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數據分析/二維數據分析-相關係數估算大挑戰",
    "thumbnailPath": "thumbnails/correlation-guess-challenge.jpg"
  },
  {
    "slug": "correlation-guess-leaderboard",
    "title": "相關係數估算大挑戰（含雲端排行榜）",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數據分析",
    "subUnit": "二維數據分析",
    "curriculumCode": "D-10-3",
    "types": [
      "game",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數據分析」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "Chart.js",
      "Canvas",
      "GoogleAppsScript"
    ],
    "hasLeaderboard": true,
    "entryPath": "aids/correlation-guess-leaderboard/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數據分析/二維數據分析-相關係數估算大挑戰含雲端排行榜",
    "thumbnailPath": "thumbnails/correlation-guess-leaderboard.jpg"
  },
  {
    "slug": "least-squares-regression-line",
    "title": "最小平方法的最適直線",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數據分析",
    "subUnit": "二維數據分析",
    "curriculumCode": "D-10-4",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數據分析」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/least-squares-regression-line/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數據分析/二維數據分析-最小平方法的最適直線",
    "thumbnailPath": "thumbnails/least-squares-regression-line.jpg"
  },
  {
    "slug": "least-squares-leaderboard",
    "title": "最小平方法的最適直線（含雲端排行榜）",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數據分析",
    "subUnit": "二維數據分析",
    "curriculumCode": "D-10-4",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數據分析」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "SVG",
      "GoogleAppsScript"
    ],
    "hasLeaderboard": true,
    "entryPath": "aids/least-squares-leaderboard/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數據分析/二維數據分析-最小平方法的最適直線含雲端排行榜",
    "thumbnailPath": "thumbnails/least-squares-leaderboard.jpg"
  },
  {
    "slug": "regression-passes-mean-point",
    "title": "最適直線必過平均點",
    "volume": "vol-2",
    "grade": "10",
    "unit": "數據分析",
    "subUnit": "二維數據分析",
    "curriculumCode": "D-10-4",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「數據分析」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/regression-passes-mean-point/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/數據分析/二維數據分析-最適直線必過平均點",
    "thumbnailPath": "thumbnails/regression-passes-mean-point.jpg"
  },
  {
    "slug": "venn-diagram-set-operations",
    "title": "文氏圖與集合運算",
    "volume": "vol-2",
    "grade": "10",
    "unit": "排列組合與機率",
    "subUnit": "集合與基本計數原理",
    "curriculumCode": "D-10-1",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「排列組合」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/venn-diagram-set-operations/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/排列組合/基本計數原理-文氏圖與集合運算",
    "thumbnailPath": "thumbnails/venn-diagram-set-operations.jpg"
  },
  {
    "slug": "acute-trig-invariance",
    "title": "三角比的不變性",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "銳角三角比",
    "curriculumCode": "G-10-7",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角比」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/acute-trig-invariance/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/三角比/銳角三角比-三角比的不變性",
    "thumbnailPath": "thumbnails/acute-trig-invariance.jpg"
  },
  {
    "slug": "acute-trig-identities",
    "title": "三大基本關係式",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "銳角三角比",
    "curriculumCode": "G-10-7",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角比」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/acute-trig-identities/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/三角比/銳角三角比-三大基本關係式",
    "thumbnailPath": "thumbnails/acute-trig-identities.jpg"
  },
  {
    "slug": "acute-trig-unit-circle",
    "title": "單位圓與三角比",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "銳角三角比",
    "curriculumCode": "G-10-7",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角比」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/acute-trig-unit-circle/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/三角比/銳角三角比-單位圓與三角比",
    "thumbnailPath": "thumbnails/acute-trig-unit-circle.jpg"
  },
  {
    "slug": "general-angles-coterminal",
    "title": "廣義角、同界角與象限",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "廣義角與三角比",
    "curriculumCode": "G-10-7",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角比」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/general-angles-coterminal/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/三角比/廣義三角比-廣義角同界角與象限",
    "thumbnailPath": "thumbnails/general-angles-coterminal.jpg"
  },
  {
    "slug": "general-trig-coordinate-def",
    "title": "坐標化定義",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "廣義角與三角比",
    "curriculumCode": "G-10-7",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角比」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/general-trig-coordinate-def/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/三角比/廣義三角比-坐標化定義",
    "thumbnailPath": "thumbnails/general-trig-coordinate-def.jpg"
  },
  {
    "slug": "special-trig-lights-challenge",
    "title": "特殊三角比點燈大挑戰",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "廣義角與三角比",
    "curriculumCode": "G-10-7",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角比」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/special-trig-lights-challenge/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具10/三角比/廣義三角比-特殊三角比點燈大挑戰",
    "thumbnailPath": "thumbnails/special-trig-lights-challenge.jpg"
  },
  {
    "slug": "law-of-sines-circumcircle",
    "title": "正弦定理：外接圓滑動證明劇場",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "正弦與餘弦定理",
    "curriculumCode": "G-10-7",
    "types": [
      "proof",
      "demo",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "7 步自然邏輯逐步示範！透過同弧圓周角不變滑動至直徑 2R、半圓直角 90° 與鈍角圓內接四邊形互補，讓師生親眼看懂正弦定理為何恆等於外接圓直徑 2R。",
    "teacherGuide": "開頁即進入「逐步示範」，可直接用鍵盤左右鍵或簡報筆依序推進 7 步；在步驟 2、4、6 可先點擊右上「結論顯示」切為 POE 隱藏，讓全班先猜測再點揭曉。",
    "studentGuide": "先跟著「逐步示範」走完 7 步推導（特別留意步驟 6 的鈍角圓內接四邊形！），再切到「自由探索」任意拖動圓上頂點 A、B、C 驗證連比與 2R 恆成立。",
    "techs": [
      "HTML5 Canvas",
      "Zero-CDN"
    ],
    "hasLeaderboard": false,
    "hasStars": false,
    "entryPath": "aids/law-of-sines-circumcircle/index.html",
    "thumbnailPath": "thumbnails/law-of-sines-circumcircle.jpg"
  },
  {
    "slug": "law-of-cosines-area",
    "title": "餘弦定理：畢氏變形與面積拼補劇場",
    "volume": "vol-2",
    "grade": "10",
    "unit": "三角比",
    "subUnit": "正弦與餘弦定理",
    "curriculumCode": "G-10-7",
    "types": [
      "proof",
      "demo",
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "自然 9 步逐步示範！從直角畢氏出發，依序演示三高線切割、剪力→旋轉 90°→剪力等積連續形變、雙橘塊 ab cos C 尺寸推導、課本高線證明到 120° 鈍角統一！",
    "teacherGuide": "開頁即進入 9 步「逐步示範」（支援簡報筆左右鍵）：步驟 2 鎖定銳角並無縫承接至步驟 3～5；步驟 4 可手動拖曳「剪力→旋轉 90°→剪力」證明翠綠與靛藍等積；步驟 5 點色卡啟動呼吸發光對照。",
    "studentGuide": "跟著 9 步推導親手拖曳步驟 4 的等積形變進度條，看懂兩塊琥珀橘為何皆為 ab cos C，再切到「自由探索」驗證 3-4-5、5-7-8 與 3-5-7 經典三角形。",
    "techs": [
      "HTML5 Canvas",
      "Zero-CDN"
    ],
    "hasLeaderboard": false,
    "hasStars": false,
    "entryPath": "aids/law-of-cosines-area/index.html",
    "thumbnailPath": "thumbnails/law-of-cosines-area.jpg"
  },
  {
    "slug": "radian-unroller",
    "title": "弧度量動態展開器",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "三角函數",
    "subUnit": "弧度量",
    "curriculumCode": "F-11A-1",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「三角函數」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "KaTeX",
      "MathJax",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/radian-unroller/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/三角函數/弧度量動態展開器",
    "thumbnailPath": "thumbnails/radian-unroller.jpg"
  },
  {
    "slug": "unit-circle-sine-cosine-wave",
    "title": "單位圓與正弦／餘弦波同步繪圖機",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "三角函數",
    "subUnit": "三角函數的圖形",
    "curriculumCode": "F-11A-1",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「三角函數」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/unit-circle-sine-cosine-wave/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/三角函數/單位圓與正弦餘弦波同步繪圖機",
    "thumbnailPath": "thumbnails/unit-circle-sine-cosine-wave.jpg"
  },
  {
    "slug": "tangent-asymptote-scanner",
    "title": "正切函數與漸近線掃描器",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "三角函數",
    "subUnit": "三角函數的圖形",
    "curriculumCode": "F-11A-1",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「三角函數」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/tangent-asymptote-scanner/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/三角函數/正切函數與漸近線掃描器",
    "thumbnailPath": "thumbnails/tangent-asymptote-scanner.jpg"
  },
  {
    "slug": "trig-sum-formula-proof",
    "title": "和角公式幾何證明 sin(α+β) 與 cos(α+β)",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "三角函數",
    "subUnit": "和角與倍角公式",
    "curriculumCode": "F-11A-2",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「三角函數」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/trig-sum-formula-proof/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/三角函數/和角公式幾何證明-sinα-β-與-cosα-β",
    "thumbnailPath": "thumbnails/trig-sum-formula-proof.jpg"
  },
  {
    "slug": "trig-double-angle-proof",
    "title": "兩倍角公式幾何證明",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "三角函數",
    "subUnit": "和角與倍角公式",
    "curriculumCode": "F-11A-2",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「三角函數」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/trig-double-angle-proof/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/三角函數/兩倍角公式幾何證明",
    "thumbnailPath": "thumbnails/trig-double-angle-proof.jpg"
  },
  {
    "slug": "vector-addition-geometry",
    "title": "向量加法幾何意義",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "平面向量",
    "subUnit": "向量的運算與線性組合",
    "curriculumCode": "G-11A-5",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「平面向量」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/vector-addition-geometry/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/平面向量/向量加法幾何意義",
    "thumbnailPath": "thumbnails/vector-addition-geometry.jpg"
  },
  {
    "slug": "linear-combination-oblique-grid",
    "title": "線性組合與斜坐標網格",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "平面向量",
    "subUnit": "向量的運算與線性組合",
    "curriculumCode": "G-11A-5",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「平面向量」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/linear-combination-oblique-grid/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/平面向量/線性組合與斜坐標網格",
    "thumbnailPath": "thumbnails/linear-combination-oblique-grid.jpg"
  },
  {
    "slug": "cauchy-schwarz-geometric-proof",
    "title": "柯西不等式圖形證明",
    "volume": "vol-3a",
    "grade": "11A",
    "unit": "平面向量",
    "subUnit": "向量的內積與不等式",
    "curriculumCode": "G-11A-6",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「平面向量」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/cauchy-schwarz-geometric-proof/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11a/平面向量/柯西不等式圖形證明",
    "thumbnailPath": "thumbnails/cauchy-schwarz-geometric-proof.jpg"
  },
  {
    "slug": "spherical-coordinates-lat-lon",
    "title": "球面坐標與經緯度",
    "volume": "vol-4b",
    "grade": "11B",
    "unit": "空間概念與球面坐標",
    "subUnit": "經緯度與球面坐標",
    "curriculumCode": "G-11B-6",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-landscape"
    ],
    "summary": "對應「空間概念與球面坐標」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Three.js",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/spherical-coordinates-lat-lon/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具11b/球面坐標與經緯度",
    "thumbnailPath": "thumbnails/spherical-coordinates-lat-lon.jpg"
  },
  {
    "slug": "riemann-sum-upper-lower",
    "title": "黎曼和動態展示（上下和）",
    "volume": "elec-a",
    "grade": "12甲",
    "unit": "積分與積分的應用",
    "subUnit": "黎曼和與定積分",
    "curriculumCode": "F-12甲-6",
    "types": [
      "demo"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「積分與積分的應用」核心概念，透過動態概念視覺化演示幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/riemann-sum-upper-lower/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具12甲/積分與積分的應用/黎曼和動態展示_上下和",
    "thumbnailPath": "thumbnails/riemann-sum-upper-lower.jpg"
  },
  {
    "slug": "integral-limit-process",
    "title": "積分的極限過程",
    "volume": "elec-a",
    "grade": "12甲",
    "unit": "積分與積分的應用",
    "subUnit": "黎曼和與定積分",
    "curriculumCode": "F-12甲-6",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「積分與積分的應用」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/integral-limit-process/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具12甲/積分與積分的應用/積分的極限過程",
    "thumbnailPath": "thumbnails/integral-limit-process.jpg"
  },
  {
    "slug": "definite-integral-signed-area",
    "title": "定積分的有向面積實驗",
    "volume": "elec-a",
    "grade": "12甲",
    "unit": "積分與積分的應用",
    "subUnit": "黎曼和與定積分",
    "curriculumCode": "F-12甲-6",
    "types": [
      "experiment"
    ],
    "audience": [
      "teacher",
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「積分與積分的應用」核心概念，透過參數調整與規律觀察實驗幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "Canvas",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/definite-integral-signed-area/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具12甲/積分與積分的應用/定積分的有向面積實驗",
    "thumbnailPath": "thumbnails/definite-integral-signed-area.jpg"
  },
  {
    "slug": "fundamental-theorem-calculus-proof",
    "title": "微積分基本定理幾何證明",
    "volume": "elec-a",
    "grade": "12甲",
    "unit": "積分與積分的應用",
    "subUnit": "微積分基本定理",
    "curriculumCode": "F-12甲-6",
    "types": [
      "proof"
    ],
    "audience": [
      "teacher"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「積分與積分的應用」核心概念，透過圖形化幾何推導與無字證明幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "建議開啟頂部「全螢幕」模式投影演示，先請學生預測操作後的圖形或數值變化，再逐步拖曳控制項驗證結論。",
    "studentGuide": "動手拖曳滑桿或切換步驟，觀察公式與圖形之間的對應關係，試著用自己的話歸納規律。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/fundamental-theorem-calculus-proof/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-高中數學教具12甲/積分與積分的應用/微積分基本定理幾何證明",
    "thumbnailPath": "thumbnails/fundamental-theorem-calculus-proof.jpg"
  },
  {
    "slug": "river-crossing-1",
    "title": "渡河遊戲之一",
    "volume": "games",
    "grade": "跨年級",
    "unit": "益智解謎",
    "subUnit": "邏輯推理與策略",
    "curriculumCode": "跨年級探索",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「益智遊戲」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/river-crossing-1/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-數學遊戲/渡河遊戲之一",
    "thumbnailPath": "thumbnails/river-crossing-1.jpg"
  },
  {
    "slug": "river-crossing-2",
    "title": "渡河遊戲之二",
    "volume": "games",
    "grade": "跨年級",
    "unit": "益智解謎",
    "subUnit": "邏輯推理與策略",
    "curriculumCode": "跨年級探索",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「益智遊戲」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/river-crossing-2/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-數學遊戲/渡河遊戲之二",
    "thumbnailPath": "thumbnails/river-crossing-2.jpg"
  },
  {
    "slug": "river-crossing-3",
    "title": "渡河遊戲之三",
    "volume": "games",
    "grade": "跨年級",
    "unit": "益智解謎",
    "subUnit": "邏輯推理與策略",
    "curriculumCode": "跨年級探索",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「益智遊戲」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/river-crossing-3/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-數學遊戲/渡河遊戲之三",
    "thumbnailPath": "thumbnails/river-crossing-3.jpg"
  },
  {
    "slug": "pi-15-puzzle",
    "title": "圓周率 Pi 15-puzzle",
    "volume": "games",
    "grade": "跨年級",
    "unit": "益智解謎",
    "subUnit": "邏輯推理與策略",
    "curriculumCode": "跨年級探索",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「益智遊戲」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/pi-15-puzzle/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-數學遊戲/圓周率-pi-15-puzzle",
    "thumbnailPath": "thumbnails/pi-15-puzzle.jpg"
  },
  {
    "slug": "lost-clock-puzzle",
    "title": "失落的時鐘解謎（國中基測題）",
    "volume": "games",
    "grade": "跨年級",
    "unit": "益智解謎",
    "subUnit": "邏輯推理與策略",
    "curriculumCode": "跨年級探索",
    "types": [
      "game"
    ],
    "audience": [
      "student"
    ],
    "devices": [
      "desktop",
      "tablet",
      "mobile-portrait",
      "mobile-landscape"
    ],
    "summary": "對應「益智遊戲」核心概念，透過互動挑戰與探索幫助學生直覺建立數學圖像與思維連結。",
    "teacherGuide": "適合於概念講解後作為課堂收尾挑戰，可點擊頂部「QR Code」讓全班學生用手機掃描即時作答並討論策略。",
    "studentGuide": "試著挑戰高分或最少步數過關，觀察每次嘗試背後的數學規律與策略。",
    "techs": [
      "TailwindCDN",
      "SVG"
    ],
    "hasLeaderboard": false,
    "entryPath": "aids/lost-clock-puzzle/index.html",
    "legacySourceUrl": "https://sites.google.com/view/houct/gemini-數學遊戲/失落的時鐘解謎-國中基測題",
    "thumbnailPath": "thumbnails/lost-clock-puzzle.jpg"
  }
];
