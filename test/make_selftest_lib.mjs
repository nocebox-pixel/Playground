// Builds test/selftest_lib.json: digit shapes for the synthetic sample, for vector and raster modes.
import { chromium } from 'playwright'; import path from 'path'; import fs from 'fs';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.goto('file://' + path.resolve('dist/review-assist.html'));
await page.setInputFiles('#fileIn', 'test/sample_report_synthetic.pdf');
await page.waitForSelector('#secGo'); await page.click('#secGo');
await page.waitForSelector('#tSave');
// label vector clusters from the known truth: each marker's expected number is known from its page order
const out = await page.evaluate(async () => {
  const F = window.__FRA, S = F.S;
  // ground truth per page (sorted by x then y is unknown) -> label clusters by majority vote using positions from the generator is not available,
  // so use the order of markers within groups: compare each cluster to reference digits drawn by the same stroke font is not possible here.
  return F.clusterUnknown().length;
});
console.log('vector clusters', out);
await page.screenshot({ path: 'test/lib_teach.png' });
const labels = process.env.LABELS;
if (!labels) { console.log('set LABELS from test/lib_teach.png'); await browser.close(); process.exit(0); }
const inputs = await page.$$('#gl input'); for (let i = 0; i < inputs.length; i++) await inputs[i].fill(labels[i]);
await page.click('#tSave'); await page.waitForFunction(() => !document.querySelector('#mSetup.open'));
const res = await page.evaluate(async () => {
  const F = window.__FRA, S = F.S; const vecLib = S.glyphLib.slice();
  const vecRead = S.markers.map(m => m.num).join(',');
  const c = structuredClone(F.CFG()); c.markers.mode = 'raster'; F.setCFG(c); S.scans.clear();
  await F.analyse(); const N = c.glyph.size;
  const unb = (s) => { const bin = atob(s); const b = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) b[i] = (bin.charCodeAt(i >> 3) >> (i & 7)) & 1; return b; };
  const ref = vecLib.map(e => ({ label: e.label, bits: unb(e.bits) }));
  const cl = F.clusterUnknown(); const labs = [];
  for (const k of cl) { let best = null, bs = -1; for (const r of ref) { const s = F.sim(k.bits, r.bits, N); if (s > bs) { bs = s; best = r.label; } } labs.push(best + ':' + bs.toFixed(2)); F.addToLibrary(best, [k.bits, ...k.members.slice(1, 3).map(x => x.d.bits)]); }
  for (const m of S.markers) F.readMarker(m, S.scans.get(m.page).red); F.rebuildFindings();
  const byPage = {}; for (const pn of S.sections.drawings) byPage[pn] = S.markers.filter(m => m.page === pn).map(m => m.num ?? '?').sort((a, b) => a - b).join(',');
  return { lib: S.glyphLib, labs, byPage, vecRead };
});
console.log('raster auto-labels', res.labs.join(' ')); console.log(JSON.stringify(res.byPage, null, 1));
fs.writeFileSync('test/selftest_lib.json', JSON.stringify(res.lib));
console.log('library entries', res.lib.length);
await browser.close();
