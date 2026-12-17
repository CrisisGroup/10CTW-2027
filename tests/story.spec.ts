import { test, expect, type Page } from '@playwright/test';
import { chapters } from '../src/data/chapters';
import { locatePoint } from '../src/lib/geo';

async function jumpTo(page: Page, id: string) {
  await page.evaluate((slug) => document.getElementById(slug)!.scrollIntoView({ behavior: 'instant' }), id);
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', id);
}

async function expectCardFits(page: Page, id: string) {
  await expect(async () => {
    const card = await page.locator(`#${id} .chapter-card`).boundingBox();
    const dot = await page.locator('.marker-dot').boundingBox();
    const toolbar = await page.locator('.story-toolbar').boundingBox();
    const viewport = page.viewportSize()!;
    expect(card).not.toBeNull();
    expect(dot).not.toBeNull();
    expect(card!.x).toBeGreaterThanOrEqual(15.5);
    expect(card!.x + card!.width).toBeLessThanOrEqual(viewport.width - 15.5);
    expect(card!.y).toBeGreaterThanOrEqual(toolbar!.y + toolbar!.height + 15.5);
    expect(card!.y + card!.height).toBeLessThanOrEqual(viewport.height - 15.5);
    const overlapsDot = card!.x < dot!.x + dot!.width && card!.x + card!.width > dot!.x
      && card!.y < dot!.y + dot!.height && card!.y + card!.height > dot!.y;
    expect(overlapsDot).toBe(false);
  }).toPass({ timeout: 3000 });
}

async function expectConsistent(page: Page, chapterReference: number | string) {
  const chapterIndex = typeof chapterReference === 'string'
    ? chapters.findIndex((chapter) => chapter.id === chapterReference) : chapterReference;
  const chapter = chapters[chapterIndex];
  await expect(page.locator('.chapter.is-active')).toHaveAttribute('id', chapter.id);
  await expect(page.locator('#map-marker')).toHaveCount(1);
  await expect(page.locator('#map-marker')).toHaveAttribute('data-chapter-id', chapter.id);
  const point = locatePoint(chapter.coordinates);
  const markerPoint = await page.locator('#map-marker').evaluate((marker) => {
    const matrix = (marker as SVGGraphicsElement).transform.baseVal.consolidate()!.matrix;
    return { x: matrix.e, y: matrix.f };
  });
  // Projection arithmetic can differ at the last decimal between JS engines.
  expect(markerPoint.x).toBeCloseTo(point.x, 3);
  expect(markerPoint.y).toBeCloseTo(point.y, 3);
  await expect(page.locator('#world-map')).toHaveAttribute('data-projection', 'interrupted-boggs');
  await expect(page.locator('.map-world')).toHaveCount(1);
  await expect(page.locator('#chapter-count')).toHaveText(String(chapterIndex + 1).padStart(2, '0'));
  await expect(page.locator('#chapter-status')).toContainText(chapter.title);
  const highlighted = await page.locator('.map-country.is-highlighted').evaluateAll((paths) => paths.map((path) => (path as SVGElement).dataset.countryId));
  expect(highlighted.length).toBe(1);
  expect(highlighted.every((id) => id === chapter.countryId)).toBe(true);
  await expect(page.locator(`#${chapter.id} .chapter-card`)).toBeVisible();
  if (page.viewportSize()!.width > 860) {
    await expect(page.locator('.story')).toHaveAttribute('data-in-view', 'true');
    await expect(page.locator('.chapter-card:visible')).toHaveCount(1);
    await expectCardFits(page, chapter.id);
  }
}

test('native forward and backward scrolling keeps map, marker and card together', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass('enhanced');
  const originalPaths = await page.locator('.map-country').evaluateAll((paths) => paths.map((path) => path.getAttribute('d')));
  const anchors = new Set<string>();
  for (const i of [...chapters.keys(), ...[...chapters.keys()].reverse()]) {
    await jumpTo(page, chapters[i].id);
    await expectConsistent(page, i);
    if (testInfo.project.name === 'desktop') {
      anchors.add((await page.locator(`#${chapters[i].id} .chapter-card`).getAttribute('data-anchor'))!);
    }
  }
  expect(await page.locator('.map-country').evaluateAll((paths) => paths.map((path) => path.getAttribute('d')))).toEqual(originalPaths);
  expect(errors).toEqual([]);
  if (testInfo.project.name === 'desktop') expect(anchors.size).toBeGreaterThan(1);
  await page.screenshot({ path: `.qa/${testInfo.project.name}-story.png`, fullPage: false, animations: 'disabled' });
});

test('fast skips, direct links, reload and history restore the complete chapter', async ({ page }) => {
  await page.goto('/#haiti');
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'haiti');
  await expectConsistent(page, 'haiti');
  await page.reload();
  await expectConsistent(page, 'haiti');
  await page.evaluate(() => {
    ['sudan', 'ukraine', 'ethiopia-eritrea', 'haiti', 'syria'].forEach((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }));
  });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'syria');
  await expectConsistent(page, 'syria');
  await page.evaluate(() => { location.hash = 'ethiopia-eritrea'; });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'ethiopia-eritrea');
  await page.evaluate(() => { location.hash = 'iran'; });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'iran');
  await page.goBack();
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'ethiopia-eritrea');
});

