// Only route-independent metadata belongs in the chapter catalogue.
export const vectorRoom = {
  title: '平面向量實驗室',
  chapter: '第三冊 A · 第 3 章',
  base: '#/lab/vector2d',
  stations: [
    {id:'move', title:'向量搬運台', topic:'相等向量', question:'搬到別處，還是同一支向量嗎？', ready:true},
    {id:'relay', title:'向量接力場', topic:'向量加減', question:'繞一段路，終點會變嗎？', ready:false},
    {id:'mix', title:'向量調色盤', topic:'線性組合', question:'兩個方向，能走到哪裡？', ready:true},
    {id:'shadow', title:'向量投影機', topic:'正射影', question:'方向反過來，影子會移動嗎？', ready:false},
    {id:'extrema', title:'內積極值實驗台', topic:'內積', question:'轉到哪裡，內積最大？', ready:false},
    {id:'area', title:'面積變形台', topic:'行列式', question:'推歪一條邊，面積會變嗎？', ready:false},
  ],
} as const;

export type VectorStation = typeof vectorRoom.stations[number];
export const stationHref = (id:VectorStation['id']) => vectorRoom.base+'/'+id;
export const labCatalogHref = (id:VectorStation['id']|'free'|'vector2d'='vector2d') => '#/book?lab='+id;
