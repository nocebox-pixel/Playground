// End-to-end test of the two-file build on the synthetic sample. Run: npm test
import { chromium } from 'playwright'; import path from 'path'; import fs from 'fs';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
let fails = 0; const ok = (name, cond, extra = '') => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!cond) fails++; };
async function fresh() { const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 }, acceptDownloads: true }); const page = await ctx.newPage(); page.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; }); await page.goto('file://' + path.resolve('dist/review-assist.html')); return page; }
// 1. self-test, both builds
for (const f of ['dist/review-assist.html', 'dist/single-file/findings-review-assist.html']) {
  const page = await fresh(); await page.goto('file://' + path.resolve(f));
  await page.click('#selfTestLink'); await page.setInputFiles('#stFile', 'test/sample_report_synthetic.pdf'); await page.waitForSelector('#stDone', { timeout: 180000 });
  const r = await page.evaluate(() => window.__FRA.lastSelfTest); ok('self-test ' + f, r.ok, r.R.filter(x => !x.ok).map(x => x.name).join('; '));
  if (f.includes('review-assist')) await page.screenshot({ path: 'test/shot_selftest.png' });
  await page.context().close();
}
// 2. full user flow
const page = await fresh();
await page.setInputFiles('#fileIn', 'test/sample_report_synthetic.pdf'); await page.waitForSelector('#secGo'); await page.click('#secGo');
await page.waitForSelector('#tSave'); const inputs = await page.$$('#gl input'); const L = '1245368907'; for (let i = 0; i < inputs.length; i++) await inputs[i].fill(L[i]);
await page.click('#tSave'); await page.waitForFunction(() => !document.querySelector('#mSetup.open'));
const st = await page.evaluate(() => { const S = window.__FRA.S; return { rows: S.rows.size, markers: S.markers.length, unread: S.markers.filter(m => m.num == null).length, health: window.__FRA.healthLine() }; });
ok('analysis counts', st.rows === 60 && st.markers === 66 && st.unread === 0, JSON.stringify(st));
ok('health all green', st.health === 'Health: T✓ D✓ P✓ L✓', st.health);
await page.fill('#fnum', '5'); await page.press('#fnum', 'Enter'); await page.waitForTimeout(700);
await page.keyboard.press(' '); await page.waitForTimeout(500);
ok('space moves to next location', await page.evaluate(() => window.__FRA.S.cur === 5 && window.__FRA.S.loc === 1));
await page.keyboard.press(' '); await page.waitForTimeout(400); await page.keyboard.press(' '); await page.waitForTimeout(600);
ok('last location ticks finding + moves on', await page.evaluate(() => window.__FRA.S.cur === 6 && window.__FRA.S.review.verified[5] === true));
await page.screenshot({ path: 'test/shot_review.png' });
await page.click('#healthBtn'); await page.waitForTimeout(300); await page.screenshot({ path: 'test/shot_health.png' }); await page.click('#mHealth [data-close]');
await page.fill('#fnum', '23'); await page.press('#fnum', 'Enter'); await page.waitForTimeout(700);
const box = await page.$eval('#overlay circle.cur', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
await page.keyboard.down('Shift'); await page.mouse.click(box.x, box.y); await page.keyboard.up('Shift'); await page.waitForSelector('#mMarker.open');
await page.fill('#mkVal', '62'); await page.click('#mkSave'); await page.waitForTimeout(500);
ok('manual correction', await page.evaluate(() => window.__FRA.S.cur === 62 && window.__FRA.S.issues.some(i => i.text.startsWith('Finding 23 is in Table'))));
await page.click('#summaryBtn'); await page.waitForTimeout(300); await page.screenshot({ path: 'test/shot_summary.png' });
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exportCsv')]);
const csv = fs.readFileSync(await dl.path(), 'utf8').split('\r\n'); ok('csv export', csv.length === 64 && csv[5].startsWith('"5","yes"') && csv[5].includes('"3","3"'), csv[5].slice(0, 90));
await page.context().close(); await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
