# Motion Kit

One script and one stylesheet of motion and editing helpers for HyperFrames compositions. No build step and no dependency besides GSAP. [`videos/motion-kit-showcase`](../videos/motion-kit-showcase) uses most of the helpers below.

```html
<link rel="stylesheet" href="kit/motion-kit.css" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="kit/motion-kit.js"></script>
<script>
  const tl = gsap.timeline({ paused: true });
  const mk = MK.create(tl, { root: "#root" }); // reads width, height and duration from the root's data-* attributes
  mk.text.slam("#title", 0.3);
  mk.transition.iris("#s1", "#s2", 4.0);
  window.__timelines["main"] = tl;
</script>
```

Each video keeps its own copy in `videos/<name>/kit/` so a project renders on its own. Edit the files here, then run `npm run kit:sync` from the repo root.

## Conventions

- Every helper takes an absolute time `t` in seconds and places tweens on the one paused timeline. Text and camera helpers return the time the effect ends.
- Targets are a CSS selector, an element, or a list of elements.
- Randomness is seeded (`seed` option). Nothing reads the clock.
- Entrances hide the element from frame 0. Exits leave it where the entrance put it.
- A transition animates two scenes that are both on screen. Give the outgoing scene a `data-duration` that lasts until the transition ends, and start the incoming scene when the transition starts. The incoming scene must come later in the markup so that it paints on top.

## Text: `mk.text`

| Call | Effect |
|---|---|
| `slam(target, t, { by, y, rot, stagger, dur })` | Characters drop in with an alternating tilt. |
| `rise(target, t, { by, stagger, dur })` | Words, characters or `<br>` lines rise out of a mask. `by`: `"words"` (default), `"chars"`, `"lines"`. |
| `fadeUp(target, t, { y, stagger, dur })` | Fade, lift and de-blur. |
| `typewriter(target, t, { cps, caret })` | Types at `cps` characters per second. `caret: true` adds a caret and lets the line grow as it types. |
| `countUp(target, t, { from, to, dur, decimals, prefix, suffix, sep })` | Animated number with thousands separators. |
| `scramble(target, t, { dur, seed, chars })` | Resolves left to right out of random glyphs. Use a monospace face to avoid width jitter. |
| `highlight(target, t, { color, size, dur })` | Marker sweep behind inline text. |
| `out(target, t, { y, stagger, dur })` | Fade, lift and blur away. |

`mk.split(target, { by, mask })` returns the character, word or line spans if you want to animate them yourself.

## Camera and depth

| Call | Effect |
|---|---|
| `mk.camera(stage, { w, h, vw, vh })` | Virtual camera over a `w × h` stage shown in a `vw × vh` viewport. Returns `to(t, { x, y, zoom, dur })`, `focus(t, element, { pad, maxZoom, dur })` and `reset(t)`. |
| `mk.shake(target, t, { amp, dur, freq, seed })` | Decaying shake. Put it on a wrapper with no other x/y tween. |
| `mk.kenBurns(target, t, dur, { from, to })` | Slow linear scale and drift for stills. |
| `mk.parallax([[target, depth], ...], t, { x, y, dur })` | Moves each layer by the offset times its depth. |
| `mk.tiltIn(target, t, { rotX, rotY, y, scale })` | 3D entrance for a device frame or card. |

## Transitions: `mk.transition.<name>(from, to, t, opts)`

`cut`, `fade`, `blur`, `push`, `slide`, `wipe`, `iris`, `zoom`, `whip`, `flash`, `curtain`, `slices`, `glitch`.

`push`, `slide`, `wipe`, `whip` and `curtain` take `dir` (`"left"`, `"right"`, `"up"`, `"down"`). `iris` takes `x` and `y` in percent. `flash`, `curtain` and `slices` take `color`. `glitch` takes `seed`. All take `dur`.

## Pointer and focus

| Call | Effect |
|---|---|
| `mk.cursor(parent, { x, y })` | Pointer in `parent` pixels. `.move(t, x, y)` or `.move(t, "#element")`, `.click(t)`, `.show(t)`, `.hide(t)`. Calls chain. |
| `mk.spotlight(parent)` | `.on(t, element or { x, y, w, h })` dims everything else and outlines the box; a second `.on` glides to a new box; `.off(t)`. |
| `mk.callout(parent, t, { x, y, dx, dy, text, hold })` | Dot, leader line and label. |
| `mk.draw(path, t, dur)` | Draws an SVG stroke. |
| `mk.follow(element, path, t, dur, { rotate })` | Moves an element along an SVG path. |

## Editing overlays

| Call | Effect |
|---|---|
| `mk.captions(cues, { mode, bottom, size })` | `cues`: `[{ t, d, text, words? }]`. Modes: `"line"`, `"words"` (pop one by one), `"karaoke"` (highlight the spoken word). Pass `words: [{ t, text }]` for real word timings, otherwise they are spread evenly. |
| `mk.lowerThird(t, { title, sub, x, bottom, hold })` | Name strap with an accent rule. |
| `mk.letterbox(t, { ratio })` | Cinema bars. Returns `{ off(t) }`. |
| `mk.progress({ color, height })` | Bar along the bottom edge for the whole film. |
| `mk.vignette({ strength })`, `mk.grain({ opacity, fps, seed })` | Finishing layers. |

Device frames are plain markup: `.mk-browser` (with `.mk-chrome`) and `.mk-phone`, each wrapping a `.mk-viewport`. Put a `.mk-stage` inside the viewport to move a camera over it.

## Time

| Call | Effect |
|---|---|
| `mk.remap(child, t, dur, { ease, from, to })` | Plays a separate paused timeline inside a window of the main one, through any ease. Build `child` with `gsap.timeline({ paused: true })` and do not add it to the root timeline. |
| `MK.ramp([[share, speed], ...])` | Ease for a speed ramp: `MK.ramp([[0.25, 1], [0.5, 0.15], [0.25, 1]])` is normal speed, slow motion for half the window, then normal speed. |
| `MK.curve([[x, y], ...])` | Piecewise-linear ease. A flat segment is a freeze frame; a falling one plays backwards. |
| `MK.grid(bpm, offset)` | `.beat(n)`, `.bar(n)` and `.snap(t)` to place cuts on the music. |
| `mk.drive(t, dur, fn, ease)` | Calls `fn(progress)` across a window, for anything GSAP cannot tween directly. |
| `MK.rng(seed)` | Seeded random number generator. |

## Sound: `kit/audio/make_sfx.py`

```bash
python kit/audio/make_sfx.py videos/my-video --bpm 120 --seconds 25
```

Writes `sfx/whoosh.mp3`, `impact`, `click`, `pop`, `glitch`, `typing`, `riser` and a 120 bpm music bed at `assets/soundtrack.mp3`. Everything is synthesised with numpy, so there is nothing to license. Needs numpy and FFmpeg. Place the sounds with `<audio data-start="…">` clips and line the cuts up with `MK.grid(120)`.

## Theming

Set `--mk-ink`, `--mk-dim`, `--mk-accent`, `--mk-panel` and `--mk-font` on `:root`.

## Limits

- The kit's overlays (captions, lower thirds, bars) carry `data-layout-ignore`, so `hyperframes check` does not test their size, contrast or reading time. Check them by eye with `hyperframes snapshot`.
- `split` by lines only breaks at `<br>`. It does not measure wrapped lines, because that would depend on font loading.
- `hyperframes check` warns that scenes with nested elements should be sub-compositions. That is true of every single-file video in this repo and does not affect the render.
