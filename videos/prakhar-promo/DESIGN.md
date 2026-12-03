# DESIGN.md — Prakhar Tiwari (prakhartiwari.com)

Source: `capture/extracted/tokens.json`, `design-styles.json`. Values are the site's own.

## Mood
Quiet, editorial, confident. Near-black "gallery" background, warm bone text, ONE gold accent. Serif only for big numerals / awards. Nothing neon, nothing glossy.

## Colors
| Token | Hex | Use |
|---|---|---|
| bg | `#0d0f10` | base canvas |
| surface | `#171a1b` | cards, map ocean |
| court | `#252d28` | green-grey land fill (site's map/court tone) |
| line | `#383d39` | hairlines, borders, un-visited countries stroke |
| text | `#f1eee6` | headlines (bone, not pure white) |
| muted | `#b2b4af` | body |
| dim | `#7f8580` | captions, dates |
| accent | `#c7aa6b` | gold: route line, pins, numerals, the full-stop in "Prakhar." |
| sheet | `#f1eee6` | paper (CV sheet) if used |

## Typography
- **Inter** 600 for headlines (site H1 = 88px/600, H2 = 52px/600, tight tracking −0.02em), Inter 500 for labels, Inter 400 for dates.
- **Lora 400** for large gold numerals and award words ("1st", "Winner") — the only serif.
- **Monsieur La Doulaise** — script flourish, signature only (optional at close).
- Labels: uppercase 0.18em tracking, 14–16px at 1080p, `dim`.

## Components
- Pin = 14px gold dot + 1px gold ripple ring; logo badge = 44px circle, `surface` fill, 1px `line` border.
- Cards = `surface`, 1px `line`, radius 10px, no heavy shadow.
- Route = 2px gold dotted line (site uses dotted path "following the sequence in time").
- Gold full-stop motif: "Prakhar**.** Tiwari" — the period is gold.

## Do
- Full frame, large type, lots of negative space.
- Gold used sparingly: one accent object per frame.
- Use the site's real map geometry (`assets/europe.json`, 820×700) and real logos (`assets/logos/`).
- Real numbers only: 1st of 85, 1st of 30, 100,000+, 15 hours, 90%, 7 countries, 14 stops.

## Don't
- No browser chrome, no nav bars, no site screenshots as footage.
- No gradients-for-the-sake-of-gradients, no purple/blue tech glow.
- No claims the site doesn't make (e.g. no location caption on the Bulgaria photo).
- Don't present sample/draft items ("CV pending", "sample conversation") as real.
