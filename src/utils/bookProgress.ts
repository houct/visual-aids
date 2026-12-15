const BOOK_PROGRESS_KEY = 'houct_book_lesson_progress_v1';

export type BookProgressMap = Record<string, number>;

export function lessonProgressKey(chapterSlug: string, lessonId: string): string {
  return `${chapterSlug}:${lessonId}`;
}

export function getBookProgressMap(): BookProgressMap {
  try {
    const raw = JSON.parse(localStorage.getItem(BOOK_PROGRESS_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export function saveLessonProgress(chapterSlug: string, lessonId: string, ratio: number): BookProgressMap {
  const clamped = Math.max(0, Math.min(1, ratio));
  const map = getBookProgressMap();
  const key = lessonProgressKey(chapterSlug, lessonId);
  if (Math.abs((map[key] ?? -1) - clamped) < 0.001) return map;
  const next = { ...map, [key]: clamped };
  try {
    localStorage.setItem(BOOK_PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
