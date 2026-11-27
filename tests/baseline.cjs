const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const source = fs.readFileSync(path.join(__dirname, '../app/Santas-List-v11.7.html'));
const provenance = fs.readFileSync(path.join(__dirname, '../archive/PROVENANCE.md'), 'utf8');
const expectedHash = provenance.match(/SHA-256: ([a-f0-9]{64})/i)?.[1];
const archive = path.join(__dirname, '../archive/Santas-List-v11.7.html');
if (fs.existsSync(archive)) {
  assert.equal(createHash('sha256').update(fs.readFileSync(archive)).digest('hex'), expectedHash.toLowerCase());
}

async function browserChecks(reduced, width) {
  const results = [];
  const check = (condition, message) => {
    if (!condition) throw Error(message);
  };
  const record = (label) => results.push(label);
  const stored = () => JSON.parse(localStorage.getItem('santas-list-v1'));
  const recipient = (name) => {
    editPerson(-1);
    pf.elements.name.value = name;
    pf.elements.budget.value = '50';
    pf.requestSubmit();
  };
  try {
    check(typeof editPerson === 'function', 'App script failed to initialise');
    setting('animations', false);
    recipient('Fixture One');
    recipient('Fixture Two');
    editGift(0, -1);
    gf.elements.name.value = 'Fixture gift';
    gf.elements.price.value = '12.50';
    gf.elements.status.value = '0';
    gf.requestSubmit();
    check(stored()[0].gifts[0].name === 'Fixture gift', 'Gift creation');
    record('gift creation');

    editGift(0, 0);
    gf.elements.name.value = 'Edited fixture gift';
    gf.elements.price.value = '20';
    gf.requestSubmit();
    check(stored()[0].gifts[0].name === 'Edited fixture gift', 'Gift editing');
    record('gift editing');

    chooseStatus(0, 0);
    statusOptions.querySelectorAll('button')[1].click();
    check(stored()[0].gifts[0].status === 1, 'Gift status');
    record('gift status');

    editOverall();
    overallInput.value = '80';
    overallForm.requestSubmit();
    check(overallBudget === 80 && localStorage.getItem('santas-list-overall') === '80', 'Saved overall budget');
    check(stats.textContent.includes('£20.00') && stats.textContent.includes('£60.00'), 'Spending or remaining budget display');
    record('budget and spending');

    move(0, 1);
    check(stored()[0].name === 'Fixture Two' && list.firstElementChild.dataset.person === String(data[0].id), 'Person reordering');
    record('person order and persistence');

    let exported;
    const createURL = URL.createObjectURL;
    const anchorClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (blob) => {
      exported = blob;
      return createURL.call(URL, blob);
    };
    HTMLAnchorElement.prototype.click = () => {};
    try { backup(); } finally {
      URL.createObjectURL = createURL;
      HTMLAnchorElement.prototype.click = anchorClick;
    }
    const payload = await exported.text();
    check(JSON.parse(payload).overallBudget === 80, 'Exported budget');
    const copyDialog = document.querySelector('dialog[open] textarea').closest('dialog');
    const textPayload = copyDialog.querySelector('textarea').value;
    copyDialog.close();
    removeItem(1, 0);
    confirmYes.click();
    check(stored()[1].gifts.length === 0, 'Gift deletion');
    record('gift deletion');
    await loadBackup({ files: [new File([payload], 'fixture.json')] });
    confirmYes.click();
    check(stored()[1].gifts[0].name === 'Edited fixture gift', 'Gift restoration');
    record('file backup and restore');
    textBackup(true);
    const restoreDialog = document.querySelector('dialog[open] textarea').closest('dialog');
    restoreDialog.querySelector('textarea').value = textPayload;
    await restoreDialog.querySelector('.primary').onclick();
    confirmYes.click();
    check(stored()[1].gifts[0].name === 'Edited fixture gift', 'Text restoration');
    record('text backup and restore');

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:0;left:0;border:0;height:800px;opacity:0;pointer-events:none;width:' + width + 'px';
    // The same origin and storage as this document, with a fresh app script.
    iframe.srcdoc = document.querySelector('#fixture-source').textContent;
    await new Promise((resolve) => {
      iframe.onload = resolve;
      document.body.append(iframe);
    });
    check(iframe.contentWindow.eval('data[1].gifts[0].name') === 'Edited fixture gift', 'Persistence on fresh load');
    record('fresh-instance data load');

    check(iframe.contentWindow.innerWidth === width &&
      iframe.contentDocument.documentElement.scrollWidth <= width + 1, 'Viewport overflow or unexpected width');
    iframe.remove();
    record('layout');
    setting('animations', true);
    check(matchMedia('(prefers-reduced-motion: reduce)').matches === reduced, 'Motion preference');
    const sample = document.createElement('div');
    document.body.append(sample);
    let finished = false;
    animateHeight(sample, 10, 20, () => { finished = true; });
    check(reduced ? finished && !sample.getAnimations().length : sample.getAnimations().length === 1, 'Height animation preference');
    sample.remove();
    record('animation preference');
    check(!performance.getEntriesByType('resource').some((entry) => /^https?:/i.test(entry.name)), 'Remote resource in core flow');
    record('offline core flow');
    document.body.dataset.result = 'PASS: ' + results.join(', ');
  } catch (error) {
    document.body.dataset.result = 'FAIL after ' + results.join(', ') + ': ' + error.message;
  }
}

const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'santas-list-test-'));
try {
  for (const [reduced, width] of [[false, 1100], [true, 375]]) {
    const fixture = path.join(scratch, 'fixture.html');
    const html = source.toString();
    const fixtureScript = '<script type="text/plain" id="fixture-source"></script>';
    const checks = `<script>document.querySelector('#fixture-source').textContent = ${JSON.stringify(html).replaceAll('<', '\\u003c')};(${browserChecks})(${reduced}, ${width});</script>`;
    assert.ok(html.includes('</html>'), 'Standalone HTML fixture must have a closing html tag');
    fs.writeFileSync(fixture, html.replace('</html>', () => fixtureScript + checks + '</html>'));
    const result = spawnSync(chrome, [
      '--headless', '--disable-background-networking', '--no-first-run',
      '--proxy-server=127.0.0.1:9', '--host-resolver-rules=MAP * ~NOTFOUND',
      '--virtual-time-budget=6000', '--window-size=1200,900',
      `--user-data-dir=${path.join(scratch, 'profile-' + width)}`,
      ...(reduced ? ['--force-prefers-reduced-motion'] : []),
      '--dump-dom', pathToFileURL(fixture).href,
    ], { encoding: 'utf8', timeout: 30000, windowsHide: true });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, result.stderr);
    const outcome = result.stdout.match(/data-result="([^"]+)"/)?.[1];
    console.log(`${width}px, reduced motion ${reduced}: ${outcome || 'check results unavailable'}`);
    assert.match(outcome || '', /^PASS:/);
  }
} finally {
  fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
