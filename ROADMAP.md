# Roadmap

The core tool is complete. From here on, work is mostly refinement. Development now happens on site with Copilot, so this repository holds v1.1 as the baseline and this roadmap. Site versions may be ahead of the code here.

## Done on site (with Copilot, after v1.1)

- Split-digit fix, and two-digit shapes accepted when teaching
- Broader photo caption words (Photo / Image / Item / Finding)
- Page thumbnails in the Confirm sections dialog
- Table 3.1 reading: "Item" prefix, first-column photo references (3a, 3b, 3c), a table vs caption photo check, and a Table inspector

## Next: review refinements (in progress)

1. **Exclude circled numbers** that aren't part of the review, such as those in a drawing legend. Excluded circles leave the checks and counts.
2. **Zoom and pan in the table strip**, and fix row crops that cut off the top of the row.
3. **Fit as a toggle in the drawing panel.** While it's on, navigation keeps the whole page in view, changing page when needed, instead of zooming to the circle.
4. **Drawing title block visible**, to confirm the drawing number (S1, S2, S3…), with the drawing number shown next to page, finding and location.
5. **Dropdown list of findings** in the toolbar, as well as typing a number.
6. **Manual page change in the drawing panel.** The next navigation action snaps back to the required page.

## Later: outputs back to the consultant

7. **Export images of drawings and photos with the item number highlighted, plus manual markup.**
   - Markup tools on the drawing and photo views: pen, rectangle or cloud, arrow, text note.
   - Export the current view, or every location of a finding, as PNG images.
8. **Export a review report on the extracted pages, to return to the consultant for fixing.**
   - The relevant pages (table rows, drawing areas, photos) with automatic highlights for detected errors (missing from drawing, not in table, photo mismatches and so on), plus the reviewer's comments and markups.
   - Formats: a printable HTML report first (no extra components). An annotated PDF needs a PDF-writing library (for example pdf-lib, MIT licence) packed offline next to `pdf-engine.js`.
   - Markups and comments are saved per document, so the report can be re-issued after the consultant's revision.

## Considerations for items 7–8

- **Data model:** one markup store per document, keyed by page and position in PDF points, so markups line up at any zoom level and in exports.
- **Revisions:** when a revised report arrives, carry the comments over by finding number, and show which issues are resolved.
- **Privacy:** exports contain report content, so they stay on site like the PDFs and must never go into this repository.
