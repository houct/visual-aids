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
  readingMinutes: number;
  figureCount: number;
  sections: { id: string; title: string }[];
  lessons?: BookLessonMeta[];
  summary: string;
  status: 'live' | 'upcoming';
  relatedAidSlugs?: string[];
}

// Exploration, a second investigation, a worked diagram and a transfer diagram stay on the page.
function unit(slug: string, code: string, title: string, curriculumCode: string,
  subtitle: string, summary: string, rows: [title: string, goal: string, minutes: number, tags: string[]][],
  relatedAidSlugs?: string[]): BookChapterMeta {
  const lessons = rows.map(([name, goal, readingMinutes, tags], i): BookLessonMeta => ({
    id: String(i + 1), code: `${code}.${i + 1}`, title: name, subtitle: goal, summary: goal,
    readingMinutes, figureCount: code === '3-4' && i === 0 ? 5 : 4, tags, status: 'live', sections: [],
    extension: code === '3-2' && i >= 2,
    relatedAidSlugs: i === rows.length - 1 ? relatedAidSlugs : undefined,
  }));
  return {
    slug, code, title, subtitle, summary, grade: '10', unit: '直線與圓', subUnit: title,
    curriculumCode, lessons, relatedAidSlugs, status: 'live', sections: [],
    figureCount: lessons.reduce((sum, l) => sum + l.figureCount, 0), readingMinutes: lessons.reduce((sum, l) => sum + l.readingMinutes, 0),
  };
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
    figureCount: 20,
    sections: [],
    lessons: [
      {
        id: '1',
        code: '3-1.1',
        title: '用一個數字測量陡度：斜率與共線',
        subtitle: '從兩座坡道的陡度出發，一步步學會斜率計算、大小比較、三點共線與旋轉直線。',
        readingMinutes: 10,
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
  unit('linear-programming', '3-2', '二元一次不等式與線性規劃', 'G-10-2',
    '從一個測試點，找到所有可行方案，再比較哪個最好。',
    '前兩堂練習選邊與交集。後兩堂延伸到線性規劃和整數訂單，可依教學進度選讀。', [
      ['半平面：該塗哪一邊？', '用測試點判斷解在哪一側，說明邊界畫實線或虛線的理由。', 8, ['測試點', '邊界', '半平面']],
      ['多個限制如何同時成立？', '畫出聯立不等式的交集，檢查交點是否真的可行。', 9, ['交集', '可行域', '頂點']],
      ['最後碰到的是頂點還是整條邊？', '用平行線比較目標值，找出全部最佳解並說明理由。', 10, ['線性規劃', '等值線', '多重最佳解']],
      ['甜點店接單：整數限制', '把文字翻成限制式，利用整數範圍證明沒有更好的方案。', 11, ['數學建模', '格子點', '整數解']],
    ], ['linear-programming-scanner']),
  unit('circle-equations', '3-3', '圓方程式', 'G-10-3',
    '從到定點的距離出發，學會由條件決定一個圓。',
    '從定距軌跡建立圓的標準式。用配方檢驗圓是否存在，再由直徑或三點反推圓心。', [
      ['固定距離畫出的圓', '由距離公式寫出標準式，判斷點在圓內、圓上或圓外。', 8, ['圓心', '半徑', '標準式']],
      ['配方後一定有圓嗎？', '從一般式還原圓心，區分圓、單點和空集合。', 10, ['配方法', '一般式', '判別式']],
      ['直徑兩端點與圓周角', '由直徑求圓，解釋直角軌跡為何要另外處理端點。', 9, ['中點', '直徑式', '直角']],
      ['給三個點，圓心在哪裡？', '用兩條中垂線求圓心，說明三相異點共線時的例外。', 10, ['中垂線', '外接圓', '三點定圓']],
    ]),
  unit('circle-and-line', '3-4', '圓與直線的關係', 'G-10-4',
    '一條垂線串起交點、弦長、切線與距離。',
    '從圓心到直線的垂足出發。分辨三種切線條件，最後整合半平面、圓與最短距離。', [
      ['直線和圓有幾個交點？', '比較圓心到直線的距離與半徑，判別相割、相切與相離。', 8, ['圓心距', '交點', '相切']],
      ['弦長：為什麼先算一半？', '證明垂足平分弦，從弦長反求直線的位置。', 9, ['垂徑定理', '弦長', '畢氏定理']],
      ['已知切點：半徑指向哪裡？', '用半徑與切線垂直的條件列式，處理鉛直切線。', 8, ['切點', '半徑', '鉛直切線']],
      ['指定方向：平移出兩條切線', '固定直線方向，用距離等於半徑求出兩個常數。', 8, ['平行切線', '絕對值', '直線族']],
      ['從圓外一點看兩條切線', '作輔助圓定位切點，求切線段長，檢查一條切線鉛直的情況。', 11, ['輔助圓', '切線段', '切點']],
      ['最近與最遠：湖岸選址任務', '區分到圓周與到圓盤的距離，加入半平面限制後找出所有最短路徑。', 12, ['極值', '可行圓弧', '章末整合']],
    ]),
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
