import { readingList } from './bookshelf';

// Lessons add entry points in the textbook. References are one-way links from an article.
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
  {
    slug: 'shoelace', series: '數學探索', category: '鞋帶公式', minutes: 15,
    level: '高中入門', prior: '坐標、三角形面積、向量加減',
    title: '沿著地界走一圈，為什麼能算出面積？',
    intro: '同一塊地，兩份測量結果，一份是 15 平方公尺，另一份是 21。只改算式裡的一個符號，能讓兩人算出相同的答案嗎？',
    sections: ['兩張測量單差在哪裡？','刪掉一塊，還是減掉一塊？','凹口向右滑，土地會變大嗎？','誰替三角形決定正負？','反向走，換個起點呢？','公式也會算出零？'],
    lessons: [], references: ['ⅢA·3-3.1','ⅢA·3-3.2'],
  },
  {
    slug: 'midpoints', series: '數學探索', category: '中點四邊形', minutes: 18,
    level: '高中入門', prior: '中點、向量加減與實數倍、三角形面積',
    title: '只剩四個中點，能找回原來的四邊形嗎？',
    intro: '一張圖只剩四個記號，依序標著四條邊的中點。兩位同學各自補回四個頂點，畫出的形狀卻不一樣。誰畫錯了？',
    sections: ['拉動一角，什麼不變？','兩支箭頭為什麼一樣？','怎麼得到正方形？','四個角分走多少面積？','從中點倒著畫回去','同一組中點，幾種原圖？'],
    lessons: [], references: ['ⅢA·3-1.2','ⅢA·3-1.3'],
  },
  {
    slug: 'euler-line', series: '數學專題', category: '歐拉線', minutes: 18,
    level: '高中進階', prior: '位置向量、向量加減與實數倍、內積',
    title: '外心、重心、垂心，為什麼排成一直線？',
    intro: '只留下外心和重心，能找回垂心嗎？從一支垂直於邊的箭頭出發，看看三條高怎麼找到同一個交點。',
    sections: ['藏起來的第三個點','把原點放在哪裡最省事？','一支垂直於 BC 的箭頭','另外兩條高也會通過嗎？','同一個和，為什麼要除以三？','直角、鈍角與正三角形'],
    lessons: [], references: ['ⅢA·3-2.2','ⅢA·3-1.4'],
  },
  {
    slug: 'ceva-menelaus', series: '數學專題', category: '共點與共線', minutes: 22,
    level: '高中進階', prior: '三角形面積比、相似三角形、向量的線性組合',
    title: '西瓦定理與孟氏定理，為什麼只差一個負號？',
    intro: '在三角形的兩邊各固定一點。想讓三條線交在一點，或讓三個點排成一線，第三個點各該放在哪裡？',
    sections: ['第三條線該往哪裡畫？','三個比，相乘會怎樣？','把線段比換成面積比','讓三個點排成一直線','負號從哪裡來？','同一個比，兩個分點'],
    lessons: [], references: ['ⅢA·3-1.4','ⅢA·3-1.3'],
  },
] as const;

export type Reading = typeof readings[number];
export type ReadingSlug = Reading['slug'];
export const readingReferences = (item: Reading) => 'references' in item ? item.references : item.lessons;
export const primaryLesson = (item: Reading) => readingList.find(r=>r.lesson.code===readingReferences(item)[0])!;
export const readingUrl = (item: Reading, part?:number) => '#/read/' + item.slug + (part?'?part='+part:'');
