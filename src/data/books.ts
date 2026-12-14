import type { GradeId } from '../types/aid';

export interface BookChapterMeta {
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  grade: GradeId;
  unit: string;
  subUnit: string;
  curriculumCode: string;
  readingMinutes: number;
  figureCount: number;
  sections: { id: string; title: string }[];
  summary: string;
  status: 'live' | 'upcoming';
  relatedAidSlugs?: string[];
}

export const BOOK_CHAPTERS: BookChapterMeta[] = [
  {
    slug: 'lines-and-slope',
    code: '3-1',
    title: '直線方程式與斜率',
    subtitle: '從登山斜坡直覺出發，一路貫通垂直無字證明、直線四式、距離公式與光線反射',
    grade: '10',
    unit: '直線與圓',
    subUnit: '直線方程式與斜率',
    curriculumCode: 'G-10-2',
    readingMinutes: 15,
    figureCount: 7,
    sections: [
      { id: 'sec-1', title: '1. 如何用一個數描述有多陡？' },
      { id: 'sec-2', title: '2. 躺平與懸崖：0 與無意義' },
      { id: 'sec-3', title: '3. 90° 旋轉解開垂直的秘密' },
      { id: 'sec-4', title: '4. 點斜式與斜截式的誕生' },
      { id: 'sec-5', title: '5. 截距式與一般式大一統' },
      { id: 'sec-6', title: '6. 免向量導出距離公式與鏡像反射' },
    ],
    summary:
      '全站首章 Mathigon v2.1 精裝互動活課本！7 張無框融頁動態插圖、文圖雙向色塊聯動、附迷你圖示的懸停小辭典、句中點選／POE 預測動畫／拖曳配對／點圖作答等多元微互動，並內建三階防卡關導師示範機制。',
    status: 'live',
    relatedAidSlugs: ['slope-master', 'point-symmetry-challenge'],
  },
  {
    slug: 'linear-programming',
    code: '3-2',
    title: '二元一次不等式與線性規劃',
    subtitle: '半平面法向量透視、凸多邊形可行解、平行目標線掃描與格子點整數解',
    grade: '10',
    unit: '直線與圓',
    subUnit: '二元一次不等式與線性規劃',
    curriculumCode: 'G-10-2',
    readingMinutes: 15,
    figureCount: 5,
    sections: [],
    summary: '籌備中：以動態半平面疊色與可拖動目標函數掃描線，帶你親眼看懂為何最佳解總是出現在多邊形頂點。',
    status: 'upcoming',
  },
  {
    slug: 'circle-equations',
    code: '3-3',
    title: '圓方程式',
    subtitle: '標準式、配方法演變、判別式三態奇觀（實圓→點圓→虛圓）與直徑式直角軌跡',
    grade: '10',
    unit: '直線與圓',
    subUnit: '圓方程式',
    curriculumCode: 'G-10-3',
    readingMinutes: 12,
    figureCount: 5,
    sections: [],
    summary: '籌備中：滑動常數項見證圓一步步縮成一點再消失成虛圓，並親手拖動直徑式圓周直角軌跡。',
    status: 'upcoming',
  },
  {
    slug: 'circle-and-line',
    code: '3-4',
    title: '圓與直線的關係',
    subtitle: '圓心距 d 與半徑 r 三態切換、弦長畢氏三角形、切線三大情境與鉛直切線防呆',
    grade: '10',
    unit: '直線與圓',
    subUnit: '圓與直線的關係',
    curriculumCode: 'G-10-4',
    readingMinutes: 16,
    figureCount: 6,
    sections: [],
    summary: '籌備中：結合羅驥韡老師的幾何構造視角，動態探索割線弦長、圓外切線輔助圓與最近最遠距離。',
    status: 'upcoming',
  },
];

export function getBookChapter(slug: string): BookChapterMeta | undefined {
  return BOOK_CHAPTERS.find((c) => c.slug === slug);
}

export function getLiveChaptersForSubUnit(grade: GradeId, unit: string, subUnit: string): BookChapterMeta[] {
  return BOOK_CHAPTERS.filter(
    (c) => c.status === 'live' && c.grade === grade && c.unit === unit && c.subUnit === subUnit
  );
}
