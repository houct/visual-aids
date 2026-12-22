import type { GradeId } from '../types/aid';

// Estimated first pass through the main activities, excluding extra practice and lab visits.
export const STUDY_MINUTES = {
  basic: [8, 12],
  inquiry: [12, 15],
  reasoning: [15, 20],
  synthesis: [20, 25],
} as const;
type StudyTime = keyof typeof STUDY_MINUTES;

export interface BookLessonMeta {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  studyTime: StudyTime;
  practice: { count: number; unit: '題' | '組' };
  figureCount: number;
  sections: { id: string; title: string }[];
  summary: string;
  tags: string[];
  status: 'live' | 'upcoming';
  relatedAidSlugs?: string[];
  extension?: boolean;
}

export interface BookChapterMeta {
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  grade: GradeId;
  unit: string;
  subUnit: string;
  curriculumCode: string;
  figureCount: number;
  sections: { id: string; title: string }[];
  lessons?: BookLessonMeta[];
  summary: string;
  status: 'live' | 'upcoming';
  relatedAidSlugs?: string[];
}

// Exploration, a second investigation, a worked diagram and a transfer diagram stay on the page.
function unit(slug: string, code: string, title: string, curriculumCode: string,
  subtitle: string, summary: string, rows: [title: string, goal: string, time: StudyTime, tags: string[]][],
  relatedAidSlugs?: string[]): BookChapterMeta {
  const lessons = rows.map(([name, goal, studyTime, tags], i): BookLessonMeta => ({
    id: String(i + 1), code: `${code}.${i + 1}`, title: name, subtitle: goal, summary: goal,
    studyTime, practice: { count: 3, unit: '題' }, figureCount: code === '3-4' && i === 0 ? 5 : 4, tags, status: 'live', sections: [],
    extension: code === '3-2' && i >= 2,
    relatedAidSlugs: i === rows.length - 1 ? relatedAidSlugs : undefined,
  }));
  return {
    slug, code, title, subtitle, summary, grade: '10', unit: '直線與圓', subUnit: title,
    curriculumCode, lessons, relatedAidSlugs, status: 'live', sections: [],
    figureCount: lessons.reduce((sum, l) => sum + l.figureCount, 0),
  };
}

// Keep existing URLs and local progress keys stable when inserting a lesson.
type Topic = [title:string, goal:string, time:StudyTime, experiment?:string, routeId?:string, counts?:{figures:number;practice:number}];
const chapterUnits: Record<string,string> = {
  '1':'數與式','2':'指數與常用對數','4':'多項式',
  'Ⅱ·1':'數列與級數','Ⅱ·2':'數據分析','Ⅱ·3':'排列組合與機率','Ⅱ·4':'三角比',
  'ⅢA·1':'三角函數','ⅢB·1':'三角函數',
  'ⅢA·2':'指數與對數函數','ⅢB·2':'指數與對數函數',
  'ⅢA·3':'平面向量','ⅢB·3':'平面向量與比例',
  'ⅣA·1':'空間向量','ⅣA·2':'空間中的平面與直線','ⅣA·3':'條件機率與貝氏定理','ⅣA·4':'矩陣',
  'ⅣB·1':'空間概念與球面坐標','ⅣB·2':'條件機率與矩陣應用',
  '甲上·1':'數列、函數與極限',
  '甲上·2':'微分與函數圖形',
  '甲上·3':'積分與累積量',
  '甲下·1':'隨機變數與機率分布',
  '甲下·2':'複數與多項式方程式',
  '甲下·3':'二次曲線',
  '乙上·1':'無窮等比級數與函數極限',
  '乙上·2':'微分與邊際量',
  '乙上·3':'積分、總量與剩餘',
  '乙下·1':'隨機變數與二項分布',
  '乙下·2':'複數與方程式的根',
  '乙下·3':'線性規劃',
};
function foundation(slug:string, code:string, title:string, curriculumCode:string, rows:Topic[], grade:GradeId='10'):BookChapterMeta {
  const lessons = rows.map(([name, goal, studyTime, aid, routeId, counts],i):BookLessonMeta => ({
    id:routeId??String(i+1), code:`${code}.${i+1}`, title:name, subtitle:goal, summary:goal,
    studyTime, practice: { count: counts?.practice??3, unit: '題' }, figureCount:counts?.figures??4, sections:[], tags:[title,curriculumCode], status:'live',
    relatedAidSlugs:aid?[aid]:[],
  }));
  return {
    slug, code, title, grade, unit:chapterUnits[code.split('-')[0]],
    subUnit:title, curriculumCode, status:'live', sections:[], lessons,
    subtitle:rows[0][1], summary:rows.map(r=>r[1]).join(''),
    figureCount:lessons.reduce((sum,l)=>sum+l.figureCount,0),
    relatedAidSlugs:lessons.flatMap(l=>l.relatedAidSlugs ?? []),
  };
}

