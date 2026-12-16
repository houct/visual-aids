import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  GraduationCap,
  Monitor,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Star,
  Tablet,
  User,
} from 'lucide-react';
import type { AidItem, AidType, Audience, DeviceTag, GradeId } from '../types/aid';
import { AID_TYPE_META, DEVICE_META, GRADES } from '../types/aid';
import { CURRICULUM } from '../data/curriculum';
import { getLiveChaptersForSubUnit } from '../data/books';
import { sumStarStats, type StarMap } from '../utils/stars';
import { AidCard } from './AidCard';
import { Navbar } from './Navbar';

interface ExplorePageProps {
  mode: 'grade' | 'search';
  aids: AidItem[];
  starMap: StarMap;
  grade?: GradeId;
  initialUnit?: string;
  searchQuery?: string;
  onNavigate: (hash: string) => void;
  onOpenAid: (slug: string) => void;
}

const ALL_TYPES: AidType[] = ['demo', 'experiment', 'proof', 'game', 'construction', 'worksheet'];
const ALL_DEVICES: DeviceTag[] = ['desktop', 'tablet', 'mobile-portrait', 'mobile-landscape'];

const GRADE_ACCENTS: Record<
  GradeId,
  { activeBg: string; labelText: string; badgeBg: string; numBg: string }
> = {
  '10': { activeBg: 'bg-indigo-600', labelText: 'text-indigo-600', badgeBg: 'bg-indigo-50 text-indigo-700', numBg: 'bg-indigo-600 text-white' },
  '11A': { activeBg: 'bg-violet-600', labelText: 'text-violet-600', badgeBg: 'bg-violet-50 text-violet-700', numBg: 'bg-violet-600 text-white' },
  '11B': { activeBg: 'bg-fuchsia-600', labelText: 'text-fuchsia-600', badgeBg: 'bg-fuchsia-50 text-fuchsia-700', numBg: 'bg-fuchsia-600 text-white' },
  '12甲': { activeBg: 'bg-emerald-600', labelText: 'text-emerald-600', badgeBg: 'bg-emerald-50 text-emerald-700', numBg: 'bg-emerald-600 text-white' },
  '12乙': { activeBg: 'bg-teal-600', labelText: 'text-teal-600', badgeBg: 'bg-teal-50 text-teal-700', numBg: 'bg-teal-600 text-white' },
  '跨年級': { activeBg: 'bg-amber-500', labelText: 'text-amber-600', badgeBg: 'bg-amber-50 text-amber-700', numBg: 'bg-amber-500 text-white' },
};

