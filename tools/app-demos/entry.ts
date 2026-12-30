/**
 * Website entry for the nextTram app's own "How it works" animations.
 * Built by build.mjs from the app repo (mateusmorgado/next-tram, src/app/screens/intro),
 * so the site plays exactly the animations the app shows on first open.
 */
import { mountFast } from '@app/app/screens/intro/demo-fast.ts';
import { mountScene } from '@app/app/screens/intro/demo-scene.ts';
import type { DemoContext, IntroScene } from '@app/app/screens/intro/helpers.ts';

const isMotionPaused = () => {
  const state = document.documentElement.dataset.motion;
  if (state === 'paused') return true;
  if (state === 'running') return false;
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
};

let motionPaused = isMotionPaused();
const motionListeners = new Set<(paused: boolean) => void>();
window.addEventListener('nt:motion-change', (e) => {
  const next = Boolean((e as CustomEvent<{ paused?: boolean }>).detail?.paused);
  if (next === motionPaused) return;
  motionPaused = next;
  motionListeners.forEach((fn) => fn(motionPaused));
});

function context(): DemoContext {
  let scene: IntroScene | null = null;
  let pending: Promise<IntroScene | null> | null = null;
  const reduced = isMotionPaused();
  return {
    reduced,
    dark: true,
    get paused() {
      return motionPaused;
    },
    onPauseChange(fn) {
      motionListeners.add(fn);
      return () => motionListeners.delete(fn);
    },
    scene(host: HTMLElement) {
      pending ||= import('@app/app/screens/intro/scene.ts')
        .then((mod) => {
          try {
            scene = mod.createScene(host, { reduced, dark: true, onLost: () => host.closest('.in-3d')?.classList.remove('live') });
          } catch {
            scene = null; // no WebGL: the flat map stays
          }
          return scene;
        })
        .catch(() => null);
      return pending;
    },
    sceneNow: () => scene,
  };
}

/** Mount a demo while its host is on screen, stop it when it scrolls away. */
function whileVisible(host: HTMLElement, mount: (ctx: DemoContext) => () => void, keep = false) {
  const ctx = context();
  let stop: (() => void) | null = null;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !stop) stop = mount(ctx);
    else if (!e.isIntersecting && stop) {
      if (keep) { ctx.sceneNow()?.pause(); return; }
      stop(); stop = null;
    }
  }, { rootMargin: '200px 0px' }).observe(host);
}

// The race, then the tap count for each app, then the race again.
const race = document.querySelector<HTMLElement>('[data-demo="fast"]');
const taps = document.querySelector<HTMLElement>('[data-taps]');
if (race) {
  whileVisible(race, (ctx) => {
    let stopRace: (() => void) | null = null;
    let timer = 0;
    let watch: MutationObserver | null = null;
    let inTaps = false;

    const run = () => {
      inTaps = false;
      taps?.classList.remove('is-on');
      stopRace = mountFast(race, ctx);
      const root = race.querySelector('.in-race');
      watch = new MutationObserver(() => {
        if (!root?.classList.contains('fading')) return;
        watch?.disconnect();
        stopRace?.(); stopRace = null;
        inTaps = true;
        taps?.classList.add('is-on');
        if (!ctx.paused) timer = window.setTimeout(run, 4200);
      });
      if (root) watch.observe(root, { attributes: true, attributeFilter: ['class'] });
    };

    const offPause = ctx.onPauseChange?.((p) => {
      if (p) {
        clearTimeout(timer);
        timer = 0;
      } else if (inTaps) {
        run();
      }
    });

    if (ctx.paused) {
      stopRace = mountFast(race, ctx);
      inTaps = true;
      taps?.classList.add('is-on');
    } else {
      run();
    }

    return () => {
      offPause?.();
      watch?.disconnect();
      stopRace?.();
      clearTimeout(timer);
      taps?.classList.remove('is-on');
    };
  });
}

const walk = document.querySelector<HTMLElement>('[data-demo="walk"]');
if (walk) {
  const shortcut = mountScene('shortcut');
  whileVisible(walk, (ctx) => shortcut(walk, ctx));
}
