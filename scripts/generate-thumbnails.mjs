import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright-core';

const ROOT = 'd:/GitHub/visual-aids';
const AIDS_TS = path.join(ROOT, 'src/data/aids.ts');
const OUT_DIR = path.join(ROOT, 'public/thumbnails');
const BASE_URL = 'http://127.0.0.1:5173';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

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

  let idx = 0;
  let okCount = 0;
  const CONCURRENCY = 4;

  async function worker() {
    while (idx < aids.length) {
      const cur = idx++;
      const ok = await captureOne(context, aids[cur], cur, aids.length);
      if (ok) {
        aids[cur].thumbnailPath = `thumbnails/${aids[cur].slug}.jpg`;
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

  console.log(`\nDone! Generated ${okCount}/${aids.length} thumbnails in public/thumbnails/ and updated src/data/aids.ts.`);
}

main();
