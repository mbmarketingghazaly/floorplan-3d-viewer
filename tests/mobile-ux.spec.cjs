const { test, expect } = require('@playwright/test');
async function ready(page) {
  await page.goto('/#S1');
  await expect(page.locator('#startup')).toBeHidden({ timeout: 45000 });
}
async function swipe(page, from, to) {
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] });
  for (let n = 1; n <= 4; n++) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * n / 4, y: from.y + (to.y - from.y) * n / 4 }] });
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
}

test('desktop toolbar stays visible and mobile controls stay hidden', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await ready(page);
  await expect(page.locator('#viewer-tools')).toBeVisible();
  await expect(page.locator('#mobile-tools-toggle')).toBeHidden();
  await expect(page.locator('#sheet-toggle')).toBeHidden();
  await expect(page.locator('#panel')).toHaveJSProperty('inert', false);
});

test('mobile tools, sheet, touch gestures and compact/orientation layouts', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile');
  test.setTimeout(150000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await ready(page);
  await expect(page.locator('#viewer-tools')).toBeHidden();
  expect(await page.evaluate(() => window.lotus.viewer.controls.autoRotate)).toBe(false);
  await expect(page.locator('#panel')).toHaveJSProperty('inert', true);
  await page.locator('#mobile-tools-toggle').tap();
  await expect(page.locator('#viewer-tools')).toBeVisible();
  await expect(page.locator('#mobile-tools-toggle')).toHaveAttribute('aria-expanded', 'true');
  const tool = page.locator('#viewer-tools [data-opt="colorRooms"]');
  await tool.tap();
  await expect(tool).toHaveAttribute('aria-pressed', 'true');
  const bounds = await tool.boundingBox();
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Escape');
  await expect(page.locator('#viewer-tools')).toBeHidden();
  await page.locator('#sheet-toggle').tap();
  await expect(page.locator('#sheet-toggle')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#panel')).toHaveJSProperty('inert', false);
  await expect(page.locator('#stage')).toHaveJSProperty('inert', true);
  await expect(page.locator('#mobile-contact')).toBeVisible();
  await expect(page.locator('#mobile-contact')).toContainText('S1');
  await expect(page.locator('#mobile-contact')).toHaveAttribute('href', /wa.me.*S1/);
  await page.screenshot({ path: testInfo.outputPath('mobile-details.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet-toggle')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#stage')).toHaveJSProperty('inert', false);
  // Horizontal finger drag rotates the model rather than selecting another unit.
  await swipe(page, { x: 290, y: 320 }, { x: 100, y: 320 });
  expect(await page.evaluate(() => window.lotus.ui.current.code)).toBe('S1');
  // The bottom handle supports an intentional upward drag.
  const handle = await page.locator('#sheet-handle').boundingBox();
  await swipe(page, { x: 180, y: handle.y + 18 }, { x: 180, y: handle.y - 90 });
  await expect(page.locator('#sheet-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await page.locator('#sh-next').tap();
  await expect.poll(() => page.evaluate(() => window.lotus.ui.current.code)).not.toBe('S1');
  await page.evaluate(() => window.lotus.ui.select('S1'));

  for (const viewport of [{ width: 360, height: 640 }, { width: 851, height: 393 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(300); // let the debounced orientation reframe finish
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    for (const selector of ['#sheet-toggle', '#mobile-tools-toggle', '.modes']) {
      const box = await page.locator(selector).boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);
    }
    await page.screenshot({ path: testInfo.outputPath(`mobile-${viewport.width}.png`) });
    await page.locator('#btn-all').tap();
    await expect(page.locator('#ov-grid .ucard')).toHaveCount(2);
    const grid = await page.locator('#ov-grid').boundingBox();
    expect(grid.height).toBeGreaterThanOrEqual(100);
    await page.locator('#overview .close').tap();
  }
  expect(errors).toEqual([]);
});
