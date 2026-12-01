import { chromium } from 'playwright'; import path from 'path';
const file = process.argv[2] || 'dist/review-assist.html';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto('file://' + path.resolve(file));
await page.click('#selfTestLink'); // opens chooser
await page.setInputFiles('#stFile', 'test/sample_report_synthetic.pdf');
await page.waitForSelector('#stDone', { timeout: 180000 });
const r = await page.evaluate(() => window.__FRA.lastSelfTest);
console.log(file, r.ok ? 'PASSED' : 'FAILED', r.R.length, 'checks');
for (const x of r.R) if (!x.ok) console.log('  FAIL', x.name, '| got', x.got, '| exp', x.exp);
await page.screenshot({ path: 'test/selftest.png' });
if (errs.length) console.log('page errors', errs);
await browser.close(); process.exit(r.ok ? 0 : 1);
