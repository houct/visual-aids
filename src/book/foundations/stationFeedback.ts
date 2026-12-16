// Three fields include the center. Two fields ask only for the two ordered solutions.
export function stationFeedback(value:number|null,answers:number[],index:number,fallback:string) {
  if(value===null)return '請檢查算式和括號是否完整，再按確認。';
  const same=(n:number)=>Math.abs(value-n)<1e-9;
  if(same(answers[index]))return null;
  if(answers.length===1)return value<0?'平方根取非負值。想想兩個點之間的距離會是負數嗎？':fallback;
  const start=answers.length-2;
  const left=answers[start], right=answers[start+1];
  const center=(left+right)/2, radius=(right-left)/2;
  if(index<start)return same(-center)?'把你填的數代入 x＋3，結果是 0 嗎？中心要讓絕對值裡的式子等於 0。':fallback;
  if(same(right))return '你找到的是較大的解。從同一個中心往左量，較小的解在哪裡？';
  if(same(left))return '這個解已經記下了。換到中心的另一側，找另一個位置。';
  if(same(center))return '你填的是中心。從這裡出發，還要走幾格？';
  if(same(-center))return '先找出讓絕對值裡的式子等於 0 的位置，再從這裡量距離。';
  if(same(radius)||same(-radius))return '你填的是從中心移動的格數或座標差。題目要找的是走完後的位置。';
  if(center===3&&radius===4&&same(center+(index===start?-8:8)))
    return '8 是兩倍的距離。把 |2x − 6| 寫成 2|x − 3|，再把等式兩邊同除以 2。';
  if(center===7&&same(14))return '14 是兩解的和。請分別填入離 7 恰好 4 格的兩個位置。';
  if(index===start&&value>center)return '這個位置在中心右邊。先往左量，找較小的解。';
  if(index>start&&value<center)return '這個位置在中心左邊。較大的解在哪一側？';
  return '代回原式，看看兩邊相等嗎？'+fallback;
}
