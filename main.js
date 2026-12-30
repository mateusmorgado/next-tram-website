/* nextTram showcase, v2. Every effect is an enhancement: the page reads fully without JS,
   and without GSAP/Lenis (CDN blocked) it falls back to IntersectionObserver. */
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const mqReduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const readSavedMotion = () => {
    try {
      const v = localStorage.getItem('nt:motion');
      return v === 'paused' || v === 'running' ? v : null;
    } catch (e) { return null; }
  };
  let savedMotion = readSavedMotion();
  let motionPaused = savedMotion ? savedMotion === 'paused' : mqReduce.matches;
  const reduce = motionPaused;
  doc.dataset.motion = motionPaused ? 'paused' : 'running';
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const motion = hasGsap && !reduce;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = n => String(n).padStart(2, '0');
  const mmss = s => `${Math.floor(s / 60)}:${pad(Math.max(0, Math.floor(s % 60)))}`;
  // index.html is English, de.html German (built from index.html by tools/i18n/build.mjs)
  const DE = (doc.lang || '').toLowerCase().startsWith('de');
  const L = DE ? {
    num: 'de-DE', count: 'de-DE', now: 'jetzt', show: 'Zeig mir, wie', hide: 'Ausblenden',
    pause: 'Pause', play: 'Abspielen', pauseMotion: 'Bewegung pausieren', resumeMotion: 'Bewegung fortsetzen',
    min: n => `${n} Min.`, walk: n => `${n} Min. Fußweg`, leaveNow: 'Jetzt los', leaveIn: n => `Los in ${n} Min.`,
    statsDown: 'Die Live-Zahlen sind gerade nicht erreichbar. Sie kommen von <a class="mono" href="https://app.nexttram.morgado.tech/api/stats" target="_blank" rel="noopener">/api/stats</a>, ein Redis-Zähler pro Funktion und Tag.'
  } : {
    num: 'en-GB', count: 'en-US', now: 'now', show: 'Show me how', hide: 'Hide',
    pause: 'Pause', play: 'Play', pauseMotion: 'Pause motion', resumeMotion: 'Resume motion',
    min: n => `${n} min`, walk: n => `${n} min walk`, leaveNow: 'Leave now', leaveIn: n => `Leave in ${n} min`,
    statsDown: 'The live counts can&rsquo;t be reached right now. They come from <a class="mono" href="https://app.nexttram.morgado.tech/api/stats" target="_blank" rel="noopener">/api/stats</a>, one Redis counter per function and day.'
  };
  const motionBtn = $('[data-motion-toggle]');
  const motionListeners = new Set();
  const onMotionChange = fn => { motionListeners.add(fn); return () => motionListeners.delete(fn); };
  const syncMotionBtn = () => {
    if (!motionBtn) return;
    motionBtn.setAttribute('aria-pressed', String(motionPaused));
    const txt = motionPaused ? (motionBtn.dataset.play || L.resumeMotion) : (motionBtn.dataset.pause || L.pauseMotion);
    motionBtn.setAttribute('aria-label', txt);
    motionBtn.setAttribute('title', txt);
    const lab = $('[data-motion-label]', motionBtn);
    if (lab) lab.textContent = txt;
  };
  const setMotionPaused = (next, persist = false) => {
    if (persist) {
      savedMotion = next ? 'paused' : 'running';
      try { localStorage.setItem('nt:motion', savedMotion); } catch (e) {}
    }
    const changed = motionPaused !== next;
    motionPaused = next;
    doc.dataset.motion = motionPaused ? 'paused' : 'running';
    syncMotionBtn();
    if (changed) {
      motionListeners.forEach(fn => fn(motionPaused));
      window.dispatchEvent(new CustomEvent('nt:motion-change', { detail: { paused: motionPaused } }));
    }
  };
  syncMotionBtn();
  if (motionBtn) motionBtn.addEventListener('click', () => setMotionPaused(!motionPaused, true));
  try {
    const onMqChange = e => { if (!savedMotion) setMotionPaused(e.matches, false); };
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onMqChange);
    else if (mqReduce.addListener) mqReduce.addListener(onMqChange);
  } catch (e) {}
  const syncPauseBtn = (btn, paused) => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(paused));
    const aria = paused ? btn.dataset.labelPlay : btn.dataset.labelPause;
    if (aria) {
      btn.setAttribute('aria-label', aria);
      btn.setAttribute('title', aria);
    }
    if (!$('svg', btn)) {
      btn.textContent = paused ? (btn.dataset.play || L.play) : (btn.dataset.pause || L.pause);
    }
  };
  // the EN/DE switch: remember the choice (index.html then stops sending German browsers to de.html) and keep the section
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => {
    try { localStorage.setItem('nt:lang', a.dataset.lang); } catch (e) {}
    if (location.hash) a.href = a.getAttribute('href') + location.hash;
  }));
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  // run a loop only while its element is on screen
  const seen = el => { const st = { on: true }; if (el && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { st.on = e.isIntersecting; }).observe(el); return st; };

  /* ---------- clock (Leipzig/Berlin time) ---------- */
  const fmt = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
  const tick = () => $$('[data-clock]').forEach(el => { if (el.closest('.appdemo')) return; // the app demos run their own clocks
    el.textContent = fmt.format(new Date()); });
  tick(); setInterval(tick, 10000);

  /* ---------- video sources: 720p on small screens or data saver ---------- */
  const small = matchMedia('(max-width: 1199px)').matches || (navigator.connection && navigator.connection.saveData);
  const load = (v, manual = false) => { if (motionPaused && !manual) return; if (v && !v.getAttribute('src') && v.dataset.src) { v.src = `${v.dataset.src}-${small ? 720 : 1080}.mp4`; } };
  const tryPlay = (v, manual = false) => { if ((motionPaused && !manual) || !v) return Promise.reject(); const p = v.play(); return p && p.catch ? p : Promise.resolve(); };

  /* ---------- intro: the hand-off ----------
     The inline script at the top of <body> decides whether the intro plays (html.js-intro), starts
     it once the display face is in (html.intro-play) and skips it on any input (html.intro-skip).
     The trams and the green stop are CSS. This waits for the trams to clear, then drops the word
     into its place in the hero title as the screen lifts, and removes the intro. */
  const loader = $('[data-loader]');
  const heroWord = $('.hero__title .word--trams');
  // the hero's own entrance; from-tweens take their start state at once, so nothing flashes in place first
  const heroIn = (handoff, delay = 0) => {
    if (!motion) return;
    // nextTram arrives first; then "Just ask." rises out from behind it, its line clipped at nextTram's top edge
    const ask = $$('.hero__title .line:first-child .word');
    let askAt = delay + 0.45;
    if (!handoff && heroWord) { gsap.from(heroWord, { yPercent: 115, duration: 1.1, ease: 'expo.out', delay }); askAt = delay + 0.75; }
    gsap.from(ask, { yPercent: 120, duration: 1.1, ease: 'expo.out', stagger: 0.07, delay: askAt });
    gsap.from(['.hero__bottom'], { opacity: 0, y: 24, duration: 1.1, ease: 'expo.out', delay: delay + 0.2, stagger: 0.1 });
  };
  let introEnded = false;
  const endIntro = () => {
    if (introEnded) return; introEnded = true;
    doc.classList.add('intro-done', 'no-loader');
    if (loader) loader.remove();
  };
  // no intro this time, or it was skipped / its CSS safety net fired before this script arrived
  if (!loader || !doc.classList.contains('js-intro') || doc.classList.contains('intro-skip') || performance.now() > 3300) endIntro();
  else {
    doc.classList.add('intro-live'); // this script has it from here: the CSS safety nets stand down
    const word = $('[data-loader-word]'), lvb = $('.loader__tram--lvb');
    let phase = 'trams';
    const out = () => {
      if (phase !== 'trams') return; phase = 'out';
      const a = word.getBoundingClientRect(), b = heroWord && heroWord.getBoundingClientRect();
      if (b && b.width && b.top >= 0 && b.bottom <= innerHeight) {
        word.style.setProperty('--dx', `${b.left - a.left}px`);
        word.style.setProperty('--dy', `${b.top - a.top}px`);
        word.addEventListener('transitionend', e => { if (e.propertyName === 'transform') endIntro(); });
      } else loader.classList.add('is-far'); // page restored mid-scroll: no hero to land in, just fade
      loader.classList.add('is-out');
      heroIn(true, 0.36); // "Just ask." rises out from behind the word once it has landed
      setTimeout(endIntro, 700);
    };
    const skip = () => {
      if (phase !== 'trams') return; phase = 'skip';
      heroIn(false);
      setTimeout(endIntro, 300);
    };
    new MutationObserver(() => { if (doc.classList.contains('intro-skip')) skip(); }).observe(doc, { attributes: true, attributeFilter: ['class'] });
    // the trams may already be through if this script came in late
    const anims = lvb.getAnimations ? lvb.getAnimations() : [];
    if (doc.classList.contains('intro-play') && anims.length && anims.every(x => x.playState === 'finished')) out();
    else lvb.addEventListener('animationend', () => setTimeout(out, 40), { once: true });
    setTimeout(out, 2600); // and never hold the page longer than this
  }

  /* ---------- hero reel: one edit that intercuts the three films ---------- */
  // Chapters (no longer shown as a bar) are time ranges in assets/video/hero-*.mp4 (15.4 s): Ask = the question,
  // Leave = phone away, watch check, the run starts, Make it = all three boardings.
  const heroV = $('[data-hero-video]');
  const chapters = $$('[data-chapter]');
  const vq = $('[data-voice-q]'), va = $('[data-voice-a]'), vt = $('[data-voice-t]');
  const CUES = [0, 2.65, 6.52];
  const VOICE = [
    { q: '“Hey Google, when’s the next tram?”', a: 'Tram 3 in 6 min. Leave in 2.' },
    { q: 'Timer running', a: '' },
    { q: 'Tram 3 · Torgauer Platz', a: 'Doors open. You made it.' }
  ];
  const FALLBACK_DUR = 15.4;
  let cur = -1, typer = null, reelVisible = true, autoplayOk = !reduce, t0 = performance.now();

  const typeText = (el, text) => {
    if (!el) return; clearInterval(typer);
    if (reduce) { el.textContent = text; return; }
    let i = 0; el.textContent = '';
    typer = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typer); }, 24);
  };
  const vsr = $('[data-voice-sr]');
  // a chapter with no answer keeps the previous one on screen until the next answer replaces it
  const setVoice = i => { if (vq) vq.textContent = VOICE[i].q; if (VOICE[i].a) typeText(va, VOICE[i].a); if (vsr) vsr.textContent = `${VOICE[i].q} ${VOICE[i].a}`; };
  const dur = () => (heroV && heroV.duration) || FALLBACK_DUR;
  const chapterAt = t => { let i = 0; CUES.forEach((c, k) => { if (t >= c) i = k; }); return i; };
  const setChapter = i => {
    if (i === cur) return; cur = i;
    chapters.forEach((c, k) => { c.classList.toggle('is-active', k === i); c.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    setVoice(i);
    $('.subs') && $('.subs').classList.toggle('is-gone', i === VOICE.length - 1); // "you made it": the box steps aside
  };
  chapters.forEach(c => c.addEventListener('click', () => {
    const k = +c.dataset.chapter;
    if (heroV) { try { heroV.currentTime = CUES[k] + 0.01; } catch (e) {} }
    t0 = performance.now() - CUES[k] * 1000; setChapter(k);
  }));

  if (heroV) {
    const heroReel = $('[data-reel]');
    const heroPauseBtn = $('[data-hero-pause]');
    let heroManual = null; // null = follow global motion, 'play' | 'pause' = local override
    let heroRaf = 0;
    const heroIsPaused = () => (heroManual !== null ? heroManual === 'pause' : motionPaused);
    const syncHero = (manual = false) => {
      const p = heroIsPaused();
      syncPauseBtn(heroPauseBtn, p);
      if (heroReel) heroReel.classList.toggle('is-paused', p);
      if (p) {
        heroV.pause();
        cancelAnimationFrame(heroRaf);
        heroRaf = 0;
      } else {
        load(heroV, manual || heroManual === 'play');
        if (reelVisible) {
          autoplayOk = true;
          tryPlay(heroV, manual || heroManual === 'play').catch(() => { autoplayOk = false; });
        }
        if (!heroRaf) heroRaf = requestAnimationFrame(loop);
      }
    };
    const loop = now => {
      heroRaf = 0;
      if (heroIsPaused()) return;
      const d = dur();
      const t = autoplayOk && !heroV.paused ? heroV.currentTime : ((now - t0) / 1000) % d;
      if (!reelVisible) t0 = now - t * 1000;
      setChapter(chapterAt(t));
      chapters.forEach((c, k) => {
        const bar = c.querySelector('i'); if (!bar) return;
        const s = CUES[k], e = CUES[k + 1] || d;
        bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (t - s) / (e - s)))})`;
      });
      if (vt) vt.textContent = mmss(Math.max(0, d - t)); // real seconds, 0:00 as the film ends
      heroRaf = requestAnimationFrame(loop);
    };
    setChapter(0);
    syncHero(false);
    if (heroPauseBtn) heroPauseBtn.addEventListener('click', () => {
      heroManual = heroIsPaused() ? 'play' : 'pause';
      syncHero(heroManual === 'play');
    });
    onMotionChange(() => { heroManual = null; syncHero(false); });
    new IntersectionObserver(([e]) => {
      reelVisible = e.isIntersecting;
      if (reelVisible && !heroIsPaused()) tryPlay(heroV, heroManual === 'play').catch(() => {});
      else heroV.pause();
    }, { threshold: 0.05 }).observe($('[data-hero]'));
  }

  /* ---------- 09: No login. / No database. / No account. ---------- */
  const nos = $('[data-nos]');
  if (nos) {
    const words = $$('span', nos); let k = 0, timer = null, nosVis = false;
    const step = () => {
      if (motionPaused) return;
      const prev = words[k]; k = (k + 1) % words.length;
      prev.classList.remove('is-on'); prev.classList.add('is-out');
      words[k].classList.remove('is-out'); words[k].classList.add('is-on');
      setTimeout(() => prev.classList.remove('is-out'), 650);
    };
    const syncNos = () => {
      if (nosVis && !motionPaused && !timer) timer = setInterval(step, 2200);
      else if ((!nosVis || motionPaused) && timer) { clearInterval(timer); timer = null; }
    };
    onMotionChange(syncNos);
    new IntersectionObserver(([e]) => { nosVis = e.isIntersecting; syncNos(); }).observe(nos);
  }

  /* ---------- integrations heading: the "why" line turns into the ask ---------- */
  const swap = $('[data-swap]');
  if (swap) {
    const go = () => setTimeout(() => {
      swap.classList.add('is-swapped');
      $('.integr__a', swap).setAttribute('aria-hidden', 'true'); $('.integr__b', swap).removeAttribute('aria-hidden');
    }, reduce ? 0 : 2200);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { threshold: 0.6 });
      io.observe(swap);
    } else go();
  }

  /* ---------- lazy films ---------- */
  $$('video[data-lazy]').forEach(v => {
    const filmSec = v.closest('[data-film]');
    const frame = filmSec && $('[data-film-frame]', filmSec);
    const btn = filmSec && $('[data-film-pause]', filmSec);
    let visible = false;
    let manual = null; // null = follow global motion, 'play' | 'pause' = local override
    const isPaused = () => (manual !== null ? manual === 'pause' : motionPaused);
    const sync = (isManualPlay = false) => {
      const p = isPaused();
      syncPauseBtn(btn, p);
      if (frame) frame.classList.toggle('is-paused', p);
      if (p) {
        if (!v.paused) v.pause();
      } else if (visible || isManualPlay) {
        load(v, isManualPlay || manual === 'play');
        tryPlay(v, isManualPlay || manual === 'play').catch(() => {});
      }
    };
    sync(false);
    if (btn) btn.addEventListener('click', () => {
      manual = isPaused() ? 'play' : 'pause';
      sync(manual === 'play');
    });
    onMotionChange(() => { manual = null; sync(false); });
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !isPaused()) { load(v, manual === 'play'); tryPlay(v, manual === 'play').catch(() => {}); }
      else if (!visible && !v.paused) v.pause();
    }, { rootMargin: '300px 0px' }).observe(v);
  });

  /* ---------- 02 the live map: one clip plays, then hands over to the next ---------- */
  const mapSec = $('[data-map]');
  if (mapSec) {
    const clips = $$('[data-map-clip]', mapSec), picks = $$('[data-map-pick]', mapSec), pause = $('[data-map-pause]', mapSec);
    let k = 0, visible = false, paused = motionPaused, manualPlay = false;
    const SPEED = 1.6; // played faster than recorded: city clips 5× × 1.6 = 8×, as the note says
    clips.forEach(v => { v.defaultPlaybackRate = v.playbackRate = SPEED; });
    const run = (manual = false) => {
      clips[k].playbackRate = SPEED;
      if ((visible || manual) && !paused) tryPlay(clips[k], manual || manualPlay).catch(() => {});
      else clips[k].pause();
    };
    const setPaused = p => {
      paused = p;
      syncPauseBtn(pause, p);
    };
    const show = (n, manual = false) => {
      if (n !== k) {
        clips[k].pause(); clips[k].classList.remove('is-on');
        picks[k].classList.remove('is-on'); picks[k].setAttribute('aria-pressed', 'false'); picks[k].style.setProperty('--p', 0);
        k = n;
        clips[k].classList.add('is-on');
        picks[k].classList.add('is-on'); picks[k].setAttribute('aria-pressed', 'true');
      }
      if (clips[k].readyState) clips[k].currentTime = 0;
      run(manual);
    };
    setPaused(paused);
    clips.forEach((v, i) => {
      v.addEventListener('ended', () => { if (i === k && !paused) show((k + 1) % clips.length, manualPlay); });
      v.addEventListener('timeupdate', () => { if (i === k && v.duration) picks[i].style.setProperty('--p', (v.currentTime / v.duration).toFixed(3)); });
    });
    picks.forEach((b, i) => b.addEventListener('click', () => { manualPlay = true; setPaused(false); show(i, true); }));
    pause.addEventListener('click', () => {
      const next = !paused;
      manualPlay = !next;
      setPaused(next);
      run(!next);
    });
    onMotionChange(p => { manualPlay = false; setPaused(p); run(false); });
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect(); clips.forEach(v => { if (v.dataset.poster) v.poster = v.dataset.poster; });
    }, { rootMargin: '600px 0px' }).observe(mapSec);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(false); }, { threshold: 0.15 }).observe($('.map__screen', mapSec));
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const el = id === '#top' ? document.body : $(id);
    if (!el) return; e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 }); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- soft magnet: when scrolling comes to rest with a film near the middle, it eases to centre ----------
     Only acts once the page is still (wheel smoothing and touch momentum included), never while a finger is down,
     and any new scroll input simply takes over, so it never holds the page. */
  const magnets = $$('[data-film-frame]');
  if (magnets.length && !reduce) {
    const ZONE = 0.26;        // pull in when the film's centre is within 26% of the screen height from the middle
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    let touching = false, rest = 0;
    const settle = () => {
      if (touching || doc.classList.contains('is-making-open')) return;
      const vh = innerHeight;
      let off = null;
      magnets.forEach(f => {
        const r = f.getBoundingClientRect();
        if (r.height >= vh) return;                        // taller than the screen: nothing to centre
        const d = r.top + r.height / 2 - vh / 2;
        if (Math.abs(d) < vh * ZONE && (off === null || Math.abs(d) < Math.abs(off))) off = d;
      });
      if (off === null || Math.abs(off) < 4) return;       // far away, or already centred
      const dur = 0.45 + Math.min(0.45, Math.abs(off) / vh); // short hops are quick, longer ones glide
      if (lenis) lenis.scrollTo(lenis.animatedScroll + off, { duration: dur, easing: easeOut });
      else scrollTo({ top: scrollY + off, behavior: 'smooth' });
    };
    const later = () => { clearTimeout(rest); rest = setTimeout(settle, 180); };
    addEventListener('scroll', later, { passive: true });
    addEventListener('touchstart', () => { touching = true; clearTimeout(rest); }, { passive: true });
    addEventListener('touchend', () => { touching = false; later(); }, { passive: true });
    addEventListener('touchcancel', () => { touching = false; later(); }, { passive: true });
  }

  /* ---------- the making of (popup) ---------- */
  const making = $('#making');
  if (making && typeof making.showModal === 'function') {
    const tabs = $$('[data-making-tab]', making);
    let nums = [];
    const show = (d, v) => { d.textContent = (d.dataset.pre || '') + Math.round(v).toLocaleString(L.count); };
    let raf = 0;
    const countUp = () => {
      cancelAnimationFrame(raf);
      if (reduce) { nums.forEach(d => show(d, +d.dataset.to)); return; }
      const t0 = performance.now(), dur = 1400, ease = p => 1 - Math.pow(1 - p, 4);
      const step = t => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        nums.forEach(d => show(d, +d.dataset.to * ease(p)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    // Toggle between "This website" and "The app"; each switch counts its numbers up again.
    const pick = (name, focus) => {
      tabs.forEach(t => {
        const on = t.dataset.makingTab === name;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
        if (on && focus) t.focus();
      });
      nums = $$('#making-' + name + ' dd[data-to]');
      countUp();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t.dataset.makingTab));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        pick(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].dataset.makingTab, true);
      });
    });
    $$('[data-making-open]').forEach(b => b.addEventListener('click', () => {
      if (lenis) lenis.stop();
      doc.classList.add('is-making-open');
      making.showModal(); making.scrollTop = 0;
      pick((tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]).dataset.makingTab);
    }));
    $$('[data-making-close]', making).forEach(b => b.addEventListener('click', () => making.close()));
    making.addEventListener('click', e => { if (e.target === making) making.close(); });   // a click on the backdrop
    making.addEventListener('close', () => { if (lenis) lenis.start(); doc.classList.remove('is-making-open'); });
  } else {
    $$('[data-making-open]').forEach(b => { b.hidden = true; });
  }

  /* ---------- nav hide/show + progress line ---------- */
  const nav = $('[data-nav]'), prog = $('[data-progress]');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 80);
    nav.classList.toggle('is-hidden', y > 400 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;
    if (prog) prog.style.transform = `scaleX(${y / Math.max(1, doc.scrollHeight - innerHeight)})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- ticker reacts to scroll speed ---------- */
  const mq = $('[data-marquee]');
  if (mq && mq.getAnimations) {
    let vel = 0, prevY = scrollY, mRaf = 0; const mqVis = seen(mq);
    const mLoop = () => {
      mRaf = 0;
      if (motionPaused) return;
      if (!mqVis.on) { prevY = scrollY; mRaf = requestAnimationFrame(mLoop); return; }
      const y = scrollY; const d = y - prevY; prevY = y;
      vel += (d - vel) * 0.1;
      const anim = mq.getAnimations()[0];
      if (anim) anim.playbackRate = (vel < -0.5 ? -1 : 1) * (1 + Math.min(6, Math.abs(vel) / 6));
      mRaf = requestAnimationFrame(mLoop);
    };
    const syncMarquee = () => {
      if (motionPaused) {
        cancelAnimationFrame(mRaf); mRaf = 0;
        vel = 0;
      } else if (!mRaf) {
        prevY = scrollY;
        mRaf = requestAnimationFrame(mLoop);
      }
    };
    syncMarquee();
    onMotionChange(syncMarquee);
  }

  /* ---------- ticker counts down like a real stop display ----------
     Every few seconds (about one or two trams scrolling past) one departure loses a minute.
     All copies of that departure in the looping track change together, so the loop stays seamless.
     At 0 it shows "now", then the next tram on that line takes its place. */
  if (mq) {
    const routes = new Map();
    $$('span', mq).forEach(s => {
      const em = s.querySelector('em'); const b = s.querySelector('.t-line');
      if (!em || !b) return;
      const key = b.dataset.line + '|' + s.textContent.replace(em.textContent, '').trim();
      const m = parseInt(em.textContent, 10);
      if (!routes.has(key)) routes.set(key, { min: m, els: [] });
      routes.get(key).els.push(em);
    });
    const list = [...routes.values()];
    const show = (r, txt) => r.els.forEach(em => {
      em.textContent = txt;
      if (motionPaused) return;
      em.classList.remove('is-tick'); void em.offsetWidth; em.classList.add('is-tick');
    });
    const mqVis = seen(mq);
    let last = null, tickerTimer = null;
    const schedule = delay => {
      if (motionPaused) return;
      tickerTimer = setTimeout(step, delay);
    };
    const step = () => {
      tickerTimer = null;
      if (motionPaused) return;
      if (mqVis.on && !document.hidden && list.length) {
        // prefer a different departure than last time, and one that isn't already at "now"
        const pool = list.filter(r => r !== last && r.min > 0);
        const nowR = list.find(r => r.min === 0);
        let r;
        if (nowR) { // the tram showing "now" has left: the next one on that line appears
          r = nowR; r.min = 7 + Math.floor(Math.random() * 3); // 7 to 9, one digit keeps the width steady
        } else {
          r = pool[Math.floor(Math.random() * pool.length)] || list[0];
          r.min -= 1;
        }
        show(r, r.min === 0 ? L.now : r.min + ' min');
        last = r;
      }
      schedule(6000 + Math.random() * 5000);
    };
    const syncTicker = () => {
      if (motionPaused) { clearTimeout(tickerTimer); tickerTimer = null; }
      else if (!tickerTimer) schedule(5000);
    };
    syncTicker();
    onMotionChange(syncTicker);
  }

  /* ---------- 04 how it works: line map, live call counts, small reveals ---------- */
  const how = $('[data-how]');
  if (how) {
    // each step plays its small animation once, when it comes into view
    const steps = $$('[data-how-step]', how);
    if (reduce || !('IntersectionObserver' in window)) steps.forEach(s => s.classList.add('is-on'));
    else {
      const stepIO = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-on'); stepIO.unobserve(e.target); }
      }), { threshold: 0.3 });
      steps.forEach(s => stepIO.observe(s));
    }

    // everything below the heading stays folded until the visitor opens it
    const htoggle = $('[data-how-toggle]', how), hparts = $('#how-body');
    if (htoggle && hparts) htoggle.addEventListener('click', () => {
      const open = htoggle.getAttribute('aria-expanded') !== 'true';
      htoggle.setAttribute('aria-expanded', String(open));
      hparts.hidden = !open;
      const lab = $('[data-how-label]', htoggle); if (lab) lab.textContent = open ? L.hide : L.show;
      if (open) how.dispatchEvent(new Event('how:open'));
      if (hasGsap) ScrollTrigger.refresh(); // the pinned run further down must start from the new height
      if (lenis) lenis.resize();
    });

    // the cards scroll sideways: arrows, dots, a 01 / 05 counter and the arrow keys
    const htrack = $('[data-how-track]', how);
    if (htrack) {
      const hdots = $$('.how__dots i', how), hprev = $('[data-how-prev]', how), hnext = $('[data-how-next]', how), hn = $('[data-how-n]', how);
      const pad = () => parseFloat(getComputedStyle(htrack).scrollPaddingLeft || 0);
      const current = () => { let k = 0, best = Infinity; steps.forEach((c, i) => { const d = Math.abs(c.offsetLeft - htrack.offsetLeft - htrack.scrollLeft - pad()); if (d < best) { best = d; k = i; } }); return k; };
      const go = k => { const c = steps[Math.max(0, Math.min(steps.length - 1, k))]; htrack.scrollTo({ left: c.offsetLeft - htrack.offsetLeft - pad(), behavior: reduce ? 'auto' : 'smooth' }); };
      const sync = () => {
        const k = current();
        hdots.forEach((d, i) => d.classList.toggle('is-on', i === k));
        if (hn) hn.textContent = String(k + 1).padStart(2, '0');
        if (hprev) hprev.disabled = k === 0;
        if (hnext) hnext.disabled = k === steps.length - 1;
      };
      hprev && hprev.addEventListener('click', () => go(current() - 1));
      hnext && hnext.addEventListener('click', () => go(current() + 1));
      htrack.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
      htrack.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); } });
      sync();
      how.addEventListener('how:open', () => requestAnimationFrame(sync));
    }

    // the map: hover or tap a line to follow it, the rest fades
    const map = $('[data-how-map]', how);
    if (map) {
      const btns = $$('[data-ln-btn]', map), parts = $$('svg [data-ln]', map);
      let fixed = null;
      const focus = ln => parts.forEach(p => p.classList.toggle('is-dim', Boolean(ln) && p.dataset.ln !== ln));
      btns.forEach(b => {
        const ln = b.dataset.lnBtn;
        b.addEventListener('click', () => {
          fixed = fixed === ln ? null : ln;
          btns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lnBtn === fixed)));
          focus(fixed);
        });
        b.addEventListener('mouseenter', () => focus(ln));
        b.addEventListener('mouseleave', () => focus(fixed));
      });
    }

    // the live board: real call counts from the production API (public, counts only)
    const board = $('[data-how-stats]', how);
    if (board) {
      const note = $('[data-stats-note]', how);
      const countTo = (el, n) => {
        if (reduce) { el.textContent = n.toLocaleString(L.num); return; }
        const t0 = performance.now(), dur = 900;
        const stepN = now => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(n * e).toLocaleString(L.num);
          if (k < 1) requestAnimationFrame(stepN);
        };
        requestAnimationFrame(stepN);
      };
      const show = d => {
        const counts = {};
        d.services.forEach(s => { counts[s.name] = Math.max(0, Number(s.count) || 0); });
        counts.total = Math.max(0, Number(d.total) || 0);
        $$('[data-stat]', board).forEach(el => countTo(el, counts[el.dataset.stat] || 0));
        const days = Array.isArray(d.daily) ? d.daily.map(n => Math.max(0, Number(n) || 0)) : [];
        const max = Math.max(1, ...days), spark = $('[data-spark]', board);
        if (spark) spark.innerHTML = days.map(n => `<i class="${n ? '' : 'is-zero'}" style="height:${Math.max(6, Math.round(n / max * 100))}%"></i>`).join('');
        board.dataset.state = 'live';
      };
      const fail = () => {
        board.dataset.state = 'error';
        if (note) note.innerHTML = L.statsDown;
      };
      const load = () => {
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = ctrl && setTimeout(() => ctrl.abort(), 8000);
        fetch('https://app.nexttram.morgado.tech/api/stats', ctrl ? { signal: ctrl.signal } : undefined)
          .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
          .then(d => { if (!d || !Array.isArray(d.services)) throw new Error('Unexpected reply'); show(d); })
          .catch(fail)
          .finally(() => clearTimeout(timer));
      };
      if ('IntersectionObserver' in window) {
        const boardIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { boardIO.disconnect(); load(); } }, { rootMargin: '600px 0px' });
        boardIO.observe(board.closest("[data-how-track]") || board);
      } else load();
    }

    // the terminal types its question, then Claude answers
    const term = $('[data-how-term]', how);
    const typed = term && $('[data-term-type]', term);
    if (typed && !reduce && 'IntersectionObserver' in window) {
      const full = typed.textContent;
      typed.textContent = '';
      term.classList.add('is-waiting');
      const termIO = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        termIO.disconnect();
        let i = 0;
        const type = () => {
          typed.textContent = full.slice(0, ++i);
          if (i < full.length) setTimeout(type, 30 + Math.random() * 45);
          else setTimeout(() => term.classList.remove('is-waiting'), 500);
        };
        setTimeout(type, 400);
      }, { threshold: 0.6 });
      termIO.observe(term);
    }
  }

  /* ---------- integrations: cards scrolled sideways, with arrows and dots ---------- */
  const itrack = $('[data-integr]');
  if (itrack) {
    const icards = $$('.icard', itrack), idots = $$('.integr__dots i'), prev = $('[data-integr-prev]'), next = $('[data-integr-next]');
    const current = () => { let k = 0, best = Infinity; icards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - itrack.offsetLeft - itrack.scrollLeft - parseFloat(getComputedStyle(itrack).scrollPaddingLeft || 0)); if (d < best) { best = d; k = i; } }); return k; };
    const go = k => { const c = icards[Math.max(0, Math.min(icards.length - 1, k))]; itrack.scrollTo({ left: c.offsetLeft - itrack.offsetLeft - parseFloat(getComputedStyle(itrack).scrollPaddingLeft || 0), behavior: reduce ? 'auto' : 'smooth' }); };
    const sync = () => { const k = current(); idots.forEach((d, i) => d.classList.toggle('is-on', i === k)); if (prev) prev.disabled = k === 0; if (next) next.disabled = k === icards.length - 1; };
    prev && prev.addEventListener('click', () => go(current() - 1));
    next && next.addEventListener('click', () => go(current() + 1));
    itrack.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    itrack.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); } });
    sync();
  }

  /* ---------- (01) the message changes while the section is on screen ---------- */
  const says = $$('.says__item');
  if (says.length > 1) {
    const saysVis = seen($('[data-says]'));
    let si = 0, saysTimer = null;
    const syncSays = () => {
      if (motionPaused) { clearInterval(saysTimer); saysTimer = null; }
      else if (!saysTimer) {
        saysTimer = setInterval(() => {
          if (!saysVis.on || motionPaused) return;
          says[si].classList.remove('is-on'); si = (si + 1) % says.length; says[si].classList.add('is-on');
        }, 4500);
      }
    };
    syncSays();
    onMotionChange(syncSays);
  }

  /* ---------- app demo: two stops checked in parallel ---------- */
  const app = {
    stop: $('[data-app-stop]'), line: $('[data-app-line]'), dest: $('[data-app-dest]'), min: $('[data-app-min]'),
    sec: $('[data-app-sec]'), ghost: $('[data-app-ghost]'), leave: $('[data-app-leave]'), walk: $('[data-app-walk]')
  };
  if (app.min) {
    const STOPS = [
      { name: 'Edlichstraße', short: 'ES', walk: 2, line: '7', dest: 'Böhlitz-E.', next: 600, every: 600 },
      { name: 'Torgauer Platz', short: 'TP', walk: 4, line: '3', dest: 'Knautkleeberg', next: 389, every: 600 }
    ];
    const W = { ghost: $('[data-w-ghost]'), stop: $('[data-w-stop]'), line: $('[data-w-line]'), dest: $('[data-w-dest]'), time: $('[data-w-time]'), leave: $('[data-w-leave]') };
    const cards = $$('[data-stopcard]');
    let last = performance.now(), appTimer = null;
    const step = (advance = true) => {
      const now = performance.now(); const dt = advance && !motionPaused ? (now - last) / 1000 : 0; last = now;
      STOPS.forEach(s => { s.next -= dt; while (s.next < s.walk * 60) s.next += s.every; });
      const best = STOPS.reduce((a, b) => (b.next < a.next ? b : a));
      STOPS.forEach((s, i) => {
        const el = $(`[data-sc-min="${i}"]`); if (el) el.textContent = L.min(Math.floor(s.next / 60));
        if (cards[i]) cards[i].classList.toggle('is-best', s === best);
      });
      app.stop.textContent = best.name; app.line.textContent = best.line; app.line.dataset.line = best.line; app.dest.textContent = `→ ${best.dest}`;
      app.ghost.textContent = best.short; app.min.textContent = mmss(best.next); // big mm:ss timer, like the watch
      app.sec.textContent = L.min(Math.floor(best.next / 60)); app.walk.textContent = L.walk(best.walk);
      const leave = Math.floor((best.next - best.walk * 60) / 60);
      app.leave.textContent = leave <= 0 ? L.leaveNow : L.leaveIn(leave);
      // the watch shows the same answer as the phone
      if (W.time) {
        W.stop.textContent = best.name; W.dest.textContent = `→ ${best.dest}`;
        W.line.textContent = W.ghost.textContent = best.line; W.line.dataset.line = W.ghost.dataset.line = best.line;
        W.time.textContent = mmss(best.next); W.leave.textContent = app.leave.textContent;
      }
    };
    const appVis = seen($('.device'));
    step(false);
    const syncApp = () => {
      if (motionPaused) { clearInterval(appTimer); appTimer = null; }
      else if (!appTimer) {
        last = performance.now();
        appTimer = setInterval(() => { if (appVis.on && !motionPaused) step(true); else last = performance.now(); }, 250);
      }
    };
    syncApp();
    onMotionChange(syncApp);
  }

  /* ---------- scroll choreography (GSAP) ---------- */
  if (motion) {
    const mm = gsap.matchMedia();

    // hero hands over: the film shrinks into a card, the title lifts away
    gsap.to('[data-reel]', { clipPath: 'inset(10% 5% 0% 5% round 28px)', ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('[data-hero-title]', { yPercent: -35, scale: 0.85, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });

    // parallax photos
    $$('[data-parallax]').forEach(img => {
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // headlines over images rise
    $$('.photo__copy .h-xl, .film__caption .h-xl, .cta__title, .stops__text .h-xl').forEach(h => {
      gsap.from(h, { yPercent: 25, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%' } });
    });

    mm.add({ wide: '(min-width: 1024px) and (min-height: 600px)', narrow: '(max-width: 1023px), (max-height: 599px)' }, ctx => {
      // films open from a card to full bleed
      const inset = ctx.conditions.wide ? 'inset(9% 16% 9% 16% round 32px)' : 'inset(6% 5% 6% 5% round 22px)';
      $$('[data-film-frame]').forEach(f => {
        gsap.fromTo(f, { clipPath: inset }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 85%', end: 'center center', scrub: true } });
      });

      // 03-05 on wide screens: the page pins and the three panels pass sideways, one after the other
      const hs = $('[data-hs]'), track = $('[data-hs-track]');
      let side = null;
      if (ctx.conditions.wide && hs && track) {
        doc.classList.add('hs-on');
        const dist = () => track.scrollWidth - innerWidth;
        side = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: hs, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, anticipatePin: 1, refreshPriority: 1 /* measured first: the sections below start after its pinned distance */, invalidateOnRefresh: true } });
      }

      // the delay sum collapses into one instruction (sideways inside the pinned run, else as it scrolls up)
      const eq = $('[data-eq]');
      if (eq) {
        const st = side ? { trigger: eq, containerAnimation: side, start: 'left 80%', end: 'left 35%', scrub: true }
                        : { trigger: eq, start: 'top 85%', end: 'top 45%', scrub: true };
        gsap.timeline({ scrollTrigger: st })
          .fromTo(eq.querySelector('.eq__old'), { '--strike': 0 }, { '--strike': 1, ease: 'none', duration: 0.4 })
          .to(eq.querySelectorAll('.eq__old span'), { opacity: 0.25, y: -10, stagger: 0.05, duration: 0.3 })
          .from(eq.querySelector('.eq__new b'), { opacity: 0, scale: 0.85, transformOrigin: 'left center', duration: 0.4 }, '-=0.2');
      }
      return () => doc.classList.remove('hs-on');
    });


    // "No" lines slide up
    // footer word rises
    gsap.from('.foot__word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    addEventListener('load', () => ScrollTrigger.refresh());

    // when the page changes height without a window resize ("Show me how" opening, late images),
    // re-measure every trigger: otherwise the pinned sideways run below keeps its old start and the page jumps
    if ('ResizeObserver' in window) {
      let lastH = document.body.offsetHeight, rt = 0;
      new ResizeObserver(() => {
        const h = document.body.offsetHeight;
        if (Math.abs(h - lastH) < 2) return;
        lastH = h; clearTimeout(rt);
        rt = setTimeout(() => { if (lenis) lenis.resize(); ScrollTrigger.refresh(); lastH = document.body.offsetHeight; }, 120);
      }).observe(document.body);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---------- magnetic buttons (fine pointers only) ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }
})();
