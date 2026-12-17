import { test, expect, type Page } from '@playwright/test';
import { chapters } from '../src/data/chapters';

async function enterPhase(page: Page, id: string, phase: 'card' | 'expanded') {
  await page.locator(`#${id} .chapter-beat[data-phase='${phase}']`).evaluate((beat) => beat.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', id);
  await expect(page.locator('.story')).toHaveAttribute('data-phase', phase);
  await expect(page.locator('.story')).not.toHaveClass(/is-changing-chapter/);
}

async function expectSceneFits(page: Page, id: string) {
  await expect(async () => {
    const layout = await page.evaluate((slug) => {
      const step = document.getElementById(slug)!;
      return {
        card: step.querySelector('.chapter-card')!.getBoundingClientRect().toJSON(),
        media: step.querySelector('.chapter-figure')!.getBoundingClientRect().toJSON(),
        dot: document.querySelector('.marker-dot')!.getBoundingClientRect().toJSON(),
        top: document.querySelector('.story-toolbar')!.getBoundingClientRect().bottom + 15,
        bottom: innerHeight - 15,
        side: step.dataset.mediaSide,
      };
    }, id);
    for (const rect of [layout.card, layout.media]) {
      expect(rect.left).toBeGreaterThanOrEqual(15);
      expect(rect.right).toBeLessThanOrEqual(page.viewportSize()!.width - 15);
      expect(rect.top).toBeGreaterThanOrEqual(layout.top);
      expect(rect.bottom).toBeLessThanOrEqual(layout.bottom);
      const coversDot = rect.left < layout.dot.right && rect.right > layout.dot.left && rect.top < layout.dot.bottom && rect.bottom > layout.dot.top;
      expect(coversDot).toBe(false);
    }
    if (layout.side === 'left') expect(layout.media.right).toBeLessThanOrEqual(layout.card.left - 20);
    else expect(layout.media.left).toBeGreaterThanOrEqual(layout.card.right + 20);
    expect(layout.media.width).toBeLessThanOrEqual(721);
    expect(Math.abs(layout.media.top + layout.media.height / 2 - page.viewportSize()!.height / 2)).toBeLessThan(.75);
    if (page.viewportSize()!.width === 1920) {
      // The roomy desktop uses the maximum 80px inset; a shallow window
      // retains the minimum 16px. Remaining space should balance on both sides.
      const inset = page.viewportSize()!.height === 1080 ? 80 : 16;
      const outerSpace = layout.side === 'left'
        ? layout.media.left - inset : 1920 - inset - layout.media.right;
      const innerSpace = layout.side === 'left'
        ? Math.min(layout.card.left - 24, layout.dot.left - 6) - layout.media.right
        : layout.media.left - Math.max(layout.card.right + 24, layout.dot.right + 6);
      expect(Math.abs(outerSpace - innerSpace)).toBeLessThan(.75);
    }
    if (page.viewportSize()!.width >= 1440 && page.viewportSize()!.height >= 900) {
      expect(layout.media.left).toBeGreaterThanOrEqual(48);
      expect(layout.media.right).toBeLessThanOrEqual(page.viewportSize()!.width - 48);
      expect(layout.media.top).toBeGreaterThanOrEqual(layout.top + 32);
      expect(layout.media.bottom).toBeLessThanOrEqual(layout.bottom - 32);
    }
  }).toPass({ timeout: 3000 });
}

test('desktop chapters show card, enlarge opposite the card, then advance in either direction', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Mobile retains its original single-view chapters.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#sudan');
  for (const chapter of chapters) {
    await enterPhase(page, chapter.id, 'card');
    const compact = (await page.locator(`#${chapter.id} .chapter-figure`).boundingBox())!;
    await enterPhase(page, chapter.id, 'expanded');
    await expectSceneFits(page, chapter.id);
    const expanded = (await page.locator(`#${chapter.id} .chapter-figure`).boundingBox())!;
    expect(expanded.width * expanded.height).toBeGreaterThan(compact.width * compact.height * 1.2);
    await expect(page.locator('#map-marker')).toHaveAttribute('data-chapter-id', chapter.id);
    await expect(page.locator('.chapter-card:visible')).toHaveCount(1);
  }
  for (const chapter of [...chapters].reverse()) {
    await enterPhase(page, chapter.id, 'expanded');
    await expectSceneFits(page, chapter.id);
    await enterPhase(page, chapter.id, 'card');
    await expect(page.locator(`#${chapter.id} .chapter-figure`)).toHaveCSS('position', 'static');
  }
  await enterPhase(page, 'sudan', 'expanded');
  await page.screenshot({ path: '.qa/desktop-expanded-video.png' });
});

test('expanded views recover after fast skips, reload and desktop resizes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Mobile retains its original single-view chapters.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ethiopia-eritrea');
  await enterPhase(page, 'ethiopia-eritrea', 'expanded');
  await page.reload();
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'ethiopia-eritrea');
  await expect(page.locator('.story')).toHaveAttribute('data-phase', 'expanded');
  await page.evaluate(() => {
    for (const id of ['haiti', 'sudan', 'taiwan-strait', 'syria']) document.querySelector(`#${id} .chapter-beat[data-phase='expanded']`)!.scrollIntoView({ behavior: 'instant' });
  });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'syria');
  await expectSceneFits(page, 'syria');
  for (const viewport of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 1024, height: 640 }, { width: 900, height: 480 }, { width: 1920, height: 540 }]) {
    await page.setViewportSize(viewport);
    for (const chapter of chapters) {
      await enterPhase(page, chapter.id, 'expanded');
      await expectSceneFits(page, chapter.id);
    }
  }
  await page.screenshot({ path: '.qa/small-desktop-expanded-video.png' });
});

