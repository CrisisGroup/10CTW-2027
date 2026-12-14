interface Clip {
  index: number;
  video: HTMLVideoElement;
  media: HTMLElement;
  button: HTMLButtonElement;
  loaded: boolean;
  pending: boolean;
  userPaused: boolean;
  explicitPlay: boolean;
  blocked: boolean;
  failed: boolean;
  request: number;
}

export function createChapterMediaController(steps: HTMLElement[]) {
  const clips: Clip[] = steps.flatMap((step, index) => {
    const video = step.querySelector<HTMLVideoElement>('.chapter-video[data-src]');
    const media = step.querySelector<HTMLElement>('.chapter-media');
    const button = step.querySelector<HTMLButtonElement>('.media-toggle');
    return video?.dataset.src && media && button
      ? [{ index, video, media, button, loaded: false, pending: false, userPaused: false, explicitPlay: false, blocked: false, failed: false, request: 0 }]
      : [];
  });
  if (!clips.length) return { update(_index: number, _visible: boolean) {} };

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
  const visible = new Set<HTMLElement>();
  let activeIndex = -1;
  let sceneVisible = false;
  let suspended = false;

  function eligible(clip: Clip) {
    return clip.index === activeIndex && sceneVisible && visible.has(clip.media)
      && !document.hidden && !suspended && !clip.userPaused && !clip.failed
      && (clip.explicitPlay || (!reducedMotion.matches && !connection?.saveData));
  }

  function updateButton(clip: Clip) {
    const playing = clip.pending || !clip.video.paused;
    clip.button.textContent = playing ? 'Pause video' : 'Play video';
    clip.button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} video for ${clip.button.dataset.title}`);
    clip.button.hidden = clip.failed || clip.index !== activeIndex || !sceneVisible;
  }

  function stop(clip: Clip) {
    if (clip.pending || !clip.video.paused) {
      clip.request += 1;
      clip.pending = false;
      clip.video.pause();
    }
    clip.media.dataset.playing = 'false';
    updateButton(clip);
  }

  function play(clip: Clip) {
    if (clip.pending || !clip.video.paused || clip.blocked) { updateButton(clip); return; }
    clip.video.muted = true;
    if (!clip.loaded) {
      // No src is present in the HTML: unopened chapters never fetch a clip.
      clip.video.poster = clip.video.dataset.poster || '';
      clip.video.src = clip.video.dataset.src!;
      clip.loaded = true;
      clip.video.load();
    }
    const request = ++clip.request;
    clip.pending = true;
    updateButton(clip);
    clip.video.play().then(() => {
      if (request !== clip.request) return;
      clip.pending = false;
      if (!eligible(clip)) { stop(clip); return; }
      clip.media.dataset.playing = 'true';
      updateButton(clip);
    }).catch(() => {
      if (request !== clip.request) return;
      clip.pending = false;
      clip.blocked = true;
      stop(clip);
    });
  }

  function sync() {
    // Stop every inactive clip before starting the selected clip.
    clips.filter((clip) => !eligible(clip)).forEach(stop);
    clips.filter(eligible).forEach(play);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visible.add(entry.target as HTMLElement);
      else visible.delete(entry.target as HTMLElement);
    });
    sync();
  }, { threshold: 0.01 });

  clips.forEach((clip) => {
    observer.observe(clip.media);
    clip.video.addEventListener('playing', () => {
      if (!eligible(clip)) { stop(clip); return; }
      clip.media.dataset.playing = 'true';
      updateButton(clip);
    });
    clip.video.addEventListener('pause', () => {
      clip.media.dataset.playing = 'false';
      updateButton(clip);
    });
    clip.video.addEventListener('error', () => {
      clip.failed = true;
      stop(clip);
    });
    clip.button.addEventListener('click', () => {
      if (clip.pending || !clip.video.paused) {
        clip.userPaused = true;
        clip.explicitPlay = false;
      } else {
        clip.userPaused = false;
        clip.explicitPlay = true;
        clip.blocked = false;
      }
      sync();
    });
  });

  function preferencesChanged() {
    clips.forEach((clip) => { clip.explicitPlay = false; });
    sync();
  }
  reducedMotion.addEventListener('change', preferencesChanged);
  connection?.addEventListener('change', preferencesChanged);
  document.addEventListener('visibilitychange', sync);
  addEventListener('pagehide', () => { suspended = true; sync(); });
  addEventListener('pageshow', () => { suspended = false; sync(); });

  return {
    update(index: number, visibleScene: boolean) {
      activeIndex = index;
      sceneVisible = visibleScene;
      sync();
    },
  };
}
