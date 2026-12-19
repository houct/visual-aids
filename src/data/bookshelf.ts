import { VOLUMES, type VolumeId } from '../types/aid';
import { CURRICULUM } from './curriculum';
import { BOOK_CHAPTERS } from './books';
import { getBookProgressMap, lessonProgressKey } from '../utils/bookProgress';

// The curriculum is grouped by grade. Keep semester placement independent of available aids.
const split: Partial<Record<VolumeId, string[]>> = {
  'elec-b': ['無窮等比級數與函數極限', '微分與邊際量', '積分、總量與剩餘'],
  'elec-b-lower': ['隨機變數與二項分布', '複數與方程式的根', '線性規劃'],
  'elec-a': ['數列、函數與極限', '微分與函數圖形', '積分與累積量'],
  'elec-a-lower': ['隨機變數與機率分布', '複數與多項式方程式', '二次曲線'],
  'vol-3a': ['三角函數', '指數與對數函數', '平面向量'],
  'vol-3b': ['三角函數', '指數與對數函數', '平面向量與比例'],
};

export const shelf = VOLUMES.filter(v => v.id !== 'games').map(volume => {
  const units = CURRICULUM[volume.grade];
  const first = split[volume.id];
  const second = volume.id === 'vol-4a' ? split['vol-3a'] : volume.id === 'vol-4b' ? split['vol-3b'] : undefined;
  const contents = units.filter(({name}, i) => {
    if (volume.id === 'vol-1') return i < 4;
    if (volume.id === 'vol-2') return i >= 4;
    if (first) return first.includes(name);
    if (second) return !second.includes(name);
    return true;
  });
  return { ...volume, chapters: contents.map(unit => {
    const sections = BOOK_CHAPTERS.filter(s =>
      s.grade === volume.grade && s.unit === unit.name && s.status === 'live'
    ).map(s => ({...s, lessons: s.lessons?.filter(l => l.status === 'live') ?? []}))
      .filter(s => s.lessons.length);
    return {...unit, sections, lessons: sections.flatMap(s => s.lessons)};
  }) };
});

export const readingList = shelf.flatMap(volume => volume.chapters.flatMap(chapter =>
  chapter.sections.flatMap(section => section.lessons.map(lesson => ({
    volume, chapter, section, lesson,
    key: lessonProgressKey(section.slug, lesson.id),
    href: `#/book/${section.slug}/${lesson.id}`,
  })))
));

// The featured chapter is a catalogue choice, independent of lesson access and saved progress.
export const featuredLesson = readingList.find(item => item.lesson.code === 'ⅢA·3-1.1');

const lastKey = 'houct_last_book_lesson';
export function rememberLesson(slug: string, id: string) {
  try { localStorage.setItem(lastKey, lessonProgressKey(slug, id)); } catch { /* Storage disabled */ }
}

export function readingState() {
  const progress = getBookProgressMap();
  let last: string | null = null;
  try { last = localStorage.getItem(lastKey); } catch { /* Storage disabled */ }
  const recent = readingList.find(item => item.key === last);
  const current = recent ?? readingList.find(({key}) => progress[key] > 0 && progress[key] < 1)
    ?? (Object.values(progress).some(value => value > 0) ? undefined : featuredLesson)
    ?? readingList.find(({key}) => !progress[key]) ?? readingList[0];
  return { progress, current };
}
