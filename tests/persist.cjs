// Checks that Traction_Comparison.html keeps its data, so the workbook only has to be loaded when it changes.
// usage: node tests/persist.cjs <sample.xlsx> <sample_with_extra_test.xlsx>
//   (make them with: python tests/make_sample.py sample.xlsx  and  python tests/make_sample.py extra.xlsx --extra)
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert/strict');
const { chromium } = require('playwright');

const html = path.join(__dirname, '..', 'Traction_Comparison.html');
const [sample, extra] = process.argv.slice(2);

// Stand-in for the browser's file picker and the file handle it returns (the real picker can't be driven headless).
const FAKE_PICKER = () => {
  window.__fake = { file: null, missing: false };
  const handle = {
    kind: 'file',
    get name() { return window.__fake.file.name; },
    async getFile() { if (window.__fake.missing) throw new DOMException('gone', 'NotFoundError'); return window.__fake.file; },
    async queryPermission() { return 'granted'; },
    async requestPermission() { return 'granted'; },
  };
  window.showOpenFilePicker = async () => [handle];
};
const setFakeFile = (page, file, lastModified) => page.evaluate(([b64, lm]) => {
  const bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  window.__fake.file = new File([u8], 'Traction_Comparison.xlsm', { lastModified: lm });
}, [fs.readFileSync(file).toString('base64'), lastModified]);

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const newPage = async (ctx) => {
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    return page;
  };
  const status = (page) => page.textContent('#status');

  // The page in the repository must not carry any data.
  assert.match(fs.readFileSync(html, 'utf8'), /<script type="application\/json" id="builtInData"><\/script>/);

  /* ---- 1. "Page with data": the saved copy opens ready to use in a browser with nothing stored */
  let ctx = await browser.newContext({ acceptDownloads: true });
  let page = await newPage(ctx);
  await page.goto('file://' + html);
  await page.setInputFiles('#file', sample);
  await page.waitForSelector('#layout:not([hidden])');
  await page.fill('[data-input="0"]', '90-2'); await page.press('[data-input="0"]', 'Enter');
  await page.fill('[data-input="1"]', '90-3'); await page.press('[data-input="1"]', 'Enter');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#saveWithData')]);
  assert.equal(dl.suggestedFilename(), 'Traction_Comparison_with_data.html');
  const copy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tc-')), dl.suggestedFilename());
  await dl.saveAs(copy);
  assert.match(await page.textContent('#flashText'), /Saved Traction_Comparison_with_data\.html with the 4 tests/);
  await ctx.close();

  ctx = await browser.newContext({ acceptDownloads: true }); // empty storage, like another computer
  page = await newPage(ctx);
  await page.goto('file://' + copy);
  await page.waitForSelector('#layout:not([hidden])');
  assert.match(await status(page), /4 tests .*built into this page/);
  assert.equal(await page.inputValue('[data-input="0"]'), '90-2');
  assert.equal(await page.inputValue('[data-input="1"]'), '90-3');
  assert.deepEqual(await page.$$eval('[data-chart="coast"] text.val', (t) => t.map((x) => x.textContent)), ['350']);
  // A copy saved from the copy is just as good (the data isn't doubled up).
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#saveWithData')]);
  const copy2 = copy.replace('.html', '_2.html');
  await dl2.saveAs(copy2);
  assert.equal((fs.readFileSync(copy2, 'utf8').match(/id="builtInData">{/g) || []).length, 1);
  // Loading a newer workbook in the copy replaces the built-in data, and survives a reload.
  await page.setInputFiles('#file', extra);
  await page.waitForFunction(() => /5 tests/.test(document.querySelector('#status').textContent));
  await page.reload();
  await page.waitForSelector('#layout:not([hidden])');
  assert.match(await status(page), /5 tests/);
  assert.doesNotMatch(await status(page), /built into this page/);
  await ctx.close();

  /* ---- 2. Remembered workbook: re-read automatically when it has been saved again */
  ctx = await browser.newContext();
  await ctx.addInitScript(FAKE_PICKER);
  page = await newPage(ctx);
  await page.goto('file://' + html);
  await setFakeFile(page, sample, Date.UTC(2026, 0, 5, 9, 0));
  await page.click('#open');
  await page.waitForSelector('#layout:not([hidden])');
  assert.match(await status(page), /Traction_Comparison\.xlsm · tstdata · 4 tests · workbook saved 2026-01-05 .* · updates automatically/);
  assert.equal(await page.textContent('#reload'), '↻ Reload Traction_Comparison.xlsm');
  assert.equal(await page.isVisible('#reload'), true);
  assert.match(await page.textContent('#flashText'), /read it again by itself/);

  // Unchanged file: coming back to the page does nothing.
  await page.waitForTimeout(1600);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.waitForTimeout(300);
  assert.match(await status(page), /4 tests/);

  // The workbook is saved with a new test: coming back to the page picks it up.
  await setFakeFile(page, extra, Date.UTC(2026, 0, 6, 15, 30));
  await page.waitForTimeout(1600);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.waitForFunction(() => /5 tests/.test(document.querySelector('#status').textContent));
  assert.match(await page.textContent('#flashText'), /Traction_Comparison\.xlsm has changed \(saved 2026-01-06 .*\), so the page has reloaded it/);
  assert.equal(await page.$$eval('#list tbody tr', (r) => r.length), 5);

  // Reload button with no changes.
  await page.click('#reload');
  await page.waitForFunction(() => /hasn't changed/.test(document.querySelector('#flashText').textContent));

  // The workbook was moved: say so, keep showing the data.
  await page.evaluate(() => { window.__fake.missing = true; });
  await page.click('#reload');
  await page.waitForFunction(() => /Can't find Traction_Comparison\.xlsm/.test(document.querySelector('#flashText').textContent));
  await page.waitForSelector('#reload', { state: 'hidden', timeout: 3000 });
  assert.match(await status(page), /5 tests/);
  await ctx.close();

  assert.deepEqual(errors, []);
  console.log('All persistence checks passed');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
