import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';

// Configure the real, rendered media slots without shipping fake editorial clips.
async function configureClips(page: Page, broken = false) {
  const bytes = await readFile(new URL('./fixtures/texture.mp4', import.meta.url));
  const requested: string[] = [];
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    const directory = new URL('.', route.request().url()).pathname;
    let index = 0;
    const body = (await response.text()).replace(/<video\b[^>]*>/g, (tag) => {
      const current = index++;
      const withoutSource = tag.replace(/\sdata-src="[^"]*"/g, '');
      return current < 2 ? withoutSource.replace('<video', `<video data-src="${directory}__media-test/clip-${current}.mp4"`) : withoutSource;
    });
    await route.fulfill({ response, body });
  });
  await page.route('**/__media-test/*.mp4', async (route) => {
    requested.push(new URL(route.request().url()).pathname);
    await route.fulfill(broken
      ? { status: 404, body: 'Missing video fixture' }
      : { contentType: 'video/mp4', body: bytes });
  });
  return requested;
}

async function enterChapter(page: Page, id: string) {
  await page.evaluate((slug) => document.getElementById(slug)!.scrollIntoView({ behavior: 'instant' }), id);
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', id);
  await expect(page.locator('.story')).not.toHaveClass(/is-changing-chapter/);
}

test('clips load only for active visible cards, loop silently and pause on exit', async ({ page }) => {
  const requested = await configureClips(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  expect(requested).toEqual([]);
  await expect(page.locator('.chapter-video[src]')).toHaveCount(0);
  await expect(page.locator('.chapter-media button')).toHaveCount(0);
  await enterChapter(page, 'ukraine');
  const first = page.locator('#ukraine .chapter-video');
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => !video.paused && video.readyState >= 2)).toBe(true);
  await expect(page.locator('#ukraine .chapter-media')).toHaveAttribute('data-playing', 'true');
  expect(await first.evaluate((video: HTMLVideoElement) => ({ muted: video.muted, loop: video.loop, inline: video.playsInline, preload: video.preload, controls: video.controls })))
    .toEqual({ muted: true, loop: true, inline: true, preload: 'none', controls: false });
  expect(requested.every((url) => url.endsWith('clip-0.mp4'))).toBe(true);
  await enterChapter(page, 'iran');
  const second = page.locator('#iran .chapter-video');
  await expect.poll(() => second.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
  expect(requested.some((url) => url.endsWith('clip-1.mp4'))).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await expect.poll(() => second.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  await expect.poll(() => second.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await page.locator('#credits').scrollIntoViewIfNeeded();
  await expect.poll(() => second.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
});

test('desktop video pulls out and returns without restarting or adding controls', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Mobile keeps the original embedded video.');
  const requested = await configureClips(page);
  await page.goto('/#ukraine');
  const first = page.locator('#ukraine .chapter-video');
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => !video.paused && video.readyState >= 2)).toBe(true);
  const original = await first.elementHandle();
  await first.evaluate((video) => {
    video.dataset.testPauses = video.dataset.testLoads = '0';
    video.addEventListener('pause', () => { video.dataset.testPauses = String(Number(video.dataset.testPauses) + 1); });
    video.addEventListener('loadstart', () => { video.dataset.testLoads = String(Number(video.dataset.testLoads) + 1); });
  });
  const requestCount = requested.length;
  async function changePhase(phase: string) {
    await page.locator(`#ukraine .chapter-beat[data-phase='${phase}']`).evaluate((beat) => beat.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('.story')).toHaveAttribute('data-phase', phase);
    await page.locator('#ukraine .chapter-figure').evaluate((figure) => Promise.all(figure.getAnimations().map((animation) => animation.finished.catch(() => {}))));
  }
  await changePhase('expanded');
  expect(await original!.evaluate((video) => video === document.querySelector('#ukraine .chapter-video'))).toBe(true);
  await expect(first).toHaveAttribute('data-test-pauses', '0');
  await expect(first).toHaveAttribute('data-test-loads', '0');
  expect(requested.length).toBe(requestCount);
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await page.screenshot({ path: '.qa/desktop-playing-expanded-video.png' });
  await changePhase('card');
  await expect(first).toHaveAttribute('data-test-pauses', '0');
  await changePhase('expanded');
  await expect(first).toHaveAttribute('data-test-pauses', '0');
  await expect(first).toHaveAttribute('data-test-loads', '0');
  await expect(page.locator('.chapter-media button')).toHaveCount(0);
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await enterChapter(page, 'iran');
  await expect(page.locator('#ukraine .chapter-figure')).toBeHidden();
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
});

test('reduced motion keeps posters and responds to preference changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const requested = await configureClips(page);
  await page.goto('/#ukraine');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  await expect(page.locator('#ukraine .chapter-media > img')).toBeVisible();
  await expect(page.locator('.chapter-media button')).toHaveCount(0);
  expect(requested).toEqual([]);
  await expect(page.locator('#ukraine .chapter-video')).not.toHaveAttribute('src');
  await enterChapter(page, 'iran');
  await expect(page.locator('#iran .chapter-video')).not.toHaveAttribute('src');
  expect(requested).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => page.locator('#iran .chapter-video').evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  expect(requested.every((url) => url.endsWith('clip-1.mp4'))).toBe(true);
  await expect(page.locator('#ukraine .chapter-video')).not.toHaveAttribute('src');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => page.locator('#iran .chapter-video').evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
  await expect(page.locator('#iran .chapter-media')).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('#iran .chapter-media > img')).toBeVisible();
});

test('data-saving preferences defer video downloads', async ({ page }) => {
  await page.addInitScript(() => {
    const connection = new EventTarget();
    Object.assign(connection, { saveData: true });
    Object.defineProperty(navigator, 'connection', { value: connection, configurable: true });
  });
  const requested = await configureClips(page);
  await page.goto('/#ukraine');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  await expect(page.locator('#ukraine .chapter-media > img')).toBeVisible();
  expect(requested).toEqual([]);
  await expect(page.locator('.chapter-video[src]')).toHaveCount(0);
});

test('a rejected autoplay request preserves the poster without controls', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      this.dataset.autoplayAttempted = 'true';
      return Promise.reject(new DOMException('Test autoplay policy', 'NotAllowedError'));
    };
  });
  await configureClips(page);
  await page.goto('/#ukraine');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  await expect(page.locator('#ukraine .chapter-video')).toHaveAttribute('data-autoplay-attempted', 'true');
  await expect(page.locator('.chapter-media button')).toHaveCount(0);
  await expect(page.locator('#ukraine .chapter-media')).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('#ukraine .chapter-media > img')).toBeVisible();
});

test('missing clips preserve the poster', async ({ page }) => {
  const requested = await configureClips(page, true);
  await page.goto('/#ukraine');
  await expect.poll(() => requested.length).toBeGreaterThan(0);
  await expect(page.locator('#ukraine .chapter-media')).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('#ukraine .chapter-media > img')).toBeVisible();
});

test('without JavaScript the configured video cards still show posters and load no clips', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
  const page = await context.newPage();
  const requested = await configureClips(page);
  await page.goto(`${testInfo.project.use.baseURL}/#ukraine`);
  await expect(page.locator('#ukraine .chapter-media > img')).toBeVisible();
  await expect(page.locator('.chapter-media button')).toHaveCount(0);
  await expect(page.locator('.chapter-video[src]')).toHaveCount(0);
  expect(requested).toEqual([]);
  await context.close();
});
