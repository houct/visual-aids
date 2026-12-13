import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  GraduationCap,
  Monitor,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  User,
} from 'lucide-react';
import type { AidItem, AidType, Audience, DeviceTag, GradeId } from '../types/aid';
import { AID_TYPE_META, DEVICE_META, GRADES } from '../types/aid';
import { AidCard } from './AidCard';
import { Navbar } from './Navbar';

interface ExplorePageProps {
  mode: 'grade' | 'search';
  aids: AidItem[];
  grade?: GradeId;
  initialUnit?: string;
  searchQuery?: string;
  onNavigate: (hash: string) => void;
  onOpenAid: (slug: string) => void;
}

const ALL_TYPES: AidType[] = ['demo', 'experiment', 'proof', 'game', 'construction', 'worksheet'];
const ALL_DEVICES: DeviceTag[] = ['desktop', 'tablet', 'mobile-portrait', 'mobile-landscape'];

export function ExplorePage({
  mode,
  aids,
  grade = '10',
  initialUnit,
  searchQuery = '',
  onNavigate,
  onOpenAid,
}: ExplorePageProps) {
  const [selectedTypes, setSelectedTypes] = useState<AidType[]>([]);
  const [selectedAudience, setSelectedAudience] = useState<Audience[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<DeviceTag[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Units belonging ONLY to the current grade
  const gradeUnits = useMemo(() => {
    if (mode !== 'grade') return [];
    const items = aids.filter((a) => a.grade === grade);
    const map = new Map<string, number>();
    for (const a of items) {
      map.set(a.unit, (map.get(a.unit) || 0) + 1);
    }
    return [...map.entries()].map(([unit, count]) => ({ unit, count }));
  }, [aids, grade, mode]);

  // Default to the FIRST unit of this grade (never a hodgepodge of all units!)
  const defaultUnit = gradeUnits[0]?.unit ?? '';
  const [selectedUnit, setSelectedUnit] = useState<string>(() =>
    initialUnit && gradeUnits.some((u) => u.unit === initialUnit) ? initialUnit : defaultUnit
  );

  useEffect(() => {
    if (mode === 'grade') {
      const nextUnit =
        initialUnit && gradeUnits.some((u) => u.unit === initialUnit)
          ? initialUnit
          : gradeUnits[0]?.unit ?? '';
      setSelectedUnit(nextUnit);
      setSelectedTypes([]);
      setSelectedAudience([]);
      setSelectedDevices([]);
    }
  }, [grade, initialUnit, mode, gradeUnits]);

  const filteredAids = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return aids.filter((a) => {
      if (mode === 'grade') {
        if (a.grade !== grade) return false;
        if (selectedUnit && a.unit !== selectedUnit) return false;
      } else if (q) {
        const hay = `${a.title} ${a.unit} ${a.subUnit} ${a.curriculumCode} ${a.grade} ${a.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.some((t) => a.types.includes(t))) return false;
      if (selectedAudience.length > 0 && !selectedAudience.every((aud) => a.audience.includes(aud))) return false;
      if (selectedDevices.length > 0 && !selectedDevices.every((d) => a.devices.includes(d))) return false;
      return true;
    });
  }, [aids, mode, grade, selectedUnit, searchQuery, selectedTypes, selectedAudience, selectedDevices]);

  // Group by subUnit (with 108 curriculum code)
  const groupedSections = useMemo(() => {
    const map = new Map<string, { grade: GradeId; unit: string; subUnit: string; curriculumCode: string; items: AidItem[] }>();
    for (const a of filteredAids) {
      const key = `${a.grade}::${a.unit}::${a.subUnit}`;
      if (!map.has(key)) {
        map.set(key, {
          grade: a.grade,
          unit: a.unit,
          subUnit: a.subUnit,
          curriculumCode: a.curriculumCode,
          items: [],
        });
      }
      map.get(key)!.items.push(a);
    }
    return [...map.values()];
  }, [filteredAids]);

  const advancedFilterCount =
    selectedTypes.length + selectedAudience.length + selectedDevices.length;

  const toggleItem = <T,>(list: T[], item: T, setter: (next: T[]) => void) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const resetFilters = () => {
    setSelectedTypes([]);
    setSelectedAudience([]);
    setSelectedDevices([]);
  };

  const handleSelectUnit = (unit: string) => {
    setSelectedUnit(unit);
    window.history.replaceState(
      null,
      '',
      `#/grade/${encodeURIComponent(grade)}?unit=${encodeURIComponent(unit)}`
    );
  };

  const gradeMeta = GRADES.find((g) => g.id === grade);

  return (
    <div className="min-h-screen flex flex-col math-grid-bg">
      <Navbar
        active={mode === 'search' ? 'search' : grade}
        searchQuery={mode === 'search' ? searchQuery : ''}
        onNavigate={onNavigate}
        onSearchSubmit={(q) =>
          onNavigate(q.trim() ? `#/search?q=${encodeURIComponent(q.trim())}` : '#/grade/10')
        }
      />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Left Sidebar: ONLY this Grade's Units (clean chapter menu) */}
        {mode === 'grade' && (
          <aside className="lg:w-60 shrink-0">
            {/* Mobile Unit Pills */}
            <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1">
              {gradeUnits.map(({ unit, count }) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => handleSelectUnit(unit)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedUnit === unit
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {unit} ({count})
                </button>
              ))}
            </div>

            {/* Desktop Chapter List */}
            <div className="hidden lg:block sticky top-20 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3 space-y-1">
              <div className="px-2.5 pt-1 pb-2 border-b border-slate-100 mb-1.5">
                <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                  {gradeMeta?.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">選擇單元（一章一頁）</p>
              </div>

              {gradeUnits.length > 0 ? (
                gradeUnits.map(({ unit, count }) => {
                  const active = selectedUnit === unit;
                  return (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => handleSelectUnit(unit)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{unit}</span>
                      <span className={`text-xs ${active ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-4 text-xs text-slate-400">本年級教具籌備中</p>
              )}
            </div>
          </aside>
        )}

        {/* Main Right Pane: Focused Single Unit (or Search Results) */}
        <main className="flex-1 min-w-0 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                {mode === 'grade' ? (
                  <>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                      <span className="text-indigo-600 font-semibold">{gradeMeta?.label}</span>
                      {selectedUnit && (
                        <>
                          <ChevronRight className="w-3.5 h-3.5" />
                          <span className="text-slate-700 font-semibold">{selectedUnit}</span>
                        </>
                      )}
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 mt-0.5">
                      {selectedUnit || gradeMeta?.label}
                      <span className="ml-2 text-xs font-medium text-slate-400">
                        {filteredAids.length} 款教具
                      </span>
                    </h1>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-indigo-600 font-semibold">跨年級搜尋結果</p>
                    <h1 className="text-xl font-bold text-slate-900 mt-0.5">
                      「{searchQuery}」
                      <span className="ml-2 text-xs font-medium text-slate-400">
                        找到 {filteredAids.length} 款教具
                      </span>
                    </h1>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {advancedFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    清除篩選
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    filtersOpen || advancedFilterCount > 0
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  進階篩選
                  {advancedFilterCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] leading-none">
                      {advancedFilterCount}
                    </span>
                  )}
                  {filtersOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {filtersOpen && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-400 w-16 shrink-0">教具類型</span>
                  {ALL_TYPES.map((t) => {
                    const meta = AID_TYPE_META[t];
                    const active = selectedTypes.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleItem(selectedTypes, t, setSelectedTypes)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : meta.dotClass}`} />
                        {meta.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-x-6 gap-y-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-400 w-16 shrink-0">適用對象</span>
                    <button
                      type="button"
                      onClick={() => toggleItem(selectedAudience, 'teacher', setSelectedAudience)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                        selectedAudience.includes('teacher')
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      老師演示
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleItem(selectedAudience, 'student', setSelectedAudience)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                        selectedAudience.includes('student')
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      學生自學
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-400 shrink-0">適用裝置</span>
                    {ALL_DEVICES.map((d) => {
                      const active = selectedDevices.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleItem(selectedDevices, d, setSelectedDevices)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {d === 'desktop' && <Monitor className="w-3.5 h-3.5" />}
                          {d === 'tablet' && <Tablet className="w-3.5 h-3.5" />}
                          {d === 'mobile-portrait' && <Smartphone className="w-3.5 h-3.5" />}
                          {d === 'mobile-landscape' && <Smartphone className="w-3.5 h-3.5 rotate-90" />}
                          {DEVICE_META[d].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Focused SubUnit Sections */}
          {groupedSections.length > 0 ? (
            <div className="space-y-7 pb-10">
              {groupedSections.map((sec) => (
                <section key={`${sec.grade}-${sec.unit}-${sec.subUnit}`} className="space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {mode === 'search' && (
                        <span className="text-xs font-semibold text-indigo-600">
                          {sec.grade} · {sec.unit} ›
                        </span>
                      )}
                      <h2 className="text-base font-bold text-slate-900">{sec.subUnit}</h2>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200/80">
                        {sec.curriculumCode}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{sec.items.length} 款</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {sec.items.map((aid) => (
                      <AidCard key={aid.slug} aid={aid} onOpen={onOpenAid} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="text-base font-bold text-slate-800">
                {mode === 'grade' && gradeUnits.length === 0
                  ? '本年級教具正在陸續製作中'
                  : '目前沒有符合篩選條件的教具'}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                {mode === 'grade' && gradeUnits.length === 0
                  ? '歡迎先逛逛高一、高二數A、高三數甲或趣味遊戲！'
                  : '試著清除部分進階篩選或換個關鍵字看看。'}
              </p>
              {advancedFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  清除進階篩選
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
