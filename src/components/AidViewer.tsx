import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  GraduationCap,
  Info,
  Maximize2,
  Minimize2,
  Monitor,
  QrCode,
  RotateCw,
  Smartphone,
  Star,
  Tablet,
  User,
  X,
} from 'lucide-react';
import type { AidItem } from '../types/aid';
import { AID_TYPE_META, DEVICE_META, VOLUMES } from '../types/aid';
import { QrModal } from './QrModal';
import { MathText } from './MathText';

interface AidViewerProps {
  aid: AidItem;
  allAids: AidItem[];
  earnedStars?: number;
  onBack: () => void;
  onSelectAid: (slug: string) => void;
}

export function AidViewer({ aid, allAids, earnedStars = 0, onBack, onSelectAid }: AidViewerProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const volumeMeta = VOLUMES.find((v) => v.id === aid.volume);

  const sameUnitAids = useMemo(
    () => allAids.filter((x) => x.volume === aid.volume && x.unit === aid.unit),
    [allAids, aid.volume, aid.unit]
  );

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    document.title = `${aid.title}｜杰出數材`;
    return () => {
      document.title = '杰出數材・高中數學虛擬教具大全';
    };
  }, [aid.title]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const shareUrl = window.location.href;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Minimalist Top Bar (48px) */}
      <header className="h-12 shrink-0 bg-white border-b border-slate-200 px-3 sm:px-4 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-700 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">返回大廳</span>
          </button>

          <div className="h-5 w-px bg-slate-200 shrink-0" />

          <div className="min-w-0 flex items-center gap-2">
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 shrink-0">
              {aid.unit} · {aid.subUnit}
            </span>
            <h1 className="text-sm font-bold text-slate-900 truncate">
              <MathText text={aid.title} />
            </h1>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {aid.hasStars && (
            <div
              className="hidden sm:inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-slate-900 text-white mr-1"
              title={`本教具集星進度：${earnedStars} / 5 顆星（暫存於本機瀏覽器）`}
            >
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i <= earnedStars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="重新載入教具"
            aria-label="重新載入教具"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            title="產生本頁 QR Code（課堂投影掃描）"
          >
            <QrCode className="w-4 h-4 text-indigo-600" />
            <span className="hidden sm:inline">QR Code</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            title={isFullscreen ? '退出全螢幕' : '全螢幕投影'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-slate-700" />
            ) : (
              <Maximize2 className="w-4 h-4 text-slate-700" />
            )}
            <span className="hidden sm:inline">{isFullscreen ? '退出全螢幕' : '全螢幕'}</span>
          </button>

          <a
            href={aid.entryPath}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors hidden sm:inline-flex"
            title="在新分頁開啟純教具網頁"
            aria-label="在新分頁開啟純教具網頁"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              drawerOpen
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <Info className="w-4 h-4" />
            <span>教學資訊</span>
          </button>
        </div>
      </header>

      {/* Full-bleed Interactive Stage */}
      <main className="relative flex-1 w-full min-h-0 bg-white">
        <iframe
          key={`${aid.slug}-${reloadKey}`}
          src={aid.entryPath}
          title={aid.title}
          className="w-full h-full border-0 block bg-white"
          allow="fullscreen"
        />

        {/* Slide-over Teaching Info Drawer */}
        {drawerOpen && (
          <>
            <div
              className="fixed inset-0 top-12 bg-slate-900/25 z-30"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="fixed right-0 top-12 bottom-0 w-full max-w-sm bg-white border-l border-slate-200 shadow-2xl z-40 flex flex-col overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <h2 className="text-sm font-bold text-slate-900">教學資訊與操作引導</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label="關閉教學資訊"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Curriculum & Tags */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    課程歸屬與類型
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {aid.grade} · {volumeMeta?.shortLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                      {aid.unit} › {aid.subUnit}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-slate-100 text-slate-600">
                      {aid.curriculumCode}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {aid.types.map((t) => {
                      const meta = AID_TYPE_META[t];
                      return (
                        <span
                          key={t}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${meta.colorClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    教具簡介
                  </p>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    <MathText text={aid.summary} />
                  </p>
                </div>

                {/* Audience & Devices */}
                <div className="grid grid-cols-1 gap-3 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">適用對象</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {aid.audience.includes('teacher') && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                          <GraduationCap className="w-3.5 h-3.5" />
                          老師課堂演示
                        </span>
                      )}
                      {aid.audience.includes('student') && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                          <User className="w-3.5 h-3.5" />
                          學生自主探索
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">建議操作裝置</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {aid.devices.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white px-2 py-1 rounded-lg border border-slate-200"
                        >
                          {d === 'desktop' && <Monitor className="w-3.5 h-3.5 text-slate-500" />}
                          {d === 'tablet' && <Tablet className="w-3.5 h-3.5 text-slate-500" />}
                          {d === 'mobile-portrait' && <Smartphone className="w-3.5 h-3.5 text-slate-500" />}
                          {d === 'mobile-landscape' && <Smartphone className="w-3.5 h-3.5 rotate-90 text-slate-500" />}
                          {DEVICE_META[d].label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Teacher & Student Guides */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
                    <h3 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-indigo-600" />
                      老師演示建議
                    </h3>
                    <p className="mt-1.5 text-xs text-indigo-950/80 leading-relaxed">
                      <MathText text={aid.teacherGuide} />
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <h3 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-emerald-600" />
                      學生自學引導
                    </h3>
                    <p className="mt-1.5 text-xs text-emerald-950/80 leading-relaxed">
                      <MathText text={aid.studentGuide} />
                    </p>
                  </div>
                </div>

                {/* Same Unit Quick Switch */}
                {sameUnitAids.length > 1 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      同單元其他教具（{sameUnitAids.length}）
                    </p>
                    <div className="mt-2 space-y-1">
                      {sameUnitAids.map((other) => {
                        const active = other.slug === aid.slug;
                        return (
                          <button
                            key={other.slug}
                            type="button"
                            onClick={() => {
                              onSelectAid(other.slug);
                              setDrawerOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                              active
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <MathText text={other.title} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </main>

      {qrOpen && <QrModal aid={aid} url={shareUrl} onClose={() => setQrOpen(false)} />}
    </div>
  );
}
