import { lazy, Suspense, useEffect, useState } from 'react';
import { AIDS } from './data/aids';
import { labCatalogHref } from './data/labs';
import { getBookChapter, getBookLesson } from './data/books';
import { rememberLesson } from './data/bookshelf';
import { readings } from './data/readings';
import type { GradeId } from './types/aid';
import { useStars } from './utils/stars';
import { HomePage } from './components/HomePage';
import { ExplorePage } from './components/ExplorePage';
import { GuidePage } from './components/GuidePage';
import { AidViewer } from './components/AidViewer';
// Load a book only when opened. Switching lessons must also switch the session key.
const ElectiveB = lazy(() => import('./book/electiveB/ElectiveB'));
const ReadingPage = lazy(() => import('./book/readings/ReadingPage'));
const LabPage = lazy(() => import('./labs/LabPage'));
const Station = lazy(() => import('./labs/registry'));
const Elective = lazy(() => import('./book/electiveA/Elective'));
const GuidedLesson = lazy(() => import('./book/chapter3/GuidedLesson'));
const PolynomialLesson = lazy(() => import('./book/chapter4/PolynomialLesson'));
const SequenceLesson = lazy(() => import('./book/sequences/SequenceLesson'));
const StatisticsLesson = lazy(() => import('./book/statistics/StatisticsLesson'));
const CountingLesson = lazy(() => import('./book/counting/CountingLesson'));
const TrigLesson = lazy(() => import('./book/trig/TrigLesson'));
const TrigFunctionsLesson = lazy(() => import('./book/volume3/TrigFunctionsLesson'));
const GrowthLesson = lazy(() => import('./book/volume3/GrowthLesson'));
const VectorBasics = lazy(() => import('./book/volume3/VectorBasics').then(m => ({default:m.VectorBasics})));
const VectorLesson = lazy(() => import('./book/volume3/VectorLesson'));
const SpaceLesson = lazy(() => import('./book/volume4/SpaceLesson'));
const AppliedLesson = lazy(() => import('./book/volume4/AppliedLesson'));
const slopeLessons = [
  lazy(() => import('./book/chapters/SlopeLesson1').then(m => ({ default: m.SlopeLesson1 }))),
  lazy(() => import('./book/chapters/SlopeLesson2').then(m => ({ default: m.SlopeLesson2 }))),
  lazy(() => import('./book/chapters/SlopeLesson3').then(m => ({ default: m.SlopeLesson3 }))),
  lazy(() => import('./book/chapters/SlopeLesson4').then(m => ({ default: m.SlopeLesson4 }))),
  lazy(() => import('./book/chapters/SlopeLesson5').then(m => ({ default: m.SlopeLesson5 }))),
];

type RouteState =
  | { page: 'home' }
  | { page: 'lab' }
  | { page: 'station'; id: string }
  | { page: 'book'; slug?: string; lessonId?: string; reading?: string; lab?: string }
  | { page: 'reading'; slug: string; part: number }
  | { page: 'grade'; grade: GradeId; unit?: string }
  | { page: 'search'; q: string }
  | { page: 'guide' }
  | { page: 'aid'; slug: string };

const VALID_GRADES = new Set<GradeId>(['10', '11A', '11B', '12甲', '12乙', '跨年級']);

