# CineScope Accessibility Evaluation

**Evaluation tool:** WAVE by WebAIM (Chrome browser extension)  
**Page evaluated:** Existing CineScope Movie Discovery homepage on GitHub Pages  
**Evaluation date:** December 2, 2026  
**Evaluation scope:** The screenshots supplied for the original CineScope homepage. These results do not represent a separate React companion page.

## Evaluation process

1. Opened the deployed CineScope homepage in Chrome.
2. Ran the WAVE accessibility evaluation.
3. Recorded the initial summary and identified one Broken ARIA reference error.
4. Inspected the HTML and found that the movie details dialog referenced `details-title` through `aria-labelledby`, but the referenced element was missing.
5. Added a heading with `id="details-title"` inside the details dialog so the accessible name reference resolves.
6. Published the change and reran WAVE on the deployed page.
7. Saved before-and-after WAVE screenshots as evidence.

## WAVE results

| Category | Before fix | After fix |
|---|---:|---:|
| Errors | 1 | 0 |
| Contrast errors | 0 | 0 |
| Alerts | 0 | 0 |
| Features | 8 | 8 |
| Structural elements | 10 | 11 |
| ARIA | 19 | 20 |
| AIM score | 9.4/10 | 10/10 |

## Error identified and correction

**Issue:** Broken ARIA reference in the movie details dialog.

**Original markup:**

```html
<dialog id="details-dialog" aria-labelledby="details-title">
```

The dialog referenced an element with the ID `details-title`, but no matching element was present in the dialog markup.

**Correction:** Added a heading whose ID matches the `aria-labelledby` reference:

```html
<dialog id="details-dialog" aria-labelledby="details-title">
  <div id="details-content" class="details-content">
    <button class="dialog-close" id="details-close" type="button"
            aria-label="Close movie details">×</button>
    <h2 id="details-title">Movie Details</h2>
    <div class="details-loading">Select a movie to see details.</div>
  </div>
</dialog>
```

After publishing the correction, WAVE reported **0 errors**, and the AIM score increased from **9.4/10 to 10/10**. The structure count increased from 10 to 11 and the ARIA count increased from 19 to 20.

## Manual accessibility checks

WAVE recommends manual testing as well. These checks are still to be completed; mark them only after they have actually been tested:

- [ ] Navigate through the page using Tab and Shift+Tab.
- [ ] Confirm keyboard focus is visible on interactive controls.
- [ ] Activate navigation, search, genre, sort, pagination, and watchlist controls using the keyboard.
- [ ] Confirm the movie details dialog opens, receives appropriate focus, and closes correctly.
- [ ] Confirm focus returns to the control that opened the dialog.
- [ ] Confirm search suggestions and dynamic status/error messages are understandable to assistive technology.
- [ ] Check that movie poster alternative text is meaningful and decorative images are hidden from screen readers.
- [ ] Check the page at mobile widths and browser zoom.

## Evidence to include

- **Before-fix WAVE screenshot:** Shows 1 error, 0 contrast errors, 0 alerts, 8 features, 10 structural elements, 19 ARIA elements, and an AIM score of 9.4/10.
- **After-fix WAVE screenshot:** Shows 0 errors, 0 contrast errors, 0 alerts, 8 features, 11 structural elements, 20 ARIA elements, and an AIM score of 10/10.

Attach both screenshots to the project submission. WAVE results are automated findings and do not by themselves establish full accessibility compliance. Complete the manual checks above before reporting the overall evaluation as finished.
