// Run against a local dev or preview server: node scripts/verify-beats.mjs [baseUrl] [lesson...]
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = (process.argv[2] || 'http://localhost:5173') + '/#/book/lines-and-slope/';
const executablePath = ['Program Files/Google/Chrome/Application/chrome.exe',
  'Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
  .map((path) => 'C:/' + path).find(existsSync);
const browser = await chromium.launch({ executablePath });
const issues = [];
const ids = process.argv.slice(3).map(Number);
const lessons = ids.length ? ids : [1, 2, 3, 4, 5];

async function student(id, viewport) {
  const tag = '3-1.' + id + ' ' + viewport.width;
  const page = await browser.newPage({ viewport, hasTouch: viewport.width < 1000 });
  page.setDefaultTimeout(12000);
  page.on('pageerror', (err) => issues.push(tag + ' ' + err));
  page.on('console', (msg) => { if (msg.type() === 'error') issues.push(tag + ' ' + msg.text()); });
  const click = async (locator) => {
    await locator.waitFor({state:'visible'});
    // Let the cue finish before clicking. Moving a popover scrolls it shut.
    if (!await locator.evaluate((el) => !!el.closest('.origami-card, .origami-card-up'))) {
      await locator.scrollIntoViewIfNeeded();
      await page.waitForTimeout(290);
    }
    if (viewport.width < 1000) await locator.tap();
    else await locator.click();
  };
  const seeFigure = async (section) => {
    await page.locator(section + ' figure svg').first().scrollIntoViewIfNeeded();
  };
  const button = (name) => click(page.getByRole('button', { name }).first());
  const progress = () => page.locator('[role=progressbar]').getAttribute('aria-valuenow');
  const noPractice = async () => assert.equal(await page.locator('[data-practice]').count(), 0, tag);
  const dropdown = async (choice) => {
    await click(page.locator('article span[role=button]').filter({ hasText: /^\?\?\?$/ }).first());
    await page.locator('[role=listbox].origami-open').waitFor();
    await click(page.getByRole('listbox').getByRole('button', { name: choice, exact: typeof choice === 'string' }));
  };
  const demo = async (label) => {
    await button('台灣黑熊導師');
    await button(label);
  };
  const solvePads = async (num, count) => {
    const card = page.locator('[data-practice="' + num + '"]');
    await card.waitFor();
    for (let i = 0; i < count; i++) {
      const before = Number(await progress());
      await click(card.locator('math-field').first());
      await button('台灣黑熊導師');
      await click(page.locator('[title="自動填入解答"]'));
      assert.ok(Number(await progress()) > before, tag + ' practice ' + num + ' input ' + (i+1));
    }
  };
  const inspect = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 1) issues.push(tag + ' horizontal overflow by ' + overflow + 'px');
    assert.equal(await page.locator('article .katex-error').count(), 0);
  };
  try {
    await page.goto(root + (id === 1 ? 'classic' : id), {waitUntil:'domcontentloaded', timeout:30000});
    await page.waitForURL(root + id);
    await page.locator('article section').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await progress(), '0');
    await noPractice();
    await inspect();
    await button('老師全展');
    await page.locator('[data-practice]').last().waitFor();
    assert.equal(await page.locator('[data-practice]').count(), [0,4,3,3,2,4][id]);
    await inspect();
    await button('全課已展開');
    await noPractice();
    if (id === 1) {
      await click(page.locator('#beat-1 button').filter({hasText:'坡道 B'}).first());
      await button('試著調出相同坡度');
      await demo('示範另一座同樣陡的坡道');
      await page.locator('#beat-4').waitFor();
      await demo('幫我把 B');
      await button('繼續');
      await dropdown('y 座標差');
      await noPractice();
      await dropdown('完全一樣');
      await page.locator('[data-practice="1"]').waitFor();
      await demo('完成這題逐步');
      await button('繼續');
      await dropdown('0');
      await dropdown('不存在');
      await dropdown('越小（越負）');
      await click(page.locator('[data-practice="2"] button').first());
      await page.locator('#beat-9').waitFor();
      await demo('幫我把 C');
      await dropdown('兩段斜率相等');
      await page.locator('[data-practice="3"]').waitFor();
      await demo('完成這題並繼續');
      await button('往兩側延伸');
      await seeFigure('#beat-11');
      await button('繼續');
      await dropdown('沒有撞到');
      await click(page.locator('[data-practice="4"] button').first());
    } else if (id === 2) {
      await button('不一定');
      await demo('示範比較兩線的位置');
      await dropdown('相等');
      await solvePads(1,2);
      await button('倒過來再變號');
      await seeFigure('#beat-4');
      await dropdown('互換後一項變號');
      await dropdown('−1');
      await dropdown('4/3');
      await dropdown('∠B = 90°');
      await solvePads(2,3);
      await page.locator('#beat-7').waitFor();
      await demo('幫我轉到垂直位置');
      await dropdown('−3/2');
      await solvePads(3,2);
    } else if (id === 3) {
      await button('線上 (5, 4)');
      await dropdown(/剛好成立/);
      await dropdown('x + 1');
      await solvePads(1,1);
      await dropdown('一樣是 y = 2x');
      await solvePads(2,2);
      await button('截距是交點');
      await demo('示範拉出負截距');
      await dropdown('第三象限');
      await dropdown('第四象限');
      await solvePads(3,2);
      await dropdown('第三象限');
    } else if (id === 4) {
      await button('−3');
      await seeFigure('#b0');
      await page.locator('#b1').waitFor();
      assert.equal(await page.locator('#b0 figure').getByRole('button').count(), 0);
      await dropdown('3');
      await page.locator('#b0 figure').getByRole('button').waitFor();
      await noPractice();
      await dropdown('6');
      await solvePads(1,2);
      await button('拉進分母');
      await button('約分看兩軸截距');
      await dropdown('1');
      await page.locator('#b3').waitFor();
      await demo('標出全部');
      await button('鉛直線 (b=0)');
      await dropdown('2x + 3y = k');
      await solvePads(2,2);
    } else {
      assert.equal(await page.locator('#b0 figure').getByRole('button').count(), 0);
      await button('直線與 x 軸');
      await seeFigure('#b0');
      await page.getByRole('button', { name: /怎麼算出來/ }).waitFor();
      assert.equal(await page.locator('#b1').count(),0);
      await button('怎麼算出來');
      await noPractice();
      await dropdown('d');
      await dropdown('16');
      await solvePads(1,2);
      await button('選 P(4, 0)');
      await dropdown('3x + 4y + 5 = 0');
      await solvePads(2,2);
      assert.equal(await page.getByRole('button', { name: /一鍵拉直/ }).count(), 0);
      await button('鏡紙翻摺出');
      await button('一鍵拉直');
      await page.getByRole('button', { name: /再看一次翻摺/ }).waitFor();
      assert.equal(await page.getByRole('button', { name: /鏡紙翻摺出|一鍵拉直/ }).count(), 0);
      await dropdown('共線');
      await button('求垂足 H');
      await dropdown('(2, −1)');
      await solvePads(3,2);
      await solvePads(4,2);
    }
    await page.locator('[role=progressbar][aria-valuenow="100"]').waitFor({state:'attached'});
    await inspect();
    await page.reload();
    await page.locator('[role=progressbar][aria-valuenow="100"]').waitFor({state:'attached'});
    await click(page.locator('[title="重新閱讀本課"]'));
    await noPractice();
    assert.equal(await progress(), '0');
    console.log('PASS', tag);
  } catch (err) {
    const trail = await page.locator('article').innerText({timeout:1000}).catch(()=>'');
    issues.push(tag + ' ' + err.message.slice(0,900) + ' / ' + trail.slice(-165));
  } finally { await page.close(); }
}

try {
  for (const viewport of [{width:1360,height:860},{width:390,height:844}]) {
    await Promise.all(lessons.map(id => student(id, viewport)));
    if (issues.length) break;
  }
} finally { await browser.close(); }
if (issues.length) { console.error(issues.join('\n')); process.exitCode = 1; }
