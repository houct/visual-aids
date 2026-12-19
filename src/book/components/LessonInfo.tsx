import { Clock, Layers, PencilLine } from 'lucide-react';
import { STUDY_MINUTES, type BookLessonMeta } from '../../data/books';

export function LessonTime({ lesson, compact = false }: { lesson: BookLessonMeta; compact?: boolean }) {
  const [min, max] = STUDY_MINUTES[lesson.studyTime];
  return <span className="lesson-time inline-flex items-center gap-1 whitespace-nowrap tabular-nums"
    title={compact ? '預估時間包含閱讀、操作與隨堂練習。換題加練與延伸實驗另計。' : undefined}>
    <Clock aria-hidden="true" size={14}/>{compact ? `${min}–${max} 分` : `約 ${min}～${max} 分鐘`}
  </span>;
}

export function LessonInfo({ lesson }: { lesson: BookLessonMeta }) {
  const { practice } = lesson;
  return <div className="lesson-info mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:gap-x-5 text-xs sm:text-sm text-stone-600 font-medium">
    <LessonTime lesson={lesson}/>
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Layers aria-hidden="true" size={14}/>{lesson.figureCount} 張互動圖解
    </span>
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <PencilLine aria-hidden="true" size={14}/>{practice.count} {practice.unit}練習
    </span>
  </div>;
}
