# Findings Review Assist v1.1: guide for reviewers and for Copilot

**The files**

| File | What it is | Give it to Copilot? |
|---|---|---|
| `review-assist.html` | The app: about 120 KB of readable code | **Yes**: this is the file to improve |
| `pdf-engine.js` | The PDF engine (pdf.js 6.2.108, packed) | **Never**: don't edit it, don't attach it |
| `sample_report_synthetic.pdf` | Fake report used by the self-test | Only if asked |
| `single-file/findings-review-assist.html` | The same app plus engine in one file | No (a backup way to carry the app) |

Keep `review-assist.html` and `pdf-engine.js` **in the same folder**, then double-click the HTML to open it in Edge or Chrome. It doesn't need the network or an install, and the PDF stays on the computer.

The guide has three parts:

- **Part A** is for reviewers.
- **Part B** is the routine for improving the app with Copilot.
- **Part C** is reference material Copilot needs.

---

## Part A: Using the app

### Opening a report

1. **Open the PDF:** drop it on the window, or use *Choose PDF…*.
2. **Confirm the sections.** The app suggests page ranges for Table 3.1, the drawings and the photographs. Correct them if needed, for example `40, 42, 45-60`. The ranges are remembered for this document.
3. **Teach the digits.** This happens only the first time, or never if you imported a colleague's digit library. For each card, type the digit the shape shows. Type `-` for shapes that aren't digits.
4. **Check the Health line** in the toast, or open *Health*. `Health: T✓ D✓ P✓ L✓` means the app read the report properly. Any code shown, such as `D4(3)`, says what went wrong (see the codes list in Part C).

### Reviewing

| Key / button | Action |
|---|---|
| Type a number, then Enter | Go to that finding (any digit key jumps to the box) |
| **Space** | **Tick this location and move on.** At the last location the next finding opens, and the finding is marked verified once all its locations are ticked |
| → / ← | Next / previous location of the same finding |
| ↓ / ↑ | Next / previous finding |
| **V** | Toggle the finding's verified mark by hand |
| *✓ Location* | Tick or untick just this location |
| F / Z / P | Fit page / zoom to marker / show or hide photos |
| Click a circle | Jump to that finding |
| Shift-click a circle | Correct its number |
| *All markers* | Outline every detected circle. Ticked ones are green |

The top strip shows the Table 3.1 header and the selected row, cut straight from the PDF. *Summary* lists every finding with its locations (and how many are ticked), photos and problems. *Issues* lists every check result. *Export CSV* or *Export report* saves the review.

### What the checks catch

- A finding in the table that's not on any drawing, and a circle that's not in the table.
- The number of locations for each finding.
- A finding with no photo, a photo for a finding that's not in the table, gaps in photo lettering (3a, 3c but no 3b), and duplicate photo numbers.
- **A photo caption that shares no key words with its table entry.** This flags a possibly swapped photo. It can be switched off with `photo.captionCheck`.
- Numbers repeated or skipped in Table 3.1, and circles the app couldn't read.

### Limitations

- **A circle the app never detects isn't checked.** On a new type of drawing, use *All markers* once to confirm every circle has an outline.
- The caption check is word-based. A caption like "General view" is ignored. A caption that uses different words from the table (for example "rust" vs "corrosion") is flagged even if it's the right photo. Treat these as "look at this", not as errors.
- Progress is stored in the browser. Export your results if you need a permanent record.

---

## Part B: Improving the app with Copilot

### The routine

1. **Run the app on a real report.** Note the Health line and any wrong results.
2. **Open Diagnostics, then *Copy*.** This copies counts, colours and short text samples. It contains no drawings.
3. **Give Copilot:**
   - `review-assist.html`
   - the report PDF, if you're permitted
   - the Diagnostics text
   - the right prompt from below

   Tell Copilot to **return the complete updated `review-assist.html`**.
