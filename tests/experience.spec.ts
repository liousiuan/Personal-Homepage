import { expect, test, type Page } from '@playwright/test';

function captureGraphicsErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /three|webgl|shader/i.test(message.text())) errors.push(message.text());
  });
  return errors;
}

async function planetSurfaceContrast(page: Page) {
  const screenshot = (await page.screenshot()).toString('base64');
  return page.evaluate(async (png) => {
    const image = await createImageBitmap(new Blob([Uint8Array.from(atob(png), (value) => value.charCodeAt(0))], { type: 'image/png' }));
    const size = 128;
    const context = new OffscreenCanvas(size, size).getContext('2d');
    if (!context) return 0;
    context.drawImage(image, 620, 285, size, size, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size);
    let samples = 0;
    for (let i = 4; i < data.length; i += 4) {
      if (i % (size * 4) === 0) continue;
      if (Math.abs((data[i] ?? 0) - (data[i - 4] ?? 0)) > 8) samples++;
    }
    return samples;
  }, screenshot);
}

test('galaxy stays open until the zoom limit and supports reverse zoom', async ({ page }, testInfo) => {
  const errors = captureGraphicsErrors(page);
  await page.goto('./');
  const experience = page.locator('main');
  await expect(experience).toHaveAttribute('data-graphics', 'ready');
  await expect(page.getByRole('heading', { name: 'A universe of my own.' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(1);
  if (process.env.COSMIC_SCREENSHOTS) {
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.space-viewport')!).opacity === '1');
    await page.screenshot({ path: testInfo.outputPath('galaxy.png') });
  }
  const zoom = page.getByRole('slider', { name: 'Zoom' });
  await expect(zoom).toHaveValue('0');
  await page.mouse.move(1080, 400);
  await page.mouse.wheel(0, 140);
  await expect(zoom).toHaveValue('14');
  await page.mouse.wheel(0, 520);
  await page.mouse.wheel(0, 440);
  await expect(zoom).toHaveValue('62');
  await expect(experience).not.toHaveAttribute('data-transition');
  await page.mouse.wheel(0, 200);
  await page.mouse.wheel(0, 170);
  await expect(zoom).toHaveValue('99');
  await expect(experience).toHaveAttribute('data-scene', 'galaxy');
  await expect(experience).not.toHaveAttribute('data-transition');
  await page.mouse.wheel(0, 20);
  await expect(experience).toHaveAttribute('data-transition', 'solar');
  await expect(experience).toHaveAttribute('data-scene', 'solar');
  await expect(experience).not.toHaveAttribute('data-transition');
  await page.mouse.move(700, 430);
  await page.mouse.wheel(0, -270);
  await expect(experience).toHaveAttribute('data-scene', 'galaxy');
  await expect(experience).not.toHaveAttribute('data-transition');
  await expect(zoom).toHaveValue('46');
  expect(errors).toEqual([]);
});

async function renderedDifference(page: Page, before: Buffer, after: Buffer) {
  return page.evaluate(async (frames) => {
    const width = 160;
    const height = 100;
    const context = new OffscreenCanvas(width, height).getContext('2d');
    if (!context) return 0;
    const samples = await Promise.all(frames.map(async (frame) => {
      const png = new Blob([Uint8Array.from(atob(frame), (byte) => byte.charCodeAt(0))], { type: 'image/png' });
      const image = await createImageBitmap(png);
      context.drawImage(image, 0, 0, width, height);
      return context.getImageData(0, 0, width, height).data;
    }));
    const [first, second] = samples;
    if (!first || !second) return 0;
    let difference = 0;
    for (let i = 0; i < first.length; i++) {
      if (i % 4 !== 3) difference += Math.abs((first[i] ?? 0) - (second[i] ?? 0));
    }
    return difference / (width * height * 3);
  }, [before.toString('base64'), after.toString('base64')]);
}

test('mouse drag changes the rendered galaxy viewpoint and rotates the selected planet', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = captureGraphicsErrors(page);
  await page.goto('./');
  const experience = page.locator('main');
  const surface = page.getByTestId('scene-input');
  await expect(experience).toHaveAttribute('data-graphics', 'ready');
  const canceled = await surface.evaluate((element) =>
    !element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })),
  );
  expect(canceled).toBe(true);

  const galaxyClip = { x: 670, y: 213, width: 620, height: 440 };
  const galaxyBefore = await page.screenshot({ clip: galaxyClip });
  await page.mouse.move(1080, 410);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(920, 510, { steps: 6 });
  await expect(surface).toHaveAttribute('data-dragging', 'true');
  const galaxyAfter = await page.screenshot({ clip: galaxyClip });
  expect(await renderedDifference(page, galaxyBefore, galaxyAfter)).toBeGreaterThan(3);
  await page.mouse.up({ button: 'right' });
  await expect(surface).not.toHaveAttribute('data-dragging');

  await page.goto('./?planet=earth');
  await expect(experience).toHaveAttribute('data-graphics', 'ready');
  await expect.poll(() => planetSurfaceContrast(page)).toBeGreaterThan(60);
  const planetClip = { x: 555, y: 255, width: 330, height: 310 };
  const planetBefore = await page.screenshot({ clip: planetClip });
  await page.mouse.move(722, 395);
  await page.mouse.down();
  await page.mouse.move(932, 488, { steps: 7 });
  await expect(surface).toHaveAttribute('data-dragging', 'true');
  await page.mouse.up();
  await expect(surface).not.toHaveAttribute('data-dragging');
  const planetAfter = await page.screenshot({ clip: planetClip });
  expect(await renderedDifference(page, planetBefore, planetAfter)).toBeGreaterThan(8);
  await expect(page.getByRole('button', { name: 'Earth · Blog' })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('dial supports click, wheel, drag, keyboard and independent content links', async ({ page }, testInfo) => {
  const errors = captureGraphicsErrors(page);
  await page.goto('./?planet=earth');
  await expect(page.locator('main')).toHaveAttribute('data-graphics', 'ready');
  const dial = page.getByRole('group', { name: 'Planet navigation' });
  const panel = page.getByRole('complementary', { name: 'Site content' });
  const earth = dial.getByRole('button', { name: 'Earth · Blog' });
  await expect(earth).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.getByRole('heading', { name: 'Blog' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => performance.getEntriesByName(new URL('textures/earth_daymap.jpg', location.href).href).length)).toBeGreaterThan(0);
  await expect.poll(() => planetSurfaceContrast(page)).toBeGreaterThan(60);
  if (process.env.COSMIC_SCREENSHOTS) {
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.space-viewport')!).opacity === '1');
    await page.screenshot({ path: testInfo.outputPath('earth.png') });
  }
  await dial.getByRole('button', { name: 'Mars · Knowledge' }).click();
  await expect(panel.getByRole('heading', { name: 'Knowledge' })).toBeVisible();
  await dial.hover();
  await page.mouse.wheel(0, 120);
  await expect(panel.getByRole('heading', { name: 'Resources' })).toBeVisible();
  await expect(dial.getByRole('button', { name: 'Jupiter · Resources' })).toHaveAttribute('aria-pressed', 'true');
  const bounds = await dial.boundingBox();
  if (!bounds) throw new Error('The dial has no bounds.');
  const x = bounds.x + 105;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 82, { steps: 6 });
  await page.waitForTimeout(160);
  await page.mouse.up();
  await expect(panel.getByRole('heading', { name: 'Lab' })).toBeVisible();
  const saturn = dial.getByRole('button', { name: 'Saturn · Lab' });
  await expect(saturn).toHaveAttribute('aria-pressed', 'true');
  await saturn.focus();
  await page.keyboard.press('Home');
  const sun = dial.getByRole('button', { name: 'Sun · Home' });
  await expect(sun).toBeFocused();
  await page.keyboard.press('End');
  await expect(dial.getByRole('button', { name: 'Neptune · About' })).toBeFocused();
  await panel.getByRole('button', { name: 'Collapse content' }).click();
  await expect(panel.getByRole('heading', { name: 'About' })).toBeHidden();
  await panel.getByRole('button', { name: 'Expand content' }).click();
  await panel.getByRole('link', { name: 'View About' }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  expect(errors).toEqual([]);
});

test('mobile touch changes scenes and drags the dial with OS reduced motion', async ({ browser, baseURL }, testInfo) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = captureGraphicsErrors(page);
  await page.goto('./');
  const experience = page.locator('main');
  await expect(experience).toHaveAttribute('data-reduced', 'true');
  await expect(experience).toHaveAttribute('data-graphics', 'ready');
  if (process.env.COSMIC_SCREENSHOTS) await page.screenshot({ path: testInfo.outputPath('mobile.png') });
  const cdp = await context.newCDPSession(page);
  const touches = (offset: number) => [{ x: 154 - offset, y: 257, id: 1 }, { x: 237 + offset, y: 257, id: 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touches(0) });
  for (const offset of [10, 20, 28]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touches(offset) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByRole('slider', { name: 'Zoom' })).not.toHaveValue('0');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 476 }] });
  for (const y of [436, 390, 340, 283, 227, 181, 151]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(experience).toHaveAttribute('data-scene', 'solar');
  await expect(experience).not.toHaveAttribute('data-transition');
  const dial = page.getByRole('group', { name: 'Planet navigation' });
  const bounds = await dial.boundingBox();
  if (!bounds) throw new Error('The mobile dial has no bounds.');
  const y = Math.round(bounds.y + bounds.height / 2);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 240, y }] });
  for (const x of [223, 205, 187, 168, 148]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(dial.getByRole('button', { name: 'Mercury · Research' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Back to galaxy' }).tap();
  await expect(experience).toHaveAttribute('data-scene', 'galaxy');
  expect(errors).toEqual([]);
  await context.close();
});

test('all planets have their mapped section and a valid surface asset', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = captureGraphicsErrors(page);
  await page.goto('./?planet=sun');
  await expect(page.locator('main')).toHaveAttribute('data-graphics', 'ready');
  const dial = page.getByRole('group', { name: 'Planet navigation' });
  const panel = page.getByRole('complementary', { name: 'Site content' });
  await dial.getByRole('button', { name: 'Sun · Home' }).focus();
  const sequence = [
    ['Sun', 'Home', 'sun'], ['Mercury', 'Research', 'mercury'],
    ['Venus', 'Projects', 'venus_atmosphere'], ['Earth', 'Blog', 'earth_daymap'],
    ['Mars', 'Knowledge', 'mars'], ['Jupiter', 'Resources', 'jupiter'],
    ['Saturn', 'Lab', 'saturn'], ['Uranus', 'Moments', 'uranus'],
    ['Neptune', 'About', 'neptune'],
  ] as const;
  for (const [index, [planet, section, map]] of sequence.entries()) {
    if (index) await page.keyboard.press('ArrowDown');
    await expect(dial.getByRole('button', { name: `${planet} · ${section}` })).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.getByRole('heading', { name: section, exact: true })).toBeVisible();
    const response = await request.get(`./textures/${map}.jpg`);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/jpeg');
  }
  expect(errors).toEqual([]);
});

