import { ArrowRight, BookOpen, Clock, Layers, Sparkles } from 'lucide-react';
import { BOOK_CHAPTERS } from '../data/books';
import { getBookProgressMap, lessonProgressKey } from '../utils/bookProgress';
import { Navbar } from './Navbar';

interface CoursesPageProps {
  onNavigate: (hash: string) => void;
}

export function CoursesPage({ onNavigate }: CoursesPageProps) {
  const progress = getBookProgressMap();
  const liveChapters = BOOK_CHAPTERS.filter((c) => c.status === 'live');
  const upcomingChapters = BOOK_CHAPTERS.filter((c) => c.status === 'upcoming');

  return (
    <div className="min-h-screen bg-[#fcfdff] flex flex-col">
      <Navbar
        active="book"
        onNavigate={onNavigate}
        onSearchSubmit={(q) => onNavigate(q.trim() ? `#/search?q=${encodeURIComponent(q.trim())}` : '#/')}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-10 pb-24">
        {/* Hero */}
        <section className="mb-12 text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-extrabold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            互動活課本
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
            邊讀、邊拉、邊發現的高中數學課本
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
            把紙本靜態插圖變成可親手推拉的動態實驗，自然穿插於內文之間；隨文漸進展開，內建名詞懸停小辭典與句中微填空，讓抽象定理自己長出畫面。
          </p>
        </section>

        {/* Live Chapters */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              已上線互動章節
            </h2>
          </div>

          <nav aria-label="跳至章節" className="mb-6 flex flex-wrap gap-2">
            {liveChapters.map(ch => (
              <button key={ch.slug} type="button"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-indigo-800 hover:bg-indigo-50"
                onClick={() => {
                  const block = document.getElementById(ch.slug);
                  block?.focus({ preventScroll: true });
                  block?.scrollIntoView({ block: 'start' });
                }}>{ch.code}　{ch.title}</button>
            ))}
          </nav>
          <div className="grid grid-cols-1 gap-6">
            {liveChapters.map((ch) => (
              <div
                key={ch.slug} id={ch.slug} tabIndex={-1}
                className="scroll-mt-24 rounded-3xl border-2 border-indigo-200/90 bg-gradient-to-br from-white via-white to-indigo-50/40 p-6 sm:p-7 shadow-sm space-y-5"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-extrabold">
                        高一・{ch.unit}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-bold">
                        {ch.curriculumCode}
                      </span>
                      {ch.lessons && ch.lessons.length > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-bold">
                          {ch.lessons.length} 堂微課
                        </span>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                            <Clock className="w-3.5 h-3.5" />約 {ch.readingMinutes} 分鐘
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                            <Layers className="w-3.5 h-3.5" />
                            {ch.figureCount} 張內嵌互動插圖
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="text-2xl font-black text-slate-900">
                      <span className="text-indigo-600 mr-2">{ch.code}</span>
                      {ch.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">{ch.summary}</p>
                  </div>

                  {!ch.lessons?.length && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`#/book/${encodeURIComponent(ch.slug)}`)}
                      className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold shadow-md shadow-indigo-600/20 transition-all"
                    >
                      開始翻開課本
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Micro-Lessons Grid when chapter is split into focused micro-lessons */}
                {ch.lessons && ch.lessons.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                    {ch.lessons.map((lesson) => {
                      const pct = Math.round((progress[lessonProgressKey(ch.slug,lesson.id)] ?? 0)*100);
                      const isLive = lesson.status === 'live';
                      return (
                        <a
                          key={lesson.id}
                          href={isLive ? '#/book/'+ch.slug+'/'+lesson.id : undefined}
                          className={`group rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between gap-3 ${
                            isLive
                              ? 'cursor-pointer bg-white border-indigo-200 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-900/5'
                              : 'bg-slate-50/75 border-dashed border-slate-200/90 opacity-85'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span
                                className={`font-mono text-xs font-extrabold px-2 py-0.5 rounded-md ${
                                  isLive
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-200/80 text-slate-500'
                                }`}
                              >
                                {lesson.code}{lesson.extension ? '　延伸' : ''}
                              </span>
                              <div className="flex items-center gap-2 text-[11px] font-semibold">
                                {isLive && pct>0 && <span className="text-emerald-700">{pct===100?'已讀完':'讀到 '+pct+'%'}</span>}
                                {isLive ? (
                                  <>
                                    <span className="inline-flex items-center gap-1 text-slate-500">
                                      <Clock className="w-3 h-3" />約 {lesson.readingMinutes} 分
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-indigo-600">
                                      <Layers className="w-3 h-3" />
                                      {lesson.figureCount} 圖
                                    </span>
                                  </>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                    即將推出
                                  </span>
                                )}
                              </div>
                            </div>

                            <h4
                              className={`text-base font-extrabold leading-snug ${
                                isLive
                                  ? 'text-slate-900 group-hover:text-indigo-700 transition-colors'
                                  : 'text-slate-600'
                              }`}
                            >
                              {lesson.title}
                            </h4>
                            <p className="text-xs text-slate-500 leading-relaxed">{lesson.summary}</p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap">
                            <div className="flex flex-wrap gap-1">
                              {lesson.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                    isLive
                                      ? 'bg-indigo-50/80 text-indigo-700'
                                      : 'bg-white text-slate-400 border border-slate-200/70'
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            {isLive && (
                              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-600 group-hover:text-indigo-800 shrink-0">
                                開始閱讀
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                              </span>
                            )}
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Roadmap */}
        {upcomingChapters.length > 0 && (
          <section>
            <h2 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider mb-4">
              高一・直線與圓 後續編寫藍圖
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingChapters.map((ch) => (
                <div
                  key={ch.slug}
                  className="rounded-2xl border border-dashed border-slate-300/90 bg-white/70 p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-extrabold text-slate-400">
                        {ch.code}・{ch.curriculumCode}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold">
                        編寫籌備中
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-700">{ch.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{ch.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
