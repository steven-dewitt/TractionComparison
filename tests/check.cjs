// End-to-end check of Traction_Comparison.html in headless Chromium.
// usage: node tests/check.cjs <sample.xlsx>   (make it with: python tests/make_sample.py sample.xlsx)
const path = require('path');
const assert = require('assert/strict');
const { chromium } = require('playwright');

(async () => {
  const data = process.argv[2];
  const html = path.join(__dirname, '..', 'Traction_Comparison.html');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('file://' + html);
  await page.setInputFiles('#file', data);
  await page.waitForSelector('#layout:not([hidden])');
  assert.match(await page.textContent('#status'), /tstdata · 4 tests/);

  // Type tests into the slots (as in the Select Data cells).
  for (const [i, t] of ['90-2', '90-10', '90-3'].entries()) {
    await page.fill(`[data-input="${i}"]`, t);
    await page.press(`[data-input="${i}"]`, 'Enter');
  }
  const summary = await page.$$eval('#summary > .scroll tbody tr', (rows) => rows.map((r) => Array.from(r.children).map((c) => c.textContent.trim())));
  assert.deepEqual(summary[0], ['Grade', 'ZX100', 'AB200', 'MM300']);
  assert.deepEqual(summary[1], ['LSO No', '9000002', '9000010', 'L-5-1']);
  assert.deepEqual(summary[2], ['Traction Motor', 'GE752', 'GE752', 'EMD-D90']);

  const vals = async (id) => page.$$eval(`[data-chart="${id}"] text.val, [data-chart="${id}"] text.na`, (t) => t.map((x) => x.textContent));
  assert.deepEqual(await vals('life'), ['30000', '20000', '15000', '31001', '25000', 'n/a', '32000', '26000', '18000']);
  assert.deepEqual(await vals('temp'), ['120', '130', 'n/a', '80', '90', 'n/a', '75', '85', 'n/a']);
  assert.deepEqual(await vals('bb'), ['50.00', '37.50', '0.00']);
  assert.deepEqual(await vals('swa'), ['31,500', '24,000', 'n/a']);
  assert.deepEqual(await vals('coast'), ['350', '300', 'n/a']);
  assert.equal(await page.textContent('[data-chart="life"] .axtitle'), 'Miles Per 1/8 Inch');

  // Unknown test number.
  await page.fill('[data-input="3"]', '99-99');
  await page.press('[data-input="3"]', 'Enter');
  assert.equal(await page.textContent('[data-slot="3"] .sub'), 'Test not found');

  // Sort buttons; a second click reverses.
  const col = (n) => page.$$eval('#list tbody tr', (rows, n) => rows.map((r) => r.children[n].firstChild.textContent), n);
  assert.deepEqual(await col(0), ['90-2', '90-3', '90-10', '90-10 (2)']);
  await page.click('[data-sort="grade"]');
  assert.deepEqual(await col(1), ['AB200', 'AB200', 'MM300', 'ZX100']);
  await page.click('[data-sort="grade"]');
  assert.deepEqual(await col(1), ['ZX100', 'MM300', 'AB200', 'AB200']);
  await page.click('[data-sort="lso"]');
  assert.deepEqual(await col(5), ['9000002', '9000010', '9000011', 'L-5-1']);

  // Clicking a test in the list fills the highlighted slot; the duplicate run is selectable.
  await page.click('[data-slot="4"]');
  await page.click('#list tr[data-label="90-10 (2)"]');
  assert.equal(await page.inputValue('[data-input="4"]'), '90-10 (2)');
  assert.match(await page.textContent('#notices'), /90-10 appears more than once/);

  // Selection and data survive a reload.
  await page.reload();
  await page.waitForSelector('#layout:not([hidden])');
  assert.equal(await page.inputValue('[data-input="0"]'), '90-2');
  assert.equal(await page.inputValue('[data-input="4"]'), '90-10 (2)');

  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exportCsv')]);
  assert.match(dl.suggestedFilename(), /^Traction_Comparison_90-2_90-10_90-3_90-10_2_\.csv$/);

  assert.deepEqual(errors, []);
  console.log('All checks passed');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
