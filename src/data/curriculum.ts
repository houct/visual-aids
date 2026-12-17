import type { GradeId } from '../types/aid';

export interface SubUnitDef {
  name: string;
  curriculumCode: string;
}

export interface UnitDef {
  name: string;
  subUnits: SubUnitDef[];
}

/**
 * 台灣 108 課綱普通型高中數學完整「年級 → 單元 → 子單元」標準骨架
 * 尚無教具的單元／子單元亦會於分館目錄中優雅標示「籌備中」。
 */
export const CURRICULUM: Record<GradeId, UnitDef[]> = {
  '10': [
    {
      name: '數與式',
      subUnits: [
        { name: '數與數線', curriculumCode: 'N-10-1' },
        { name: '絕對值與分點公式', curriculumCode: 'N-10-2' },
        { name: '式的運算與根式', curriculumCode: 'A-10-1' },
        { name: '算幾不等式', curriculumCode: 'N-10-3' },
      ],
    },
    {
      name: '指數與常用對數',
      subUnits: [
        { name: '指數與科學記號', curriculumCode: 'N-10-3' },
        { name: '常用對數與生活應用', curriculumCode: 'N-10-4' },
      ],
    },
    {
      name: '直線與圓',
      subUnits: [
        { name: '直線方程式與斜率', curriculumCode: 'G-10-2' },
        { name: '二元一次不等式與線性規劃', curriculumCode: 'G-10-2' },
        { name: '圓方程式', curriculumCode: 'G-10-3' },
        { name: '圓與直線的關係', curriculumCode: 'G-10-4' },
      ],
    },
    {
      name: '多項式',
      subUnits: [
        { name: '多項式的運算與除法', curriculumCode: 'A-10-2' },
        { name: '一次與二次函數圖形', curriculumCode: 'F-10-1' },
        { name: '三次多項式函數圖形', curriculumCode: 'F-10-2' },
        { name: '多項式不等式', curriculumCode: 'F-10-3' },
      ],
    },
    {
      name: '數列與級數',
      subUnits: [
        { name: '數列與等差等比', curriculumCode: 'N-10-6' },
        { name: '遞迴關係與數學歸納法', curriculumCode: 'N-10-6' },
        { name: '常用級數求和公式', curriculumCode: 'N-10-6' },
      ],
    },
    {
      name: '數據分析',
      subUnits: [
        { name: '一維數據分析', curriculumCode: 'D-10-2' },
        { name: '二維數據分析', curriculumCode: 'D-10-3' },
      ],
    },
    {
      name: '排列組合與機率',
      subUnits: [
        { name: '集合與基本計數原理', curriculumCode: 'D-10-1' },
        { name: '排列', curriculumCode: 'D-10-3' },
        { name: '組合', curriculumCode: 'D-10-3' },
        { name: '古典機率與期望值', curriculumCode: 'D-10-4' },
      ],
    },
    {
      name: '三角比',
      subUnits: [
        { name: '銳角三角比', curriculumCode: 'G-10-7' },
        { name: '廣義角與三角比', curriculumCode: 'G-10-6' },
        { name: '正弦與餘弦定理', curriculumCode: 'G-10-7' },
      ],
    },
  ],
  '11A': [
    {
      name: '三角函數',
      subUnits: [
        { name: '弧度量', curriculumCode: 'F-11A-1' },
        { name: '三角函數的圖形', curriculumCode: 'F-11A-1' },
        { name: '和角與倍角公式', curriculumCode: 'F-11A-2' },
        { name: '正餘弦函數的疊合', curriculumCode: 'F-11A-3' },
      ],
    },
    {
      name: '指數與對數函數',
      subUnits: [
        { name: '指數函數及其圖形', curriculumCode: 'F-11A-4' },
        { name: '對數與對數律', curriculumCode: 'N-11A-1' },
        { name: '對數函數及其圖形', curriculumCode: 'F-11A-4' },
      ],
    },
    {
      name: '平面向量',
      subUnits: [
        { name: '向量的運算與線性組合', curriculumCode: 'G-11A-1' },
        { name: '向量的內積與不等式', curriculumCode: 'G-11A-6' },
        { name: '面積與二階行列式', curriculumCode: 'G-11A-6' },
      ],
    },
    {
      name: '空間向量',
      subUnits: [
        { name: '空間概念與坐標表示', curriculumCode: 'G-11A-7' },
        { name: '空間向量的內積', curriculumCode: 'G-11A-7' },
        { name: '外積、體積與三階行列式', curriculumCode: 'G-11A-8' },
      ],
    },
    {
      name: '空間中的平面與直線',
      subUnits: [
        { name: '平面方程式', curriculumCode: 'G-11A-9' },
        { name: '空間直線方程式', curriculumCode: 'G-11A-9' },
      ],
    },
    {
      name: '條件機率與貝氏定理',
      subUnits: [
        { name: '條件機率與獨立事件', curriculumCode: 'D-11A-1' },
        { name: '貝氏定理', curriculumCode: 'D-11A-1' },
      ],
    },
    {
      name: '矩陣',
      subUnits: [
        { name: '高斯消去法與線性方程組', curriculumCode: 'A-11A-2' },
        { name: '矩陣的運算', curriculumCode: 'A-11A-3' },
        { name: '平面上的線性變換', curriculumCode: 'G-11A-10' },
      ],
    },
  ],
  '11B': [
    {
      name: '空間概念與球面坐標',
      subUnits: [
        { name: '經緯度與球面坐標', curriculumCode: 'G-11B-6' },
        { name: '單點透視與立體展開', curriculumCode: 'G-11B-5' },
        { name: '圓錐截痕', curriculumCode: 'G-11B-7' },
      ],
    },
    {
      name: '三角函數',
      subUnits: [
        { name: '弧度量與扇形', curriculumCode: 'F-11B-1' },
        { name: '週期現象與正弦波', curriculumCode: 'F-11B-1' },
      ],
    },
    {
      name: '指數與對數函數',
      subUnits: [
        { name: '按比例成長與指數模型', curriculumCode: 'F-11B-2' },
        { name: '對數尺度與生活應用', curriculumCode: 'F-11B-2' },
      ],
    },
    {
      name: '平面向量與比例',
      subUnits: [
        { name: '平面向量與力的合成', curriculumCode: 'G-11B-4' },
        { name: '黃金比例與設計應用', curriculumCode: 'N-11B-1' },
      ],
    },
    {
      name: '條件機率與矩陣應用',
      subUnits: [
        { name: '條件機率與列聯表', curriculumCode: 'D-11B-1' },
        { name: '矩陣與轉移矩陣', curriculumCode: 'A-11B-2' },
      ],
    },
  ],
  '12甲': [
    { name: '數列、函數與極限', subUnits: [
      { name: '數列的極限', curriculumCode: 'N-12甲-1' },
      { name: '從有限和到無窮', curriculumCode: 'N-12甲-2' },
      { name: '把函數當成可操作的對象', curriculumCode: 'F-12甲-1' },
      { name: '函數的極限與連續', curriculumCode: 'F-12甲-2' },
    ] },
    { name: '微分與函數圖形', subUnits: [
      { name: '從平均變化到導函數', curriculumCode: 'F-12甲-3' },
      { name: '微分法則', curriculumCode: 'F-12甲-4' },
      { name: '用導數讀圖', curriculumCode: 'F-12甲-4' },
      { name: '求根與最佳化', curriculumCode: 'F-12甲-4' },
    ] },
    { name: '積分與累積量', subUnits: [
      { name: '從分割到定積分', curriculumCode: 'F-12甲-5' },
      { name: '積分與微分的關係', curriculumCode: 'F-12甲-6' },
      { name: '面積與平均值', curriculumCode: 'F-12甲-7' },
      { name: '截面與體積', curriculumCode: 'F-12甲-7' },
    ] },
    { name: '隨機變數與機率分布', subUnits: [
      { name: '從結果到分布', curriculumCode: 'D-12甲-1' },
      { name: '風險與獨立性', curriculumCode: 'D-12甲-1' },
      { name: '固定次數的成功數', curriculumCode: 'D-12甲-2' },
      { name: '等到第一次成功', curriculumCode: 'D-12甲-2' },
    ] },
    { name: '複數與多項式方程式', subUnits: [
      { name: '虛數單位與複數運算', curriculumCode: 'A-12甲-1' },
      { name: '方程式的根', curriculumCode: 'A-12甲-1' },
      { name: '複數的幾何意涵', curriculumCode: 'N-12甲-3' },
      { name: '乘冪與開根', curriculumCode: 'A-12甲-1' },
    ] },
    { name: '二次曲線', subUnits: [
      { name: '拋物線', curriculumCode: 'G-12甲-1' },
      { name: '橢圓', curriculumCode: 'G-12甲-1' },
      { name: '雙曲線', curriculumCode: 'G-12甲-1' },
      { name: '變換與定位', curriculumCode: 'G-12甲-1' },
    ] },
  ],
  '12乙': [
    { name: '無窮等比級數與函數極限', subUnits: [
      { name: '一直加下去', curriculumCode: 'N-12乙-2' },
      { name: '輸入、輸出與圖形', curriculumCode: 'F-12乙-1' },
      { name: '靠近一個點', curriculumCode: 'F-12乙-2' },
      { name: '用已知的量作保證', curriculumCode: 'F-12乙-2' },
    ] },
    { name: '微分與邊際量', subUnits: [
      { name: '從兩點走向一點', curriculumCode: 'F-12乙-3' },
      { name: '把斜率寫成函數', curriculumCode: 'F-12乙-3' },
      { name: '讀懂一階與二階', curriculumCode: 'F-12乙-4' },
      { name: '從邊際成本決定產量', curriculumCode: 'F-12乙-4' },
    ] },
    { name: '積分、總量與剩餘', subUnits: [
      { name: '把變化率倒回去', curriculumCode: 'F-12乙-5' },
      { name: '用兩端讀出中間', curriculumCode: 'F-12乙-5' },
      { name: '還原總量與平均', curriculumCode: 'F-12乙-6' },
      { name: '市場均衡與剩餘', curriculumCode: 'F-12乙-6' },
    ] },
    { name: '隨機變數與二項分布', subUnits: [
      { name: '從試驗到分布', curriculumCode: 'D-12乙-1' },
      { name: '能不能一直照這樣抽', curriculumCode: 'D-12乙-1' },
      { name: '數成功幾次', curriculumCode: 'D-12乙-2' },
      { name: '用機率檢查說法', curriculumCode: 'D-12乙-2' },
    ] },
    { name: '複數與方程式的根', subUnits: [
      { name: '實軸外的解', curriculumCode: 'N-12乙-1' },
      { name: '乘法、共軛與除法', curriculumCode: 'N-12乙-1' },
      { name: '實圖沒顯示的根', curriculumCode: 'A-12乙-2' },
    ] },
    { name: '線性規劃', subUnits: [
      { name: '把文字變成可行域', curriculumCode: 'A-12乙-1' },
      { name: '把同值的方案連成線', curriculumCode: 'A-12乙-1' },
      { name: '方案會不會改變', curriculumCode: 'A-12乙-1' },
    ] },
  ],
  '跨年級': [
    {
      name: '益智解謎',
      subUnits: [
        { name: '邏輯推理與策略', curriculumCode: '跨年級探索' },
      ],
    },
  ],
};
