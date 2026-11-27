# Santa's List

The v11.7 baseline is a standalone HTML app. Open `app/Santas-List-v11.7.html` in a browser. The unchanged file is also the standalone export. Use the app's backup tools before changing browsers, profiles, file locations or packaging, since browser storage may be scoped differently.

- `app/` holds the runnable application.
- `archive/` holds the byte-for-byte local recovery copy and its provenance. The backup copy is excluded from Git, and the Git tag preserves the same app bytes.
- `tests/` holds synthetic browser regression checks.
- `docs/` records dependencies, known limitations and proposed work.

Run `node tests/baseline.cjs` with Node.js and Chrome. Set `CHROME_PATH` if Chrome is installed outside its standard Windows location. Tests use temporary profiles and the test fixture never reads your normal browser storage.

The suite checks gift forms, status and deletion, budget totals, persisted person order, file and text backup/restore flows, fresh-instance data load, responsive width, height animation and reduced motion, and core functionality with network access blocked. Physical Android touch gestures, system Back, the file picker and the clipboard remain device checks.
