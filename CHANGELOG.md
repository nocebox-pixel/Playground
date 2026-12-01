# Changelog

## 1.1.0

- **Split into two files.** The app (`review-assist.html`, about 120 KB) is now separate from the PDF engine (`pdf-engine.js`), so Copilot can work on the whole app file. A single-file build is still produced.
- **Health check with short codes**, such as `Health: T✓ D4(3) P✓ L✓`, plus a Health dialog that gives a fix for each code.
- **Built-in self-test.** It runs the whole pipeline on the synthetic sample in vector and raster modes with factory settings, and leaves user data untouched.
- **`[CUSTOM]` section** with `settings`, `extraChecks` and `afterAnalyse`, for team changes without editing the core code.
- **Tick each location.** Space ticks the current location and moves on. The last location marks the finding verified and opens the next one. Ticked circles show green, and the Summary and CSV include counts.
- **New check:** a photo caption that shares no key words with its table entry is flagged (`photo.captionCheck`).
- The sample PDF is smaller (0.5 MB). Fixed: clicking a circle could be swallowed by panning.
- The guide is rewritten around the Copilot round trip, which now uses the real PDF.

## 1.0.0

- First version: section detection, multi-page Table 3.1, vector marker and digit reading with teach-once library, raster fallback, three-pane review, checks, exports and diagnostics.
