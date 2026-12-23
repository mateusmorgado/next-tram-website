# Next Tram website

Showcase site for [Next Tram](https://github.com/mateusmorgado/next-tram). Plain HTML, CSS and JS, no build step. GSAP, ScrollTrigger and Lenis load from public CDNs; without them the page still reads fully (effects fall back to IntersectionObserver).

```bash
npx serve .        # or: python3 -m http.server
```

## Files

| File | What it is |
|---|---|
| `index.html` | All sections |
| `styles.css` | Design tokens at the top (one dark look, tram-yellow accent) |
| `main.js` | Hero film reel, scroll choreography, live app + watch demo |
| `assets/app-demos/` | The app's own "How it works" animations (the load race in (04), the 3D walk map in (03)), prebuilt from the app repo |
| `assets/video/` | `ask`, `leave`, `run` films at 720p and 1080p, plus posters |
| `assets/video/map/` | Screen recordings of the app's live map, WebM and MP4 at 720 px, plus posters |
| `assets/img/photo/` | Tram photos at 1200 and 2400 px, WebP and JPG |

## German (de.html)

`de.html` is the German page, generated from `index.html` with the translations in `tools/i18n/de.mjs`:

```bash
node tools/i18n/build.mjs
```

Run it after every change to `index.html` and commit `de.html` with it. If an English fragment in `de.mjs` no longer appears in `index.html`, the script stops and lists it, so the German page never goes stale silently. Strings set by JavaScript are in the `L` table at the top of `main.js`, and the app animations follow `<html lang>` (see `tools/app-demos/i18n-stub.ts`).

The EN/DE switch sits in the nav. Browsers whose first language is German are sent from `/` to `de.html` until the visitor picks a language with the switch (saved as `nt:lang` in localStorage).

## Intro

A 1.4 s intro plays once per visit: an LVB tram and a BVG tram cross through "nextTram." from opposite ends, the full stop turns green, and the word drops into its place in the hero. Any click, key, scroll or touch skips it, and it never plays with reduced motion or without JS. Add `?intro` to the URL to see it again (`/?intro`).

## App animations

`assets/app-demos/` is built from the app's source (`src/app/screens/intro` in [next-tram](https://github.com/mateusmorgado/next-tram)) so the site shows exactly what the app shows. The built files are committed; to refresh them after the app changes:

```bash
git clone https://github.com/mateusmorgado/next-tram ../next-tram && (cd ../next-tram && npm ci)
node tools/app-demos/build.mjs ../next-tram
```

The 3D map (three.js, about 500 KB) loads only when "Your pace" scrolls into view.

## Films

The hero cuts between the three films (`ask` → `leave` → `run`), and `leave` and `run` return later as full-bleed sections. `leave` and `run` have the app's dark UI composited onto the phone and watch screens.

To replace a film, encode it with no audio and `faststart`, for example:

```bash
ffmpeg -i input.mp4 -an -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart assets/video/runmode-1080.mp4
ffmpeg -i input.mp4 -an -vf scale=1280:-2 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart assets/video/runmode-720.mp4
```

Screens narrower than 1200 px get the 720p files.

## Deploying

Any static host works. For GitHub Pages: Settings → Pages → deploy from the branch, root folder.
