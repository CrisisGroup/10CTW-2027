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
      return current < 2 ? tag.replace('<video', `<video data-src="${directory}__media-test/clip-${current}.mp4"`) : tag;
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
  await enterChapter(page, 'sudan');
  const first = page.locator('#sudan .chapter-video');
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => !video.paused && video.readyState >= 2)).toBe(true);
  await expect(page.locator('#sudan .chapter-media')).toHaveAttribute('data-playing', 'true');
  expect(await first.evaluate((video: HTMLVideoElement) => ({ muted: video.muted, loop: video.loop, inline: video.playsInline, preload: video.preload })))
    .toEqual({ muted: true, loop: true, inline: true, preload: 'none' });
  expect(requested.every((url) => url.endsWith('clip-0.mp4'))).toBe(true);
  await page.locator('#sudan .media-toggle').click();
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
  await expect(page.locator('#sudan .chapter-media')).toHaveAttribute('data-playing', 'false');
  await page.locator('#sudan .media-toggle').click();
  await expect.poll(() => first.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await enterChapter(page, 'taiwan-strait');
  const second = page.locator('#taiwan-strait .chapter-video');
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

test('reduced motion starts with posters and allows a deliberate play choice', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const requested = await configureClips(page);
  await page.goto('/#sudan');
  await expect(page.locator('#sudan .media-toggle')).toBeVisible();
  expect(requested).toEqual([]);
  await expect(page.locator('#sudan .chapter-video')).not.toHaveAttribute('src');
  await page.locator('#sudan .media-toggle').click();
  await expect.poll(() => page.locator('#sudan .chapter-video').evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await enterChapter(page, 'taiwan-strait');
  await expect(page.locator('#taiwan-strait .chapter-video')).not.toHaveAttribute('src');
  expect(requested.every((url) => url.endsWith('clip-0.mp4'))).toBe(true);
});

test('data-saving preferences defer video downloads', async ({ page }) => {
  await page.addInitScript(() => {
    const connection = new EventTarget();
    Object.assign(connection, { saveData: true });
    Object.defineProperty(navigator, 'connection', { value: connection, configurable: true });
  });
  const requested = await configureClips(page);
  await page.goto('/#sudan');
  await expect(page.locator('#sudan .media-toggle')).toBeVisible();
  expect(requested).toEqual([]);
  await expect(page.locator('.chapter-video[src]')).toHaveCount(0);
});

test('a rejected autoplay request leaves a working poster and play button', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Test autoplay policy', 'NotAllowedError'));
  });
  await configureClips(page);
  await page.goto('/#sudan');
  await expect(page.locator('#sudan .media-toggle')).toHaveText('Play video');
  await expect(page.locator('#sudan .chapter-media')).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('#sudan .chapter-media > img')).toBeVisible();
});

test('missing clips preserve the poster and hide the unavailable video control', async ({ page }) => {
  const requested = await configureClips(page, true);
  await page.goto('/#sudan');
  await expect.poll(() => requested.length).toBeGreaterThan(0);
  await expect(page.locator('#sudan .media-toggle')).toBeHidden();
  await expect(page.locator('#sudan .chapter-media')).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('#sudan .chapter-media > img')).toBeVisible();
});

test('without JavaScript the configured video cards still show posters and load no clips', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
  const page = await context.newPage();
  const requested = await configureClips(page);
  await page.goto(`${testInfo.project.use.baseURL}/#sudan`);
  await expect(page.locator('#sudan .chapter-media > img')).toBeVisible();
  await expect(page.locator('#sudan .media-toggle')).toBeHidden();
  await expect(page.locator('.chapter-video[src]')).toHaveCount(0);
  expect(requested).toEqual([]);
  await context.close();
});
