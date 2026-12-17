import scrollama from 'scrollama';
import { chapters } from '../data/chapters';
import { locatePoint } from '../lib/geo';
import { placeCard } from '../lib/card-placement';
import { createChapterMediaController } from './chapter-media';

type Phase = 'card' | 'expanded';

function initializeStory() {
  const story = document.querySelector<HTMLElement>('.story');
  const svg = document.querySelector<SVGSVGElement>('#world-map');
  const marker = document.querySelector<SVGGElement>('#map-marker');
  const stage = document.querySelector<HTMLElement>('.map-stage');
  const steps = [...document.querySelectorAll<HTMLElement>('.chapter')];
  const beats = [...document.querySelectorAll<HTMLElement>('.chapter-beat')];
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
  const dot = marker.querySelector<SVGCircleElement>('.marker-dot')!;
  let activeIndex = -1;
  let requestedIndex = -1;
  let activePhase: Phase = 'card';
  let requestedPhase: Phase = 'card';
  let figureMove: Animation | undefined;
  let cardMove: Animation | undefined;
  let chapterTransition: ReturnType<typeof setTimeout> | undefined;
  let scheduled = false;
  let resizeScheduled = false;
  let scrollerNarrow = narrow.matches;

  function syncMedia() {
    const readingVisible = narrow.matches || story!.dataset.inView === 'true';
    const playbackView = narrow.matches || activePhase === 'expanded';
    media.update(activeIndex, readingVisible && playbackView && !story!.classList.contains('is-changing-chapter'));
  }

  function positionCard(chapterIndex: number) {
    if (narrow.matches || chapterIndex < 0 || story!.dataset.inView !== 'true') return;
    const point = locatePoint(chapters[chapterIndex].coordinates);
    const matrix = svg!.getScreenCTM();
    if (!matrix) return;
    const projected = new DOMPoint(point.x, point.y).matrixTransform(matrix);
    const card = steps[chapterIndex].querySelector<HTMLElement>('.chapter-card')!;
    const figure = steps[chapterIndex].querySelector<HTMLElement>('.chapter-figure')!;
    const expanded = steps[chapterIndex].dataset.phase === 'expanded';
    const bounds = {
      left: 16,
      right: document.documentElement.clientWidth - 16,
      top: toolbar.getBoundingClientRect().height + 16,
      bottom: innerHeight - 16,
    };
    card.style.setProperty('--card-max-height', `${Math.max(1, bounds.bottom - bounds.top)}px`);
    const clearance = Math.max(dot.getBoundingClientRect().width, dot.getBoundingClientRect().height) / 2 + 6;
    const placement = placeCard(projected, card.getBoundingClientRect(), bounds, clearance);
    card.dataset.anchor = placement.anchor;
    card.style.setProperty('--card-x', `${placement.x}px`);
    card.style.setProperty('--card-y', `${placement.y}px`);
    if (expanded) {
      // Leave more room on large desktops, while preserving the available
      // picture area in narrower or shallower windows.
      const inset = 16 + Math.min(64,
        Math.max(0, (document.documentElement.clientWidth - 1100) * .16),
        Math.max(0, (innerHeight - 600) * .15));
      const mediaBounds = {
        left: inset,
        right: document.documentElement.clientWidth - inset,
        top: toolbar.getBoundingClientRect().height + inset,
        bottom: innerHeight - inset,
      };
      const cardBox = card.getBoundingClientRect();
      const onLeft = cardBox.x + cardBox.width / 2 > innerWidth / 2;
      const lane = onLeft
        ? { left: mediaBounds.left, right: Math.min(cardBox.left - 24, projected.x - clearance) }
        : { left: Math.max(cardBox.right + 24, projected.x + clearance), right: mediaBounds.right };
      const availableWidth = lane.right - lane.left;
      const centerY = innerHeight / 2;
      // Fit symmetrically around the viewport midpoint so the frame remains
      // vertically centered while clearing the toolbar and screen margins.
      const availableHeight = 2 * Math.min(centerY - mediaBounds.top, mediaBounds.bottom - centerY);
      let width = Math.min(720, Math.max(120, availableWidth));
      figure.style.setProperty('--media-width', `${width}px`);
      // Measure the complete frame, including its border and wrapping credit.
      // Reducing the picture width preserves 3:2 without cropping the footage.
      for (let pass = 0; pass < 3; pass++) {
        const excess = figure.getBoundingClientRect().height - availableHeight;
        if (excess <= .1) break;
        width = Math.max(120, width - excess * 1.5);
        figure.style.setProperty('--media-width', `${width}px`);
      }
      const height = figure.getBoundingClientRect().height;
      figure.style.setProperty('--media-x', `${lane.left + (availableWidth - width) / 2}px`);
      figure.style.setProperty('--media-y', `${centerY - height / 2}px`);
      steps[chapterIndex].dataset.mediaSide = onLeft ? 'left' : 'right';
    }
    // Oversized editorial copy remains reachable by keyboard on short screens.
    card.tabIndex = card.scrollHeight > card.clientHeight ? 0 : -1;
  }

  // One complete, idempotent transaction for every entry, in either direction.
  function applyChapter(chapterIndex: number, phase: Phase) {
    const chapter = chapters[chapterIndex];
    if (!chapter) return;
    const card = steps[chapterIndex].querySelector<HTMLElement>('.chapter-card')!;
    const figure = steps[chapterIndex].querySelector<HTMLElement>('.chapter-figure')!;
    const animate = !narrow.matches && chapterIndex === activeIndex && phase !== activePhase && !reducedMotion.matches
      && story!.dataset.inView === 'true' && document.documentElement.dataset.storyReady === 'true';
    const oldFigure = animate ? figure.getBoundingClientRect() : undefined;
    const oldCard = animate ? card.getBoundingClientRect() : undefined;
    figureMove?.cancel();
    cardMove?.cancel();
    figureMove = cardMove = undefined;
    steps.forEach((step) => step.classList.remove('is-moving-media'));
    if (animate) steps[chapterIndex].classList.add('is-moving-media');
    const point = locatePoint(chapter.coordinates);
    paths.forEach((path) => path.classList.toggle('is-highlighted', path.dataset.countryId === chapter.countryId));
    marker!.setAttribute('transform', `translate(${point.x},${point.y})`);
    marker!.dataset.chapterId = chapter.id;
    steps.forEach((step, i) => step.classList.toggle('is-active', i === chapterIndex));
    steps[chapterIndex].dataset.phase = phase;
    links.forEach((link) => {
      if (link.hash === `#${chapter.id}`) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    counter.textContent = String(chapterIndex + 1).padStart(2, '0');
    if (activeIndex !== chapterIndex || activePhase !== phase) {
      const presentation = narrow.matches ? '' : phase === 'expanded' ? 'Video enlarged. ' : 'Card and poster. ';
      status.textContent = `Chapter ${chapterIndex + 1} of ${chapters.length}: ${chapter.title}. ${presentation}Country centroid highlighted.`;
    }
    story!.dataset.activeChapter = chapter.id;
    story!.dataset.phase = phase;
    activeIndex = chapterIndex;
    activePhase = phase;
    positionCard(chapterIndex);
    if (oldFigure && oldCard) {
      const next = figure.getBoundingClientRect();
      const nextCard = card.getBoundingClientRect();
      const timing = { duration: 650, easing: 'cubic-bezier(.65, 0, .35, 1)' };
      const parentX = phase === 'card' ? oldCard.x - nextCard.x : 0;
      const parentY = phase === 'card' ? oldCard.y - nextCard.y : 0;
      figureMove = figure.animate([
        { transform: `translate(${oldFigure.x - next.x - parentX}px, ${oldFigure.y - next.y - parentY}px) scale(${oldFigure.width / next.width}, ${oldFigure.height / next.height})`, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ], timing);
      cardMove = card.animate([{ left: `${oldCard.x}px`, top: `${oldCard.y}px` }, { left: `${nextCard.x}px`, top: `${nextCard.y}px` }], timing);
      const movement = figureMove;
      movement.finished.then(() => {
        if (figureMove === movement) {
          cardMove?.cancel();
          figureMove = cardMove = undefined;
          steps[chapterIndex].classList.remove('is-moving-media');
          positionCard(activeIndex);
        }
      }).catch(() => {});
    }
    syncMedia();
  }

  function requestChapter(chapterIndex: number, phase: Phase, immediate = false) {
    if (!chapters[chapterIndex]) return;
    requestedIndex = chapterIndex;
    requestedPhase = phase;
    const canFade = !immediate && !reducedMotion.matches && activeIndex >= 0 && chapterIndex !== activeIndex
      && document.documentElement.dataset.storyReady === 'true'
      && story!.dataset.inView === 'true';

    if (!canFade) {
      clearTimeout(chapterTransition);
      chapterTransition = undefined;
      applyChapter(chapterIndex, phase);
      story!.classList.remove('is-changing-chapter');
      syncMedia();
      return;
    }

    // An exit already in progress finishes once, using the latest requested
    // chapter. Fast scrolling never queues stale cards or marker locations.
    if (chapterTransition !== undefined) return;
    story!.classList.add('is-changing-chapter');
    syncMedia();
    const fadeOutMs = parseFloat(getComputedStyle(story!).getPropertyValue('--chapter-fade-out')) || 140;
    chapterTransition = setTimeout(() => {
      chapterTransition = undefined;
      applyChapter(requestedIndex, requestedPhase);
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
    let chapterIndex = 0;
    let phase: Phase = 'card';
    if (narrow.matches) {
      steps.forEach((step, i) => { if (step.getBoundingClientRect().top <= trigger) chapterIndex = i; });
    } else {
      let current = beats[0];
      beats.forEach((beat) => { if (beat.getBoundingClientRect().top <= trigger) current = beat; });
      chapterIndex = Number(current.dataset.chapterIndex);
      phase = current.dataset.phase as Phase;
    }
    if (chapterIndex !== requestedIndex || phase !== requestedPhase || (!inView && chapterTransition !== undefined)) requestChapter(chapterIndex, phase);
    else if (inView !== wasInView) positionCard(chapterIndex);
    syncMedia();
  }

  function queueSync() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(syncFromScroll); }
  }

  const scroller = scrollama();
  function setupScroller() {
    scroller.setup({ step: narrow.matches ? '.chapter' : '.chapter-beat', offset: `${Math.round(triggerPosition())}px` })
      .onStepEnter(queueSync)
      .onStepExit(queueSync);
  }
  try {
    setupScroller();
    document.documentElement.classList.add('enhanced');
    scroller.offset(`${Math.round(triggerPosition())}px`);
    scroller.resize();
    const initialAnchor = steps.find((step) => `#${step.id}` === window.location.hash);
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (narrow.matches || navigation?.type === 'navigate') initialAnchor?.scrollIntoView({ behavior: 'instant' });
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
      figureMove?.cancel();
      cardMove?.cancel();
      figureMove = cardMove = undefined;
      steps.forEach((step) => step.classList.remove('is-moving-media'));
      if (scrollerNarrow !== narrow.matches) {
        scrollerNarrow = narrow.matches;
        scroller.destroy();
        setupScroller();
        if (activeIndex >= 0) {
          const target = narrow.matches ? steps[activeIndex] : beats.find((beat) => Number(beat.dataset.chapterIndex) === activeIndex && beat.dataset.phase === activePhase);
          target?.scrollIntoView({ behavior: 'instant' });
        }
        if (narrow.matches) steps.forEach((step) => step.querySelector('.chapter-card')!.removeAttribute('tabindex'));
      }
      scroller.offset(`${Math.round(triggerPosition())}px`);
      scroller.resize();
      syncFromScroll();
      if (chapterTransition !== undefined) requestChapter(requestedIndex, requestedPhase, true);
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
    if (reducedMotion.matches) {
      figureMove?.cancel();
      cardMove?.cancel();
      figureMove = cardMove = undefined;
      requestChapter(requestedIndex, requestedPhase, true);
    }
  });
  document.fonts.ready.then(handleResize);
  new ResizeObserver(handleResize).observe(stage);
  const cardObserver = new ResizeObserver(() => { if (figureMove?.playState !== 'running') positionCard(activeIndex); });
  steps.forEach((step) => cardObserver.observe(step.querySelector('.chapter-card')!));
  cardObserver.observe(toolbar);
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