test('pull-out reversals and a rapid next-chapter jump settle on the latest view', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Mobile keeps the original embedded videos.');
  await page.goto('/#sudan');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  await enterPhase(page, 'sudan', 'expanded');
  await expect(page.locator('#sudan')).toHaveClass(/is-moving-media/);
  await enterPhase(page, 'sudan', 'card');
  await expect(page.locator('#sudan')).not.toHaveClass(/is-moving-media/);
  await expect(page.locator('#sudan .chapter-figure')).toHaveCSS('transform', 'none');
  await enterPhase(page, 'sudan', 'expanded');
  await enterPhase(page, 'taiwan-strait', 'expanded');
  await expect(page.locator('#sudan .chapter-figure')).toBeHidden();
  await expect(page.locator('#taiwan-strait')).not.toHaveClass(/is-moving-media/);
  await expectSceneFits(page, 'taiwan-strait');
  await expect(page.locator('#map-marker')).toHaveAttribute('data-chapter-id', 'taiwan-strait');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'taiwan-strait');
  await expect(page.locator('.story')).toHaveAttribute('data-phase', 'card');
  await expect(page.locator('#taiwan-strait .chapter-figure')).toHaveCSS('position', 'static');
  await expect(page.locator('.chapter-beats:visible')).toHaveCount(0);
});

test('the final scene fades out before hiding at the footer and restores on reversal', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Phone cards stay in the normal document flow.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#taiwan-strait');
  await expect(page.locator('html')).toHaveAttribute('data-story-ready', 'true');
  await enterPhase(page, 'taiwan-strait', 'expanded');
  const step = page.locator('#taiwan-strait');
  const card = step.locator('.chapter-card');
  const figure = step.locator('.chapter-figure');
  await expect(step).not.toHaveClass(/is-moving-media/);
  await expect(card).toHaveCSS('opacity', '1');

  const midpoint = await card.evaluate(element => new Promise<{ opacity: number; visibility: string; mediaVisibility: string; pointerEvents: string }>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('The final card did not start an opacity transition.')), 2000);
    element.addEventListener('transitionrun', function capture(event) {
      if (event.target !== element || (event as TransitionEvent).propertyName !== 'opacity') return;
      element.removeEventListener('transitionrun', capture);
      clearTimeout(timeout);
      // Freeze the real browser transition halfway through its exit. Visibility
      // must survive until opacity reaches zero, including the fixed popout.
      for (const animation of element.getAnimations()) {
        animation.pause();
        animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
      }
      const style = getComputedStyle(element);
      resolve({ opacity: Number(style.opacity), visibility: style.visibility, mediaVisibility: getComputedStyle(element.querySelector('.chapter-figure')!).visibility, pointerEvents: style.pointerEvents });
    });
    document.getElementById('credits')!.scrollIntoView({ behavior: 'instant' });
  }));
  expect(midpoint.opacity).toBeGreaterThan(0);
  expect(midpoint.opacity).toBeLessThan(1);
  expect(midpoint.visibility).toBe('visible');
  expect(midpoint.mediaVisibility).toBe('visible');
  expect(midpoint.pointerEvents).toBe('none');
  await card.evaluate(element => element.getAnimations().forEach(animation => animation.play()));
  await expect(card).toHaveCSS('opacity', '0');
  await expect(card).toBeHidden();
  await expect(figure).toBeHidden();
  await enterPhase(page, 'taiwan-strait', 'expanded');
  await expect(card).toHaveCSS('opacity', '1');
  await expect(figure).toBeVisible();
  await expect(page.locator('#map-marker')).toHaveAttribute('data-chapter-id', 'taiwan-strait');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#credits').evaluate(footer => footer.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.story')).toHaveAttribute('data-in-view', 'false');
  await expect(card).toHaveCSS('opacity', '0');
  await expect(card).toBeHidden();
  expect(await card.evaluate(element => element.getAnimations().length)).toBe(0);
});

test('mobile keeps flowing cards with embedded media and no extra scroll stages', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'Checks the unchanged mobile layout.');
  await page.goto('/#ethiopia-eritrea');
  await expect(page.locator('.story')).toHaveAttribute('data-active-chapter', 'ethiopia-eritrea');
  await expect(page.locator('.chapter-beats:visible')).toHaveCount(0);
  await expect(page.locator('#ethiopia-eritrea .chapter-card')).toHaveCSS('position', 'static');
  await expect(page.locator('#ethiopia-eritrea .chapter-figure')).toHaveCSS('position', 'static');
  await expect(page.locator('.story')).toHaveAttribute('data-phase', 'card');
  await page.screenshot({ path: '.qa/phone-unchanged-story.png' });
});