export function ExplorePage({
  mode,
  aids,
  starMap,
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

  const accent = GRADE_ACCENTS[grade];

  const gradeUnits = useMemo(() => {
    if (mode !== 'grade') return [];
    const defs = CURRICULUM[grade] ?? [];
    const items = aids.filter((a) => a.grade === grade);
    const byUnit = new Map<string, AidItem[]>();
    for (const a of items) {
      if (!byUnit.has(a.unit)) byUnit.set(a.unit, []);
      byUnit.get(a.unit)!.push(a);
    }
    const result = defs.map((u) => {
      const unitItems = byUnit.get(u.name) ?? [];
      const st = sumStarStats(unitItems, starMap);
      return {
        unit: u.name,
        count: unitItems.length,
        allStarred: st.max > 0 && st.earned === st.max,
        subUnits: u.subUnits,
      };
    });
    for (const [unit, unitItems] of byUnit.entries()) {
      if (!result.some((r) => r.unit === unit)) {
        const st = sumStarStats(unitItems, starMap);
        result.push({
          unit,
          count: unitItems.length,
          allStarred: st.max > 0 && st.earned === st.max,
          subUnits: [],
        });
      }
    }
    return result;
  }, [aids, grade, mode, starMap]);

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

  const unitStarStats = useMemo(() => sumStarStats(filteredAids, starMap), [filteredAids, starMap]);

  const advancedFilterCount =
    selectedTypes.length + selectedAudience.length + selectedDevices.length;

  const groupedSections = useMemo(() => {
    if (mode === 'grade') {
      const unitDef = gradeUnits.find((u) => u.unit === selectedUnit);
      const map = new Map<
        string,
        { grade: GradeId; unit: string; subUnit: string; curriculumCode: string; items: AidItem[] }
      >();

      if (unitDef && advancedFilterCount === 0) {
        for (const su of unitDef.subUnits) {
          map.set(su.name, {
            grade,
            unit: selectedUnit,
            subUnit: su.name,
            curriculumCode: su.curriculumCode,
            items: [],
          });
        }
      }

      for (const a of filteredAids) {
        if (!map.has(a.subUnit)) {
          map.set(a.subUnit, {
            grade: a.grade,
            unit: a.unit,
            subUnit: a.subUnit,
            curriculumCode: a.curriculumCode,
            items: [],
          });
        }
        map.get(a.subUnit)!.items.push(a);
      }
      return [...map.values()];
    }

    const map = new Map<
      string,
      { grade: GradeId; unit: string; subUnit: string; curriculumCode: string; items: AidItem[] }
    >();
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
  }, [filteredAids, mode, grade, selectedUnit, gradeUnits, advancedFilterCount]);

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
        {/* Left Sidebar: Clean Unit Directory (no cluttered star numbers; tiny gold star if 100% mastered) */}
        {mode === 'grade' && (
          <aside className="lg:w-64 shrink-0">
            <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1">
              {gradeUnits.map(({ unit, count }) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => handleSelectUnit(unit)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedUnit === unit
                      ? `${accent.activeBg} text-white shadow-sm`
                      : count > 0
                        ? 'bg-white text-slate-700 border border-slate-200'
                        : 'bg-white/70 text-slate-400 border border-slate-200/70'
                  }`}
                >
                  {unit} ({count})
                </button>
              ))}
            </div>

            <div className="hidden lg:block sticky top-20 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3 space-y-1">
              <div className="px-2.5 pt-1 pb-2 border-b border-slate-100 mb-1.5">
                <p className={`text-[11px] font-bold uppercase tracking-wider ${accent.labelText}`}>
                  {gradeMeta?.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">108 課綱單元目錄</p>
              </div>

              {gradeUnits.map(({ unit, count, allStarred }) => {
                const active = selectedUnit === unit;
                return (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => handleSelectUnit(unit)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      active
                        ? `${accent.activeBg} text-white shadow-sm`
                        : count > 0
                          ? 'text-slate-700 hover:bg-slate-100'
                          : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      {unit}
                      {allStarred && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                    </span>
                    <span
                      className={`text-xs ${
                        active ? 'text-white/80' : count > 0 ? 'text-slate-400' : 'text-slate-300'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Right Main Pane */}
        <main className="flex-1 min-w-0 space-y-5">
          {/* Unit Title Header + Conditional Unit Star Progress + Collapsible Filters */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                {mode === 'grade' ? (
                  <>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                      <span className={`font-semibold ${accent.labelText}`}>{gradeMeta?.label}</span>
                      {selectedUnit && (
                        <>
                          <ChevronRight className="w-3.5 h-3.5" />
                          <span className="text-slate-700 font-semibold">{selectedUnit}</span>
                        </>
                      )}
                    </div>
                    <h1 className="text-xl font-extrabold text-slate-900 mt-0.5 flex items-center gap-2.5 flex-wrap">
                      <span>{selectedUnit || gradeMeta?.label}</span>
                      <span className="text-xs font-medium text-slate-400">
                        {filteredAids.length} 款教具
                      </span>
                    </h1>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-indigo-600 font-semibold">{searchQuery ? '跨年級搜尋結果' : '全站教具'}</p>
                    <h1 className="text-xl font-extrabold text-slate-900 mt-0.5">
                      {searchQuery ? `「${searchQuery}」` : '數學實驗室'}
                      <span className="ml-2 text-xs font-medium text-slate-400">
                        找到 {filteredAids.length} 款教具
                      </span>
                    </h1>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Unit Star Progress Badge (ONLY when unit has 5-star aids!) */}
                {unitStarStats.max > 0 && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>
                      {unitStarStats.earned} / {unitStarStats.max}
                    </span>
                  </div>
                )}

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

          {/* Distinct SubUnit Section Containers (crystal-clear visual separation!) */}
          {groupedSections.length > 0 ? (
            <div className="space-y-5 pb-10">
              {groupedSections.map((sec, idx) => {
                const subStars = sumStarStats(sec.items, starMap);
                const numLabel = String(idx + 1).padStart(2, '0');
                return (
                  <section
                    key={`${sec.grade}-${sec.unit}-${sec.subUnit}`}
                    className="bg-white/85 backdrop-blur-sm rounded-2xl border border-slate-200/85 shadow-sm p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-extrabold font-mono shrink-0 ${
                            sec.items.length > 0 ? accent.numBg : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {numLabel}
                        </span>
                        {mode === 'search' && (
                          <span className="text-xs font-semibold text-indigo-600">
                            {sec.grade} · {sec.unit} ›
                          </span>
                        )}
                        <h2 className={`text-base font-extrabold ${sec.items.length > 0 ? 'text-slate-900' : 'text-slate-400'}`}>
                          {sec.subUnit}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200/80">
                          {sec.curriculumCode}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {subStars.max > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/90">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {subStars.earned} / {subStars.max}
                          </span>
                        )}
                        <span className="text-xs font-medium text-slate-400">
                          {sec.items.length > 0 ? `${sec.items.length} 款` : '籌備中'}
                        </span>
                      </div>
                    </div>

                    {(() => {
                      const bookChs = getLiveChaptersForSubUnit(sec.grade, sec.unit, sec.subUnit);
                      if (bookChs.length === 0) return null;
                      return (
                        <div className="space-y-2">
                          {bookChs.map((ch) => (
                            <button
                              key={ch.slug}
                              type="button"
                              onClick={() => onNavigate(`#/book/${encodeURIComponent(ch.slug)}`)}
                              className="w-full text-left group rounded-xl border border-indigo-200/90 bg-gradient-to-r from-indigo-50/85 via-white to-sky-50/70 px-4 py-3 flex items-center justify-between gap-3 hover:border-indigo-400 hover:shadow-sm transition-all"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                                  <BookMarked className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold text-indigo-600">
                                    互動課本・Mathigon 閱讀版（含 {ch.figureCount} 張內嵌動態插圖＋名詞辭典）
                                  </div>
                                  <div className="text-sm font-extrabold text-slate-900 truncate group-hover:text-indigo-700">
                                    {ch.code} {ch.title}
                                  </div>
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold shrink-0">
                                翻開閱讀
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                              </span>
                            </button>
                          ))}
                        </div>
                      );
                    })()}

                    {sec.items.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {sec.items.map((aid) => (
                          <AidCard
                            key={aid.slug}
                            aid={aid}
                            earnedStars={starMap[aid.slug] ?? 0}
                            showSubUnitMeta={mode === 'search'}
                            onOpen={onOpenAid}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-50/80 border border-dashed border-slate-200 text-xs text-slate-500">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>
                          本子單元互動教具正在規劃開發中（對應 108 課綱 <span className="font-mono font-semibold text-slate-600">{sec.curriculumCode}</span>），敬請期待。
                        </span>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="text-base font-bold text-slate-800">目前沒有符合篩選條件的教具</p>
              <p className="text-sm text-slate-500 mt-1">試著清除部分進階篩選或換個關鍵字看看。</p>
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
