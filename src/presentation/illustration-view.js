// Minimal DOM view. The world renderer has no involvement with artwork,
// loading timeouts, overlay focus, or animation.
export function createIllustrationView(document, { reducedMotion, fixture }) {
  const layer = document.getElementById('story-illustration');
  const image = document.getElementById('story-illustration-image');
  const controls = document.getElementById('story-illustration-controls');
  const next = document.getElementById('story-illustration-next');
  const skip = document.getElementById('story-illustration-skip');
  const stage = document.querySelector('.vn-stage');
  let timer, readyTimer, animation, loader, previousFocus;

  function cancel() {
    clearTimeout(timer);
    clearTimeout(readyTimer);
    animation?.cancel();
    if (loader) {
      loader.onload = loader.onerror = null;
      loader.removeAttribute('src');
      loader = null;
    }
  }

  function reset() {
    cancel();
    layer.classList.add('hidden');
    controls.classList.add('hidden');
    stage.inert = false;
    delete layer.dataset.illustration;
    delete layer.dataset.mode;
    image.removeAttribute('src');
    if (controls.contains(document.activeElement) && previousFocus?.isConnected) previousFocus.focus();
    previousFocus = null;
  }

  function fade(from, to, duration) {
    if (duration && !reducedMotion()) return image.animate([{ opacity: from }, { opacity: to }], { duration, fill: 'forwards' });
    return null;
  }

  return {
    reset,
    load(asset, finish, entry) {
      cancel();
      if (entry.mode === 'fullscreen') {
        stage.inert = true;
        layer.dataset.mode = entry.mode;
        layer.classList.remove('hidden');
      }
      const pending = new Image();
      loader = pending;
      const settle = ready => {
        if (loader !== pending) return;
        if (ready) image.src = pending.src;
        cancel();
        finish(ready);
      };
      pending.onload = () => settle(true);
      pending.onerror = () => settle(false);
      timer = setTimeout(() => settle(false), 1500);
      pending.src = asset;
    },
    show(id, entry) {
      previousFocus = document.activeElement;
      layer.dataset.illustration = id;
      layer.dataset.mode = entry.mode;
      layer.classList.remove('hidden');
      controls.classList.toggle('hidden', entry.mode !== 'fullscreen' && !entry.skippable);
      next.classList.toggle('hidden', entry.mode !== 'fullscreen');
      skip.classList.toggle('hidden', !entry.skippable);
      stage.inert = entry.mode === 'fullscreen';
      next.disabled = true;
      readyTimer = setTimeout(() => {
        next.disabled = false;
        if (entry.mode === 'fullscreen' && (document.activeElement === previousFocus || document.activeElement === document.body)) next.focus();
      }, entry.entryMs + entry.minimumMs);
      document.getElementById('story-illustration-fixture').classList.toggle('hidden', !fixture);
      animation = fade(0, 1, entry.entryMs);
    },
    hide(exitMs, finish) {
      cancel();
      controls.classList.add('hidden');
      const complete = () => { reset(); finish(); };
      if (layer.classList.contains('hidden') || !exitMs || reducedMotion()) {
        complete();
        return;
      }
      animation = fade(1, 0, exitMs);
      timer = setTimeout(complete, exitMs);
    },
  };
}