function parseHash(): RouteState {
  const hash = window.location.hash || '#/';
  const [pathPart, queryPart = ''] = hash.split('?');

  if (pathPart === '#/lab/vector2d') return { page: 'lab' };
  const station = pathPart.match(/^#\/lab\/vector2d\/([^/]+)\/?$/);
  if (station) return { page: 'station', id: station[1] };

  const reading = readings.find(item => pathPart === '#/read/' + item.slug);
  if (reading) return { page: 'reading', slug: reading.slug, part: Number(new URLSearchParams(queryPart).get('part')) };

  const bookMatch = pathPart.match(/^#\/book(?:\/([^/]+))?(?:\/([^/]+))?/);
  if (bookMatch) {
    const query = new URLSearchParams(queryPart);
    return {
      page: 'book',
      reading: query.get('reading') ?? undefined,
      lab: query.get('lab') ?? undefined,
      slug: bookMatch[1] ? decodeURIComponent(bookMatch[1]) : undefined,
      lessonId: bookMatch[2] ? decodeURIComponent(bookMatch[2]) : undefined,
    };
  }

  const aidMatch = pathPart.match(/^#\/aid\/([^/]+)/);
  if (aidMatch) {
    return { page: 'aid', slug: decodeURIComponent(aidMatch[1]) };
  }

  const gradeMatch = pathPart.match(/^#\/grade\/([^/]+)/);
  if (gradeMatch) {
    const rawGrade = decodeURIComponent(gradeMatch[1]);
    const grade = VALID_GRADES.has(rawGrade as GradeId) ? (rawGrade as GradeId) : '10';
    const params = new URLSearchParams(queryPart);
    const unit = params.get('unit') || undefined;
    return { page: 'grade', grade, unit };
  }

  if (pathPart.startsWith('#/search')) {
    const params = new URLSearchParams(queryPart);
    return { page: 'search', q: params.get('q') || '' };
  }

  if (pathPart.startsWith('#/guide')) {
    return { page: 'guide' };
  }

  return { page: 'home' };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash());
  const starMap = useStars();

  useEffect(() => {
    if (route.page !== 'book' || !route.slug) return;
    const lesson = getBookLesson(route.slug, route.lessonId ?? '1');
    if (lesson?.status === 'live') rememberLesson(route.slug, lesson.id);
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      const next=parseHash();
      setRoute(next);
      if(next.page!=='reading') window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keep bookmarks and classroom QR codes working without a second history entry.
  useEffect(() => {
    if ((route.page === 'station' && route.id === 'room') ||
        (route.page === 'book' && !route.slug && !route.reading && route.lab === 'room')) {
      window.history.replaceState(window.history.state, '', labCatalogHref());
      setRoute(parseHash());
      return;
    }
    if (route.page === 'book' && route.slug === 'lines-and-slope' && route.lessonId === 'classic') {
      window.history.replaceState(window.history.state, '', '#/book/lines-and-slope/1');
      setRoute(parseHash());
    }
  }, [route]);

  const navigate = (hash: string) => {
    window.location.hash = hash;
  };

  const openAid = (slug: string) => {
    window.location.hash = `#/aid/${encodeURIComponent(slug)}`;
  };

  if (route.page === 'station') {
    if (route.id === 'room') return null;
    return <Suspense fallback={<p className="p-10" role="status">正在開啟實驗裝置…</p>}>
      <Station id={route.id}/>
    </Suspense>;
  }

  if (route.page === 'lab') {
    return <Suspense fallback={<p className="p-10" role="status">正在開啟平面向量實驗室…</p>}>
      <LabPage/>
    </Suspense>;
  }

  if (route.page === 'reading') {
    const item = readings.find(r => r.slug === route.slug)!;
    return <Suspense fallback={<p className="p-10 text-center" role="status">正在翻開選讀…</p>}>
      <ReadingPage key={location.hash} item={item} part={route.part}/>
    </Suspense>;
  }

  if (route.page === 'book') {
    const chapter = route.slug && getBookChapter(route.slug);
    if (chapter && chapter.status === 'live') {
      const lesson = getBookLesson(chapter.slug, route.lessonId ?? '1') ?? chapter.lessons?.[0];
      if (lesson && lesson.status === 'live') {
        const Slope = chapter.slug === 'lines-and-slope' ? slopeLessons[Number(lesson.id)-1] : undefined;
        const Guided = chapter.grade==='12乙' ? ElectiveB : chapter.grade==='12甲' ? Elective :
          ['空間向量','空間中的平面與直線','空間概念與球面坐標'].includes(chapter.unit) ? SpaceLesson :
          ['條件機率與貝氏定理','矩陣','條件機率與矩陣應用'].includes(chapter.unit) ? AppliedLesson :
          chapter.unit === '三角函數' ? TrigFunctionsLesson :
          chapter.unit === '指數與對數函數' ? GrowthLesson :
          lesson.code === 'ⅢA·3-1.1' ? VectorBasics :
          chapter.unit === '平面向量' || chapter.unit === '平面向量與比例' ? VectorLesson :
          chapter.unit === '三角比' ? TrigLesson :
          chapter.unit === '排列組合與機率' ? CountingLesson :
          chapter.unit === '數據分析' ? StatisticsLesson :
          chapter.unit === '數列與級數' ? SequenceLesson :
          lesson.code.startsWith('4-') ? PolynomialLesson : GuidedLesson;
        const props = {
          chapter, lesson, onBack: () => navigate('#/book'),
          onSelectLesson: (id:string) => navigate('#/book/' + chapter.slug + '/' + encodeURIComponent(id)),
        };
        return (
          <Suspense key={lesson.code} fallback={<p className="p-10 text-center" role="status">正在翻開課本…</p>}>
            {Slope ? <Slope {...props} onOpenAid={openAid}/> : <Guided {...props} onNavigate={navigate}/>}
          </Suspense>
        );
      }
    }
    return <HomePage key={route.reading ?? route.lab ?? 'catalog'} catalog reading={route.reading} lab={route.lab} aids={AIDS} starMap={starMap} onNavigate={navigate}/>;
  }

  if (route.page === 'aid') {
    const aid = AIDS.find((a) => a.slug === route.slug);
    if (aid) {
      return (
        <AidViewer
          aid={aid}
          allAids={AIDS}
          earnedStars={starMap[aid.slug] ?? 0}
          onBack={() =>
            navigate(
              `#/grade/${encodeURIComponent(aid.grade)}?unit=${encodeURIComponent(aid.unit)}`
            )
          }
          onSelectAid={openAid}
        />
      );
    }
  }

  if (route.page === 'grade') {
    return (
      <ExplorePage
        mode="grade"
        aids={AIDS}
        starMap={starMap}
        grade={route.grade}
        initialUnit={route.unit}
        onNavigate={navigate}
        onOpenAid={openAid}
      />
    );
  }

  if (route.page === 'search') {
    return (
      <ExplorePage
        mode="search"
        aids={AIDS}
        starMap={starMap}
        searchQuery={route.q}
        onNavigate={navigate}
        onOpenAid={openAid}
      />
    );
  }

  if (route.page === 'guide') {
    return <GuidePage totalAids={AIDS.length} onNavigate={navigate} />;
  }

  return <HomePage aids={AIDS} starMap={starMap} onNavigate={navigate} />;
}

export default App;
