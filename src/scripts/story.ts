import scrollama from 'scrollama';
import { chapters } from '../data/chapters';
import { locatePoint } from '../lib/geo';
import { placeCard } from '../lib/card-placement';
import { createChapterMediaController } from './chapter-media';

function initializeStory() {
  const story = document.querySelector<HTMLElement>('.story');
  const svg = document.querySelector<SVGSVGElement>('#world-map');
  const marker = document.querySelector<SVGGElement>('#map-marker');
  const stage = document.querySelector<HTMLElement>('.map-stage');
  const steps = [...document.querySelectorAll<HTMLElement>('.chapter')];
  if (!story || !svg || !marker || !stage || steps.length !== chapters.length || !('IntersectionObserver' in window)) return;

  const narrow = matchMedia('(max-width: 860px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const media = createChapterMediaController(steps);
  const paths = [...svg.querySelectorAll<SVGPathElement>('[data-country-id]')];
  const index = document.querySelector<HTMLDetailsElement>('.chapter-index');
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.chapter-index nav a')];
  const counter = document.querySelector('#chapter-count')!;
  const status = document.querySelector('#chapter-status')!;
  const toolbar = stage.querySelector<HTMLElement>('.story-toolbar')!;
  const caption = stage.querySelector<HTMLElement>('.map-caption')!;
  const dot = marker.querySelector<SVGCircleElement>('.marker-dot')!;
  let activeIndex = -1;
  let requestedIndex = -1;
  let chapterTransition: ReturnType<typeof setTimeout> | undefined;
  let scheduled = false;
  let resizeScheduled = false;

  function syncMedia() {
    const readingVisible = narrow.matches || story!.dataset.inView === 'true';
    media.update(activeIndex, readingVisible && !story!.classList.contains('is-changing-chapter'));
  }

  function positionCard(chapterIndex: number) {
    if (narrow.matches || chapterIndex < 0 || story!.dataset.inView !== 'true') return;
    const point = locatePoint(chapters[chapterIndex].coordinates);
    const matrix = svg!.getScreenCTM();
    if (!matrix) return;
    const projected = new DOMPoint(point.x, point.y).matrixTransform(matrix);
    const card = steps[chapterIndex].querySelector<HTMLElement>('.chapter-card')!;
    const bounds = {
      left: 16,
      right: document.documentElement.clientWidth - 16,
      top: toolbar.getBoundingClientRect().height + 16,
      bottom: innerHeight - caption.getBoundingClientRect().height - 16,
    };
    card.style.setProperty('--card-max-height', `${Math.max(1, bounds.bottom - bounds.top)}px`);
    const clearance = Math.max(dot.getBoundingClientRect().width, dot.getBoundingClientRect().height) / 2 + 6;
    const placement = placeCard(projected, card.getBoundingClientRect(), bounds, clearance);
    card.dataset.anchor = placement.anchor;
    card.style.setProperty('--card-x', `${placement.x}px`);
    card.style.setProperty('--card-y', `${placement.y}px`);
    // Oversized editorial copy remains reachable by keyboard on short screens.
    card.tabIndex = card.scrollHeight > card.clientHeight ? 0 : -1;
  }

  // One complete, idempotent transaction for every entry, in either direction.
  function applyChapter(chapterIndex: number) {
    const chapter = chapters[chapterIndex];
    if (!chapter) return;
    const point = locatePoint(chapter.coordinates);
    paths.forEach((path) => path.classList.toggle('is-highlighted', path.dataset.countryId === chapter.countryId));
    marker!.setAttribute('transform', `translate(${point.x},${point.y})`);
    marker!.dataset.chapterId = chapter.id;
    steps.forEach((step, i) => step.classList.toggle('is-active', i === chapterIndex));
    links.forEach((link) => {
      if (link.hash === `#${chapter.id}`) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    counter.textContent = String(chapterIndex + 1).padStart(2, '0');
    if (activeIndex !== chapterIndex) status.textContent = `Chapter ${chapterIndex + 1} of ${chapters.length}: ${chapter.title}. Approximate location highlighted.`;
    story!.dataset.activeChapter = chapter.id;
    activeIndex = chapterIndex;
    positionCard(chapterIndex);
    syncMedia();
  }

  function requestChapter(chapterIndex: number, immediate = false) {
    if (!chapters[chapterIndex]) return;
    requestedIndex = chapterIndex;
    const canFade = !immediate && !reducedMotion.matches && activeIndex >= 0
      && document.documentElement.dataset.storyReady === 'true'
      && story!.dataset.inView === 'true';

    if (!canFade) {
      clearTimeout(chapterTransition);
      chapterTransition = undefined;
      applyChapter(chapterIndex);
      story!.classList.remove('is-changing-chapter');
      syncMedia();
      return;
    }

    // An exit already in progress finishes once, using the latest requested
    // chapter. Fast scrolling never queues stale cards or marker locations.
    if (chapterTransition !== undefined) return;
    if (chapterIndex === activeIndex) { applyChapter(chapterIndex); return; }
    story!.classList.add('is-changing-chapter');
    syncMedia();
    const fadeOutMs = parseFloat(getComputedStyle(story!).getPropertyValue('--chapter-fade-out')) || 140;
    chapterTransition = setTimeout(() => {
      chapterTransition = undefined;
      applyChapter(requestedIndex);
      story!.classList.remove('is-changing-chapter');
      syncMedia();
    }, fadeOutMs + 32);
  }

  function triggerPosition() {
    if (!narrow.matches) return innerHeight * .5;
    const mapHeight = stage!.getBoundingClientRect().height;
    return Math.min(innerHeight * .85, mapHeight + (innerHeight - mapHeight) * .35);
  }

  // Scrollama provides entry events. Reconcile geometry once per scroll frame as
  // well, to cover skipped steps, restored scroll positions and hash navigation.
  function syncFromScroll() {
    scheduled = false;
    const bounds = story!.getBoundingClientRect();
    const inView = bounds.top <= 1 && bounds.bottom >= innerHeight - 1;
    const wasInView = story!.dataset.inView === 'true';
    story!.dataset.inView = String(inView);
    const trigger = triggerPosition();
    let current = 0;
    steps.forEach((step, i) => { if (step.getBoundingClientRect().top <= trigger) current = i; });
    if (current !== requestedIndex || (!inView && chapterTransition !== undefined)) requestChapter(current);
    else if (inView !== wasInView) positionCard(current);
    syncMedia();
  }

  function queueSync() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(syncFromScroll); }
  }

  const scroller = scrollama();
  try {
    scroller.setup({ step: '.chapter', offset: `${Math.round(triggerPosition())}px` })
      .onStepEnter(({ index: chapterIndex }) => { requestChapter(chapterIndex); queueSync(); })
      .onStepExit(queueSync);
    document.documentElement.classList.add('enhanced');
    scroller.offset(`${Math.round(triggerPosition())}px`);
    scroller.resize();
    const initialAnchor = steps.find((step) => `#${step.id}` === window.location.hash);
    initialAnchor?.scrollIntoView({ behavior: 'instant' });
    syncFromScroll();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.dataset.storyReady = 'true';
    }));
  } catch (error) {
    document.documentElement.classList.remove('enhanced');
    scroller.destroy();
    console.error('Story enhancement unavailable; showing the complete article.', error);
    return;
  }

  function handleResize() {
    if (resizeScheduled) return;
    resizeScheduled = true;
    requestAnimationFrame(() => {
      resizeScheduled = false;
      scroller.offset(`${Math.round(triggerPosition())}px`);
      scroller.resize();
      syncFromScroll();
      if (chapterTransition !== undefined) requestChapter(requestedIndex, true);
      positionCard(activeIndex);
    });
  }

  addEventListener('scroll', queueSync, { passive: true });
  addEventListener('resize', handleResize, { passive: true });
  addEventListener('hashchange', () => {
    // Reconcile native fragment jumps with the chapter section, whose fixed
    // card can otherwise leave the browser aligned with the credits below it.
    steps.find((step) => `#${step.id}` === window.location.hash)?.scrollIntoView({ behavior: 'instant' });
    queueSync();
  });
  addEventListener('pageshow', queueSync);
  addEventListener('load', handleResize);
  narrow.addEventListener('change', handleResize);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && chapterTransition !== undefined) requestChapter(requestedIndex, true);
  });
  document.fonts.ready.then(handleResize);
  new ResizeObserver(handleResize).observe(stage);
  const cardObserver = new ResizeObserver(() => positionCard(activeIndex));
  steps.forEach((step) => cardObserver.observe(step.querySelector('.chapter-card')!));
  cardObserver.observe(toolbar);
  cardObserver.observe(caption);
  index?.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) index.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && index?.open) { index.open = false; index.querySelector('summary')?.focus(); }
  });
  document.addEventListener('click', (event) => {
    if (index?.open && !index.contains(event.target as Node)) index.open = false;
  });
}

initializeStory();
