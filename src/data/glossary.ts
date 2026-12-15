export interface GlossaryEntry {
  id: string;
  term: string;
  en: string;
  definition: string;
  formula?: string;
  tex?: string;
  note?: string;
}

/**
 * 全站共用高中數學名詞小辭典（Mathigon 懸停解釋引擎資料源）
 * 隨著各單元互動課本擴充，持續累積全高中三年數學名詞。
 */
export const GLOSSARY: Record<string, GlossaryEntry> = {
  半平面: {
    id: '半平面', term: '半平面', en: 'Half-plane',
    definition: '一條直線將平面分成兩側。選取其中一側，可依題意包含或排除邊界。',
    note: '在線外選測試點。含等號畫實線，嚴格不等號畫虛線。',
  },
  可行域: {
    id: '可行域', term: '可行域', en: 'Feasible region',
    definition: '所有同時滿足每條限制的解組成的集合。要檢查每個條件，也要看邊界是否包含。',
  },
  目標函數: {
    id: '目標函數', term: '目標函數', en: 'Objective function',
    definition: '用來比較可行方案的量，例如希望最大的利潤，或希望最小的成本。',
    tex: 'Z=ax+by',
    note: '固定總分時得到一條等值線。改變分數，直線保持平行。這裡兩個係數不能同時是零。',
  },
  格子點: {
    id: '格子點', term: '格子點', en: 'Lattice point',
    definition: '平面上橫座標、縱座標都是整數的點。數量代表整盒或整件時，還要檢查非負條件。',
  },
  圓的標準式: {
    id: '圓的標準式', term: '圓的標準式', en: 'Standard form',
    definition: '以圓心 (h, k) 和正半徑 r 表示圓周上所有點的方程式。',
    tex: '(x-h)^2+(y-k)^2=r^2',
  },
  圓的判別式: {
    id: '圓的判別式', term: '圓的判別式', en: 'Circle discriminant',
    definition: '將兩個平方項的係數化為 1，一次項係數為 D、E，常數為 F。配方後右邊等於下式的四分之一。',
    tex: 'D^2+E^2-4F',
    note: '正值對應一個圓，零對應單點，負值沒有實數點。',
  },
  直徑式: {
    id: '直徑式', term: '直徑式', en: 'Diameter form',
    definition: '直接用相異的直徑兩端 (a, b) 與 (c, d) 表示圓。兩端也都滿足方程式。',
    tex: '(x-a)(x-c)+(y-b)(y-d)=0',
  },
  中垂線: {
    id: '中垂線', term: '中垂線', en: 'Perpendicular bisector',
    definition: '通過線段中點並與線段垂直的直線。它恰好是到兩端點距離相等的所有點。',
  },
  弦: {
    id: '弦', term: '弦', en: 'Chord',
    definition: '連接圓周上兩個相異點的線段。通過圓心的弦就是直徑。',
  },
  切線: {
    id: '切線', term: '切線', en: 'Tangent line',
    definition: '和正半徑的圓恰有一個交點的直線。這一點是切點，連到切點的半徑垂直於切線。',
  },
  切線段: {
    id: '切線段', term: '切線段', en: 'Tangent segment',
    definition: '從圓外一點沿切線連到切點的線段。同一個圓外點向同一圓引出的兩條切線段等長。',
  },
  斜率: {
    id: '斜率',
    term: '斜率',
    en: 'Slope',
    definition: '描述直線傾斜程度的數值，代表沿直線「每向右移動 1 單位時，高度上升或下降的量」。',
    formula: 'm = (y₂ − y₁)/(x₂ − x₁)（x₁ ≠ x₂）',
    tex: 'm = \\dfrac{y_2 - y_1}{x_2 - x_1}\\quad (x_1 \\neq x_2)',
    note: '鉛直線因水平位移為 0，斜率無意義（不是 0！）。',
  },
  水平位移: {
    id: '水平位移',
    term: '水平位移',
    en: 'Run (Δx)',
    definition: '從一點移動到另一點時，x 座標的變化量 x₂ − x₁。向右為正、向左為負。',
  },
  鉛直位移: {
    id: '鉛直位移',
    term: '鉛直位移',
    en: 'Rise (Δy)',
    definition: '從一點移動到另一點時，y 座標的變化量 y₂ − y₁。向上為正、向下為負。',
  },
  相似三角形: {
    id: '相似三角形',
    term: '相似三角形',
    en: 'Similar Triangles',
    definition: '對應角皆相等的三角形；它們的對應邊長度成固定比例。',
    note: '正因同一直線上任意兩點圍出的階梯三角形皆相似，直線的斜率處處恆等。',
  },
  共線: {
    id: '共線',
    term: '共線',
    en: 'Collinear Points',
    definition: '三個或以上的點正好落在同一條直線上。任意取兩段連線計算，斜率必完全相等（或皆為鉛直線）。',
    formula: '(y₂ − y₁)/(x₂ − x₁) = (y₃ − y₂)/(x₃ − x₂)',
    tex: '\\dfrac{y_2 - y_1}{x_2 - x_1} = \\dfrac{y_3 - y_2}{x_3 - x_2}',
    note: '只要兩段斜率相等且共用同一點 B，方向完全一致，A、B、C 三點必共線！',
  },
  傾斜角: {
    id: '傾斜角',
    term: '傾斜角',
    en: 'Angle of Inclination',
    definition: '直線與正向 x 軸之間所夾的逆時針角度 θ，範圍規定在 0° ≤ θ < 180°。',
    formula: '0° ≤ θ < 180°（θ = 90° 時斜率不存在）',
    note: '銳角對應正斜率、鈍角對應負斜率；越接近 90° 鉛直線，斜率絕對值越衝向無限大。',
  },
  水平線: {
    id: '水平線',
    term: '水平線',
    en: 'Horizontal Line',
    definition: '平行於 x 軸（或與 x 軸重合）的直線，線上所有點的 y 座標完全相同。',
    formula: 'y = k（斜率 m = 0）',
    tex: 'y = k\\quad (m = 0)',
  },
  鉛直線: {
    id: '鉛直線',
    term: '鉛直線',
    en: 'Vertical Line',
    definition: '平行於 y 軸（或與 y 軸重合）的直線，線上所有點的 x 座標完全相同。',
    formula: 'x = c（斜率不存在）',
    tex: 'x = c\\quad (\\text{斜率不存在})',
    note: '計算斜率時分母 Δx = 0，因此沒有斜率，也無法寫成點斜式或斜截式。',
  },
  平行: {
    id: '平行',
    term: '平行',
    en: 'Parallel Lines',
    definition: '在同一平面上永不相交的兩條相異直線；它們具有完全相同的傾斜方向。',
    formula: 'L₁ ∥ L₂ ⟺ m₁ = m₂（或兩者皆為鉛直線）',
  },
  垂直: {
    id: '垂直',
    term: '垂直',
    en: 'Perpendicular Lines',
    definition: '兩條直線相交成 90° 直角。',
    formula: 'm₁ · m₂ = −1（兩線皆非水平或鉛直線時）',
    note: '若一條為水平線、另一條為鉛直線，兩者亦互相垂直。',
  },
  倒數: {
    id: '倒數',
    term: '負倒數',
    en: 'Negative Reciprocal',
    definition: '把一個非零數取倒數（分子分母互換）再變正負號；原數與其負倒數相乘必為 −1。',
    formula: 'm 與 −1/m',
  },
  點斜式: {
    id: '點斜式',
    term: '點斜式',
    en: 'Point-Slope Form',
    definition: '已知直線通過定點 (x₀, y₀) 且斜率為 m 時，直接由斜率定義移項寫出的直線方程式。',
    formula: 'y − y₀ = m(x − x₀)',
  },
  斜截式: {
    id: '斜截式',
    term: '斜截式',
    en: 'Slope-Intercept Form',
    definition: '以斜率 m 與 y 軸截距 b 唯一決定一條非鉛直直線的方程式。',
    formula: 'y = mx + b',
    note: 'm 控制直線旋轉傾斜度，b 控制直線上下平移。',
  },
  截距: {
    id: '截距',
    term: '截距',
    en: 'Intercept',
    definition: '直線與座標軸交點的「座標數值」：交 x 軸於 (a, 0) 稱 x 截距為 a；交 y 軸於 (0, b) 稱 y 截距為 b。',
    note: '注意！截距是「有正負號的實數」，不是永遠為正的距離！',
  },
  截距式: {
    id: '截距式',
    term: '截距式',
    en: 'Intercept Form',
    definition: '已知非零的 x 截距 a 與 y 截距 b 時，最具對稱美感的直線方程式。',
    formula: 'x/a + y/b = 1（a ≠ 0 且 b ≠ 0）',
    note: '過原點或平行座標軸的直線無法寫成截距式。',
  },
  一般式: {
    id: '一般式',
    term: '一般式',
    en: 'General Form',
    definition: '唯一能涵蓋平面上「所有直線（包含鉛直線）」的標準線性方程式。',
    formula: 'ax + by + c = 0（a, b 不全為 0）',
  },
  法向量: {
    id: '法向量',
    term: '法向量',
    en: 'Normal Vector',
    definition: '垂直於直線 L 的非零向量。對於一般式 ax + by + c = 0，向量 (a, b) 天生垂直於這條直線。',
    formula: 'n = (a, b) ⊥ L',
  },
  垂足: {
    id: '垂足',
    term: '垂足（投影點）',
    en: 'Foot of Perpendicular',
    definition: '從線外一點 P 向直線 L 作垂線時，垂線與直線 L 的交點 H；也是直線上距離 P 最近的唯一點。',
  },
  對稱點: {
    id: '對稱點',
    term: '對稱點',
    en: 'Reflection Point',
    definition: '將點 P 沿直線 L 像照鏡子一樣翻摺過去所得的點 P′，滿足 PP′ ⊥ L 且垂足 H 為 PP′ 中點。',
    formula: 'P′ = 2H − P',
  },
};
