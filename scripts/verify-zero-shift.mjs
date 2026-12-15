/**
 * Automated 4-in-1 Living Textbook Quality Gate.
 * Verifies with Playwright:
 *   1. Zero-Shift: Hovering <Term>, toggling figure buttons, and dragging sliders <= 0.5px shift.
 *   2. Term Card Craft: Computed paddingLeft/Right >= 16px & zero clipped SVG <text>.
 *   3. CrossPill Response: Hovering EVERY <CrossPill> visibly changes an SVG element in its figure.
 *   4. SVG Text Clipping: Every visible <text> inside figure <svg> stays inside bounds.
 *
 * Usage: node scripts/verify-zero-shift.mjs [baseUrl]
 */
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE_URL = process.argv[2] || 'http://localhost:5173';
const CHROME_CANDIDATES = [
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error('No Chrome/Edge binary found for Playwright audit.');
  process.exit(1);
}

const failures = [];
const passes = [];

function check(label, maxDelta, threshold = 0.5) {
  const rounded = Number(maxDelta.toFixed(3));
  if (rounded > threshold) {
    failures.push(`${label}: shift = ${rounded}px (limit ${threshold}px)`);
  } else {
    passes.push(`${label}: shift = ${rounded}px`);
  }
}

async function auditTerms(page, pageName) {
  const terms = page.locator('article span.cursor-help');
  const count = await terms.count();
  let worstDelta = 0;
  let worstWord = '';
  let minPadX = 999;
  let clippedTermTexts = [];

  for (let i = 0; i < count; i++) {
    const t = terms.nth(i);
    await t.scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);

    const before = await t.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const p = el.closest('p, div.book-prose, li') || el.parentElement;
      const pr = p ? p.getBoundingClientRect() : { height: 0 };
      return {
        text: el.textContent?.trim() || '',
        left: r.left,
        top: r.top,
        width: r.width,
        pHeight: pr.height,
      };
    });

    await t.hover();
    await page.waitForTimeout(260);

    const after = await t.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const p = el.closest('p, div.book-prose, li') || el.parentElement;
      const pr = p ? p.getBoundingClientRect() : { height: 0 };
      const tip = document.querySelector('[role="tooltip"]');
      let padX = 999;
      const clipped = [];
      if (tip) {
        const cs = getComputedStyle(tip);
        padX = Math.min(parseFloat(cs.paddingLeft) || 0, parseFloat(cs.paddingRight) || 0);
        const svg = tip.querySelector('svg');
        if (svg) {
          const sr = svg.getBoundingClientRect();
          for (const txt of svg.querySelectorAll('text')) {
            const tr = txt.getBoundingClientRect();
            if (tr.width > 0 && (tr.bottom > sr.bottom + 2 || tr.top < sr.top - 2 || tr.left < sr.left - 2 || tr.right > sr.right + 2)) {
              clipped.push(txt.textContent?.trim() || '?');
            }
          }
        }
      }
      return {
        left: r.left,
        top: r.top,
        width: r.width,
        pHeight: pr.height,
        padX,
        clipped,
      };
    });

    // Move cursor away to close card cleanly before next term
    await page.mouse.move(10, 10);
    await page.waitForTimeout(180);

    const delta = Math.max(
      Math.abs(after.left - before.left),
      Math.abs(after.top - before.top),
      Math.abs(after.width - before.width),
      Math.abs(after.pHeight - before.pHeight)
    );
    if (delta > worstDelta) {
      worstDelta = delta;
      worstWord = before.text;
    }
    if (after.padX < minPadX) minPadX = after.padX;
    if (after.clipped.length > 0) {
      clippedTermTexts.push(`${before.text}(${after.clipped.join(',')})`);
    }
  }

  check(`[${pageName}] <Term> hover zero-reflow (${count} terms, worst="${worstWord}")`, worstDelta, 0);
  if (count > 0) {
    if (minPadX < 16) {
      failures.push(`[${pageName}] <Term> card horizontal padding too small: ${minPadX}px (need >= 16px)`);
    } else {
      passes.push(`[${pageName}] <Term> card padding OK: ${minPadX}px`);
    }
    if (clippedTermTexts.length > 0) {
      failures.push(`[${pageName}] <Term> SVG text clipped: ${clippedTermTexts.join('; ')}`);
    } else {
      passes.push(`[${pageName}] <Term> SVG text zero-clip (${count} cards)`);
    }
  }
}

