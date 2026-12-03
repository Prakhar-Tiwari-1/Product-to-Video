# STORYBOARD — "An international path" (30s, 1920×1080, 30fps)

**Message:** Prakhar went from wanting to *understand* intelligence to *putting it to work* — across 7 countries and 14 stops — and he's ready to build applied AI with you.
**Arc:** Journey/Reveal. Mind → classroom-and-beyond → THE MAP (hero) → work → invitation.
**Audience:** Recruiters / hiring managers and collaborators viewing on LinkedIn or the site (he's seeking a CDI or 6–8 month AI internship).
**Brand voice:** Calm, editorial, confident, precise. Gold on black.
**Why now:** Open to CDI / 6–8 month internship in AI, agentic AI, data science (Paris).
**Single-sentence test:** Not a generic CV reel — the spine is his *real map*: the site's own Europe geometry, route and logos, animated.

**Pacing: Arc** — 6 beats; opens punchy (<1.5s hook), builds, map is the long hero beat (12s), fast peak on stats, resolved close.
**Audio:** No voiceover (user choice). Bundled SFX only, sparse, volume ≤0.35. No music (local MusicGen unavailable; not signed in to HeyGen).
**Format:** 1920×1080. **Style basis:** DESIGN.md.
**Text effects:** in-house GSAP effects named per element below (char-slam, mask-reveal, count-up, typewriter, line-draw). The `animate-text` catalog was not available to read, so no catalog IDs are claimed.

## Beat timeline
| # | Time | Name | Shot | Hero technique |
|---|---|---|---|---|
| 1 | 0.0–3.5 | Hook: the name | Extreme close-up → pull-back | gold light bloom + char-slam + clip-path photo reveal |
| 2 | 3.5–7.0 | Start with the mind | Close-up | big Lora "2022" count, node-network line-draw, tall photo parallax |
| 3 | 7.0–10.5 | Look beyond the classroom | Medium | count-ups (1st/85, 1st/30), Winner, portrait card slide |
| 4 | 10.5–22.5 | **THE MAP** | Wide → push-ins → wide | real SVG map, staggered country fill, route draw, travelling dot, pin ripples, logo badges, camera follows route |
| 5 | 22.5–26.5 | Put intelligence to work | Close-ups | stat slams (90%, 100,000+), court schematic (tracked players) |
| 6 | 26.5–30.0 | Let's put AI to work | Extreme close-up | typewriter email, gold line draw, hold ≤2s |

Transitions: hard cuts/CSS push for 1→2→3. **Shader transition #1** into the map (3→4), **#2** out of work into close (5→6). Max 2. Shader names to be verified against `registry/blocks` at build (not claimed here).

---

## Beat 1 — HOOK: THE NAME (0.0–3.5s)
**Concept:** A single point of gold light in the dark becomes a name. Stops the scroll in <1.5s.
**Shot:** Extreme close-up on the gold full-stop, pulling back to the full name.
**Camera:** Dolly out 1.25→1.0 over 3.5s, slight y drift.
**Depth:** BG `#0d0f10` + grain 0.08; midground giant "Prakhar. Tiwari" (Inter 600, ~220px, two lines); FG gold light bloom. Right 38%: podium photo `media/Photo_top_right.jpg` revealed by clip-path wipe (gold edge line sweeping), slow ken-burns 1.0→1.08, desaturated 20% + warm grade.
**Sequence:**
- 0.00 gold dot scale 0.1→1 expo.out; bloom halo blur 60px
- 0.15 dot expands/dissolves (scale→10, fade) = flash
- 0.25 "Prakhar" chars slam in (y 90→0, rot ∓8°, stagger 0.035, back.out 1.8); period lands gold with ripple ring
- 0.55 "Tiwari" same, offset left
- 1.0 photo clip-path reveal (inset 0 100% 0 0 → 0, 0.7s, expo.out)
- 1.6 eyebrow typewriter: "MScT ARTIFICIAL INTELLIGENCE · ÉCOLE POLYTECHNIQUE" (steps)
- 2.2 tagline mask-reveal: "AI applications & technology management."
- 3.1 everything drifts left 40px, fade 0.4s to cut
**Text effects:** name = char-slam; eyebrow = typewriter; tagline = mask-reveal.
**SFX:** `sfx/impact-bass-1.mp3` @0.15s vol 0.35 (flash).

## Beat 2 — START WITH THE MIND (3.5–7.0s)
**Concept:** The origin: Tilburg, Cognitive Science + AI. Intelligence as a question.
**Shot:** Close-up. **Camera:** push 1.0→1.06, parallax between numeral and photo.
**Depth:** BG: faint gold node-network (18 nodes, 1px lines) drawing itself, drifting. MG: giant Lora gold "2022" (300px, 0.9 opacity) counting 2018→2022 fast. FG: tall photo card `media/image_left.jpg` (poster presentation, crop 4:5, right side, slides up 120px with 3° tilt settling to 0).
**Sequence:** 3.5 numeral count-up (0.7s) · 3.9 headline "Start with the mind." mask-reveal · 4.4 sub "Cognitive Science & AI · Tilburg University" fade-up · 4.8 node lines draw (stroke-dashoffset) · 5.4 pull-quote typewriter: "How do people learn — and what can AI learn from them?" (paraphrase of site's "Why I build" text; rendered as his question, not a quote mark) · 6.7 slide-out left.
**Text effects:** numeral = count-up; headline = mask-reveal; sub = fade-up; question = typewriter.
**SFX:** `sfx/ping.mp3` @3.6s vol 0.2.

## Beat 3 — LOOK BEYOND THE CLASSROOM (7.0–10.5s)
**Concept:** Proof beyond grades: competitions, leadership, winning.
**Shot:** Medium, three stat columns + one portrait card. **Camera:** slow lateral pan right 60px.
**Depth:** Left 62%: three rows, gold Lora numerals slam-count: "1st · of 85 teams — Hi! Paris H!ckathon (2025)", "1st · of 30 teams — ENGAGE.EU (2024)", "Winner — NextGenVisits (2024)". Right 30%: portrait card `media/Image_center_right.jpg` (U7+ summit, crop 4:5) floats in from right with parallax, gold hairline border.
**Sequence:** 7.0 headline "Look beyond the classroom." mask-reveal (top) · 7.4 / 7.9 / 8.4 rows slam in (stagger 0.5) with count-up on 85 and 30 · 8.2 portrait card enters (x 140→0, 0.8s) · 9.6 rows dim, card scales 1.04 · 10.3 shader transition #1 starts.
**Text effects:** headline = mask-reveal; numerals = count-up/slam; labels = fade-up.
**SFX:** `sfx/pop.mp3` @7.4/7.9/8.4 vol 0.2; `sfx/whoosh-cinematic.mp3` @10.2 vol 0.3 into the map.

## Beat 4 — THE MAP (10.5–22.5s) ★ HERO
**Concept:** His whole path in one continuous camera move over the real map. Each stop earns its own ripple, logo badge and date.
**Shot:** Wide establishing → push-in follow-cam along the route → pull-back finale.
**Assets:** `assets/europe.json` (53 country paths; 7 flagged visited: Spain, Netherlands, Germany, France, Estonia, Denmark, Austria), city coords from same file, logos in `assets/logos/`.
**Visual layers:** BG `#0d0f10` with dot grid (site map style) and slow parallax; MG: country paths (land `#252d28`, stroke `#383d39`; visited fill → `#2e382f` with gold 0.25 edge glow); FG: route, pins, labels, HUD.
**Sequence (stops in date order, as on the site):**
- 10.5–11.4 map assembles: countries wipe in west→east (stagger 0.012s each, scale 0.96→1, opacity), title "An international path." mask-reveal top-left, subtitle "Where the work happened, in sequence."
- 11.4–12.0 visited countries "light up" (fill + edge pulse), wide shot, slight dolly in
- 12.0 **Tilburg** (2022) pin drops, ripple, badge `tilburg.png`; label "Tilburg University · 2022" — camera pushes to NL (scale 2.4)
- 12.7 **Zaltbommel** (Nov 2023 · Circana) route draws; badge `circana.svg`
- 13.3 pull out + pan SW → **Toulouse** (Jun 2024 · ENGAGE.EU) badge `engage.png`
- 14.0 **Barcelona** (Nov 2024 · ENGAGE.EU Study Trip)
- 14.7 pan NE → **Vienna** (May 2025 · WU) badge `wu.png`
- 15.4 pan W → **Palaiseau** (Sep 2025 · École Polytechnique, MoX) badge `polytechnique.png`; ring pulse bigger — "now"
- 16.4 pan N-NE → **Tallinn** (Jan 2026 · TalTech Collider) badge `taltech.svg`
- 17.4 pan SW → **Heilbronn** (Mar 2026 · IPAI) badge `ipai.svg`
- 18.1 → **Paris** (Apr 2026 · Nabojo) badge `nabojo.png`
- 18.8 → **Copenhagen** (Jun 2026 · EuroTeQaThon) badge `euroteq.png`
- 19.6 → returns to **Palaiseau** (Sep 2026 · EuroTeQ Council, elected rep) — final pulse
- 20.0–22.5 pull-back to wide; full route glows; travelling dot loops the path once; HUD counters count-up bottom-left: "7 countries" · "14 stops" · "2022 → 2026"
- Throughout: route = gold dotted path drawn via stroke-dashoffset, travelling dot (r 6) with comet trail; camera = animated viewBox transform (power2.inOut between stops); label cards fade/slide in/out (one at a time); a small timeline bar at the bottom ticks 2022→2026 in sync.
- Photo accent: one floating polaroid of `media/Image_right.HEIC`→`scratch/image_right_full.jpg` drifts through the foreground during the Vienna→Palaiseau leg (blurred, 0.9s, **no location caption**).
**Text effects:** title = mask-reveal; labels = fade-up + slide; HUD = count-up.
**SFX:** `sfx/pop.mp3` on each pin (vol 0.18, 11 hits); `sfx/sparkle.mp3` @20.0 vol 0.25 (wide recap).

## Beat 5 — PUT INTELLIGENCE TO WORK (22.5–26.5s)
**Concept:** The turn from "understanding" to "building": results he delivered.
**Shot:** Close-ups, 3 quick panels. **Camera:** push on each.
- 22.5–23.7 **Nabojo** · first technical hire · "−90%" (Lora gold) "pedagogy team review load" (labelled as résumé-reported, as on site) + 3 mini-agent nodes connecting
- 23.7–25.0 **Circana** · "100,000+" pricing points, "15 h" manual work replaced per cycle (count-ups)
- 25.0–26.5 **Basketball video analytics** · court schematic (`--court` green, white lines) with tracked player dots + homography grid lines morphing from skewed video-plane to flat court. Chip: "YOLO · DeepSORT · Homography"
**SFX:** `sfx/ping.mp3` @22.7 and 23.9 vol 0.2; `sfx/click.mp3` @25.0 vol 0.25. Shader transition #2 into Beat 6 at 26.3.

## Beat 6 — CLOSE (26.5–30.0s)
**Concept:** Quiet resolution, one clear ask.
**Shot:** Extreme close-up on the line, then medium.
**Sequence:** 26.5 line "Understanding intelligence. Building what comes next." mask-reveal, 2 lines, smaller (64px) · 27.6 gold line draws across (1.0s) · 27.9 "Let's put AI to work." slam (Inter 600, 120px, gold full-stop) · 28.5 email typewriter `prakhar.tiwari@polytechnique.edu` · 28.9 chips fade in: "Paris, France" · "Open to CDI / 6–8 month internships" · "AI · agentic systems · data science" · 29.2–30.0 hold with slow gold glow breathing; end fade to black last 0.3s.
**SFX:** `sfx/chime.mp3` @27.9 vol 0.3.

---

## Asset Audit
Contact sheet `capture/assets/contact-sheet.jpg` (1 page) — most distinctive:
1. `prakhar-tiwari-speaking-at-the-cole-poly.jpg`: him at a podium at the Polytechnique gala (the site's hero photo)
2. `180dc.png`: 180 Degrees Consulting logo badge
3. `euroteq.png`: EuroTeQ logo badge
4. `engageeu-student-competition.png`: ENGAGE.EU badge for the competition
5. `nextgenvisits.png`: NextGenVisits project mark
SVG contact sheet `capture/assets/svgs/contact-sheet.jpg` — small UI/glyph SVGs (social icons, arrows). Not brand-defining.

| Asset | Type | Beat | Role |
|---|---|---|---|
| `media/Photo_top_right.jpg` | user photo | 1 | hero photo, wipe reveal (podium, Hôtel de Poulpry) |
| `media/image_left.jpg` | user photo | 2 | tall card (poster presentation) |
| `media/Image_center_right.jpg` | user photo | 3 | portrait card (U7+ summit) |
| `media/Image_right.HEIC` (→`scratch/image_right_full.jpg`) | user photo | 4 | floating polaroid, no caption |
| `assets/europe.json` | site map data | 4 | the whole map |
| `assets/logos/*` (11) | site logos | 4 | pin badges |
| `capture/assets/prakhar-tiwari-speaking-…jpg` | site photo | SKIP | user's own higher-res podium photo replaces it |
| `capture/assets/intro-*.jpg`, `intro-bg.jpg` | site images | SKIP | unseen decorative backdrops; not verified as relevant to any beat |
| `capture/assets/nextgenvisits.png`, `engageeu-student-competition.png`, `180dc.png`, `euroteq.png` | badges | 3/4 | badges reused: engage in map; others optional chips |
| `capture/assets/svgs/*` | icons | SKIP | tiny UI glyphs |
| `favicon.ico`, `image-10.png`, `from-research-to-real-work.png` | misc | SKIP | not needed; section art not content |

**Brand-defaults floor:** signature visual = the map + gold full-stop; wordmark = "Prakhar." in opener and closer.

## SFX note
The manifest's *descriptions* don't match the filenames (e.g. `pop` is described as a metallic clink). I'm choosing by filename and will check the actual waveforms/duration at build; swap if they don't fit.

## Production architecture
```
prakhar-video/
├── index.html                 root — beat orchestration + SFX
├── DESIGN.md · STORYBOARD.md · SCRIPT.md
├── capture/  media/  assets/ (europe.json, logos/)  scratch/
├── sfx/                       copied from skill library
└── compositions/
    ├── beat-1-hook.html  beat-2-mind.html  beat-3-beyond.html
    ├── beat-4-map.html   beat-5-work.html  beat-6-close.html
```
