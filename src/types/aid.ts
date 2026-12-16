export type VolumeId =
  | 'vol-1'
  | 'vol-2'
  | 'vol-3a'
  | 'vol-3b'
  | 'vol-4a'
  | 'vol-4b'
  | 'elec-a'
  | 'elec-a-lower'
  | 'elec-b'
  | 'elec-b-lower'
  | 'games';

export type GradeId = '10' | '11A' | '11B' | '12甲' | '12乙' | '跨年級';

export type AidType =
  | 'demo'         // 動態演示
  | 'experiment'   // 探索實驗
  | 'proof'        // 幾何證明
  | 'game'         // 互動遊戲
  | 'construction' // 尺規作圖
  | 'worksheet';   // 互動學習單

export type Audience = 'teacher' | 'student';

export type DeviceTag =
  | 'desktop'          // 桌機／投影
  | 'tablet'           // 平板
  | 'mobile-portrait'  // 手機直向
  | 'mobile-landscape'; // 手機橫向

export interface AidItem {
  slug: string;
  title: string;
  volume: VolumeId;
  grade: GradeId;
  unit: string;
  subUnit: string;
  curriculumCode: string;
  types: AidType[];
  audience: Audience[];
  devices: DeviceTag[];
  summary: string;
  teacherGuide: string;
  studentGuide: string;
  techs: string[];
  hasLeaderboard?: boolean;
  /** 是否具備第二階段 5 星互動挑戰機制 */
  hasStars?: boolean;
  /** 相對於 public/ 的教具入口路徑 */
  entryPath: string;
  /** 預覽縮圖路徑（若尚未產生則為 undefined，使用質感幾何預覽卡片） */
  thumbnailPath?: string;
  /** 原始來源網址（保留追蹤用） */
  legacySourceUrl?: string;
}

export interface GradeMeta {
  id: GradeId;
  label: string;
  shortLabel: string;
}

export const GRADES: GradeMeta[] = [
  { id: '10', label: '高一 (10)', shortLabel: '高一' },
  { id: '11A', label: '高二A (11A)', shortLabel: '高二A' },
  { id: '11B', label: '高二B (11B)', shortLabel: '高二B' },
  { id: '12甲', label: '高三甲 (12甲)', shortLabel: '高三甲' },
  { id: '12乙', label: '高三乙 (12乙)', shortLabel: '高三乙' },
  { id: '跨年級', label: '趣味遊戲', shortLabel: '遊戲' },
];

export interface VolumeMeta {
  id: VolumeId;
  label: string;
  shortLabel: string;
  grade: GradeId;
  accent: string;
}

export const VOLUMES: VolumeMeta[] = [
  { id: 'vol-1', label: '第 1 冊', shortLabel: '第1冊', grade: '10', accent: 'blue' },
  { id: 'vol-2', label: '第 2 冊', shortLabel: '第2冊', grade: '10', accent: 'indigo' },
  { id: 'vol-3a', label: '第 3 冊 A', shortLabel: '第3冊A', grade: '11A', accent: 'violet' },
  { id: 'vol-3b', label: '第 3 冊 B', shortLabel: '第3冊B', grade: '11B', accent: 'purple' },
  { id: 'vol-4a', label: '第 4 冊 A', shortLabel: '第4冊A', grade: '11A', accent: 'fuchsia' },
  { id: 'vol-4b', label: '第 4 冊 B', shortLabel: '第4冊B', grade: '11B', accent: 'pink' },
  { id: 'elec-a', label: '選修數學甲上', shortLabel: '選修甲上', grade: '12甲', accent: 'emerald' },
  { id: 'elec-a-lower', label: '選修數學甲下', shortLabel: '選修甲下', grade: '12甲', accent: 'emerald' },
  { id: 'elec-b', label: '選修數學乙上', shortLabel: '選修乙上', grade: '12乙', accent: 'teal' },
  { id: 'elec-b-lower', label: '選修數學乙下', shortLabel: '選修乙下', grade: '12乙', accent: 'teal' },
  { id: 'games', label: '趣味遊戲', shortLabel: '遊戲', grade: '跨年級', accent: 'amber' },
];

export const AID_TYPE_META: Record<AidType, { label: string; colorClass: string; dotClass: string }> = {
  demo: {
    label: '動態演示',
    colorClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  experiment: {
    label: '探索實驗',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  proof: {
    label: '幾何證明',
    colorClass: 'bg-violet-50 text-violet-700 border-violet-200',
    dotClass: 'bg-violet-500',
  },
  game: {
    label: '互動遊戲',
    colorClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  construction: {
    label: '尺規作圖',
    colorClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  worksheet: {
    label: '互動學習單',
    colorClass: 'bg-teal-50 text-teal-700 border-teal-200',
    dotClass: 'bg-teal-500',
  },
};

export const AUDIENCE_META: Record<Audience, { label: string }> = {
  teacher: { label: '老師演示' },
  student: { label: '學生自學' },
};

export const DEVICE_META: Record<DeviceTag, { label: string; shortLabel: string }> = {
  desktop: { label: '桌機／投影', shortLabel: '桌機' },
  tablet: { label: '平板', shortLabel: '平板' },
  'mobile-portrait': { label: '手機直向', shortLabel: '手機直' },
  'mobile-landscape': { label: '手機橫向', shortLabel: '手機橫' },
};
