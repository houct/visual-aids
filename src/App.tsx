import { lazy, Suspense, useEffect, useState } from 'react';
import { AIDS } from './data/aids';
import { getBookChapter, getBookLesson } from './data/books';
import type { GradeId } from './types/aid';
import { useStars } from './utils/stars';
import { HomePage } from './components/HomePage';
import { ExplorePage } from './components/ExplorePage';
import { GuidePage } from './components/GuidePage';
import { AidViewer } from './components/AidViewer';
import { CoursesPage } from './components/CoursesPage';
// Load a book only when opened. Switching lessons must also switch the session key.
const GuidedLesson = lazy(() => import('./book/chapter3/GuidedLesson'));
const slopeLessons = [
  lazy(() => import('./book/chapters/SlopeLesson1').then(m => ({ default: m.SlopeLesson1 }))),
  lazy(() => import('./book/chapters/SlopeLesson2').then(m => ({ default: m.SlopeLesson2 }))),
  lazy(() => import('./book/chapters/SlopeLesson3').then(m => ({ default: m.SlopeLesson3 }))),
  lazy(() => import('./book/chapters/SlopeLesson4').then(m => ({ default: m.SlopeLesson4 }))),
  lazy(() => import('./book/chapters/SlopeLesson5').then(m => ({ default: m.SlopeLesson5 }))),
];

type RouteState =
  | { page: 'home' }
  | { page: 'book'; slug?: string; lessonId?: string }
  | { page: 'grade'; grade: GradeId; unit?: string }
  | { page: 'search'; q: string }
  | { page: 'guide' }
  | { page: 'aid'; slug: string };

const VALID_GRADES = new Set<GradeId>(['10', '11A', '11B', '12甲', '12乙', '跨年級']);

function parseHash(): RouteState {
  const hash = window.location.hash || '#/';
  const [pathPart, queryPart = ''] = hash.split('?');

  const bookMatch = pathPart.match(/^#\/book(?:\/([^/]+))?(?:\/([^/]+))?/);
  if (bookMatch) {
    return {
      page: 'book',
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
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keep bookmarks and classroom QR codes working without a second history entry.
  useEffect(() => {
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

  if (route.page === 'book') {
    const chapter = route.slug && getBookChapter(route.slug);
    if (chapter && chapter.status === 'live') {
      const lesson = getBookLesson(chapter.slug, route.lessonId ?? '1') ?? chapter.lessons?.[0];
      if (lesson && lesson.status === 'live') {
        const Slope = chapter.slug === 'lines-and-slope' ? slopeLessons[Number(lesson.id)-1] : undefined;
        const props = {
          chapter, lesson, onBack: () => navigate('#/book'),
          onSelectLesson: (id:string) => navigate('#/book/' + chapter.slug + '/' + encodeURIComponent(id)),
        };
        return (
          <Suspense key={lesson.code} fallback={<p className="p-10 text-center" role="status">正在翻開課本…</p>}>
            {Slope ? <Slope {...props} onOpenAid={openAid}/> : <GuidedLesson {...props} onNavigate={navigate}/>}
          </Suspense>
        );
      }
    }
    return <CoursesPage onNavigate={navigate} />;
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

  return <HomePage aids={AIDS} starMap={starMap} onNavigate={navigate} onOpenAid={openAid} />;
}

export default App;
