// 按章核對各版的節次、固定網址和堂數。課名與目標由正式課本目錄管理。
type Section = readonly [slug: string, count: number];
export const thirdVolumePlan: Record<'vol-3a'|'vol-3b', Section[][]> = {
  'vol-3a': [
    [['radians-a',3],['trig-graphs-a',4],['angle-identities-a',3],['wave-sums-a',2]],
    [['exponential-graphs-a',3],['log-laws-a',3],['log-graphs-a',3]],
    [['vector-combinations-a',3],['dot-products-a',3],['determinants-a',2]],
  ],
  'vol-3b': [
    [['sectors-b',3],['periodic-models-b',3]],
    [['growth-models-b',3],['log-scales-b',3]],
    [['resultant-vectors-b',3],['golden-ratio-b',2]],
  ],
};
