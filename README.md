# Product-to-Video

Product and portfolio promo videos written as code: HTML, CSS and GSAP timelines, rendered to MP4 with [HyperFrames](https://hyperframes.heygen.com) and made with Claude Code.

Each video is a self-contained HyperFrames project. The usual workflow is to capture the product's website (screenshots, design tokens, fonts and copy), write a storyboard, build the composition as one seekable timeline, then render it deterministically to 1080p MP4. Soundtracks are either picked from an SFX library or generated in code.

---

## Videos

| | Project | What it is | Length |
|---|---|---|---|
| <a href="videos/dissonance-demo/renders/dissonance-demo.mp4"><img src="docs/previews/dissonance-demo.jpg" width="320"></a> | [**Dissonance**](videos/dissonance-demo) | Hackathon pitch demo for a platform that maps where Europe's representation gaps are: housing, energy, immigration, polarisation and corporate alignment. Uses a procedural soundtrack whose dissonant intro resolves when the logo appears. | 28 s |
| <a href="videos/hi-protein-promo/renders/hi-protein-final.mp4"><img src="docs/previews/hi-protein-promo.jpg" width="320"></a> | [**Hi! Protein**](videos/hi-protein-promo) | Product walkthrough of a French plant-protein field-mapping tool: click a real RPG parcel, read its soil, then see the crop rotation with a pulse in year 2. Includes a logo reveal, map zooms and animated data. | 25 s |
| <a href="videos/prakhar-promo/renders/prakhar-promo.mp4"><img src="docs/previews/prakhar-promo.jpg" width="320"></a> | [**Prakhar Tiwari: portfolio**](videos/prakhar-promo) | Personal-site story covering education, awards, an animated route across 14 stops in Europe on a real map, and work highlights. Built from the site's own design tokens. | 30 s |
| <a href="videos/motion-kit-showcase/renders/motion-kit-showcase.mp4"><img src="docs/previews/motion-kit-showcase.jpg" width="320"></a> | [**Motion Kit showcase**](videos/motion-kit-showcase) | Tour of the shared [Motion Kit](kit/README.md): text effects, a virtual camera with pointer, spotlight and callout, a reel of transitions cut on the beat, karaoke captions and a speed ramp. Sound effects and music are generated in code. | 25 s |
| <img src="docs/previews/design-canvas-demo.jpg" width="320"> | [**Design canvas demo**](videos/design-canvas-demo) | Starter composition: a logo assembles, then a collaborative design canvas with live multiplayer cursors, then the logo outro. Shows how sub-compositions are split into separate scene files. | 20 s |

Click a thumbnail to open the rendered MP4.

---

## Featured: Hi! Protein product walkthrough

<p align="center">
  <a href="videos/hi-protein-promo/renders/hi-protein-final.mp4">
    <img src="docs/previews/hi-protein-promo.gif" alt="Hi! Protein: 25-second product walkthrough" width="840">
  </a>
  <br>
  <sub>Silent preview. <a href="videos/hi-protein-promo/renders/hi-protein-final.mp4"><b>▶ Watch the full 1080p MP4 with sound</b></a> (25 s)</sub>
</p>

The video follows one farmer's question, "should I put a pulse into my rotation?", from the hook to the answer.

| Time | Beat | On screen |
|---|---|---|
| 0.0–4.6 s | **Hook** | An idle-hectare counter ticks up over field tiles, then the headline *"Which pulse beats your rotation?"* slams in word by word. |
| 4.1–21 s | **The app** | A camera flies through the real Hi-Protein interface in steps: **01** pick a field on the map, **02** set the soil, area and current 3-year rotation, then see the median gain (**+234 €/ha**), the chance of gaining (**76%**), the bad year (1 in 7), and the stress-test verdict (**+203 → +268 €/ha**). It ends on the optical-sorter haulage and the harvest people in France will eat. |
| 20.3–25 s | **Logo** | The Hi! Protein logo reveals with the line *"French plant protein, measured."* and a *Check your parcel →* call to action. |

### Prompt used to make it

Paste this into Claude Code, with the [HyperFrames skills](https://github.com/heygen-com/hyperframes) installed, to make a video like this one. Swap in your own product URL and story.

```text
/hyperframes Make a 25-second, 1920×1080 product walkthrough video for Hi-Protein,
a French plant-protein decision tool: <product URL>.

Goal: show a farmer or advisor, in one continuous story, how the app answers
"Which pulse beats my current rotation, and how much do I risk?"

1. Capture the live site first: screenshots of each workflow step, the logo,
   design tokens (colours, fonts, radii), and the real copy. Use the site's own
   visuals and numbers. No stock imagery, no invented UI.

2. Storyboard, three scenes:
   - Hook (0–4.5 s): field-parcel tiles, a big counter for idle French farmland
     in hectares, then a kinetic headline "Which pulse beats your rotation?",
     one word per beat, with "pulse" in the brand green and an underline swipe.
   - The app (4–21 s): rebuild the app UI in HTML (not flat screenshots) on a
     tilted 3D canvas. Move a camera between cards, with numbered step captions on
     the left: 01 pick a field on the map (real RPG parcel, map zoom),
     02 set soil, area and 3-year rotation (dropdowns open, cursor clicks),
     then results: median gain counting up to +234 €/ha, chance of gaining 76%,
     the bad year (1 in 7), stress-test verdict "holds: +203 → +268 €/ha",
     optical-sorter haulage, and how many people the harvest feeds.
   - Logo (20–25 s): logo reveal assembled from its parts, the tagline
     "French plant protein, measured.", and a "Check your parcel →" CTA.

3. Motion: one paused, seekable GSAP timeline (deterministic, with no timers or
   unseeded randomness). Use an animated cursor with clicks, number count-ups,
   spring-pressed buttons, and a soft vignette with film grain. Hits land on the
   music's beats.

4. Audio: an original upbeat, warm electronic bed, generated in code (no
   licensed tracks), with a melodic lead and transition risers. Sync the
   accents to the scene cuts and master to about −14 LUFS without clipping.

5. Check: lint and validate, snapshot frames at every key beat, then render a
   high-quality MP4 to renders/.
```

---

## Motion Kit

`kit/` holds one script and one stylesheet of helpers that every new video can share, so a composition no longer has to rewrite its own camera, click, count-up or caption code:

```js
const mk = MK.create(tl, { root: "#root" });
mk.text.slam("#title", 0.3);                      // text: slam, rise, typewriter, countUp, scramble, highlight
const cam = mk.camera("#stage", { vw: 1400, vh: 787 });
cam.focus(11, "#card");                           // camera: to, focus, reset, shake, kenBurns, parallax
mk.cursor("#stage").move(10, "#card").click(10.9);
mk.transition.iris("#s1", "#s2", 4.0);            // 13 transitions
mk.captions(cues, { mode: "karaoke" });           // captions, lower thirds, letterbox, grain, progress bar
mk.remap(child, 21.5, 3, { ease: MK.ramp([[0.25, 1], [0.5, 0.15], [0.25, 1]]) }); // speed ramps
```

The full reference is in [kit/README.md](kit/README.md). `kit/audio/make_sfx.py` synthesises a set of sound effects and a music bed, so a new video has sound without any licensed audio.

Start a new video with the kit already wired in:

```bash
npm run new -- my-video      # creates videos/my-video from templates/starter
npm run kit:sync             # after editing kit/, refresh the copy inside each video
npm run check:all            # hyperframes check in every project
```

The four original videos are unchanged and do not use the kit.

---

## Repository layout

```
.
├── kit/                      # Motion Kit: motion-kit.js, motion-kit.css, audio/make_sfx.py
├── templates/starter/        # Skeleton used by `npm run new`
├── scripts/                  # new-video, sync-kit, run-in-all-projects
├── videos/
│   ├── motion-kit-showcase/  # Tour of the kit (kit/ is a synced copy; sfx/ and soundtrack are generated)
│   ├── dissonance-demo/      # Hackathon demo + procedural soundtrack (audio/make_music.py)
│   ├── hi-protein-promo/     # Product walkthrough (source/ holds the original logo artwork)
│   ├── prakhar-promo/        # Portfolio video (src/ template + build step that inlines the map)
│   └── design-canvas-demo/   # Multi-scene starter (compositions/*.html)
├── docs/previews/            # README thumbnails
└── skills-lock.json          # Pinned HyperFrames agent skills used to author the videos
```

Every project under `videos/` follows the same structure:

| Path | Purpose |
|---|---|
| `index.html` | The composition: markup, styles and one paused GSAP timeline registered on `window.__timelines` |
| `assets/` | Images, logos, maps and soundtrack used by the composition |
| `renders/` | Final MP4 output |
| `hyperframes.json`, `meta.json` | HyperFrames project config |
| `package.json` | `dev` / `check` / `render` scripts pinned to a HyperFrames CLI version |
| `CLAUDE.md` / `AGENTS.md` | Instructions for coding agents working on the project |

Some projects also have planning documents. For example, `prakhar-promo/` includes `DESIGN.md` (palette and type), `SCRIPT.md` (on-screen copy) and `STORYBOARD.md` (beat-by-beat timing).

---

## Getting started

**Requirements:** Node.js 18+, FFmpeg on your `PATH`, and Chrome/Chromium (HyperFrames renders with a headless browser). You need Python 3 with `numpy` and `scipy` only to regenerate the Dissonance soundtrack.

```bash
git clone https://github.com/Prakhar-Tiwari-1/Product-to-Video.git
cd Product-to-Video/videos/hi-protein-promo

npm run dev      # live preview in the browser with a scrubbable timeline
npm run check    # lint + validate the composition
npm run render   # render to MP4 in renders/
```

The scripts call the HyperFrames CLI through `npx`, so you don't need to run `npm install` first.

### Project-specific steps

- **prakhar-promo**: `index.html` is generated. Edit `src/index.template.html`, then run `npm run build`. This inlines the Europe map (`assets/europe.json`) and the pin sound effects.
- **dissonance-demo**: regenerate the soundtrack with `python audio/make_music.py`, then master it to `assets/soundtrack.mp3`.

---

## How these were made

The videos were authored with Claude Code and the [HyperFrames agent skills](https://github.com/heygen-com/hyperframes). The skill versions are pinned in `skills-lock.json`. The rules that keep renders reproducible:

- **Deterministic timelines.** Everything runs on one paused GSAP timeline that the renderer seeks frame by frame. There are no `setTimeout` calls, no un-seeded randomness and no wall-clock time.
- **Real product visuals.** Colours, fonts and copy come from captures of the live sites, not stock templates.
- **Audio-synced motion.** Sound-effect and music hits are placed with `data-start` attributes and line up with the visual beats. Generated mixes are loudness-normalised to about −14 LUFS.

Regenerable working files are gitignored to keep the repo small: website captures, snapshot frames, scratch renders, raw camera originals and WAV stems.
