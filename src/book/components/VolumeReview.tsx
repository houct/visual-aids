import { ArrowRight } from 'lucide-react';
import { readingList } from '../../data/bookshelf';
import { getBookProgressMap } from '../../utils/bookProgress';

export function VolumeReview({current, finished}:{current:string; finished:boolean}) {
  const id = readingList.find(item=>item.lesson.code===current)?.volume.id;
  const volume = readingList.filter(item=>item.volume.id===id);
  const chapters = [...new Set(volume.map(item=>item.chapter))];
  const [title,challenge] = id==='elec-a'
    ? ['選修數學甲上','請用半球水槽說明截面積如何累積成體積，並由體積函數求回截面積。']
    : id==='elec-a-lower'
    ? ['選修數學甲下','把兩站放在複平面的 −7 和 7。用兩個模表示已知距離，再說明共軛如何保留這兩個距離。']
    : id==='elec-b'
    ? ['選修數學乙上','回到社刊的兩張報價單。用斜率圖上的面積說明多付的 51 元，還需要哪個條件才能算出總額？']
    : id==='elec-b-lower'
    ? ['選修數學乙下','兩張排程同分。先找一張打破平手的班表，再說明什麼時候可以保證整段都最佳。']
    : id==='vol-4a'
    ? ['第四冊 A','先旋轉再拉長的圖案，該按什麼次序還原？請用一個點和兩個矩陣驗證。']
    : id==='vol-4b'
    ? ['第四冊 B','兩站車數不再改變時，站與站之間還有車在移動嗎？請算出兩個方向的流量。']
    : id==='vol-3a'
    ? ['第三冊 A','試著用兩種方法求三角地面積，再說明改變頂點順序會影響哪些量。']
    : id==='vol-3b'
    ? ['第三冊 B','試著說明海報等比放大時，長寬比、留白寬度和留白面積各怎麼變。']
    : id==='vol-2'
    ? ['第二冊','試著不看圖，說明兩面帆布面積相同時，為什麼需要的邊框長度可能不同。']
    : ['第一冊','試著不看圖，說明為什麼光點的整段誤差都要落在兩個允許範圍內。'];
  const progress = getBookProgressMap();
  // Rendering can precede the layout effect that saves the last answer.
  const done = (item:typeof volume[number]) => (item.lesson.code===current && finished) || progress[item.key]===1;
  const count = volume.filter(done).length;
  return <section className="mt-8 border-t border-stone-300/60 pt-6" aria-label={title+'學習紀錄'}>
    <h2 className="c3-heading">{title}回顧</h2>
    <p className="text-stone-700 mt-2 mb-4">已完成 {count} / {volume.length} 堂
      {count===volume.length?'。全冊讀完了！'+challenge:'。從各章第一堂未完成的課接著讀，也可以重看已讀完的章末任務。'}</p>
    <div className="grid gap-x-8 md:grid-cols-2">
      {chapters.map((chapter,i)=>{
        const items=volume.filter(item=>item.chapter===chapter);
        const next=items.find(item=>!done(item));
        const link=next??items[items.length-1];
        return <a key={chapter.name} href={link.href}
          onClick={link.lesson.code===current?e=>{e.preventDefault();window.scrollTo(0,0);}:undefined}
          className="py-3 border-b border-stone-200 hover:bg-indigo-50/60 focus-visible:outline-indigo-600">
          <div className="flex justify-between font-bold"><span>{i+1}　{chapter.name}</span>
            <span className="text-teal-700">{items.filter(done).length} / {items.length}</span></div>
          <span className="mt-1 flex gap-2 items-center text-indigo-700 text-base">
            <ArrowRight className="shrink-0" size={16}/>{next?'接讀':'複習'} {link.lesson.code}　{link.lesson.title}
          </span>
        </a>;
      })}
    </div>
  </section>;
}
