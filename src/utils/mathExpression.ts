// Only parse arithmetic. A partly filled template, undefined operation or extra token fails the whole answer.
export function numericValue(raw: string): number | null {
  if (!raw || raw.length > 160) return null;
  // Fold full-width input only. Normalizing all of Unicode would turn 2² into 22.
  const text = raw.replace(/[！-～]/g, c => c.normalize('NFKC'))
    .replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
  const tokens = text.match(/sqrt|\d+(?:\.\d*)?|\.\d+|\S/g) ?? [];
  let i = 0;
  function take(token: string) {
    if (tokens[i] !== token) return false;
    i++;
    return true;
  }
  function primary(): number {
    if (take('(')) {
      const x = sum();
      return take(')') ? x : NaN;
    }
    if (take('√') || take('sqrt')) return Math.sqrt(primary());
    const s = tokens[i];
    if (!s || !/^[\d.]/.test(s)) return NaN;
    i++;
    return Number(s);
  }
  // Exponents associate to the right, and −2^2 means −(2^2).
  function signedPower(): number {
    if (take('-')) return -signedPower();
    if (take('+')) return signedPower();
    const base = primary();
    if (!take('^')) return base;
    const exponent = signedPower();
    if (!Number.isFinite(base) || !Number.isFinite(exponent) || (base === 0 && exponent === 0)) return NaN;
    const power = base ** exponent;
    return Number.isFinite(power) ? power : NaN;
  }
  function product(): number {
    let x = signedPower();
    while (i < tokens.length) {
      if (take('*')) x *= signedPower();
      else if (take('/')) {
        const y = signedPower();
        if (y === 0) return NaN;
        x /= y;
      } else break;
      if (!Number.isFinite(x)) return NaN;
    }
    return x;
  }
  function sum(): number {
    let x = product();
    while (i < tokens.length) {
      if (take('+')) x += product();
      else if (take('-')) x -= product();
      else break;
    }
    return x;
  }
  const value = sum();
  return i === tokens.length && Number.isFinite(value) ? value : null;
}

export function matchesAnswer(raw: string, answers: string[]) {
  const value = numericValue(raw);
  return value !== null && answers.some(answer => {
    const target = numericValue(answer);
    return target !== null && Math.abs(value - target) < 1e-9;
  });
}

/** Only for blanks asking for one reduced fraction. MathLive emits (a)/(b). */
export function fractionFeedback(raw:string, target:string, hint:string):string | null {
  const format='請用分數鍵輸入整數分子和正整數分母，例如 2/3。';
  if (raw.length>160) return format;
  const s=raw.replace(/[！-～]/g,c=>c.normalize('NFKC')).replace(/−/g,'-').trim();
  if (/^[+-]?(?:\d*\.\d+|\d+\.)$/.test(s))
    return '你輸入的是有限小數。這題要用最簡分數表示，請填入分子和分母。';
  const parts=s.match(/^(-?\d+|\(\s*-?\d+\s*\))\s*\/\s*(-?\d+|\(\s*-?\d+\s*\))$/);
  if (!parts) return format;
  const a=BigInt(parts[1].replace(/[()]/g,'')), b=BigInt(parts[2].replace(/[()]/g,''));
  const [p,q]=target.split('/').map(BigInt);
  if (!b) return '分母不能是 0。請檢查分母的算式。';
  if (b<0n) return '請把負號移到分子，讓分母是正整數。';
  if (a*q===b*p) {
    if (a===p && b===q) return null;
    return '數值正確，還可以約分。找出分子和分母的公因數，再把兩者同除以它。';
  }
  if (p>0n && p<q && a>=b) return '原數介於 0 和 1 之間。看看分子和分母的位置是否放反了。';
  if (a>0n && /^10+$/.test(String(b)))
    return '這個分數只寫出了有限位小數。若原數是循環小數，要先消去循環部分。';
  return hint;
}

/** A bound must be the adjacent tick on the requested decimal grid. */
export function boundFeedback(value:number|null, target:number, radicand:number, places:number, upper:boolean) {
  const unit=['整數','十分位小數','百分位小數'][places];
  const scale=10**places;
  if(value===null) return '請檢查算式有沒有寫完整，再按確認。';
  if(value<=0) return '先在數線上找到正的平方根。這題的兩個端點都在 0 的右邊。';
  if(places && value===Math.round(target*scale))
    return '直接填數線上的長度，不必乘以 '+scale+'。先找出根號落在哪兩個整數之間。';
  const tick=Math.round(value*scale);
  if(Math.abs(value-tick/scale)>1e-12) return '這一題要填'+unit+'。每一格長 '+1/scale+'，看看你的數有沒有落在刻度上。';
  if(tick===Math.round(target*scale)) return null;
  const square=tick*tick;
  const goal=radicand*scale*scale;
  if(upper && square<=goal) return '上界要比根號大。你填的數平方後還沒超過 '+radicand+'，往右試試。';
  if(!upper && square>=goal) return '下界要比根號小。你填的數平方後超過 '+radicand+'，往左試試。';
  return upper?'這個數確實比較大，但中間還有刻度。上界和下界只差 '+1/scale+'。':
    '這個數確實比較小。再往右一格，平方後是否仍小於 '+radicand+'？';
}
