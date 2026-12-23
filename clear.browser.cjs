// Run with Node and Playwright on a machine with desktop Chrome installed.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(__dirname, 'popup.html')).href);
    assert.equal(await page.locator('textarea:disabled').count(), 2);
    assert.equal(await page.locator('#editor').isVisible(), false);
    await page.getByRole('button', {name: 'I agree to check my copy locally'}).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'intro');
    const shortcut = process.platform === 'darwin' ? 'Meta' : 'Control';
    for (let round = 0; round < 3; round++) {
      for (const [name, limit] of [['intro', 150], ['headline', 70]]) {
        await page.locator('#' + name).focus();
        await page.keyboard.insertText('x'.repeat(limit + 1));
        assert.equal(await page.locator('#' + name + 'Check').getAttribute('data-state'), 'warn');
      }
      await page.getByRole('button', {name: 'Clear'}).click();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'intro');
      for (const id of ['intro', 'headline']) {
        await page.locator('#' + id).focus();
        for (const key of ['z', 'z', 'Shift+z', 'Shift+z']) {
          await page.keyboard.press(shortcut + '+' + key);
          assert.deepEqual(await page.locator('textarea').evaluateAll(xs => xs.map(x => x.value)), ['', '']);
        }
      }
    }
    console.log('Clear, undo and redo passed for both fields over three rounds.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