async function auditCrossPills(page, pageName) {
  const pills = page.locator('article span[role="button"][title*="高亮"]');
  const count = await pills.count();
  const deadPills = [];

  for (let i = 0; i < count; i++) {
    const pill = pills.nth(i);
    await pill.scrollIntoViewIfNeeded();
    await page.waitForTimeout(60);

    const info = await pill.evaluate((el) => {
      const sec = el.closest('section');
      const svg = sec?.querySelector('figure svg');
      const snap = svg
        ? Array.from(svg.querySelectorAll('rect, circle, line, polygon, path, text')).map((n) => {
            const cs = getComputedStyle(n);
            return `${n.tagName}:${cs.fill}|${cs.stroke}|${cs.strokeWidth}|${cs.opacity}`;
          })
        : [];
      return { text: el.textContent?.trim() || '', hasSvg: Boolean(svg), beforeSnap: snap };
    });
    if (!info.hasSvg) continue;

    await pill.hover();
    await page.waitForTimeout(140);

    const changed = await pill.evaluate((el, beforeSnap) => {
      const sec = el.closest('section');
      const svg = sec?.querySelector('figure svg');
      if (!svg) return false;
      const afterSnap = Array.from(svg.querySelectorAll('rect, circle, line, polygon, path, text')).map((n) => {
        const cs = getComputedStyle(n);
        return `${n.tagName}:${cs.fill}|${cs.stroke}|${cs.strokeWidth}|${cs.opacity}`;
      });
      if (afterSnap.length !== beforeSnap.length) return true;
      return afterSnap.some((s, idx) => s !== beforeSnap[idx]);
    }, info.beforeSnap);

    await page.mouse.move(10, 10);
    await page.waitForTimeout(80);

    if (!changed) deadPills.push(info.text);
  }

  if (deadPills.length > 0) {
    failures.push(`[${pageName}] <CrossPill> hover had NO visible SVG response: ${deadPills.join(', ')}`);
  } else {
    passes.push(`[${pageName}] All ${count} <CrossPill>s visibly highlight their SVG figure`);
  }
}

async function auditToggleButton(page, figureLocator, buttonName, label) {
  await figureLocator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);

  const btn = figureLocator.getByRole('button', { name: buttonName });
  const cap = figureLocator.locator('figcaption');

  const before = await Promise.all([btn.boundingBox(), cap.boundingBox()]);
  await btn.click();
  await page.waitForTimeout(180);
  const mid = await Promise.all([btn.boundingBox(), cap.boundingBox()]);
  await btn.click();
  await page.waitForTimeout(180);
  const after = await Promise.all([btn.boundingBox(), cap.boundingBox()]);

  const deltas = [
    Math.abs((mid[0]?.width ?? 0) - (before[0]?.width ?? 0)),
    Math.abs((mid[0]?.x ?? 0) - (before[0]?.x ?? 0)),
    Math.abs((mid[1]?.y ?? 0) - (before[1]?.y ?? 0)),
    Math.abs((after[0]?.width ?? 0) - (before[0]?.width ?? 0)),
    Math.abs((after[1]?.y ?? 0) - (before[1]?.y ?? 0)),
  ];
  check(label, Math.max(...deltas), 0.5);
}

async function auditRangeSlider(page, figureLocator, sliderLocator, values, label) {
  await figureLocator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);

  const cap = figureLocator.locator('figcaption');
  const baseSlider = await sliderLocator.boundingBox();
  const baseCap = await cap.boundingBox();
  let worst = 0;

  for (const val of values) {
    await sliderLocator.evaluate((el, v) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, String(v));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, val);
    await page.waitForTimeout(90);

    const curSlider = await sliderLocator.boundingBox();
    const curCap = await cap.boundingBox();
    const d = Math.max(
      Math.abs((curSlider?.x ?? 0) - (baseSlider?.x ?? 0)),
      Math.abs((curSlider?.y ?? 0) - (baseSlider?.y ?? 0)),
      Math.abs((curSlider?.width ?? 0) - (baseSlider?.width ?? 0)),
      Math.abs((curCap?.y ?? 0) - (baseCap?.y ?? 0))
    );
    if (d > worst) worst = d;
  }

  check(label, worst, 0.5);
}

const browser = await chromium.launch({ executablePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1360, height: 860 } });

const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
page.on('console', (msg) => {
  if (msg.type() === 'error') pageErrors.push(msg.text());
});
page.setDefaultTimeout(10000);

