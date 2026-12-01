// Builds dist/ from src/app.html:
//   dist/review-assist.html + dist/pdf-engine.js   (two-file build: give Copilot the small HTML)
//   dist/single-file/findings-review-assist.html   (everything in one file)
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfjsDir = require.resolve('pdfjs-dist/package.json').replace(/package\.json$/, '');
const ver = JSON.parse(fs.readFileSync(pdfjsDir + 'package.json')).version;
const appVer = JSON.parse(fs.readFileSync('package.json')).version;
const b64 = f => fs.readFileSync(pdfjsDir + f).toString('base64');
const engineJs = `/* pdf.js ${ver} (Apache-2.0, https://github.com/mozilla/pdf.js), base64-encoded for Findings Review Assist. Do not edit. */\nwindow.__PDFJS_ENGINE={version:"${ver}",lib:"${b64('legacy/build/pdf.min.mjs')}",worker:"${b64('legacy/build/pdf.worker.min.mjs')}"};\n`;
const stLib = fs.existsSync('test/selftest_lib.json') ? fs.readFileSync('test/selftest_lib.json', 'utf8').trim() : '[]';
let html = fs.readFileSync('src/app.html', 'utf8').replace(/__PDFJS_VERSION__/g, ver).replace(/__APP_VERSION__/g, appVer).replace('__SELFTEST_LIB__', stLib);
fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('test/sample_report_synthetic.pdf', 'dist/sample_report_synthetic.pdf');
fs.copyFileSync('docs/COPILOT_GUIDE.md', 'dist/COPILOT_GUIDE.md');
fs.mkdirSync('dist/single-file', { recursive: true });
fs.writeFileSync('dist/review-assist.html', html.replace('__ENGINE_TAG__', '<script src="pdf-engine.js" onerror="window.__PDFJS_ENGINE_MISSING=true"></script>'));
fs.writeFileSync('dist/pdf-engine.js', engineJs);
fs.writeFileSync('dist/single-file/findings-review-assist.html', html.replace('__ENGINE_TAG__', '<script>' + engineJs + '</script>'));
const kb = f => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
console.log(`v${appVer}: review-assist.html ${kb('dist/review-assist.html')}, pdf-engine.js ${kb('dist/pdf-engine.js')}, single-file ${kb('dist/single-file/findings-review-assist.html')}`);
