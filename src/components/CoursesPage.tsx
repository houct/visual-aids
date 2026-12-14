import { ArrowRight, BookOpen, Clock, Layers, Sparkles } from 'lucide-react';
import { BOOK_CHAPTERS } from '../data/books';
import { Navbar } from './Navbar';

interface CoursesPageProps {
  onNavigate: (hash: string) => void;
}

export function CoursesPage({ onNavigate }: CoursesPageProps) {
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
            台灣高中版 Mathigon・互動活課本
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
              已上線互動章節（示範首章）
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {liveChapters.map((ch) => (
              <div
                key={ch.slug}
                onClick={() => onNavigate(`#/book/${encodeURIComponent(ch.slug)}`)}
                className="group cursor-pointer rounded-3xl border-2 border-indigo-200/90 bg-gradient-to-br from-white via-white to-indigo-50/50 p-6 sm:p-7 shadow-sm hover:shadow-xl hover:shadow-indigo-900/8 hover:border-indigo-400 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-extrabold">
                        高一・{ch.unit}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-bold">
                        {ch.curriculumCode}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Clock className="w-3.5 h-3.5" />約 {ch.readingMinutes} 分鐘
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                        <Layers className="w-3.5 h-3.5" />
                        {ch.figureCount} 張內嵌互動插圖
                      </span>
                    </div>

                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-700 transition-colors">
                      <span className="text-indigo-600 mr-2">{ch.code}</span>
                      {ch.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{ch.summary}</p>

                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {ch.sections.map((s) => (
                        <span
                          key={s.id}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-[11.5px] font-semibold text-slate-600"
                        >
                          {s.title}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <span className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 group-hover:bg-indigo-700 text-white text-sm font-extrabold shadow-md shadow-indigo-600/20 transition-all">
                      開始翻開課本
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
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
