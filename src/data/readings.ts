// A reading can be reached from several lessons without entering the lesson progress list.
export const readings = [
  {
    slug: 'city-circle', series: '數學探索', category: '幾何實驗', minutes: 8,
    level: '高中入門', prior: '坐標、絕對值、畢氏定理',
    title: '只能沿街走時，圓會變成菱形嗎？',
    intro: '你和朋友約在離車站四格遠的路口。光憑這句話，你們找得到彼此嗎？',
    sections: ['同一個路口，兩種距離', '最短的路只有一條嗎？', '把一樣遠的點連起來', '繞一圈，會走幾格？', '正方形也可以是圓嗎？', '換你找出移動規則'],
    lessons: ['1-2.1', '3-3.1', 'Ⅱ·3-3.1'],
  },
  {
    slug: 'common-measure', series: '數學專題', category: '數學史與證明', minutes: 14,
    level: '高中進階', prior: '畢氏定理、全等三角形、反證法',
    title: '正方形的邊與對角線，有共同的量尺嗎？',
    intro: '把尺上的刻度分得愈來愈細，有沒有一天，兩個長度都能剛好量完？',
    sections: ['差一點，還是剛剛好？', '從量尺到整數比', '在大正方形上作圖', '最短的邊還能更短？', '倒著走，逼近根號二', '回到古希臘的量尺'],
    lessons: ['1-1.4', 'Ⅱ·4-1.2', 'Ⅱ·1-2.1'],
  },
] as const;

export type Reading = typeof readings[number];
export const readingUrl = (item: Reading) => '#/read/' + item.slug;
