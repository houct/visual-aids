import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react';

/** Keep the original storage keys. New substeps default to their initial values on older saves. */
export function useLessonSession<T extends object>(key: string, initial: T, upgrade?:(saved:T)=>T) {
  const [student, setStudent] = useState<T>(() => {
    try {
      const raw=localStorage.getItem(key);
      if (!raw) return initial;
      const saved=JSON.parse(raw);
      return { ...initial, ...(upgrade?upgrade(saved):saved) };
    } catch {
      return initial;
    }
  });
  const [preview, setPreview] = useState<T | null>(null);
  const [revision, setRevision] = useState(0);
  const teacherExpand = preview !== null;

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(student));
    } catch {
      // Private browsing can disable storage. The current session still works.
    }
  }, [key, student]);

  const setSt = useCallback((update: SetStateAction<T>) => {
    if (!teacherExpand) return setStudent(update);
    setPreview((old) => {
      if (!old) return null;
      return typeof update === 'function' ? (update as (state: T) => T)(old) : update;
    });
  }, [teacherExpand]);

  function resetSession() {
    setStudent(initial);
    setPreview(null);
    setRevision((n) => n + 1); // also reset figure positions, keyboard input and animations
  }

  return {
    st: preview ?? student, setSt, teacherExpand, resetSession, revision,
    toggleTeacher: () => setPreview(teacherExpand ? null : student),
  };
}

/** Only advance while the triggering answer is still current. Reset/unmount cancels the timer. */
export function useAdvanceWhen(ready: boolean, advance: () => void, delay = 1000) {
  const latest = useRef(advance);
  latest.current = advance;
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => latest.current(), delay);
    return () => window.clearTimeout(timer);
  }, [ready, delay]);
}
