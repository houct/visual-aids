import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright-core';

const ROOT = 'd:/GitHub/visual-aids';
const AIDS_TS = path.join(ROOT, 'src/data/aids.ts');
const OUT_DIR = path.join(ROOT, 'public/thumbnails');
const BASE_URL = 'http://localhost:5173';
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const CHROME_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME_PATH) throw new Error('No Chrome/Edge executable found for thumbnail generation.');

const rawTs = fs.readFileSync(AIDS_TS, 'utf8');
const aids = JSON.parse(rawTs.replace(/^[\s\S]*?=\s*(\[[\s\S]*\]);\s*$/, '$1'));

fs.mkdirSync(OUT_DIR, { recursive: true });

async function captureOne(context, aid, index, total) {
  const page = await context.newPage();
  try {
    const url = `${BASE_URL}/${aid.entryPath}`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    // Wait for CDN scripts / fonts / Canvas / SVG animations to settle
    await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(750);

    // For step-by-step flagship construction demos, jump to the final stage dot so the cover shows the complete figure!
    if (aid.slug === 'rational-compass-straightedge' || aid.slug === 'irrational-compass-straightedge') {
      const dots = page.locator('#stage-dots .stage-dot');
      const count = await dots.count();
      if (count > 0) {
        await dots.nth(count - 1).click();
        await page.waitForTimeout(850);
      }
    } else if (aid.slug === 'law-of-sines-circumcircle') {
      const step4 = page.locator('#hud-steps .step-dot-btn[data-step="3"]');
      if (await step4.count()) {
        await step4.click();
        await page.waitForTimeout(700);
      }
    } else if (aid.slug === 'law-of-cosines-area') {
      const step5 = page.locator('#hud-steps .step-dot-btn[data-step="4"]');
      if (await step5.count()) {
        await step5.click();
        await page.waitForTimeout(750);
      }
    } else if (aid.slug === 'linear-programming-scanner') {
      const step7 = page.locator('#hud-steps .step-dot-btn[data-step="6"]');
      if (await step7.count()) {
        await step7.click();
        await page.waitForTimeout(700);
      }
    }

    const outPath = path.join(OUT_DIR, `${aid.slug}.jpg`);
    await page.screenshot({
      path: outPath,
      type: 'jpeg',
      quality: 86,
      fullPage: false,
    });
    const kb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`[${index + 1}/${total}] OK | ${aid.slug}.jpg (${kb} KB)`);
    return true;
  } catch (err) {
    console.error(`[${index + 1}/${total}] ERR | ${aid.slug}:`, err.message);
    return false;
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 960, height: 540 },
    deviceScaleFactor: 1,
  });

  const filterSlugs = new Set(process.argv.slice(2).filter(Boolean));
  const targets = filterSlugs.size > 0
    ? aids.map((a, i) => ({ aid: a, origIdx: i })).filter(({ aid }) => filterSlugs.has(aid.slug))
    : aids.map((a, i) => ({ aid: a, origIdx: i }));

  let idx = 0;
  let okCount = 0;
  const CONCURRENCY = Math.min(4, Math.max(1, targets.length));

  async function worker() {
    while (idx < targets.length) {
      const cur = idx++;
      const { aid, origIdx } = targets[cur];
      const ok = await captureOne(context, aid, cur, targets.length);
      if (ok) {
        aids[origIdx].thumbnailPath = `thumbnails/${aid.slug}.jpg`;
        okCount++;
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  await browser.close();

  fs.writeFileSync(
    AIDS_TS,
    `import type { AidItem } from '../types/aid';\n\nexport const AIDS: AidItem[] = ${JSON.stringify(aids, null, 2)};\n`,
    'utf8'
  );

  console.log(`\nDone! Generated ${okCount}/${targets.length} thumbnails in public/thumbnails/ and updated src/data/aids.ts.`);
}

main();
