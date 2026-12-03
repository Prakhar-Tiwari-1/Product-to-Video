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
| <img src="docs/previews/design-canvas-demo.jpg" width="320"> | [**Design canvas demo**](videos/design-canvas-demo) | Starter composition: a logo assembles, then a collaborative design canvas with live multiplayer cursors, then the logo outro. Shows how sub-compositions are split into separate scene files. | 20 s |

Click a thumbnail to open the rendered MP4.

---

## Repository layout

```
.
├── videos/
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
