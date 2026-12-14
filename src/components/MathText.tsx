import type { ReactNode } from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

const SUP_TO_ASCII: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '−',
  '⁺': '+',
  'ⁿ': 'n',
  'ᵐ': 'm',
};

function decodeSup(s: string): string {
  return [...s].map((ch) => SUP_TO_ASCII[ch] ?? ch).join('');
}

function renderSimpleInner(expr: string, keyPrefix: string): ReactNode {
  // Recursively render nested tokens (e.g. fractions or superscripts inside radicals/exponents)
  return parseMathTokens(expr, keyPrefix);
}

/**
 * Parses textbook math expressions inside regular prose into standard zero-CDN
 * mathematical typography:
 * - Radicals with vinculum overbar: √2, √ab, √(a+b), ³√8, ⁿ√a, √大, √小
 * - Stacked fractions: (nA + mB)/(m+n), (a+b)/2, 1/3, -2/3, 17/12
 * - Superscripts/exponents: 10⁻¹⁵, (a+b)³, a², 8^(2/3), x^2, 10^(6.020)
 */
function parseMathTokens(input: string, keyPrefix = 'm'): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Combined tokenizer ordered from most specific to most general
  const tokenRe =
    /(?:([²³⁴ⁿ])?√(?:\(([^()]+)\)|([A-Za-z0-9]+|[大小])))|(?:\(([^()]{1,28})\)\s*\/\s*\(([^()]{1,28})\))|(?:(?<![A-Za-z0-9./:])(-?\d{1,3})\/(\d{1,3})(?![A-Za-z0-9/]))|(?:(\([^()]+\)|[A-Za-z0-9]+)\^(?:\(([^()]+)\)|(-?[A-Za-z0-9]+)))|(?:([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵐ]+))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(input)) !== null) {
    const start = match.index;
    if (start > lastIndex) {
      nodes.push(input.slice(lastIndex, start));
    }

    const k = `${keyPrefix}-${idx++}`;

    // 1) Radical: [idx]√(expr) or [idx]√token
    if (match[2] !== undefined || match[3] !== undefined) {
      const rootIdx = match[1] ? decodeSup(match[1]) : null;
      const body = match[2] ?? match[3];
      nodes.push(
        <span key={k} className="math-sqrt">
          {rootIdx && <span className="math-sqrt-idx">{rootIdx}</span>}
          <span className="math-sqrt-sign" aria-hidden="true">√</span>
          <span className="math-sqrt-body">{renderSimpleInner(body, `${k}r`)}</span>
        </span>
      );
    }
    // 2) Parenthesized algebraic fraction: (num)/(den)
    else if (match[4] !== undefined && match[5] !== undefined) {
      nodes.push(
        <span key={k} className="math-frac">
          <span className="math-num">{renderSimpleInner(match[4].trim(), `${k}n`)}</span>
          <span className="math-den">{renderSimpleInner(match[5].trim(), `${k}d`)}</span>
        </span>
      );
    }
    // 3) Numeric fraction: -2/3, 1/3, 17/12
    else if (match[6] !== undefined && match[7] !== undefined) {
      const rawNum = match[6];
      const den = match[7];
      const isNeg = rawNum.startsWith('-');
      const num = isNeg ? rawNum.slice(1) : rawNum;
      nodes.push(
        <span key={k} className="math-inline">
          {isNeg && <span>−</span>}
          <span className="math-frac">
            <span className="math-num">{num}</span>
            <span className="math-den">{den}</span>
          </span>
        </span>
      );
    }
    // 4) Caret exponent: base^(exp) or base^exp
    else if (match[8] !== undefined && (match[9] !== undefined || match[10] !== undefined)) {
      const base = match[8];
      const exp = match[9] ?? match[10];
      nodes.push(
        <span key={k} className="math-inline">
          {base}
          <sup className="math-sup">{renderSimpleInner(exp, `${k}e`)}</sup>
        </span>
      );
    }
    // 5) Unicode superscripts: ⁻¹⁵, ³, ², ²⁶
    else if (match[11] !== undefined) {
      nodes.push(
        <sup key={k} className="math-sup">
          {decodeSup(match[11])}
        </sup>
      );
    }

    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }

  return nodes;
}

export function MathText({ text, className }: MathTextProps) {
  return <span className={className}>{parseMathTokens(text)}</span>;
}