// Compare SVG text to the actual drawing viewport, including transformed labels.
async function auditFigureText(name) {
  const clipped = await page.locator('article svg[viewBox] text').evaluateAll((texts) =>
    texts.flatMap((t) => {
      const svg = t.ownerSVGElement;
      if (!svg || !t.getClientRects().length || getComputedStyle(t).visibility === 'hidden') return [];
      const box = t.getBoundingClientRect();
      const frame = svg.getBoundingClientRect();
      const over = Math.max(frame.left - box.left, box.right - frame.right, frame.top - box.top, box.bottom - frame.bottom);
      return over > 0.5 ? [t.textContent + ' (' + over.toFixed(1) + 'px)'] : [];
    }));
  if (clipped.length) failures.push(name + ' SVG cropped: ' + clipped.join(', '));
  else passes.push(name + ' SVG text fits');
}

// ==================== 1. Audit New Micro-Lesson 3-1.1 ====================
await page.goto(`${BASE_URL}/#/book/lines-and-slope/1`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.getByRole('button', { name: '老師全展' }).click();
await page.waitForTimeout(450);

await auditTerms(page, '3-1.1');
await auditCrossPills(page, '3-1.1');
await auditFigureText('3-1.1');

// Fig 3-2 (Beat 9): Toggle unit step button
await auditToggleButton(
  page,
  page.locator('#beat-9 figure').first(),
  /單位階梯/,
  '[3-1.1 圖3-4] 單位階梯切換鈕寬度與圖說位移'
);

// Fig 3-3 (Beat 6): Cycle through all 6 angle presets (0° -> 45° -> 88° -> 90° -> 92° -> 135°)
{
  const fig3 = page.locator('#beat-6 figure').first();
  await fig3.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const cap = fig3.locator('figcaption');
  const baseCap = await cap.boundingBox();
  let worst = 0;
  for (const name of ['水平 0°', '45°', '逼近 88°', '鉛直 90°', '翻過 92°', '135°']) {
    await fig3.getByRole('button', { name }).click();
    await page.waitForTimeout(90);
    const curCap = await cap.boundingBox();
    worst = Math.max(worst, Math.abs((curCap?.y ?? 0) - (baseCap?.y ?? 0)));
  }
  check('[3-1.1 圖3-3] 切換 6 組角度與 90° 無意義時圖說位移', worst, 0.5);
}

// Fig 3-4 (Beat 11): Toggle play/pause sweep button & check neighbor button + caption!
{
  const fig4 = page.locator('#beat-11 figure').first();
  await fig4.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const playBtn = fig4.getByRole('button', { name: /掃描/ });
  const testZeroBtn = fig4.getByRole('button', { name: /測試水平線/ });
  const cap = fig4.locator('figcaption');

  const b1 = await playBtn.boundingBox();
  const b2 = await testZeroBtn.boundingBox();
  const bc = await cap.boundingBox();

  await playBtn.click(); // starts playing -> text switches to "暫停旋轉掃描"
  await page.waitForTimeout(250);
  const p1 = await playBtn.boundingBox();
  const p2 = await testZeroBtn.boundingBox();
  const pc = await cap.boundingBox();
  await playBtn.click(); // pause back

  const worst = Math.max(
    Math.abs((p1?.width ?? 0) - (b1?.width ?? 0)),
    Math.abs((p2?.x ?? 0) - (b2?.x ?? 0)),
    Math.abs((pc?.y ?? 0) - (bc?.y ?? 0))
  );
  check('[3-1.1 圖3-5] 播放/暫停切換時按鈕寬度與鄰居位移', worst, 0.5);
}

// ==================== 2. Audit New Micro-Lesson 3-1.2 ====================
await page.goto(`${BASE_URL}/#/book/lines-and-slope/2`, { waitUntil: 'networkidle' });
await page.waitForTimeout(450);
await page.getByRole('button', { name: '老師全展' }).click();
await page.waitForTimeout(450);

await auditTerms(page, '3-1.2');
await auditCrossPills(page, '3-1.2');
await auditFigureText('3-1.2');

await auditRangeSlider(
  page,
  page.locator('#beat-1 figure').first(),
  page.locator('#beat-1 input[type="range"]').first(),
  [-2, -1, 0, 1, 2, 3, -1],
  '[3-1.2 圖3-6] 平行與重合平移滑桿位移'
);

await auditRangeSlider(
  page,
  page.locator('#beat-4 figure').first(),
  page.locator('#beat-4 input[type="range"]').first(),
  [0, 1, 45, 90, 0],
  '[3-1.2 圖3-7] 90° 旋轉證明滑桿（含重置鈕顯隱）位移'
);

await auditRangeSlider(
  page,
  page.locator('#beat-7 figure').first(),
  page.locator('#beat-7 input[type="range"]').first(),
  [60, 90, 124, 150, 72],
  '[3-1.2 圖3-8] 中垂線旋轉滑桿位移'
);

// ==================== 3. Audit New Micro-Lesson 3-1.3 ====================
await page.goto(`${BASE_URL}/#/book/lines-and-slope/3`, { waitUntil: 'networkidle' });
await page.waitForTimeout(450);
await page.getByRole('button', { name: '老師全展' }).click();
await page.waitForTimeout(450);

await auditTerms(page, '3-1.3');
await auditCrossPills(page, '3-1.3');
await auditFigureText('3-1.3');

// 圖 3-9: 4 preset jumps (on-line / anchor / off-line) zero shift
{
  const fig9 = page.locator('#beat-1 figure').first();
  await fig9.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const cap = fig9.locator('figcaption');
  const beforeCap = await cap.boundingBox();
  let worst = 0;
  for (const label of ['線上 (5, 4)', '基準點 A(1, 2)', '線上 (−1, 1)', '線外 (3, 1)']) {
    await fig9.getByRole('button', { name: label }).click();
    await page.waitForTimeout(100);
    const afterCap = await cap.boundingBox();
    worst = Math.max(worst, Math.abs((afterCap?.y ?? 0) - (beforeCap?.y ?? 0)));
  }
  check('[3-1.3 圖3-9] 切換點斜式檢驗點時圖說位移', worst, 0.5);
}

// 圖 3-10: both m and b sliders zero shift
await auditRangeSlider(
  page,
  page.locator('#beat-4 figure').first(),
  page.locator('#beat-4 input[type="range"]').nth(0),
  [-2, -0.5, 0, 1, 2, 0.5],
  '[3-1.3 圖3-10] 斜截式斜率 m 滑桿位移'
);

await auditRangeSlider(
  page,
  page.locator('#beat-4 figure').first(),
  page.locator('#beat-4 input[type="range"]').nth(1),
  [-3, -1.5, 0, 1.5, 3, 1],
  '[3-1.3 圖3-10] 斜截式 y 截距 b 滑桿位移'
);

// 圖 3-11: 4 quadrant sign preset buttons zero shift
{
  const fig11 = page.locator('#beat-5 figure').first();
  await fig11.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const cap = fig11.locator('figcaption');
  const beforeCap = await cap.boundingBox();
  let worst = 0;
  for (const label of ['m > 0, b < 0', 'm < 0, b > 0', 'm < 0, b < 0', 'm > 0, b > 0']) {
    await fig11.getByRole('button', { name: label }).click();
    await page.waitForTimeout(120);
    const afterCap = await cap.boundingBox();
    worst = Math.max(worst, Math.abs((afterCap?.y ?? 0) - (beforeCap?.y ?? 0)));
  }
  check('[3-1.3 圖3-11] 切換四象限正負組合時圖說位移', worst, 0.5);
}

// The last two lessons use presets instead of range sliders.
for (const id of [4, 5]) {
  const name = '3-1.' + id;
  await page.goto(BASE_URL + '/#/book/lines-and-slope/' + id, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '老師全展' }).click();
  await page.waitForTimeout(450);
  await auditTerms(page, name);
  await auditCrossPills(page, name);
  await auditFigureText(name);
  if (id === 4) {
    await auditToggleButton(page, page.locator('#b0 figure'), /負截距|第一象限/, '[3-1.4] 截距切換');
    await auditToggleButton(page, page.locator('#b4 figure'), /法向量/, '[3-1.4] 法向量切換');
  }
  for (const figure of await page.locator('article figure:has(button)').all()) {
    await figure.scrollIntoViewIfNeeded();
    const cap = figure.locator('figcaption');
    const baseline = await cap.boundingBox();
    let worst = 0;
    for (const button of await figure.getByRole('button').all()) {
      if (!(await button.isVisible())) continue;
      await button.click();
      await page.waitForTimeout(100);
      const box = await cap.boundingBox();
      worst = Math.max(worst, Math.abs(box.y - baseline.y));
      await auditFigureText(name + ' / ' + (await button.innerText()).trim());
    }
    check('[' + name + '] ' + (await cap.innerText()).slice(0, 9) + ' 預設切換', worst);
  }
}

await browser.close();

console.log('\n=== ZERO-LAYOUT-SHIFT AUDIT REPORT ===');
for (const p of passes) console.log('  PASS:', p);
if (pageErrors.length > 0) {
  for (const e of pageErrors) console.error('  PAGE_ERROR:', e);
}
if (failures.length > 0 || pageErrors.length > 0) {
  for (const f of failures) console.error('  FAIL:', f);
  process.exit(1);
}
console.log(`\nALL ${passes.length} CHECKS PASSED WITH ZERO LAYOUT SHIFT!`);
