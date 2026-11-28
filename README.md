# Santa's List

The v11.7 baseline is a standalone HTML app. Open `app/Santas-List-v11.7.html` in a browser. The unchanged file is also the standalone export. Use the app's backup tools before changing browsers, profiles, file locations or packaging, since browser storage may be scoped differently.

- `app/` holds the runnable application.
- `archive/` holds the byte-for-byte local recovery copy and its provenance. The backup copy is excluded from Git, and the Git tag preserves the same app bytes.
- `tests/` holds synthetic browser regression checks.
- `docs/` records dependencies, known limitations and proposed work.

Run `node tests/baseline.cjs` with Node.js and Chrome. Set `CHROME_PATH` if Chrome is installed outside its standard Windows location. Tests use temporary profiles and the test fixture never reads your normal browser storage.

The suite checks gift forms, status and deletion, budget totals, persisted person order, file and text backup/restore flows, fresh-instance data load, responsive width, height animation and reduced motion, and core functionality with network access blocked. Physical Android touch gestures, system Back, the file picker and the clipboard remain device checks.

## Illustrated app and installation

Run `node tests/serve-app.cjs` and open [the local preview](http://127.0.0.1:4173/). A GitHub Pages release serves `app/Santas-List-illustrated.html` as `index.html` beside `manifest.webmanifest`, `sw.js`, `icons/`, and `fonts/`. Install and open the app online once to cache the files. Increment the cache revision in `sw.js` when releasing changes to the cached files. The standalone HTML also opens directly, with fallback fonts when its local font files are absent.

The Home Screen app may use separate storage on iPhone. Download a backup from Safari before installing if you already have a list. If the installed app opens empty, restore the backup in Settings. Automatic backups stay on the device. **Email myself a backup** opens the system share sheet or email composer for you to send the copy. Larger backups may need to be attached from Downloads.

Run `npm ci`, `npx playwright install chromium`, and `npm test` for the illustrated app’s phone- and PC-width browser tests. An existing Chrome installation can be selected with `CHROME_PATH` in place of downloading Playwright Chromium. The tests use synthetic data and isolated browser contexts.
