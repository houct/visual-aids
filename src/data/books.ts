import type { GradeId } from '../types/aid';

export interface BookLessonMeta {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  readingMinutes: number;
  figureCount: number;
  sections: { id: string; title: string }[];
  summary: string;
  tags: string[];
  status: 'live' | 'upcoming';
  relatedAidSlugs?: string[];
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
  readingMinutes: number;
  figureCount: number;
  sections: { id: string; title: string }[];
  lessons?: BookLessonMeta[];
  summary: string;
  status: 'live' | 'upcoming';
  relatedAidSlugs?: string[];
}

export const BOOK_CHAPTERS: BookChapterMeta[] = [
  {
    slug: 'lines-and-slope',
    code: '3-1',
    title: '直線方程式與斜率',
    subtitle: '從斜坡直覺出發，分 5 堂微課循序掌握斜率、垂直、直線四式與距離對稱',
    grade: '10',
    unit: '直線與圓',
    subUnit: '直線方程式與斜率',
    curriculumCode: 'G-10-2',
    readingMinutes: 44,
    figureCount: 19,
    sections: [
      { id: 'sec-1', title: '1. 如何用一個數描述有多陡？' },
      { id: 'sec-2', title: '2. 躺平與懸崖：0 與無意義' },
      { id: 'sec-3', title: '3. 90° 旋轉解開垂直的秘密' },
      { id: 'sec-4', title: '4. 點斜式與斜截式的誕生' },
      { id: 'sec-5', title: '5. 截距式與一般式大一統' },
      { id: 'sec-6', title: '6. 免向量導出距離公式與鏡像反射' },
    ],
    lessons: [
      {
        id: '1',
        code: '3-1.1',
        title: '用一個數字測量陡度：斜率與共線',
        subtitle: '從無障礙坡道 1:12 出發，一步步學會斜率計算、大小比較、三點共線與旋轉直線。',
        readingMinutes: 10,
        figureCount: 4,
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
        readingMinutes: 8,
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
        readingMinutes: 8,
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
        readingMinutes: 8,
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
        readingMinutes: 10,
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
    relatedAidSlugs: ['linear-programming-scanner'],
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

export function getBookLesson(slug: string, lessonId: string): BookLessonMeta | undefined {
  return getBookChapter(slug)?.lessons?.find((l) => l.id === lessonId);
}

export function getLiveChaptersForSubUnit(grade: GradeId, unit: string, subUnit: string): BookChapterMeta[] {
  return BOOK_CHAPTERS.filter(
    (c) => c.status === 'live' && c.grade === grade && c.unit === unit && c.subUnit === subUnit
  );
}
