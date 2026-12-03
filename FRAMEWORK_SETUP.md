# CineScope — Additional React Framework Files

## What these files are
These are **new, separate files** for the React companion page. They do not replace or edit the team's existing `index.html`, `script.js`, `style.css`, or `README.md`.

- `react-app.html` — separate React page entry point.
- `react-app.js` — React application and TMDB integration.
- `react-app.css` — styling for the React page.
- `ACCESSIBILITY_TESTING.md` — WAVE evidence worksheet.

## Add to the GitHub repository
1. Download and extract the supplied ZIP.
2. Open the existing CineScope GitHub repository.
3. Upload only the four new files listed above.
4. Do not replace or delete any existing files.
5. Commit the additions.

After GitHub Pages deploys, open:
`https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/react-app.html`

Replace the example URL parts with the team's actual GitHub Pages address.

## Connect to TMDB
1. Open `react-app.html` on the deployed site.
2. Paste the TMDB API Read Access Token into the first credential field, or use the v3 API key field.
3. Select **Save credentials**.
4. The page uses jQuery `$.ajax()` to call TMDB and process its JSON responses.
5. Credentials are stored in `sessionStorage` for that browser tab/session, not committed into source files.

The companion page uses the same `cinescope-watchlist-v1` localStorage key as the existing app, so saved movie objects can be shared in the same browser and origin.

## Framework and technology notes
- React 18 renders the companion page.
- jQuery performs AJAX requests to TMDB.
- TMDB supplies movie discovery, search, genre, details, and cast data.
- `localStorage` stores the watchlist.
- `sessionStorage` stores the API credential for the current browser session.
- No build step is required; React and ReactDOM load from CDN.

## Security note
A browser-based app cannot fully hide a token from someone inspecting network requests or browser storage. Never commit a personal token or API key into GitHub. For a production deployment, a server-side proxy is safer.

## Course requirement note
The original team SPA remains untouched. This React companion page demonstrates the additional framework as a separate page. Ask the instructor whether a separate React companion page meets Option 3, or whether React must be integrated into the original SPA page.
