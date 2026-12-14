import { test, expect, type Page } from '@playwright/test';
import { chapters } from '../src/data/chapters';
import { locatePoint } from '../src/lib/geo';

async function jumpTo(page: Page, id: string) {
  await page.evaluate((slug) => document.getElementById(slug)!.scrollIntoView({ behavior: 'instant' }), id);
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', id);
}

async function expectConsistent(page: Page, chapterIndex: number) {
  const chapter = chapters[chapterIndex];
  await expect(page.locator('.chapter.is-active')).toHaveAttribute('id', chapter.id);
  await expect(page.locator('#map-marker')).toHaveCount(1);
  await expect(page.locator('#map-marker')).toHaveAttribute('data-chapter-id', chapter.id);
  const point = locatePoint(chapter.coordinates);
  await expect(page.locator('#map-marker')).toHaveAttribute('transform', `translate(${point.x},${point.y})`);
  await expect(page.locator('#world-map')).toHaveAttribute('data-projection', 'hammer');
  await expect(page.locator('.map-world')).toHaveCount(1);
  await expect(page.locator('#chapter-count')).toHaveText(String(chapterIndex + 1).padStart(2, '0'));
  await expect(page.locator('#active-location')).toHaveText(chapter.title);
  const highlighted = await page.locator('.map-country.is-highlighted').evaluateAll((paths) => paths.map((path) => (path as SVGElement).dataset.countryId));
  expect(highlighted.length).toBe(1);
  expect(highlighted.every((id) => id === chapter.countryId)).toBe(true);
  await expect(page.locator(`#${chapter.id} .chapter-card`)).toBeVisible();
  if (page.viewportSize()!.width > 860) {
    await expect(page.locator('.story')).toHaveAttribute('data-in-view', 'true');
    await expect(page.locator('.chapter-card:visible')).toHaveCount(1);
  }
}

test('native forward and backward scrolling keeps map, marker and card together', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass('enhanced');
  const originalPaths = await page.locator('.map-country').evaluateAll((paths) => paths.map((path) => path.getAttribute('d')));
  for (const i of [...chapters.keys(), ...[...chapters.keys()].reverse()]) {
    await jumpTo(page, chapters[i].id);
    await expectConsistent(page, i);
    if (testInfo.project.name === 'desktop') {
      const card = await page.locator(`#${chapters[i].id} .chapter-card`).boundingBox();
      const dot = await page.locator('.marker-dot').boundingBox();
      expect(card).not.toBeNull();
      expect(dot).not.toBeNull();
      const center = { x: dot!.x + dot!.width / 2, y: dot!.y + dot!.height / 2 };
      expect(Math.abs(card!.x - center.x)).toBeLessThan(.1);
      expect(Math.abs(card!.y - center.y)).toBeLessThan(.1);
    }
  }
  expect(await page.locator('.map-country').evaluateAll((paths) => paths.map((path) => path.getAttribute('d')))).toEqual(originalPaths);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `.qa/${testInfo.project.name}-story.png`, fullPage: false, animations: 'disabled' });
});

test('fast skips, direct links, reload and history restore the complete chapter', async ({ page }) => {
  await page.goto('/#haiti');
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'haiti');
  await expectConsistent(page, 9);
  await page.reload();
  await expectConsistent(page, 9);
  await page.evaluate(() => {
    ['sudan', 'ukraine', 'myanmar', 'haiti', 'syria'].forEach((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }));
  });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'syria');
  await expectConsistent(page, 2);
  await page.evaluate(() => { location.hash = 'myanmar'; });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'myanmar');
  await page.evaluate(() => { location.hash = 'iran'; });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'iran');
  await page.goBack();
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'myanmar');
});

test('responsive resize preserves state and the phone map stays above flowing cards', async ({ page }, testInfo) => {
  await page.goto('/#myanmar');
  await expectConsistent(page, 3);
  await page.setViewportSize({ width: 390, height: 844 });
  await jumpTo(page, 'myanmar');
  const map = await page.locator('.map-stage').boundingBox();
  const card = await page.locator('#myanmar .chapter-card').boundingBox();
  expect(map!.y).toBeCloseTo(0, 0);
  expect(card!.y).toBeGreaterThanOrEqual(map!.height);
  expect(await page.locator('#myanmar .chapter-card').evaluate((element) => getComputedStyle(element).position)).toBe('static');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (testInfo.project.name === 'desktop') {
    await page.setViewportSize({ width: 1024, height: 640 });
    await jumpTo(page, 'myanmar');
    await expectConsistent(page, 3);
    const smallCard = await page.locator('#myanmar .chapter-card').boundingBox();
    const smallDot = await page.locator('.marker-dot').boundingBox();
    expect(Math.abs(smallCard!.x - (smallDot!.x + smallDot!.width / 2))).toBeLessThan(.1);
    expect(Math.abs(smallCard!.y - (smallDot!.y + smallDot!.height / 2))).toBeLessThan(.1);
  }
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
  await expectConsistent(page, 0);
  await expect(page.locator('#map-marker')).toHaveCSS('opacity', '1');
  await jumpTo(page, 'myanmar');
  await expectConsistent(page, 3);
  await expect(page.locator('#map-marker')).toHaveCSS('opacity', '1');
});

test('keyboard scrolling and chapter navigation work with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#sudan');
  await expectConsistent(page, 0);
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
  await expectConsistent(page, 9);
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
  await expect(page.locator('.credits__spaced')).toContainText('Research and analysis by Daniel Forti, Mariea Sekijima and Esther Mano.');
  await expect(page.locator('.credits__spaced')).toContainText('Visualisations by Claire Boccon-Gibod and Paul Franz.');
  await expect(page.locator('.credits__copyright')).toHaveText('All rights Crisis Group.');
  if (testInfo.project.name === 'desktop') await expect(page.locator('.chapter.is-active .chapter-card')).toBeHidden();
  await page.screenshot({ path: `.qa/${testInfo.project.name}-credits.png`, fullPage: false });
  expect(missing).toEqual([]);
});