test('the WebGL fallback keeps navigation and motion settings usable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...options: unknown[]) {
      if (kind === 'webgl' || kind === 'webgl2') return null;
      return Reflect.apply(getContext, this, [kind, ...options]);
    } as typeof getContext;
  });
  await page.goto('./');
  await expect(page.getByRole('status')).toHaveText('WebGL unavailable · 2D view');
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reduce motion' }).click();
  await page.getByRole('link', { name: 'Enter solar system' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Reduce motion' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Browse content' }).click();
  await expect(page.getByRole('heading', { name: 'Content index' })).toBeVisible();
});

test('no-script index and MDX details work, and drafts are excluded', async ({ browser, baseURL, request }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('./');
  await page.getByRole('link', { name: 'Browse content', exact: true }).click();
  await expect(page.locator('.directory li')).toHaveCount(9);
  await page.locator('.directory').getByRole('link', { name: /Lab/ }).click();
  await page.getByRole('link', { name: /Rendering the galaxy/ }).click();
  await expect(page.getByRole('heading', { name: 'Rendering the galaxy' })).toBeVisible();
  await expect(page.locator('.katex')).toHaveCount(1);
  await expect(page.locator('pre')).toContainText('radius * winding');
  expect((await request.get('./lab/editor-draft/')).status()).toBe(404);
  await context.close();
});