4. **Save Copilot's version** as `review-assist.html`, next to `pdf-engine.js`. Keep the old copy, for example as `review-assist_prev.html`.
5. **Run the self-test:** on the start screen, choose *run the self-test* and pick `sample_report_synthetic.pdf`. It must say **PASSED**. If it fails, give Copilot the failed lines (*Copy result*) and ask it to fix the regression, or go back to the old copy.
6. **Re-open the real report** and check the Health line and counts again.

If you get stuck, tell me (Claude) the Health line and what you see. That's enough for me to send a fixed version.

### Starter prompt (paste it every time)

> You are improving `review-assist.html`, an offline single-page tool. Rules:
> 1. Return the **complete** updated file. Do not shorten or summarise any part of it.
> 2. It must stay offline: no URLs, CDNs, imports from the web, npm or Python.
> 3. Don't touch `pdf-engine.js` or the line `<script src="pdf-engine.js" …>`.
> 4. Prefer changing `CUSTOM.settings` or `CUSTOM.extraChecks` (section `=== [CUSTOM]`) over changing core functions. If you must change a core function, change only that function and explain why.
> 5. Don't change `SELFTEST_EXPECT` or `SELFTEST_LIB`.
> 6. Increase `APP_VERSION` (for example `1.1.0` → `1.1.1-team`) and add one line to the comment at the top saying what changed.
> 7. Code map and data structures: see Part C of COPILOT_GUIDE.md.

### Task prompts (add one after the starter prompt)

**A. Use the PDF to find what the app got wrong**
> Attached are the report PDF and the app's Diagnostics. Compare them with the PDF:
> (1) Do the Table 3.1 row numbers in Diagnostics match the table in the PDF?
> (2) For each drawing page, list the circled numbers you can see, and compare them with the "readings" line for that page.
> (3) Do the photo caption examples match the real captions?
> Report every difference, then fix the cause, preferably through `CUSTOM.settings`.

**B. Table not read properly (T1, T2, T4, or rows merged or split)**
> Health shows [codes]. The real Table 3.1 looks like this: [describe it, or let Copilot read the PDF: the title wording, the column order, and whether the number is in the first column, has a dot ("3.") or is a code ("F03")]. Adjust `CUSTOM.settings.table` (`titleRe`, `endRe`, `numColTol`). If the number format differs, change `numRe` inside `parseTable` only.

**C. Photos not found (P2, P3) or the photo crop is wrong**
> The real captions look like: [examples]. Set `CUSTOM.settings.photo.captionRe`, where group 1 = number, group 2 = letter and group 3 = description. If the crop shows the wrong part of the page, adjust `photoRect`: the layout is [photo above caption / beside / below].

