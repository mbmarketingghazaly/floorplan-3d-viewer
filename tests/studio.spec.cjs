const { test, expect } = require('@playwright/test');
async function openTools(page, testInfo) {
  if (testInfo.project.name === 'mobile' && await page.locator('#viewer-tools').isHidden()) await page.locator('#mobile-tools-toggle').click();
}

test('studio, camera-side clipping, modes and reset preserve unit data', async ({ page }, testInfo) => {
  test.setTimeout(150000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/#S1');
  await expect(page.locator('#startup')).toBeHidden({ timeout: 45000 });
  const before = await page.evaluate(() => {
    const v = window.lotus.viewer;
    v.setOption('autoRotate', false);
    return {
      rooms: JSON.stringify(v.unit.rooms.map(room => ({ name: room.name, dims: room.dims, poly: room.poly }))),
      geometry: v.wallsGroup.children[0].geometry.attributes.position.count
    };
  });
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.active)).toBe(true);
  const setup = await page.evaluate(() => {
    const v = window.lotus.viewer, s = v.studio;
    const near = s.direction.clone().multiplyScalar(10).setY(2.5);
    const far = near.clone().multiplyScalar(-1).setY(2.5);
    return {
      enabled: v.renderer.localClippingEnabled,
      clipped: s.materials.every(m => m.clippingPlanes?.length === 2 && m.clipIntersection && m.clipShadows),
      near: s.frontPlane.distanceToPoint(near), far: s.frontPlane.distanceToPoint(far),
      above: s.heightPlane.distanceToPoint(near), wallScale: v.wallsGroup.scale.y,
      shadowLights: v.scene.children.filter(o => o.isLight && o.castShadow).length,
      transparentBacking: (() => {
        const image = v.unitGroup.children.find(o => o.geometry?.type === 'PlaneGeometry' && o.material?.map).material.map.image;
        const pixels = image.getContext('2d').getImageData(0, 0, image.width, image.height).data;
        return pixels.some((value, index) => index % 4 === 3 && value === 0);
      })()
    };
  });
  expect(setup.enabled).toBe(true);
  expect(setup.clipped).toBe(true);
  expect(setup.near).toBeLessThan(0);
  expect(setup.far).toBeGreaterThan(0);
  expect(setup.above).toBeLessThan(0);
  expect(setup.wallScale).toBe(1);
  expect(setup.shadowLights).toBe(1);
  expect(setup.transparentBacking).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('studio-smart.png') });

  const rotation = await page.evaluate(async () => {
    const v = window.lotus.viewer;
    const old = v.studio.frontPlane.normal.toArray();
    const { x, z } = v.camera.position;
    v.camera.position.set(-z, v.camera.position.y, x);
    v.controls.update();
    v.studio.update();
    return { old, next: v.studio.frontPlane.normal.toArray() };
  });
  expect(rotation.next).not.toEqual(rotation.old);
  await openTools(page, testInfo);
  await page.locator('#btn-smart-walls').click();
  await expect(page.locator('#btn-smart-walls')).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.materials.every(m => m.clippingPlanes === null))).toBe(true);
  await page.locator('#btn-smart-walls').click();
  await page.locator('[data-opt="fullWalls"]').click();
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.active)).toBe(false);
  await page.screenshot({ path: testInfo.outputPath('studio-full-walls.png') });
  await page.locator('[data-opt="fullWalls"]').click();
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.active)).toBe(true);

  await page.locator('.modes [data-mode="top"]').click();
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.active)).toBe(false);
  await page.evaluate(() => window.lotus.viewer.setMode('walk', { animate: false }));
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.active)).toBe(false);
  expect(await page.evaluate(() => window.lotus.viewer.studio.materials.every(m => m.clippingPlanes === null))).toBe(true);

  // Reset exits walk/tour, clears room selection and restores the unit framing.
  await openTools(page, testInfo);
  await page.locator('#btn-reset-scene').click();
  await expect(page.locator('body')).toHaveAttribute('data-mode', 'iso');
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.controls.target.length())).toBeLessThan(.01);
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.active)).toBe(true);
  expect(await page.evaluate(() => window.lotus.ui.current.code)).toBe('S1');
  const after = await page.evaluate(() => {
    const v = window.lotus.viewer;
    return {
      rooms: JSON.stringify(v.unit.rooms.map(room => ({ name: room.name, dims: room.dims, poly: room.poly }))),
      geometry: v.wallsGroup.children[0].geometry.attributes.position.count
    };
  });
  expect(after).toEqual(before);
  await page.evaluate(async () => { await window.lotus.ui.select('S2'); await window.lotus.ui.select('S1'); });
  await expect.poll(() => page.evaluate(() => window.lotus.viewer.studio.materials.every(m => m.clippingPlanes?.length === 2))).toBe(true);
  await expect(page.locator('#labels .room-lbl')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('reduced-motion smart wall toggle and reset remain finite', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#S1');
  await expect(page.locator('#startup')).toBeHidden({ timeout: 45000 });
  await openTools(page, testInfo);
  await page.locator('#btn-smart-walls').click();
  expect(await page.evaluate(() => Number.isFinite(window.lotus.viewer.wallsGroup.scale.y))).toBe(true);
  await page.locator('#btn-reset-scene').click();
  expect(await page.evaluate(() => window.lotus.viewer.controls.target.length())).toBeLessThan(.01);
});