test('responsive resize preserves state and the phone map stays above flowing cards', async ({ page }, testInfo) => {
  await page.goto('/#ethiopia-eritrea');
  await expectConsistent(page, 'ethiopia-eritrea');
  await page.setViewportSize({ width: 390, height: 844 });
  await jumpTo(page, 'ethiopia-eritrea');
  const map = await page.locator('.map-stage').boundingBox();
  const card = await page.locator('#ethiopia-eritrea .chapter-card').boundingBox();
  expect(map!.y).toBeCloseTo(0, 0);
  expect(card!.y).toBeGreaterThanOrEqual(map!.height);
  expect(await page.locator('#ethiopia-eritrea .chapter-card').evaluate((element) => getComputedStyle(element).position)).toBe('static');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (testInfo.project.name === 'desktop') {
    await page.setViewportSize({ width: 1024, height: 640 });
    await jumpTo(page, 'ethiopia-eritrea');
    await expectConsistent(page, 'ethiopia-eritrea');
  }
});

test('all chapters stay inside smaller desktop windows with their dots clear', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop cards choose corners; phone cards stay in document flow.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#taiwan-strait');
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 640 }, { width: 900, height: 480 }]) {
    await page.setViewportSize(viewport);
    for (const [i, chapter] of chapters.entries()) {
      await jumpTo(page, chapter.id);
      await expectConsistent(page, i);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.screenshot({ path: '.qa/adaptive-card-small-desktop.png', animations: 'disabled' });
});

test('growing editorial copy repositions the card and keeps its link keyboard accessible', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Phone cards have no viewport height limit.');
  await page.setViewportSize({ width: 900, height: 480 });
  await page.goto('/#taiwan-strait');
  await expectConsistent(page, 'taiwan-strait');
  const card = page.locator('#taiwan-strait .chapter-card');
  await card.locator('.chapter-card__summary').evaluate((summary) => {
    summary.insertAdjacentText('afterbegin', 'Additional editorial context about the chapter and its regional implications. '.repeat(12));
  });
  await expectCardFits(page, 'taiwan-strait');
  await expect(card).toHaveAttribute('tabindex', '0');
  await card.locator('.read-more').focus();
  await expect(card.locator('.read-more')).toBeInViewport();
  expect(await card.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await expectConsistent(page, 'taiwan-strait');
  await page.screenshot({ path: '.qa/adaptive-card-long-copy.png', animations: 'disabled' });
});

test('reversing during a fade keeps the latest chapter and uses ease-in-out timing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#sudan');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  const story = page.locator('.story');
  await expect(page.locator('#map-marker')).toHaveCSS('transition-timing-function', 'ease-in-out');
  await page.evaluate(() => document.getElementById('haiti')!.scrollIntoView({ behavior: 'instant' }));
  await expect(story).toHaveClass(/is-changing-chapter/);
  await page.evaluate(() => document.getElementById('sudan')!.scrollIntoView({ behavior: 'instant' }));
  await expect(story).not.toHaveClass(/is-changing-chapter/);
  await expectConsistent(page, 'sudan');
  await expect(page.locator('#map-marker')).toHaveCSS('opacity', '1');
  await jumpTo(page, 'ethiopia-eritrea');
  await expectConsistent(page, 'ethiopia-eritrea');
  await expect(page.locator('#map-marker')).toHaveCSS('opacity', '1');
});

test('keyboard scrolling and chapter navigation work with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#sudan');
  await expectConsistent(page, 'sudan');
  expect(await page.locator('html').evaluate((element) => getComputedStyle(element).scrollBehavior)).toBe('auto');
  expect(await page.locator('.map-country').first().evaluate((element) => getComputedStyle(element).transitionDuration)).toBe('0s');
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await expect(page.locator('.story')).not.toHaveAttribute('data-active-chapter', 'sudan');
  await page.locator('.chapter-index summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.chapter-index')).toHaveAttribute('open', '');
  await page.locator('.chapter-index a[href="#haiti"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'haiti');
  await expect(page.locator('.chapter-index')).not.toHaveAttribute('open', '');
  await expectConsistent(page, 'haiti');
});

test('without JavaScript all ten chapters, photographs and real links remain readable', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.name === 'phone' ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
  const page = await context.newPage();
  const baseURL = testInfo.project.use.baseURL!;
  await page.goto(`${baseURL}/`);
  await expect(page.locator('.chapter')).toHaveCount(10);
  for (const chapter of chapters) {
    const card = page.locator(`#${chapter.id} .chapter-card`);
    await card.scrollIntoViewIfNeeded();
    await expect(card.getByRole('heading')).toHaveText(chapter.title);
    await expect(card.locator('img')).toBeVisible();
    expect(await card.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await expect(card.locator('a')).toHaveAttribute('href', chapter.readMoreUrl);
  }
  await page.goto(`${baseURL}/#syria`);
  await expect(page.locator('#syria h2')).toBeInViewport();
  await context.close();
});

test('intro and credits scroll normally, assets load and layout has no overflow', async ({ page }, testInfo) => {
  const missing: string[] = [];
  page.on('response', (response) => { if (response.url().startsWith('http://127.0.0.1') && response.status() >= 400) missing.push(response.url()); });
  await page.goto('/');
  await page.screenshot({ path: `.qa/${testInfo.project.name}-intro.png`, fullPage: false });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#credits').scrollIntoViewIfNeeded();
  await expect(page.locator('.credits__text').first()).toBeInViewport();
  await expect(page.locator('.credits__text').first()).toContainText('Maps Boggs interrupted equal-area projection, which shows every country at its true relative size. Boundaries from Natural Earth and world-atlas.');
  await expect(page.locator('.credits__spaced')).toContainText('Visualisations by Claire Boccon-Gibod and Paul Franz.');
  await expect(page.locator('.credits__copyright')).toHaveText('All rights Crisis Group.');
  if (testInfo.project.name === 'desktop') await expect(page.locator('.chapter.is-active .chapter-card')).toBeHidden();
  await page.screenshot({ path: `.qa/${testInfo.project.name}-credits.png`, fullPage: false });
  expect(missing).toEqual([]);
});
