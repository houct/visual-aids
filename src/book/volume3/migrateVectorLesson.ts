import { getBookProgressMap,lessonProgressKey,saveLessonProgress } from '../../utils/bookProgress';
import { lessonProgress } from '../progress';
import { inheritScale,scaleProgress,start } from './scaleModel';

// Run before the shelf or either lesson reads storage. Never overwrite a separate
// scale session, including one the student deliberately reset.
export function migrateVectorLesson(){
  const slug='vector-combinations-a',prefix='visual-aids-book-v1:'+slug+'-';
  try {
    const raw=localStorage.getItem(prefix+'2');
    if(!raw||localStorage.getItem(prefix+'scale')!==null)return;
    const old=JSON.parse(raw);
    if(old?.version!==1&&old?.version!==2)return;
    const s=inheritScale(old);
    if(s===start)return;
    localStorage.setItem(prefix+'scale',JSON.stringify(s));
    const scaleKey=lessonProgressKey(slug,'scale');
    if(getBookProgressMap()[scaleKey]===undefined)saveLessonProgress(slug,'scale',scaleProgress(s,lessonProgress));
    if(!old.identified&&!old.transfer&&localStorage.getItem('houct_last_book_lesson')===lessonProgressKey(slug,'2')){
      localStorage.setItem('houct_last_book_lesson',scaleKey);
    }
  } catch {
    // Disabled storage or an unreadable old session must not block opening the book.
  }
}