**D. Markers missing on drawings (D1, D2, D8)**
> Diagnostics for drawing page [n]: [paste that page's lines]. Use the table in Part C ("Reading the drawing diagnostics") to decide whether this is the red colour, circle shape, size, or text-type markers, and fix it. Settings first, code last.

**E. Digits misread (D4, D5, D6)**
> Usually fixed without code: Settings → Digit library → delete the wrong shape, then *Re-teach digits*. If digits are split wrongly (D5), adjust `groupDigits`: [describe it, for example "the 1 has a separate base stroke"].

**F. A new check or a team rule**
> Add to `CUSTOM.extraChecks`: [describe the rule]. Use `add(level, findingNumber, text)`.

---

## Part C: Reference for Copilot

### Health codes (stable, never renumbered)

| Code | Meaning | Usual fix |
|---|---|---|
| T1 | Table 3.1 title not found on the table pages | Sections range, or `table.titleRe` |
| T2 | Title found, no rows read | `table.numColTol`, or `numRe` in `parseTable` |
| T3 | A number appears twice in the table | Check the report, or a split row |
| T4 | Table numbering skips numbers | May be genuine. Otherwise rows are merged |
| D1 | No drawing pages | Sections. Then see the colours in Diagnostics |
| D2 | A drawing page has no markers | See the table below |
| D3 | Image-based reading was used | Check *All markers* on those pages |
| D4(n) | n markers unreadable | Re-teach digits, or click each to type it |
| D5(n) | n markers split into 0 or 3+ digit pieces | `groupDigits` |
| D6(n) | n low-confidence readings | Re-teach that digit |
| D7 | Manual corrections in use | Information only |
| D8(n) | n circles ignored for size | `circle.bandLo` / `circle.bandHi` |
| P1 | No photo pages | Sections, or `photo.captionRe` |
| P2 | Photo pages but no captions recognised | `photo.captionRe` |
| P3(n) | n lines mention "photo" but aren't captions | Usually harmless |
| L1(n) | n digit shapes not taught | Re-teach digits |

### Reading the drawing diagnostics

| Diagnostics shows | Cause | Fix |
|---|---|---|
| The marker colour in `colours:` lacks `(red)` | Red outside the range | `red.hueTol` 35, `red.satMin` 0.3, `red.valMin` 0.25 |
| `red sub-paths` high, `circles found 0` | Circles drawn as open arcs or segments | Add arc-joining in `detectMarkers` before `circleFit` (chain sub-paths whose ends meet within 0.5 pt) |
| `red sub-paths` ≈ 0, `red text ops` > 0 | Numbers are font text (Type3) | `markers.mode: 'raster'` |
| `mode raster`, markers missing | Circle not closed in pixels, or touching other red | Check with the detection overlay. Adjust `circle.roundTol` |
| `rejected by size` > 0 | Two marker sizes on one page | Widen `circle.bandLo` / `circle.bandHi` |
| `digit-groups per marker` with 3+ | One digit drawn as separate strokes | `groupDigits` merge rule |

Diagnostics also has *show detection overlay*. It draws a teal box around every red shape and a green dashed box around each separated digit.

### Code map (search for the banners)

`[CONFIG]` defaults → `[CUSTOM]` ★ team changes → `[PDFJS]` engine loader → `[GEOMETRY]` → `[TEXT]` `getLines` → `[OPSCAN]` `opScan` / `splitPath` → `[MARKERS]` `circleFit`, `detectMarkers`, `detectPage`, `rasterDetect`, `groupDigits` → `[GLYPHS]` `glyphBitmap`, `sim`, `matchGlyph`, `readMarker`, `clusterUnknown` → `[TABLE]` `parseTable` → `[PHOTOS]` `parsePhotos`, `photoRect` → `[SECTIONS]` `detectSections` → `[ANALYSIS]` `analyse`, `rebuildFindings`, `computeIssues`, `keyWords` → `[RENDER]` → `[VIEWER]` → `[UI]` → `[DIAGNOSTICS]` → `[HEALTH]` `healthCheck` → `[SELFTEST]` `runSelfTest`

### Data structures

- `S.rows`: Map of `n → { n, page, rect:[x0,y0,x1,y1], text, lines }`. Page units are points with y pointing down.
- `S.markers`: `[{ page, x, y, r, key, groups, digits, num, autoNum, conf, readOk, corrected }]`
- `S.photos`: `[{ id:'3a', n:3, letter:'a', desc, caption, page, capRect }]`
- `S.findings`: Map of `n → { n, row|null, markers[], photos[] }`
- `S.review`: `{ verified{n}, notes{n}, corrections{markerKey:n}, locs{markerKey:true} }`, saved per document in localStorage
- `CFG`: the active settings, made from `DEFAULTS` + `CUSTOM.settings` + the user's Settings
- pdf.js operator-list format (6.x): `constructPath` args are `[paintOp, [Float32Array pathData], minMax]`. Path codes: `0` moveTo, `1` lineTo, `2` curveTo, `3` quadraticCurveTo, `4` closePath

### If the PDF engine fails to start

- Check that `pdf-engine.js` is in the same folder and hasn't been renamed.
- If attachments strip `.js` files, use `single-file/findings-review-assist.html` instead.
- If the browser blocks `blob:` URLs, try Edge, then Chrome.
- **Never** fix this by pointing to a CDN.
