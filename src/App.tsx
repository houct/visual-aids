import { useEffect, useState } from 'react';
import { AIDS } from './data/aids';
import { getBookChapter, getBookLesson } from './data/books';
import type { GradeId } from './types/aid';
import { useStars } from './utils/stars';
import { HomePage } from './components/HomePage';
import { ExplorePage } from './components/ExplorePage';
import { GuidePage } from './components/GuidePage';
import { AidViewer } from './components/AidViewer';
import { CoursesPage } from './components/CoursesPage';
import { LinesAndSlopeChapter } from './book/chapters/LinesAndSlopeChapter';
import { SlopeLesson1 } from './book/chapters/SlopeLesson1';
import { SlopeLesson2 } from './book/chapters/SlopeLesson2';
import { SlopeLesson3 } from './book/chapters/SlopeLesson3';
import { SlopeLesson4 } from './book/chapters/SlopeLesson4';
import { SlopeLesson5 } from './book/chapters/SlopeLesson5';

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

  const navigate = (hash: string) => {
    window.location.hash = hash;
  };

  const openAid = (slug: string) => {
    window.location.hash = `#/aid/${encodeURIComponent(slug)}`;
  };

  if (route.page === 'book') {
    if (route.slug === 'lines-and-slope') {
      const ch = getBookChapter('lines-and-slope');
      if (ch) {
        if (route.lessonId === 'classic') {
          return (
            <LinesAndSlopeChapter
              chapter={ch}
              onBack={() => navigate('#/book')}
              onOpenAid={openAid}
            />
          );
        }
        const targetLessonId = route.lessonId || '1';
        const lesson = getBookLesson('lines-and-slope', targetLessonId) ?? getBookLesson('lines-and-slope', '1');
        if (lesson && lesson.id === '5') {
          return (
            <SlopeLesson5
              chapter={ch}
              lesson={lesson}
              onBack={() => navigate('#/book')}
              onOpenAid={openAid}
              onSelectLesson={(id) => navigate(`#/book/lines-and-slope/${encodeURIComponent(id)}`)}
              onOpenClassic={() => navigate('#/book/lines-and-slope/classic')}
            />
          );
        }
        if (lesson && lesson.id === '4') {
          return (
            <SlopeLesson4
              chapter={ch}
              lesson={lesson}
              onBack={() => navigate('#/book')}
              onOpenAid={openAid}
              onSelectLesson={(id) => navigate(`#/book/lines-and-slope/${encodeURIComponent(id)}`)}
              onOpenClassic={() => navigate('#/book/lines-and-slope/classic')}
            />
          );
        }
        if (lesson && lesson.id === '3') {
          return (
            <SlopeLesson3
              chapter={ch}
              lesson={lesson}
              onBack={() => navigate('#/book')}
              onOpenAid={openAid}
              onSelectLesson={(id) => navigate(`#/book/lines-and-slope/${encodeURIComponent(id)}`)}
              onOpenClassic={() => navigate('#/book/lines-and-slope/classic')}
            />
          );
        }
        if (lesson && lesson.id === '2') {
          return (
            <SlopeLesson2
              chapter={ch}
              lesson={lesson}
              onBack={() => navigate('#/book')}
              onOpenAid={openAid}
              onSelectLesson={(id) => navigate(`#/book/lines-and-slope/${encodeURIComponent(id)}`)}
              onOpenClassic={() => navigate('#/book/lines-and-slope/classic')}
            />
          );
        }
        if (lesson && lesson.id === '1') {
          return (
            <SlopeLesson1
              chapter={ch}
              lesson={lesson}
              onBack={() => navigate('#/book')}
              onOpenAid={openAid}
              onSelectLesson={(id) => navigate(`#/book/lines-and-slope/${encodeURIComponent(id)}`)}
              onOpenClassic={() => navigate('#/book/lines-and-slope/classic')}
            />
          );
        }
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