export const BOOK_CHAPTERS: BookChapterMeta[] = [
  foundation('real-numbers','1-1','數與數線','N-10-1',[
    ['放大數線：負數也有左右','用數線比較負數的大小，分辨位置與到原點的距離，再把一格平分成十份找出更精細的落點。','basic','rational-compass-straightedge'],
    ['長除法裡的循環','從餘數找出循環節，說明為什麼分數化成小數一定會除盡或循環。','inquiry','repeating-decimal-gears'],
    ['循環小數藏著什麼分數？','對齊循環節，利用錯位相減把循環小數還原成最簡分數。','reasoning','repeating-decimal-gears','fractions'],
    ['對角線有多長？','把對角線轉到數線上，認識無理數，用平方找出根號的上下界，區分近似與相等。','inquiry','sqrt2-infinite-descent','3'],
  ]),
  foundation('absolute-distance','1-2','絕對值與分點公式','N-10-2',[
    ['離車站一樣遠的兩個地方','分辨座標差與距離，找出絕對值方程式的所有解，說明何時有兩解、一解或無解。','basic','abs-sum-median-store'],
    ['誤差與區間：端點算不算？','用數線解讀四種絕對值不等式，找出上下限，判斷是否包含端點並寫成區間。','inquiry','abs-radar-interval'],
    ['沿步道找集合點','由等分和有向位移推得內分點公式，處理反向路段。','inquiry','section-formula-lever'],
  ]),
  foundation('expressions','1-3','式的運算與根式','A-10-1',[
    ['切開立方體：兩個 3 從哪來？','以體積分類展開和的立方，再由代換得到差的立方。','reasoning','cubic-identity-3d'],
    ['立方和與立方差','由分配律找出能消去混合項的因式。','inquiry'],
    ['分母裡的根號','用平方差尋找共軛式，保留分母非零的限制。','inquiry'],
    ['拆開雙重根號','從和與積重建完全平方，用大小關係決定符號。','reasoning','nested-radical-matcher'],
    ['約掉的因式去了哪裡？','記下原式限制，再通分、約分與處理繁分式。','reasoning'],
  ]),
  foundation('am-gm','1-4','算幾不等式','N-10-3',[
    ['圍出最大的菜圃','用面積差與平方非負證明算幾不等式，檢查等號能否達成。','synthesis','am-gm-inequality'],
  ]),
  foundation('powers','2-1','指數與科學記號','N-10-3',[
    ['小數點與尺度','在十進位與科學記號間轉換，處理乘除和有效位數。','inquiry','cosmic-scale-scientific-notation'],
    ['倒著走的指數','由連除說明零次方、負整數次方與底數限制。','basic'],
    ['把一次放大分成幾步','從等倍率放大導出分數次方、根式和指數律。','inquiry'],
    ['根號二次方怎麼按？','以小數上下界逼近實數次方，解讀計算機的精度與範圍。','reasoning'],
    ['每期平均成長多少？','以總倍率反推固定倍率，分辨平均成長率與算術平均。','reasoning','exponential-growth-bridge'],
  ]),
  foundation('common-log','2-2','常用對數與生活應用','N-10-4',[
    ['從 10 的幾次方，讀懂 log','配對 log 和十次冪按鍵，找出常用對數的輸入限制。','inquiry','log-slide-rule-lab'],
    ['對數裡藏了幾位數？','從指數的整數與小數部分重建科學記號，檢查進位。','reasoning'],
    ['分貝與倍數：合起來有多響？','先還原聲強比再合成，說明分貝不能直接相加。','synthesis','real-world-log-scales'],
  ]),
  {
    slug: 'lines-and-slope',
    code: '3-1',
    title: '直線方程式與斜率',
    subtitle: '從斜坡直覺出發，分 5 堂微課循序掌握斜率、垂直、直線四式與距離對稱',
    grade: '10',
    unit: '直線與圓',
    subUnit: '直線方程式與斜率',
    curriculumCode: 'G-10-2',
    figureCount: 20,
    sections: [],
    lessons: [
      {
        id: '1',
        code: '3-1.1',
        title: '用一個數字測量陡度：斜率與共線',
        subtitle: '從兩座坡道的陡度出發，一步步學會斜率計算、大小比較、三點共線與旋轉直線。',
        studyTime: 'synthesis',
        practice: { count: 4, unit: '組' },
        figureCount: 5,
        sections: [],
        summary:
          '從生活坡道理解斜率定義，搭配例題與隨堂練習掌握兩點求斜率、正負大小判別、三點共線，最後進階探索旋轉直線跨過鉛直線。',
        tags: ['斜率與計算', '正負大小', '三點共線', '旋轉直線'],
        status: 'live',
        relatedAidSlugs: ['slope-master'],
      },
      {
        id: '2',
        code: '3-1.2',
        title: '平行、重合與 90° 旋轉的秘密',
        subtitle: '同樣斜率為何不一定是平行？用 90° 旋轉直觀理解垂直關係與中垂線。',
        studyTime: 'synthesis',
        practice: { count: 3, unit: '組' },
        figureCount: 3,
        sections: [],
        summary:
          '比較平行與重合的差別，透過 90° 旋轉推導 m₁·m₂\u00A0=\u00A0−1，並延伸至線段中垂線應用。',
        tags: ['平行與重合', '垂直關係', '中垂線'],
        status: 'live',
        relatedAidSlugs: ['slope-master'],
      },
      {
        id: '3',
        code: '3-1.3',
        title: '點斜式與斜截式：幫直線寫身分證',
        subtitle: '從「入場檢驗關卡」自然推出點斜式，再移到 y 軸認識斜截式與象限判別。',
        studyTime: 'reasoning',
        practice: { count: 3, unit: '組' },
        figureCount: 3,
        sections: [],
        summary:
          '從斜率公式推導點斜式與兩點求直線，深入理解斜截式 y = mx + b 中 y 截距的正負意義，並學會由係數判別象限。',
        tags: ['點斜式', '兩點求直線', '斜截式', '象限判別'],
        status: 'live',
        relatedAidSlugs: ['slope-master'],
      },
      {
        id: '4',
        code: '3-1.4',
        title: '截距式與一般式：直線的大一統',
        subtitle: '掌握兩軸截距式與過原點陷阱，理解為何需要一般式 ax + by + c = 0。',
        studyTime: 'reasoning',
        practice: { count: 2, unit: '組' },
        figureCount: 4,
        sections: [],
        summary:
          '從兩軸交點建立截距式與過原點特例，搭配「把常數拉進分母」代數變形劇場，引出一般式大一統、平行垂直快招與法向量彩蛋。',
        tags: ['截距式', '一般式', '平行垂直快招', '法向量'],
        status: 'live',
        relatedAidSlugs: ['slope-master'],
      },
      {
        id: '5',
        code: '3-1.5',
        title: '最短距離與光線的捷徑：距離與對稱',
        subtitle: '從垂線段最短出發，用面積法導出距離公式，並以鏡紙翻摺劇場秒解光線反射與斜線對稱點。',
        studyTime: 'synthesis',
        practice: { count: 4, unit: '組' },
        figureCount: 5,
        sections: [],
        summary:
          '建立點到直線距離、兩平行線係數對齊距離、一般斜直線求垂足與對稱點三部曲，並透過鏡紙翻摺劇場掌握光線最短路徑。',
        tags: ['點到直線距離', '平行線距離', '斜線對稱點', '光線反射'],
        status: 'live',
        relatedAidSlugs: ['point-symmetry-challenge'],
      },
    ],
    summary:
      '將 3-1 拆分為 5 堂節奏清晰的自學微課，從直覺發現、完整範例到隨堂練習循序掌握直線幾何。',
    status: 'live',
    relatedAidSlugs: ['slope-master', 'point-symmetry-challenge'],
  },
  unit('linear-programming', '3-2', '二元一次不等式與線性規劃', 'G-10-2',
    '從一個測試點，找到所有可行方案，再比較哪個最好。',
    '前兩堂練習選邊與交集。後兩堂延伸到線性規劃和整數訂單，可依教學進度選讀。', [
      ['半平面：該塗哪一邊？', '用測試點判斷解在哪一側，說明邊界畫實線或虛線的理由。', 'basic', ['測試點', '邊界', '半平面']],
      ['多個限制如何同時成立？', '畫出聯立不等式的交集，檢查交點是否真的可行。', 'inquiry', ['交集', '可行域', '頂點']],
      ['最後碰到的是頂點還是整條邊？', '用平行線比較目標值，找出全部最佳解並說明理由。', 'reasoning', ['線性規劃', '等值線', '多重最佳解']],
      ['甜點店接單：整數限制', '把文字翻成限制式，利用整數範圍證明沒有更好的方案。', 'synthesis', ['數學建模', '格子點', '整數解']],
    ], ['linear-programming-scanner']),
  unit('circle-equations', '3-3', '圓方程式', 'G-10-3',
    '從到定點的距離出發，學會由條件決定一個圓。',
    '從定距軌跡建立圓的標準式。用配方檢驗圓是否存在，再由直徑或三點反推圓心。', [
      ['固定距離畫出的圓', '由距離公式寫出標準式，判斷點在圓內、圓上或圓外。', 'basic', ['圓心', '半徑', '標準式']],
      ['配方後一定有圓嗎？', '從一般式還原圓心，區分圓、單點和空集合。', 'reasoning', ['配方法', '一般式', '判別式']],
      ['直徑兩端點與圓周角', '由直徑求圓，解釋直角軌跡為何要另外處理端點。', 'inquiry', ['中點', '直徑式', '直角']],
      ['給三個點，圓心在哪裡？', '用兩條中垂線求圓心，說明三相異點共線時的例外。', 'reasoning', ['中垂線', '外接圓', '三點定圓']],
    ]),
  unit('circle-and-line', '3-4', '圓與直線的關係', 'G-10-4',
    '一條垂線串起交點、弦長、切線與距離。',
    '從圓心到直線的垂足出發。分辨三種切線條件，最後整合半平面、圓與最短距離。', [
      ['直線和圓有幾個交點？', '比較圓心到直線的距離與半徑，判別相割、相切與相離。', 'inquiry', ['圓心距', '交點', '相切']],
      ['弦長：為什麼先算一半？', '證明垂足平分弦，從弦長反求直線的位置。', 'inquiry', ['垂徑定理', '弦長', '畢氏定理']],
      ['已知切點：半徑指向哪裡？', '用半徑與切線垂直的條件列式，處理鉛直切線。', 'inquiry', ['切點', '半徑', '鉛直切線']],
      ['指定方向：平移出兩條切線', '固定直線方向，用距離等於半徑求出兩個常數。', 'reasoning', ['平行切線', '絕對值', '直線族']],
      ['從圓外一點看兩條切線', '作輔助圓定位切點，求切線段長，檢查一條切線鉛直的情況。', 'reasoning', ['輔助圓', '切線段', '切點']],
      ['最近與最遠：湖岸選址任務', '區分到圓周與到圓盤的距離，加入半平面限制後找出所有最短路徑。', 'synthesis', ['極值', '可行圓弧', '章末整合']],
    ]),
  foundation('polynomial-division','4-1','多項式的運算與除法','A-10-2',[
    ['招牌多了多少面積？','從面積展開多項式，辨別次數、係數與消項。','basic'],
    ['長除法：每輪消去哪一項？','補齊缺項，逐輪消去最高次項，用除法原理驗算。','reasoning','long-to-synthetic-division'],
    ['綜合除法：留住每一欄','對照長除法推導係數表，說明補零、變號與最後一格的意義。','inquiry','synthetic-division-demo'],
    ['代一個數就能找餘式？','用餘式定理找因式，連結零點與橫軸交點。','inquiry','remainder-theorem-demo'],
    ['連續綜合除法：換個原點','從每輪的餘式重建以 x − a 為變數的多項式。','reasoning','repeated-synthetic-division'],
  ]),
  foundation('quadratic-functions','4-2','一次與二次函數圖形','F-10-1',[
    ['同一個輸入，幾個輸出？','讀懂函數符號，用鉛直線檢查對應關係。','basic'],
    ['漏拍的一秒：線性插值','利用兩點間的比例估計中間值，辨別模型的限制。','inquiry','linear-function-features'],
    ['補上角落，找到頂點','由面積推得配方法，從頂點式讀出對稱軸與極值。','reasoning','completing-the-square-visual'],
    ['平移與伸縮：追蹤同一點','追蹤輸入改變時，圖上的點如何平移或水平伸縮。','inquiry','quadratic-translation-dance'],
    ['拋物線碰到橫軸幾次？','連結頂點高度、判別式與相異實根的個數。','reasoning','quadratic-discriminant-roots'],
    ['只圍三邊的菜圃','在指定區間內比較頂點與端點，找出最佳配置。','reasoning','farmer-fence-optimization'],
  ]),
  foundation('cubic-functions','4-3','三次多項式函數圖形','F-10-2',[
    ['轉半圈，曲線會重合嗎？','用相反的輸入檢驗點對稱，觀察一次項如何影響形狀。','inquiry','cubic-graph-transformations'],
    ['配立方：找出對稱中心','用平移消去二次項，求出一般三次函數的對稱中心。','reasoning','cubic-depressing-shift'],
    ['拉遠看：哪一項決定兩端？','在不同尺度比較三次函數與最高次項的圖形。','inquiry','cubic-global-local-features'],
    ['放大看：曲線像哪條直線？','改以觀察點為原點，利用常數項與一次項做局部近似並估算誤差。','reasoning'],
  ]),
  foundation('polynomial-inequalities','4-4','多項式不等式','F-10-3',[
    ['租單車，哪家比較便宜？','用兩條直線的高度差解一次不等式，保留實際範圍。','basic'],
    ['綠燈會在哪裡亮起？','由拋物線讀出二次不等式的解集，處理重根與無實根。','inquiry'],
    ['穿過或折返：零點兩側的符號','依因式次數判斷是否變號，再決定解集是否包含零點。','reasoning'],
    ['校慶拱門：光點能往哪裡移？','結合誤差區間、科學記號、圓盤與拋物線，找出能保證合格的指令。','synthesis'],
  ]),
  foundation('sequences','Ⅱ·1-1','數列與等差等比','N-10-6',[
    ['第 100 圈要幾塊積木？','從正方形的鋪法寫出一般項，區分項次、項值和累計量。','inquiry'],
    ['兩排座位之間有幾步？','由等差數列的兩項推回公差與首項，辨認固定不變的情況。','basic'],
    ['對摺一次，多幾層？','用等比數列描述固定倍率，追蹤負公比造成的符號變化。','inquiry'],
    ['中間那一格填什麼？','分辨固定差和固定比，找出所有可能的實數中項。','reasoning'],
  ]),
  foundation('recursion','Ⅱ·1-2','遞迴關係與數學歸納法','N-10-6',[
    ['水槽裡的水會一直增加嗎？','從初始條件逐項遞推，找出水量固定不變的條件。','inquiry'],
    ['河內塔最少要搬幾次？','用較小的塔建立遞迴式，解釋為何不能再少一步。','reasoning','hanoi-3d-recursion'],
    ['推倒第一張骨牌就夠了嗎？','分清歸納法的起始與推進，證明奇數和公式。','reasoning','mathematical-induction-dominoes'],
  ]),
  foundation('finite-series','Ⅱ·1-3','常用級數求和公式','N-10-6',[
    ['從累計表找回昨天的收入','展開求和符號，從相鄰部分和求出單項。','inquiry'],
    ['把另一座階梯倒過來','利用正反配對推導等差級數和，檢查奇數項的情況。','inquiry','sum-natural-numbers'],
    ['乘一次，為何只剩頭尾？','用錯位相減求有限等比級數和，處理公比為一的情況。','reasoning'],
    ['從立方差找出平方和','利用相鄰立方差的消去推得平方和公式。','reasoning','sum-of-squares'],
    ['立方和怎麼拼成正方形？','以相鄰三角數的平方差解釋立方和公式。','reasoning','sum-of-cubes'],
    ['校慶拼圖：庫存夠鋪幾圈？','從每圈用量求總量，以相鄰兩個整數驗證能完成的最大尺寸。','synthesis'],
  ]),
  foundation('one-variable','Ⅱ·2-1','一維數據分析','D-10-2',[
    ['誰的等待時間最有代表性？','比較平均數、中位數與眾數，判斷極端值的影響。','basic'],
    ['盒子裡有多少人？','用四分位距比較分布，區分跨度和人數。','inquiry'],
    ['平均一樣，誰比較穩？','從離均差平方建立變異數和標準差，解釋單位。','reasoning'],
    ['換一把尺，名次會變嗎？','推導線性調整的影響，計算標準化分數。','reasoning','stats-1d-linear-transform'],
  ]),
  foundation('two-variables','Ⅱ·2-2','二維數據分析','D-10-3',[
    ['點往哪裡走？','由散布圖和離均差乘積判斷線性相關方向。','inquiry','correlation-guess-challenge'],
    ['零相關也能有規律嗎？','由標準化推得相關係數，辨認非線性與無法定義的情況。','reasoning'],
    ['哪條線預測得比較準？','比較殘差平方和，以平均點和斜率求最適直線，辨識外推風險。','synthesis','least-squares-regression-line'],
  ]),
  foundation('sets','Ⅱ·3-1','集合與基本計數原理','D-10-1',[
    ['兩張名單有幾個人？','從文氏圖辨認交集、聯集與補集，避免重複計數。','basic','venn-diagram-set-operations'],
    ['套餐怎麼數才不漏？','用樹狀圖分辨加法與乘法原理，處理受限制的分支。','inquiry'],
  ]),
  foundation('permutations','Ⅱ·3-2','排列','D-10-3',[
    ['兩個職位可以交換嗎？','以乘法原理推得排列數，處理不可重複和首位限制。','inquiry'],
    ['相同的字卡要除幾次？','以分組及消除標號計算相同物的排列數。','reasoning'],
  ]),
  foundation('combinations','Ⅱ·3-3','組合','D-10-3',[
    ['選隊友，誰先被選有差嗎？','從排列消去順序，理解組合數與互補關係。','inquiry'],
    ['展開式裡的選擇','以組合數解釋二項式係數和巴斯卡三角形。','reasoning'],
  ]),
  foundation('probability','Ⅱ·3-4','古典機率與期望值','D-10-4',[
    ['兩顆骰子的點數和','建立等可能樣本空間，區分點數和與有序結果。','inquiry'],
    ['至少抽中一張的方法','用補事件和不放回抽取計算至少一次的機率。','reasoning'],
    ['園遊會的公平票價','列出各結果的淨值，求期望值與公平票價。','synthesis'],
  ]),
  foundation('acute-angles','Ⅱ·4-1','銳角三角比','G-10-7',[
    ['斜坡放大，角度會變嗎？','由相似形定義正弦、餘弦與正切，從指定角辨認對邊和鄰邊。','inquiry','acute-trig-invariance'],
    ['把正三角形切一半','從正三角形和正方形推出特殊角，求出精確邊長。','inquiry','special-trig-lights-challenge'],
    ['只知道一個比，能求另外兩個嗎？','由畢氏定理推出平方關係與商數關係。','reasoning','acute-trig-identities'],
  ]),
  foundation('general-angles','Ⅱ·4-2','廣義角與三角比','G-10-6',[
    ['轉了一圈，方向相同嗎？','辨識正負角和同界角，判定終邊所在象限或坐標軸。','basic','general-angles-coterminal'],
    ['走到圓的左邊，哪個比變號？','用終邊上的點定義三角比，以對稱求值並判斷正切何時無定義。','reasoning','general-trig-coordinate-def'],
  ]),
  foundation('triangle-laws','Ⅱ·4-3','正弦與餘弦定理','G-10-7',[
    ['隔著河怎麼量距離？','用高推導正弦定理，辨認對邊及兩解的可能。','reasoning','law-of-sines-circumcircle'],
    ['兩條路的終點隔多遠？','從投影推導餘弦定理，利用三邊判斷角的種類。','reasoning','law-of-cosines-area'],
    ['校慶棚架要多少帆布？','選擇三角比或邊角定理，計算面積並整合材料用量。','synthesis'],
  ]),
  foundation('radians-a','ⅢA·1-1','弧度量','F-11A-1',[
    ['兩段弧一樣長，轉角就一樣嗎？','用弧長除以半徑比較轉角，說明一弧度的意義。','inquiry', 'radian-unroller'],
    ['半圈為什麼是 π？','由圓周長換算度與弧度，保留旋轉方向和整圈數。','basic'],
    ['扇形剪開後有多大？','用圓的比例推導弧長與扇形面積，辨認角度單位。','reasoning'],
  ],'11A'),
  foundation('trig-graphs-a','ⅢA·1-2','三角函數的圖形','F-11A-1',[
    ['把圓上的高度畫成波','連結單位圓、弧度和正弦圖形，辨認零點與極值。','inquiry', 'unit-circle-sine-cosine-wave'],
    ['左右位置和高度差了多久？','從四分之一圈的位移比較正弦與餘弦的圖形和對稱性。','inquiry'],
    ['波峰相隔多遠？','從參數判斷振幅、週期、中線與水平位移。','reasoning'],
    ['正切圖上斷掉的地方','用縱橫坐標比判斷定義域、漸近線與週期。','reasoning', 'tangent-asymptote-scanner'],
  ],'11A'),
  foundation('angle-identities-a','ⅢA·1-3','和角與倍角公式','F-11A-2',[
    ['兩次轉動後，坐標怎麼算？','由投影推得正餘弦和角公式，說明兩角相加不等於函數值相加。','reasoning', 'trig-sum-formula-proof'],
    ['怎麼求十五度的精確值？','用差角公式求值，檢查正切公式的分母。','reasoning'],
    ['角度加倍，高度會加倍嗎？','由和角推出倍角公式，比較餘弦的三種寫法。','inquiry', 'trig-double-angle-proof'],
  ],'11A'),
  foundation('wave-sums-a','ⅢA·1-4','正餘弦函數的疊合','F-11A-3',[
    ['兩道同頻波怎麼合成？','以和角公式配對係數，從象限確定相位。','reasoning'],
    ['兩個馬達一起拉，燈能升多高？','比較合成振幅和實際區間內能達到的極值。','synthesis'],
  ],'11A'),
  foundation('exponential-graphs-a','ⅢA·2-1','指數函數及其圖形','F-11A-4',[
    ['把等比數列的空隙補起來','從整數次方延伸到實數輸入，辨認底數限制。','inquiry'],
    ['曲線會穿過橫軸嗎？','對照底數大於一和介於零與一的單調性與值域。','reasoning'],
    ['成長曲線在哪一天交會？','用同底數比較解指數方程式與不等式。','reasoning'],
  ],'11A'),
  foundation('log-laws-a','ⅢA·2-2','對數與對數律','N-11A-1',[
    ['要乘幾次才會到？','用逆運算定義一般底的對數，檢查真數與底數。','inquiry'],
    ['把連乘改寫成加法','從指數律推出積、商和冪的對數律，以反例檢查誤用。','reasoning'],
    ['換底之後答案會變嗎？','推導換底公式，從成長倍率反求所需時間。','reasoning'],
  ],'11A'),
  foundation('log-graphs-a','ⅢA·2-3','對數函數及其圖形','F-11A-4',[
    ['交換輸入和輸出','用直線對稱說明指數和對數函數的互逆關係。','inquiry'],
    ['圖形平移，邊界在哪裡？','同步追蹤真數的限制和漸近線。','reasoning'],
    ['訊號何時超過門檻？','結合單調性、定義域與整數取捨求解對數模型。','synthesis'],
  ],'11A'),
  foundation('vector-combinations-a','ⅢA·3-1','向量的運算與線性組合','G-11A-1',[
    ['向量的意義與坐標表示','用有向線段表示向量，由起終點求分量和長度，認識位置向量、零向量與反向量。','inquiry',undefined,'1',{figures:8,practice:3}],
    ['向量的加法與減法','用三角形法與平行四邊形法作和向量，辨認差向量的方向，並以分量計算向量的和與差。','inquiry','vector-addition-geometry','2',{figures:3,practice:2}],
    // Keep existing bookmarks and stored answers for linear combinations on /3.
    ['向量的係數積','觀察實數倍如何改變向量的方向與長度，運用分配律，判斷一個向量的實數倍能到達哪些點。','basic',undefined,'scale',{figures:2,practice:3}],
    ['向量的線性組合','用兩個向量合成指定位移，求出係數，並判斷係數有唯一一組、無限多組或無解。','reasoning','linear-combination-oblique-grid','3'],
  ],'11A'),
  foundation('dot-products-a','ⅢA·3-2','向量的內積與不等式','G-11A-6',[
    ['正射影與內積的意義','從水平分量認識正射影，分辨投影量與投影長，再交換投影方向看內積。','reasoning',undefined,'1',{figures:4,practice:2}],
    ['內積的坐標表示與夾角','比較差向量長度的兩種算法，求內積、夾角，判斷兩向量是否垂直。','reasoning',undefined,'2',{figures:1,practice:2}],
    ['正射影向量與垂直分解','在斜線上找垂足，用內積把一個向量分成平行分量與垂直分量。','inquiry',undefined,'projection',{figures:1,practice:2}],
    // Existing bookmarks for the Cauchy inequality stay on /3.
    ['柯西不等式與等號條件','從投影長推導內積的界限，分清同向、反向與零向量的情形。','inquiry','cauchy-schwarz-geometric-proof','3',{figures:1,practice:2}],
    ['柯西不等式的應用','求線性式的最大值和最小值，用符合條件的坐標驗證能否取到界限。','reasoning',undefined,'5',{figures:1,practice:2}],
  ],'11A'),
  foundation('determinants-a','ⅢA·3-3','面積與二階行列式','G-11A-6',[
    ['交換兩條邊，誰變號？','以有向面積解釋二階行列式與共線條件。','inquiry'],
    ['測量圖上的三角地','選用向量、內積和行列式驗證長度、角度與面積。','synthesis'],
  ],'11A'),
  foundation('sectors-b','ⅢB·1-1','弧度量與扇形','F-11B-1',[
    ['兩扇門打開得一樣大嗎？','用門把走過的弧長和門把到門軸的距離比較轉角。','inquiry', 'radian-unroller'],
    ['轉盤上的刻度','從一圈換算常見角度、弧度及所占比例。','basic'],
    ['一支雨刷能刷到哪裡？','求扇形與扇環面積，分清半徑與刷片長度。','reasoning'],
  ],'11B'),
  foundation('periodic-models-b','ⅢB·1-2','週期現象與正弦波','F-11B-1',[
    ['摩天輪座艙離地多高？','將等速旋轉的高度記在時間軸上。','inquiry', 'unit-circle-sine-cosine-wave'],
    ['潮水多久漲回來？','從極值和相鄰波峰讀出中線、振幅與週期。','inquiry'],
    ['哪一刻開始計時？','比較不同起點的波形，檢查模型的時間單位與合理範圍。','synthesis'],
  ],'11B'),
  foundation('growth-models-b','ⅢB·2-1','按比例成長與指數模型','F-11B-2',[
    ['固定多一點，還是固定多一成？','由數據表判斷等量與等比變化。','inquiry'],
    ['每次剩下一半','由折舊和半衰情境建立遞減模型。','reasoning'],
    ['何時需要換設備？','按使用週期推算首次低於門檻的整數時點。','reasoning'],
  ],'11B'),
  foundation('log-scales-b','ⅢB·2-2','對數尺度與生活應用','F-11B-2',[
    ['把很大的倍率放進一把尺','比較一般刻度與對數刻度，辨認等距的意義。','inquiry'],
    ['兩個聲源相差幾倍？','在分貝差與聲強比間換算並檢查量綱。','reasoning'],
    ['圖表裡的增幅真的一樣嗎？','還原尺度後比較成長資料，解釋零值的限制。','synthesis'],
  ],'11B'),
  foundation('resultant-vectors-b','ⅢB·3-1','平面向量與力的合成','G-11B-4',[
    ['走完兩段路，離原點多遠？','用箭頭和坐標區分路程與位移。','inquiry','vector-addition-geometry'],
    ['兩人拉同一輛車','改變夾角，從平行四邊形比較合力大小與方向。','reasoning'],
    ['再加哪一個力才能平衡？','分解水平與鉛直分量，驗證合向量為零。','reasoning'],
  ],'11B'),
  foundation('golden-ratio-b','ⅢB·3-2','黃金比例與設計應用','N-11B-1',[
    ['裁掉一個正方形之後','用相似形建立黃金比例方程式，排除負根。','inquiry'],
    ['海報留白怎麼量？','用比例檢查版面尺寸，區分數學條件與審美選擇。','synthesis'],
  ],'11B'),
  foundation('space-coordinates-a','ⅣA·1-1','空間概念與坐標表示','G-11A-7',[
    ['從地面走到空中','用三個坐標定位，計算空間距離與中點。','inquiry'],
    ['看似相交的兩條線','辨認平行、相交與歪斜，檢查投影的限制。','reasoning'],
    ['書本張開了多少？','在垂直於稜的截面上量二面角，理解三垂線定理。','reasoning'],
  ],'11A'),
  foundation('space-products-a','ⅣA·1-2','空間向量的內積','G-11A-7',[
    ['把內積帶到空間','從空間坐標計算內積與兩向量夾角。','inquiry'],
    ['投影落在線上哪一點？','由垂直條件求投影向量和點到直線距離。','reasoning'],
  ],'11A'),
  foundation('cross-products-a','ⅣA·1-3','外積、體積與三階行列式','G-11A-8',[
    ['找出垂直於兩邊的箭頭','由外積判斷方向，求平行四邊形與三角形面積。','inquiry'],
    ['斜盒子裝得比較多嗎？','用純量三重積求體積，判斷共平面與四面體體積。','synthesis'],
  ],'11A'),
  foundation('planes-a','ⅣA·2-1','平面方程式','G-11A-9',[
    ['一個點和垂直方向','用法向量建立平面，判斷兩平面的關係。','inquiry'],
    ['離斜面最近的點','由正射影推出點到平面及平行平面間的距離。','reasoning'],
  ],'11A'),
  foundation('space-lines-a','ⅣA·2-2','空間直線方程式','G-11A-9',[
    ['沿著方向走幾步？','在參數式、比例式與兩平面交線之間轉換。','inquiry'],
    ['直線會穿過平面嗎？','由代入結果判斷線面關係，辨認線面角。','reasoning'],
    ['兩條歪斜線的最短距離','驗證公垂線，以外積方向求歪斜線距離。','synthesis'],
  ],'11A'),
  foundation('conditional-a','ⅣA·3-1','條件機率與獨立事件','D-11A-1',[
    ['已知一件事，分母怎麼換？','由限制後的樣本空間推導乘法公式。','inquiry'],
    ['互斥就會獨立嗎？','檢查獨立條件，區分放回與不放回。','reasoning'],
  ],'11A'),
  foundation('bayes-a','ⅣA·3-2','貝氏定理','D-11A-1',[
    ['沿著樹枝加回來','把互斥且完整的來源分組，使用全機率公式。','inquiry'],
    ['從標記反推來源','以貝氏定理反推條件機率並檢查原始比例的影響。','synthesis'],
  ],'11A'),
  foundation('elimination-a','ⅣA·4-1','高斯消去法與線性方程組','A-11A-2',[
    ['消去一個未知數','用增廣矩陣和列運算解三元一次聯立方程組。','inquiry'],
    ['最後一列全是零？','由階梯形矩陣判斷唯一解、無解與無限多解。','reasoning'],
  ],'11A'),
  foundation('matrix-operations-a','ⅣA·4-2','矩陣的運算','A-11A-3',[
    ['表格裡的位置有意義','辨認矩陣的階數、相等、加減與係數積。','inquiry'],
    ['為什麼要橫列乘直行？','從資料彙總理解矩陣乘法與次序。','reasoning'],
    ['哪個矩陣能還原？','檢查二階反矩陣存在條件並用來解方程組。','reasoning'],
  ],'11A'),
  foundation('linear-maps-a','ⅣA·4-3','平面上的線性變換','G-11A-10',[
    ['方格被推斜了','從基底的像讀取伸縮、推移與面積倍率。','inquiry'],
    ['旋轉和鏡射','從單位向量重建旋轉、鏡射矩陣，辨認方向性。','reasoning'],
    ['圖案如何復原？','比較合成次序，設計反向還原流程並驗算。','synthesis'],
  ],'11A'),
  foundation('globe-b','ⅣB·1-1','經緯度與球面坐標','G-11B-6',[
    ['經度和緯度從哪裡量？','辨認球面位置、緯線半徑和空間坐標。','inquiry','spherical-coordinates-lat-lon'],
    ['沿著緯線走多遠？','區分緯線弧長、經線弧長與大圓最短路徑。','reasoning'],
  ],'11B'),
  foundation('perspective-b','ⅣB·1-2','單點透視與立體展開','G-11B-5',[
    ['走廊盡頭的消失點','由相似形解釋單點透視與遠近比例。','inquiry'],
    ['把盒子攤平','配對相鄰面與相對面，利用展開圖求表面路徑。','reasoning'],
  ],'11B'),
  foundation('conics-b','ⅣB·1-3','圓錐截痕','G-11B-7',[
    ['斜切圓錐會得到圓嗎？','比較圓與橢圓截痕，辨認切面的方向。','inquiry'],
    ['切面平行母線時','由切面方向及所交錐面辨認拋物線、雙曲線與退化情形。','synthesis'],
  ],'11B'),
  foundation('contingency-b','ⅣB·2-1','條件機率與列聯表','D-11B-1',[
    ['同一格，兩種百分比','區分聯合比例與不同條件下的分母。','inquiry'],
    ['兩組人的選擇一樣嗎？','用條件比例檢查獨立，解釋人數和比例的差異。','reasoning'],
    ['已知遲到，可能搭哪班車？','以自然人數反推來源，說明各組大小的影響。','reasoning'],
  ],'11B'),
  foundation('transition-b','ⅣB·2-2','矩陣與轉移矩陣','A-11B-2',[
    ['從兩張表算出總用量','用矩陣整理資料，依單位選擇加法或乘法。','inquiry'],
    ['下週會在哪一站？','建立轉移矩陣，用欄和檢查數量守恆。','reasoning'],
    ['共享單車長期怎麼分配？','連續更新分布，驗證穩定狀態與模型假設。','synthesis'],
  ],'11B'),
  foundation('sequence-limits-ma','甲上·1-1','數列的極限','N-12甲-1',[
    ['一次走進範圍就夠了嗎？','分辨偶爾接近與整段尾項都接近，找出符合指定誤差的起始項。','inquiry'],
    ['哪兩列數能一起算？','檢驗和、差、積、商的極限能否拆開算。','inquiry'],
    ['來回跳也能收斂嗎？','由上下界證明交錯數列的收斂性。','reasoning'],
  ],'12甲'),
  foundation('series-growth-ma','甲上·1-2','從有限和到無窮','N-12甲-2',[
    ['利息一直拆分，會無限增長嗎？','從複利的次數認識自然常數 e，分辨近似與極限。','inquiry'],
    ['每次只拿剩下的一半，最後能拿完嗎？','由有限部分和推導無窮等比級數的和及其成立條件。','reasoning'],
    ['循環小數的最後一位在哪？','將循環段寫成無窮等比級數，還原分數。','reasoning'],
  ],'12甲'),
  foundation('function-operations-ma','甲上·1-3','把函數當成可操作的對象','F-12甲-1',[
    ['同一個輸入，能有兩個輸出嗎？','說明函數、定義域與值域。','inquiry'],
    ['交換輸入和輸出還是函數嗎？','解釋一對一與限制定義域，區分反函數與倒數，能由式子求反函數。','reasoning'],
    ['左右對稱就一定像碗嗎？','辨認函數的對稱性，從弦的位置說明凹凸。','reasoning'],
  ],'12甲'),
  foundation('function-limits-ma','甲上·1-4','函數的極限與連續','F-12甲-2',[
    ['挪走中間那一點，附近變了嗎？','分清左極限、右極限與函數值。','inquiry'],
    ['明明不能代入，為什麼能約分？','用因式分解與極限運算處理去心鄰域中的商。','reasoning'],
    ['不知道中間的圖，能知道極限嗎？','先由夾擠得到極限，再檢查點值是否與極限相同。','reasoning'],
    ['不知道根在哪，能先圈住它嗎？','先查閉區間連續，再用介值定理與異號夾根。','synthesis'],
  ],'12甲'),
  foundation('derivative-meaning-ma','甲上·2-1','從平均變化到導函數','F-12甲-3',[
    ['縮短測速區間，最後能縮成零秒嗎？','分清平均與瞬間速度，由差商極限求出切線。','inquiry'],
    ['圖沒斷，切線就一定存在嗎？','比較尖角兩側的差商，區分連續與可微。','reasoning'],
    ['把每一點的斜率收集起來','由切線斜率畫出導函數，分辨在一點與整個函數的導數。','reasoning'],
  ],'12甲'),
  foundation('derivative-rules-ma','甲上·2-2','微分法則','F-12甲-4',[
    ['次方為什麼會跑到前面？','由定義導出冪次法則，計算多項式與簡單根式的導數。','inquiry'],
    ['兩邊都變長，面積多多少？','解釋小角除以步長後才趨零。','reasoning'],
    ['兩次改變，倍率怎麼合起來？','用萊布尼茲記號記錄連鎖律，說明少乘內層導數的錯因，不把微分符號當普通分數任意約掉。','reasoning'],
  ],'12甲'),
  foundation('derivative-graphs-ma','甲上·2-3','用導數讀圖','F-12甲-4',[
    ['斜率變成零，必然掉頭嗎？','由導數變號判斷單調與極值，辨認沒有掉頭的駐點。','inquiry'],
    ['正在上升，還能愈來愈平嗎？','用導數與二階導數分別描述升降和凹凸的變化。','reasoning'],
    ['一條切線能代算多遠？','說明一次估計的局部性。','reasoning'],
  ],'12甲'),
  foundation('newton-optimization-ma','甲上·2-4','求根與最佳化','F-12甲-4',[
    ['能沿切線走到真正的根嗎？','用切線產生牛頓法的下一個近似根，檢查初值。','inquiry'],
    ['哪些候選點不能漏看？','區分局部和全域極值。','reasoning'],
    ['剪得愈深，紙盒就愈大嗎？','列出允許的剪裁範圍，依導數與端點證明最佳剪法，能處理改變後的製作限制。','synthesis'],
  ],'12甲'),
  foundation('riemann-sums-ma','甲上·3-1','從分割到定積分','F-12甲-5',[
    ['流量一直變，水表怎麼算？','說明每項都要乘小段寬，列出帶單位的黎曼和。','inquiry'],
    ['左端取樣一定低估嗎？','上下和依每段最大、最小值。','reasoning','riemann-sum-upper-lower'],
    ['長條愈細，兩個估計會合嗎？','由平方和與夾擠說明定積分的極限意義。','reasoning','integral-limit-process'],
  ],'12甲'),
  foundation('fundamental-theorem-ma','甲上·3-2','積分與微分的關係','F-12甲-6',[
    ['回到起點，總共走了多遠？','解釋定積分的有向性、分段相加與反向變號，能由速度求總變化。','inquiry','definite-integral-signed-area'],
    ['已知速度，能知道出發地嗎？','用微分檢查多項式的反導函數。','reasoning'],
    ['水表讀數的斜率是什麼？','對連續函數說明累積函數的導數，接著用兩個反導函數相差常數推出端點相減。','reasoning','fundamental-theorem-calculus-proof'],
  ],'12甲'),
  foundation('area-average-ma','甲上·3-3','面積與平均值','F-12甲-7',[
    ['有多少面積被抵消了？','算幾何面積要在變號或交換處分段，能處理簡單折線和絕對值。','inquiry'],
    ['要把水攤成多高才一樣多？','用總量除以區間長度求連續函數平均值，解釋為何單取兩端平均可能失準。','reasoning'],
    ['用直條和同心薄環量同一個圓','由周長與極限取得圓面積，能以幾何讀出半圓積分，無須先會三角代換。','reasoning'],
  ],'12甲'),
  foundation('solid-slices-ma','甲上·3-4','截面與體積','F-12甲-7',[
    ['把薄片疊回球，哪一層最大？','從截面半徑平方推得球體積，解釋旋轉體每片面積為何含平方，並能處理非圓截面。','inquiry'],
    ['半球水槽，水高一半就是半滿嗎？','自選高度原點，列積分求水量，用導數和單位檢查，區分高度與容量的比例。','synthesis'],
  ],'12甲'),
  foundation('random-variables-ma','甲下·1-1','從結果到分布','D-12甲-1',[
    ['兩枚骰子有 36 個結果，點數和有幾種？','從試驗結果整理分布，檢驗總機率。','inquiry'],
    ['沒有人拿到平均獎金，平均有什麼用？','計算期望淨收益，區分平均與最常發生的結果。','inquiry'],
  ],'12甲'),
  foundation('spread-independence-ma','甲下·1-2','風險與獨立性','D-12甲-1',[
    ['平均相同，哪個遊戲比較穩？','比較同平均值下的風險，解釋變異數與標準差。','inquiry'],
    ['兩人的獎金各自一樣，合起來也一樣嗎？','判斷獨立性。','reasoning'],
  ],'12甲'),
  foundation('binomial-ma','甲下·1-3','固定次數的成功數','D-12甲-2',[
    ['每次只有成功或失敗，就能套二項分布嗎？','先核對固定次數、成功率固定與相互獨立，說清楚隨機變數記什麼。','inquiry'],
    ['兩次成功，可以出現在哪幾格？','從成功位置的組合數推出二項機率與尾端機率。','reasoning'],
    ['試驗次數加倍，成功比例更不穩嗎？','比較成功次數和成功比例的期望與標準差。','reasoning'],
  ],'12甲'),
  foundation('geometric-testing-ma','甲下·1-4','等到第一次成功','D-12甲-2',[
    ['同一串結果，什麼時候可以停？','比較固定次數與首次成功兩種停止規則，辨認機率邊界。','inquiry'],
    ['已經等五次，還要再等多久？','由首次試驗後的等待時間求幾何分布的期望與變異數。','reasoning'],
    ['這台機器的成功率值得懷疑嗎？','能按事前規則選二項或幾何模型。','synthesis'],
  ],'12甲'),
  foundation('complex-arithmetic-ma','甲下·2-1','虛數單位與複數運算','A-12甲-1',[
    ['x² + 1 = 0 的解可以放在哪裡？','能在複數範圍解簡單二次方程，並用實部、虛部判斷相等。','inquiry'],
    ['哪個數能把虛部消掉？','用共軛與模長解釋複數的乘除。','reasoning'],
  ],'12甲'),
  foundation('complex-roots-ma','甲下·2-2','方程式的根','A-12甲-1',[
    ['三次圖形只穿過橫軸一次，還有根嗎？','能陳述代數基本定理及其分解結果。','inquiry'],
    ['給一個非實根，能確定另一個嗎？','證明實係數時共軛根成對。','reasoning'],
  ],'12甲'),
  foundation('complex-plane-ma','甲下·2-3','複數的幾何意涵','N-12甲-3',[
    ['兩個複數相減，長度在量什麼？','以複數的差表示距離，判斷軌跡與三角不等式。','inquiry'],
    ['同一個點怎麼會有許多角度？','會在代數式與極式間轉換。','reasoning'],
    ['乘上一個複數，整張圖會怎麼走？','能用和角公式推出模相乘、幅角相加。','reasoning'],
  ],'12甲'),
  foundation('polar-powers-ma','甲下·2-4','乘冪與開根','A-12甲-1',[
    ['同一個轉動做十次，能一步算完嗎？','由極式乘法導出棣美弗定理，區分模的乘冪與幅角的倍數。','inquiry'],
    ['把角除以三，為什麼還漏了兩個根？','畫出全部的複數方根，檢查重複值與零的例外。','reasoning'],
    ['四次轉動後到達負實軸，起初能在哪裡？','找齊四根、檢查重複、配成實係數因式並乘回驗算。','synthesis'],
  ],'12甲'),
  foundation('parabola-ma','甲下·3-1','拋物線','G-12甲-1',[
    ['距離燈塔與直岸一樣遠的點在哪？','從等距建立軌跡，能由坐標證明正向與反向，區分點到線與點到點的距離。','inquiry'],
    ['改變焦點位置，開口怎麼變？','由焦點與準線推導標準式，辨認開口方向。','reasoning'],
    ['只知道頂點和焦點，圖能搬到哪？','由標準式讀焦點、準線、對稱軸，也能從條件建式並代點檢查。','reasoning'],
  ],'12甲'),
  foundation('ellipse-ma','甲下·3-2','橢圓','G-12甲-1',[
    ['兩枚圖釘和一條線，什麼長度才能畫成一圈？','由距離和判斷軌跡是橢圓、線段或空集合。','inquiry'],
    ['短軸長度藏在哪個三角形？','推導橢圓的標準式，判讀長軸、中心與焦點。','reasoning'],
    ['讓圓沿兩軸伸縮，會走遍橢圓嗎？','能從單位圓證明參數式不漏點，並區分參數角與點的方向角。','reasoning'],
  ],'12甲'),
  foundation('hyperbola-ma','甲下·3-3','雙曲線','G-12甲-1',[
    ['兩站接到訊號的時間差能決定左右嗎？','由距離差定位，辨識雙曲線分支與退化情況。','inquiry'],
    ['漸近線會不會和曲線相交？','由雙曲線的標準式求焦點、頂點與漸近線。','reasoning'],
  ],'12甲'),
  foundation('conic-models-ma','甲下·3-4','變換與定位','G-12甲-1',[
    ['轉動橢圓，為什麼式子多了  xy ？','將標準橢圓旋轉，說明方程式中交叉項的由來。','inquiry'],
    ['兩個接收站，為什麼還不能唯一定位？','能保留上下兩解，排除因取絕對值多出的分支，並提出足以唯一定位的附加資訊。','synthesis'],
  ],'12甲'),
  foundation('geometric-sums-mb','乙上·1-1','一直加下去','N-12乙-2',[
    ['第五片和前五片，哪個快填滿整張紙？','從紙片面積展開求和記號，區分單項與部分和。','basic'],
    ['同一個無窮和公式，能套用所有公比嗎？','推導等比部分和並檢查公比與零首項。','reasoning'],
    ['0.999… 和 1 中間能塞進一個數嗎？','把循環小數拆成有限前段和無窮等比級數。','reasoning'],
  ],'12乙'),
  foundation('function-views-mb','乙上·1-2','輸入、輸出與圖形','F-12乙-1',[
    ['同一件包裹可以同時收兩種運費嗎？','由分段費率辨別輸入、輸出、端點與取整。','basic'],
    ['先加一再平方，和先平方再加一差多少？','交換函數運算順序並檢查商的定義域。','reasoning'],
    ['怎樣只畫半張圖？','用鏡射、半轉與弦辨認奇偶性和凹凸。','reasoning'],
  ],'12乙'),
  foundation('local-limits-mb','乙上·1-3','靠近一個點','F-12乙-2',[
    ['把那一點搬高，兩邊的路會跟著變嗎？','分清左右極限、函數值與連續。','inquiry'],
    ['(x² − 4) ÷ (x − 2) 在 2 附近怎麼算？','利用因式分解求極限並保留原式限制。','reasoning'],
  ],'12乙'),
  foundation('limit-reasons-mb','乙上·1-4','用已知的量作保證','F-12乙-2',[
    ['中間的線被遮住，還能知道它往哪裡去嗎？','用兩個趨近同值的界線夾出未知極限。','inquiry'],
    ['一段時間內從虧損變成獲利，中途一定打平嗎？','用介值定理說明存在性，檢查連續條件。','synthesis'],
  ],'12乙'),
  foundation('secants-mb','乙上·2-1','從兩點走向一點','F-12乙-3',[
    ['窗口縮到零，平均變化率還能算嗎？','從割線兩側的斜率推到一點的導數。','basic'],
    ['切線能穿過曲線嗎？','用切點和導數列切線，辨認穿越和另一次相交。','reasoning'],
    ['連成一筆的圖，每處都有斜率嗎？','以左右差商辨別尖點，從逐點斜率建立導函數。','reasoning'],
  ],'12乙'),
  foundation('polynomial-rates-mb','乙上·2-2','把斜率寫成函數','F-12乙-3',[
    ['x³ 的 3 從哪裡來？','用差商留下的一次增量項解釋冪次公式。','inquiry'],
    ['改了固定費，斜率會跟著改嗎？','由差商推得常數倍與和差的微分。','reasoning'],
  ],'12乙'),
  foundation('curve-signs-mb','乙上·2-3','讀懂一階與二階','F-12乙-4',[
    ['導數等於零就該折返嗎？','按一階導數的正負判斷單調與極值。','inquiry'],
    ['都在漲，哪條漲得越來越慢？','分辨正在上升與升得更快，讀兩階導數。','reasoning'],
    ['只剩兩張符號表，能拼回哪一段圖？','用兩階正負表找極值與反曲，辨別必要條件。','reasoning'],
  ],'12乙'),
  foundation('marginal-cost-mb','乙上·2-4','從邊際成本決定產量','F-12乙-4',[
    ['多印一本，該看哪個數？','分辨多印一本的實際追加款和邊際成本，說明兩者的單位。','reasoning'],
    ['還有訂單，繼續印一定賺更多嗎？','從收入與成本的距離解讀邊際利潤。','reasoning'],
    ['機器提早停，原本的最佳產量還能用嗎？','檢查端點與相鄰整數，決定受限產量。','synthesis'],
  ],'12乙'),
  foundation('reverse-rates-mb','乙上·3-1','把變化率倒回去','F-12乙-5',[
    ['只知道每刻增加多快，能畫出唯一的原圖嗎？','用微分驗算反導函數，靠起始值確定常數。','inquiry'],
    ['水槽有進有出，最後多了多少水？','依正負流率計算總變化，區分存量與流量。','reasoning'],
  ],'12乙'),
  foundation('net-change-mb','乙上·3-2','用兩端讀出中間','F-12乙-5',[
    ['算整段的量，為什麼只代兩個端點？','從窄帶的平均高度理解基本定理，利用端點差算定積分。','inquiry'],
    ['積分是零，陰影面積也是零嗎？','在零點分段處理定積分與幾何面積。','reasoning'],
  ],'12乙'),
  foundation('total-average-mb','乙上·3-3','還原總量與平均','F-12乙-6',[
    ['只留下邊際成本圖，多印一本的錢找得回來嗎？','從邊際曲線還原追加款與總成本。','reasoning'],
    ['哪條水平線可以把起伏的圖換平？','用等面積矩形求連續函數平均值。','reasoning'],
    ['兩條曲線之間的帶狀區，代表多少錢？','累積逐量價差，在交點分段算兩圖間面積。','reasoning'],
  ],'12乙'),
  foundation('market-surplus-mb','乙上·3-4','市場均衡與剩餘','F-12乙-6',[
    ['同一個價格，買方和賣方想交易幾單位？','從供需讀出均衡價格、數量和交易額。','inquiry'],
    ['買賣雙方看到的是同一塊好處嗎？','從市場圖分開計算買方與賣方剩餘。','synthesis'],
  ],'12乙'),
  foundation('outcome-values-mb','乙下·1-1','從試驗到分布','D-12乙-1',[
    ['兩枚公平硬幣有四種結果，為何只有三根柱？','將等可能的試驗結果依數值分組，寫出分布。','basic'],
    ['從來抽不到 5 元，平均卻是 5 元？','以機率加權求期望值並解釋長期平均。','reasoning'],
    ['平均一樣，哪一箱的結果較分散？','以加權平方離差比較風險，還原標準差的單位。','reasoning'],
  ],'12乙'),
  foundation('repeat-trials-mb','乙下·1-2','能不能一直照這樣抽','D-12乙-1',[
    ['骰子有六面，能做只有兩種結果的試驗嗎？','先定成功事件，再把多種結果重編成伯努力試驗。','basic'],
    ['知道第一抽，第二抽還一樣嗎？','用聯合機率檢查獨立，分辨放回與不放回。','reasoning'],
  ],'12乙'),
  foundation('success-counts-mb','乙下·1-3','數成功幾次','D-12乙-2',[
    ['四次剛好成功兩次，為何一條路不夠？','從成功卡的排法推導二項分布，檢查模型條件。','inquiry'],
    ['增加次數和提高成功率，分布怎麼變？','由每次的記分推得成功總數期望，解釋分布位置與分散。','reasoning'],
  ],'12乙'),
  foundation('claim-check-mb','乙下·1-4','用機率檢查說法','D-12乙-2',[
    ['懷疑對方猜得太準，要看哪幾根柱？','先指定懷疑方向，再合計含觀察值的尾端。','inquiry'],
    ['八次猜中七次，夠不夠讓人起疑？','以二項模型和事前門檻檢查命中率說法，限制推論。','synthesis'],
  ],'12乙'),
  foundation('complex-points-mb','乙下·2-1','實軸外的解','N-12乙-1',[
    ['哪個數平方會得到 −1？','認識虛數單位、實部與虛部，辨認純虛數。','basic'],
    ['式子裡哪個數控制上下移動？','把複數放上平面，由鏡射求共軛，由距離求絕對值。','reasoning'],
    ['兩點之差的長度說了什麼？','用位移解釋複數加減和兩點距離。','reasoning'],
  ],'12乙'),
  foundation('conjugate-tools-mb','乙下·2-2','乘法、共軛與除法','N-12乙-1',[
    ['四格乘法裡，哪一格會翻號？','按分配律展開複數乘法，利用共軛消去虛部。','inquiry'],
    ['分母有 i，怎樣把商寫回兩個數？','以分母共軛化簡複數商，乘回驗算。','reasoning'],
  ],'12乙'),
  foundation('unseen-roots-mb','乙下·2-3','實圖沒顯示的根','A-12乙-2',[
    ['拋物線沒碰到橫軸，解去哪裡了？','配方解出非實根，對照實函數圖和複數平面。','inquiry'],
    ['找到一個虛根，另一個能直接填嗎？','由實係數條件說明非實根共軛成對。','reasoning'],
    ['兩條三次曲線都只有一個實截點，根的帳一樣嗎？','由已知實根降次解三次式，分辨重根與非實根。','synthesis'],
  ],'12乙'),
  foundation('constraints-mb','乙下·3-1','把文字變成可行域','A-12乙-1',[
    ['兩種工作共用一台機器，哪些排程做得到？','按資源寫出限制式，檢查變數單位和可分割性。','inquiry'],
    ['每一條要求都能辦到，合起來一定可以嗎？','逐條疊合半平面，將候選交點代回全部限制。','reasoning'],
  ],'12乙'),
  foundation('level-lines-mb','乙下·3-2','把同值的方案連成線','A-12乙-1',[
    ['同樣賺 6 的方案在哪裡？','由目標函數建立平行直線系並找出增加方向。','inquiry'],
    ['找最省的配方，為什麼可以先比頂點？','以平移和頂點法求最小值，辨認整段最優。','reasoning'],
  ],'12乙'),
  foundation('optimal-plans-mb','乙下·3-3','方案會不會改變','A-12乙-1',[
    ['每小時賺多少，兩份排程才會並列最佳？','以資源上限證明最佳值，找齊整段解，並提出同分卻落敗的反例。','reasoning'],
    ['圖沒有封口，就一定找不到最省的方案嗎？','分清無界可行域、無最大值和無可行解。','reasoning'],
    ['改成整批交貨，原本的建議還能用嗎？','從連續模型給出上界，以整數檢查證明最佳方案。','synthesis'],
  ],'12乙'),
];

export function getBookChapter(slug: string): BookChapterMeta | undefined {
  return BOOK_CHAPTERS.find((c) => c.slug === slug);
}

export function getBookLesson(slug: string, lessonId: string): BookLessonMeta | undefined {
  const id=(slug==='vector-combinations-a'||slug==='dot-products-a')&&lessonId==='4'?'3':lessonId;
  return getBookChapter(slug)?.lessons?.find((l) => l.id === id);
}

export function getLiveChaptersForSubUnit(grade: GradeId, unit: string, subUnit: string): BookChapterMeta[] {
  return BOOK_CHAPTERS.filter(
    (c) => c.status === 'live' && c.grade === grade && c.unit === unit && c.subUnit === subUnit
  );
}
