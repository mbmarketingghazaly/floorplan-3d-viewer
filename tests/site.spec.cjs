const { test, expect } = require('@playwright/test');

async function ready(page, path = '/') {
  await page.goto(path);
  await expect(page.locator('#startup')).toBeHidden({ timeout: 45000 });
  await expect(page.locator('body')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#stage > canvas')).toBeVisible();
}

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}

async function failure(page) {
  await expect(page.locator('#startup-title')).toHaveText('تعذّر تشغيل المعاينة');
  await expect(page.locator('#startup-retry')).toBeVisible();
  await expect(page.locator('#startup-retry')).toBeFocused();
  await expect(page.locator('body')).toHaveAttribute('aria-busy', 'false');
}

test('local assets, sample units, S1, navigation, overview and mobile layout', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = trackErrors(page);
  const external = [];
  const badResponses = [];
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).hostname !== '127.0.0.1') external.push(request.url());
  });
  page.on('response', response => { if (response.status() >= 400) badResponses.push(response.url()); });
  await ready(page, '/#S1');
  expect(await page.evaluate(() => window.lotus.UNITS.length)).toBe(2);
  await expect(page.locator('#labels .room-lbl')).toHaveCount(5);
  expect(await page.evaluate(() => window.lotus.ui.current.code)).toBe('S1');
  await page.locator('.modes [data-mode="top"]').click();
  await expect(page.locator('body')).toHaveAttribute('data-mode', 'top');
  await page.locator('.modes [data-mode="iso"]').click();
  await page.locator('#btn-all').click();
  await expect(page.locator('#ov-grid .ucard')).toHaveCount(2);
  await page.locator('#ov-filters [data-f="building"][data-v="S"]').click();
  expect(await page.locator('#ov-grid .ucard').count()).toBeGreaterThan(0);
  expect(await page.locator('#ov-grid .ucard').count()).toBeLessThanOrEqual(2);
  await page.locator('#overview .close').click();
  // Exercise every geometry through the real viewer, not just data parsing.
  await page.evaluate(async () => {
    for (const unit of window.lotus.UNITS) {
      await window.lotus.ui.select(unit.code);
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
    await window.lotus.ui.select('S1');
  });
  await expect(page.locator('#startup')).toBeHidden();
  await expect(page.locator('#labels .room-lbl')).toHaveCount(5);
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  expect(overflows).toBe(false);
  await page.screenshot({ path: testInfo.outputPath('site.png') });
  expect(external).toEqual([]);
  expect(badResponses).toEqual([]);
  expect(errors).toEqual([]);
});

test('failed chunk has accessible error UI; retry actually recovers', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/data/units.json', route => route.abort());
  await page.goto('/');
  await failure(page);
  await expect(page.locator('#startup-message')).toContainText('تعذّر تحميل');
  await page.unroute('**/data/units.json');
  await page.locator('#startup-retry').click();
  await expect(page.locator('#startup')).toBeHidden({ timeout: 45000 });
  expect(errors).toEqual([]);
});

test('missing Three.js is handled', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/vendor/three.module.js', route => route.abort());
  await page.goto('/');
  await failure(page);
  expect(errors).toEqual([]);
});

test('corrupt data is handled without unhandled rejection', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/data/units.json', route => route.fulfill({ contentType: 'application/json', body: 'corrupt' }));
  await page.goto('/');
  await failure(page);
  expect(errors).toEqual([]);
});

test('no WebGL gets useful fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args);
    };
  });
  const errors = trackErrors(page);
  await page.goto('/');
  await failure(page);
  await expect(page.locator('#startup-message')).toContainText('WebGL 2');
  expect(errors).toEqual([]);
});

test('unsupported decompression is explained', async ({ page }) => {
  await page.addInitScript(() => { delete window.DecompressionStream; });
  const errors = trackErrors(page);
  await page.goto('/');
  await failure(page);
  await expect(page.locator('#startup-message')).toContainText('فك ضغط');
  expect(errors).toEqual([]);
});

test('blocked browser storage does not prevent startup', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  const errors = trackErrors(page);
  await ready(page);
  await page.waitForTimeout(2000); // also exercise the delayed hint write
  expect(errors).toEqual([]);
});

test('context loss stops loading and offers restart', async ({ page }) => {
  await ready(page);
  await page.locator('#stage > canvas').evaluate(canvas => canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await failure(page);
  await expect(page.locator('#startup-message')).toContainText('توقفت الرسوميات');
});

test('slow assets reach a finite timeout', async ({ page }) => {
  await page.clock.install();
  await page.route('**/data/units.json', () => {});
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.clock.fastForward(31000);
  await failure(page);
  await expect(page.locator('#startup-message')).toContainText('وقتًا أطول');
});

test('missing base CSS is not mistaken for successful startup', async ({ page }) => {
  await page.route('**/css/style.css', route => route.abort());
  await page.goto('/');
  await failure(page);
});

test('unit rendering failure offers recovery', async ({ page }) => {
  const errors = trackErrors(page);
  await ready(page);
  await page.evaluate(async () => {
    window.lotus.viewer.loadUnit = async () => { throw new Error('simulated failure'); };
    await window.lotus.ui.select('S1');
  });
  await failure(page);
  await expect(page.locator('#startup-message')).toContainText('مخطط الوحدة');
  expect(errors).toEqual([]);
});
