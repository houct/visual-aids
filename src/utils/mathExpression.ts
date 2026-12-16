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
