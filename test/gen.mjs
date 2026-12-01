// Synthetic test report generator — mimics the real document structure.
import { PDFDocument, StandardFonts, rgb, pushGraphicsState, popGraphicsState, concatTransformationMatrix } from 'pdf-lib';
import sharp from 'sharp';
import fs from 'fs';

const doc = await PDFDocument.create();
const font = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const A4 = [595, 842], A3L = [1191, 842];

// ---- stroke font: digits from lines & arcs in a 0..10 x 0..16 box (y up) ----
const arc = (cx, cy, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const STROKES = {
  0: [arc(5, 8, 5, 0, 360, 24)],
  1: [[[3, 13], [5, 16], [5, 0]], [[2, 0], [8, 0]]],
  2: [[...arc(5, 11, 5, 160, -30, 10), [0, 0], [10, 0]]],
  3: [arc(5, 12, 4, 150, -90, 10), arc(5, 4, 4, 90, -150, 10)],
  4: [[[7, 0], [7, 16], [0, 5], [10, 5]]],
  5: [[[9, 16], [1, 16], [0, 9], ...arc(5, 5, 5, 140, -150, 12)]],
  6: [arc(5, 5, 5, 0, 360, 20), [[0, 5], [3, 12], [7, 16]]],
  7: [[[0, 16], [10, 16], [3, 0]]],
  8: [arc(5, 12, 4, 0, 360, 18), arc(5, 4, 4, 0, 360, 18)],
  9: [arc(5, 11, 5, 0, 360, 20), [[10, 11], [7, 4], [3, 0]]],
};
// convert stroke polylines to filled OUTLINE subpaths (quads per segment + round joins) => "outlined" glyphs
function outlineOps(polys, w) {
  let s = '';
  for (const p of polys) for (let i = 0; i < p.length - 1; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[i + 1]; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * w / 2, ny = dx / L * w / 2;
    s += `${x1 + nx} ${y1 + ny} m ${x2 + nx} ${y2 + ny} l ${x2 - nx} ${y2 - ny} l ${x1 - nx} ${y1 - ny} l h f `;
  }
  for (const p of polys) for (const [x, y] of p) s += circleOps(x, y, w / 2) + 'f ';
  return s;
}
function circleOps(cx, cy, r) { const k = 0.5523 * r; return `${cx + r} ${cy} m ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} c ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} c ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} c ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} c h `; }
// raw content stream helper
function raw(page, s) { const ctx = page.doc.context; const st = ctx.flateStream(s); page.node.addContentStream(ctx.register(st)); }
function marker(page, x, y, num, R = 11) {
  const digits = String(num).split(''); const gw = 10, gap = 3, totalW = digits.length * gw + (digits.length - 1) * gap;
  const sc = (R * 1.05) / 16; // glyph height relative to circle
  let ops = `q 1 0 0 RG 1.2 w ${circleOps(x, y, R)} S Q\n`;
  digits.forEach((d, i) => {
    const ox = x - totalW * sc / 2 + i * (gw + gap) * sc, oy = y - 8 * sc;
    ops += `q 1 0 0 rg ${sc} 0 0 ${sc} ${ox} ${oy} cm ${outlineOps(STROKES[d], 1.6)} Q\n`;
  });
  raw(page, ops);
}
function text(page, s, x, y, size = 9, f = font, color = rgb(0, 0, 0)) { page.drawText(s, { x, y, size, font: f, color }); }
function wrap(s, f, size, w) { const out = []; let line = ''; for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (f.widthOfTextAtSize(t, size) > w) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; }
function header(page, n) { text(page, 'Building Condition Report — Example Site', 40, page.getHeight() - 30, 8); text(page, `Page ${n}`, page.getWidth() - 80, 25, 8); }

// ---- data ----
const LOC = ['North elevation', 'South elevation', 'Roof', 'Level 1 corridor', 'Stair 2', 'Plant room', 'Car park', 'East façade'.replace('ç', 'c'), 'Lobby', 'Courtyard'];
const DESC = ['Cracked render with moisture staining below window sill.', 'Corroded balustrade fixings, surface rust evident at base plates and requires treatment.', 'Blocked box gutter outlet with ponding water.', 'Missing sealant to expansion joint.', 'Spalling concrete exposing reinforcement at soffit; recommend engineer inspection and patch repair to manufacturer specification.', 'Loose floor tiles, trip hazard.', 'Damaged door closer.', 'Efflorescence on brickwork.', 'Defective flashing at roof penetration.', 'Water damaged ceiling tile.'];
const N = 60;
const findings = Array.from({ length: N }, (_, i) => ({ n: i + 1, loc: LOC[i % 10], desc: DESC[(i * 3) % 10], pri: ['High', 'Medium', 'Low'][i % 3] }));

let pageNo = 0;
const newPage = (sz = A4) => { const p = doc.addPage(sz); header(p, ++pageNo); return p; };
// cover + intro
{ const p = newPage(); text(p, 'BUILDING CONDITION REPORT', 120, 600, 24, bold); text(p, 'Example Site — synthetic test document', 150, 560, 12); }
{ const p = newPage(); text(p, '1. Introduction', 40, 780, 14, bold); for (let i = 0; i < 30; i++) text(p, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore 12 et dolore.', 40, 750 - i * 14, 9); }
{ const p = newPage(); text(p, '2. Methodology', 40, 780, 14, bold); text(p, 'Findings are numbered 1 to 99 and shown in red circles on the drawings in Section 4.', 40, 750, 9); }
// Table 3.1 across pages
{
  let p = newPage(); text(p, '3. Findings', 40, 780, 14, bold); text(p, 'Table 3.1 — Schedule of findings', 40, 755, 11, bold);
  let y = 730; const cols = [40, 75, 190, 480], W = 280;
  const head = () => { text(p, 'No.', cols[0], y, 9, bold); text(p, 'Location', cols[1], y, 9, bold); text(p, 'Finding', cols[2], y, 9, bold); text(p, 'Priority', cols[3], y, 9, bold); p.drawLine({ start: { x: 38, y: y - 4 }, end: { x: 555, y: y - 4 }, thickness: 0.8 }); y -= 18; };
  head();
  for (const f of findings) {
    const lines = wrap(f.desc, font, 9, W); const h = lines.length * 12 + 6;
    if (y - h < 60) { p = newPage(); y = 790; text(p, 'Table 3.1 — Schedule of findings (continued)', 40, y, 11, bold); y -= 25; head(); }
    text(p, String(f.n), cols[0], y, 9); text(p, f.loc, cols[1], y, 9); lines.forEach((l, i) => text(p, l, cols[2], y - i * 12, 9)); text(p, f.pri, cols[3], y, 9);
    p.drawLine({ start: { x: 38, y: y - h + 8 }, end: { x: 555, y: y - h + 8 }, thickness: 0.3, color: rgb(.6, .6, .6) }); y -= h;
  }
  text(p, 'Table 3.2 — Summary by priority', 40, y - 20, 11, bold);
}
// Drawings: placements. finding 7 deliberately absent; 31 extra; some repeated
const placements = [[], [], []];
for (let n = 1; n <= N; n++) { if (n === 7) continue; placements[Math.floor((n - 1) / 20)].push(n); }
placements[0].push(3, 5, 61); placements[1].push(5, 12, 12); placements[2].push(44);
function drawPlan(p, list, seed) {
  const W = p.getWidth(), H = p.getHeight();
  // black linework: grid of rooms
  let ops = 'q 0 0 0 RG 0.6 w ';
  for (let i = 0; i <= 8; i++) ops += `${80 + i * 130} 80 m ${80 + i * 130} ${H - 120} l `;
  for (let j = 0; j <= 5; j++) ops += `80 ${80 + j * 120} m ${80 + 8 * 130} ${80 + j * 120} l `;
  ops += 'S Q\n';
  // a red revision cloud + red non-marker rectangle (noise)
  ops += `q 1 0 0 RG 2 w 900 650 120 80 re S Q\n`;
  raw(p, ops);
  text(p, 'REV B', 920, 690, 10, bold, rgb(1, 0, 0));
  list.forEach((n, i) => { const x = 130 + (i % 6) * 165 + (i * 17 % 40), y = 130 + Math.floor(i / 6) * 120 + (i * 29 % 50); p.drawLine({ start: { x: x + 11, y }, end: { x: x + 60, y: y - 30 }, thickness: .5, color: rgb(1, 0, 0) }); marker(p, x, y, n); });
  text(p, 'DRAWING — GROUND FLOOR PLAN (schematic)', 80, 50, 10, bold);
}
{ const p = newPage(); text(p, '4. Drawings', 40, 780, 14, bold); text(p, 'Finding locations are marked with red circled numbers.', 40, 755, 9); }
{ const p = newPage(A3L); drawPlan(p, placements[0], 1); }
// drawing 2 as an embedded Form XObject, scaled (tests transform handling)
{
  const tmp = await PDFDocument.create(); const tp = tmp.addPage(A3L); tp.drawText(' ', { x: 1, y: 1, size: 1 });
  drawPlan(tp, placements[1], 2);
  const bytes = await tmp.save(); const src = await PDFDocument.load(bytes); const [emb] = await doc.embedPdf(src, [0]);
  const p = newPage(A3L); p.drawPage(emb, { x: 60, y: 40, xScale: 0.9, yScale: 0.9 });
}
{ const p = newPage(A3L); drawPlan(p, placements[2], 3); }
// Photos
const photos = [];
for (const f of findings) { if (f.n === 12) continue; const k = f.n % 4 === 0 ? 3 : f.n % 3 === 0 ? 2 : 1; for (let j = 0; j < k; j++) photos.push({ id: `${f.n}${k > 1 ? 'abc'[j] : ''}`, desc: f.desc.split(',')[0] }); }
// errors: remove 5b (gap) — finding 5 has k=1 so add 5a,5c; add photo 40a (not in table)
photos.splice(photos.findIndex(p => p.id === '5'), 1, { id: '5a', desc: 'Spalling soffit' }, { id: '5c', desc: 'Spalling soffit detail' });
photos.push({ id: '75a', desc: 'Unrelated item' });
{ const p = newPage(); text(p, '5. Photographs', 40, 780, 14, bold); }
for (let i = 0; i < photos.length; i += 2) {
  const p = newPage();
  for (let j = 0; j < 2 && i + j < photos.length; j++) {
    const ph = photos[i + j]; const hue = (parseInt(ph.id) * 47) % 255;
    const png = await sharp({ create: { width: 160, height: 112, channels: 3, background: { r: hue, g: 120, b: 255 - hue } } }).composite([{ input: Buffer.from(`<svg width="160" height="112"><text x="10" y="66" font-size="30" fill="white">IMG ${ph.id}</text></svg>`), top: 0, left: 0 }]).png({ palette: true }).toBuffer();
    const img = await doc.embedPng(png); const top = j === 0 ? 770 : 400;
    p.drawImage(img, { x: 100, y: top - 300, width: 400, height: 280 });
    text(p, `Photograph ${ph.id}: ${ph.desc}`, 100, top - 318, 9);
  }
}
for (let i = 0; i < 3; i++) { const p = newPage(); text(p, `Appendix ${'ABC'[i]}`, 40, 780, 14, bold); }
fs.writeFileSync('test/sample_report_synthetic.pdf', await doc.save());
console.log('pages', doc.getPageCount(), 'photos', photos.length);
