# Findings Review Assist

This is an offline browser tool for reviewing condition reports. It cross-checks three parts of the report:

- the findings listed in **Table 3.1**
- the **red circled numbers** on the CAD drawings in the same PDF
- the **photographs**, captioned "Photograph 3a: …"

It shows the table row, the highlighted drawing location and the photos side by side, and it flags mismatches.

- **No install, no network.** Open the HTML file in Edge or Chrome. The PDF is read on the computer and is never uploaded.
- **Reads vector markers.** It detects the circles and digits from the PDF's drawing instructions, and falls back to image-based reading if it needs to. You teach it the digit shapes once.
- **Built-in checks.** It flags findings missing from the drawings or the table, counts locations, and reports missing or out-of-sequence photos and captions that don't match their table entry.
- **Built to be improved by an assistant on site.** It has a health check with short codes, a diagnostics report, a `CUSTOM` section for team changes, and a self-test.

## Download

Get these from [`dist/`](dist/):

| File | |
|---|---|
| `review-assist.html` + `pdf-engine.js` | The app. Keep both files in the same folder and open the HTML |
| `single-file/findings-review-assist.html` | The same app as one self-contained file |
| `sample_report_synthetic.pdf` | A fake report for trying the app and running the self-test |

Instructions for reviewers and for improving the app with Copilot are in **[docs/COPILOT_GUIDE.md](docs/COPILOT_GUIDE.md)**. Planned work is in **[ROADMAP.md](ROADMAP.md)**.

## Development

```bash
npm install          # pdfjs-dist, pdf-lib, sharp, playwright (dev only)
npm run build        # src/app.html -> dist/
npm test             # build + self-test (both builds) + end-to-end UI test
npm run sample       # regenerate test/sample_report_synthetic.pdf
```

- `src/app.html` is the whole app. `build.mjs` packs pdf.js into `pdf-engine.js` and produces the single-file build.
- If the sample PDF changes, regenerate the self-test digit library with `LABELS=1245368907 node test/make_selftest_lib.mjs`, then update `SELFTEST_EXPECT`.

No real reports, review exports or digit libraries from real work should ever be committed to this repository.

## Licence notes

The repository bundles pdf.js (Apache-2.0, © Mozilla).
