import { useEffect, useState } from 'react';
import type { AidItem } from '../types/aid';

const STORAGE_KEY = 'houct_visual_aids_stars_v1';
const CHANGE_EVENT = 'houct-stars-changed';

export type StarMap = Record<string, number>;

export function loadStars(): StarMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as StarMap;
  } catch {
    // ignore storage errors
  }
  return {};
}

export function saveStarProgress(slug: string, stars: number): StarMap {
  const clamped = Math.max(0, Math.min(5, Math.round(stars)));
  const current = loadStars();
  const prev = current[slug] ?? 0;
  if (clamped > prev) {
    const next = { ...current, [slug]: clamped };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { slug, stars: clamped } }));
    return next;
  }
  return current;
}

export function useStars(): StarMap {
  const [stars, setStars] = useState<StarMap>(() => loadStars());

  useEffect(() => {
    const refresh = () => setStars(loadStars());
    const onMessage = (e: MessageEvent) => {
      const data = e.data;
      if (
        data &&
        typeof data === 'object' &&
        data.type === 'AID_STARS' &&
        typeof data.slug === 'string' &&
        typeof data.stars === 'number'
      ) {
        saveStarProgress(data.slug, data.stars);
      }
    };
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  return stars;
}

export function sumStarStats(items: AidItem[], starMap: StarMap) {
  const starAids = items.filter((a) => a.hasStars);
  const max = starAids.length * 5;
  const earned = starAids.reduce((acc, a) => acc + Math.min(5, starMap[a.slug] ?? 0), 0);
  return { earned, max, starAidCount: starAids.length };
}
