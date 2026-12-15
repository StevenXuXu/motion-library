# addiction-ds

A from-scratch Remotion recreation of the visual language and shot rhythm of
**“Blip”** by Hannah Sun (sound: Joe Basile), using the provided study reference
`proj/addiction-gpt/assets/BV1h3411i7Qy.mp4`.

Every frame in this project is built from React, hand-authored SVG paths, CSS 3D
and procedural animation. No code from any other `addiction-*` project was used,
and no frames of the reference video are composited into the timeline. The only
asset taken from the reference is the soundtrack, kept so the cuts and holds land
exactly where the original ones do.

## Composition

- **ID:** `AddictionDS`
- **Size:** 1920 × 1080, 24 fps
- **Length:** 1406 frames / 58.58 s

## Shot sheet

| Time | Sequence | What happens |
| --- | --- | --- |
| 0.0–5.9 | `FeedScene` | Chat bubbles give birth to an endless vertical feed of posts, hashtags, shopping tiles, envelopes, hearts and loose colour cards. |
| 5.8–6.8 | `FanScene` | The exploded feed folds into a peacock fan, squeezes to a line, then a grid. |
| 6.5–8.3 | `PhoneScene` | A 15-icon phone assembles on a teal tiled wall and flips over. |
| 8.3–14.8 | `BathroomScene` | The scrolling toilet philosopher; the yellow room turns orange, fills with flames and consumer junk, and is pierced by a yellow spike. |
| 14.6–19.6 | `DarkRoomScene` | A phone-lit silhouette, rotating empty room, and a saucer tractor-beam in a blue night landscape. |
| 19.5–23.9 | `FallScene` | Free-fall through black, the pale-blue orb, glowing bed/free-fall cards, tiny kite and last red line. |
| 23.2–28.9 | `KaleidoScene` | Pinwheel tunnel of paper-bright wedges, flying gradient spheres, countdown 8-ball, then horizontal colour bands. |
| 28.7–31.8 | `CandyAScene` | Pop-art candy world: gradient planets, # block, white-goggled capsule, orange sun and green blob. |
| 31.6–33.9 | `CandyBScene` | Orange/teal paper-fold world, pink whale, 99999+ capsule, app-store collage, then a storm of coloured bars. |
| 33.8–35.5 | `HoleScene` | Bars crush into a breathing black pore with a violet aura, then flood blue. |
| 35.4–37.3 | `BlueVortexScene` | An orbit of pink app screens and black ribbons seen from above. |
| 37.1–39.0 | `RibbonsScene` | Thick liquid candy ribbons, planets, pills and stars on black. |
| 38.9–40.7 | `FlowerScene` | Cut-paper rainbow flower with fast palette changes and pink droppers. |
| 40.6–43.3 | `HallucinationScene` | Twelve rapid-fire content bursts: clocks, books, cameras, planets, hearts, cards, and a final blue game-show stage. |
| 43.2–45.9 | `PhoneDropScene` | White field, slowly tumbling phone, a single horizon line, then nothing but a held breath. |
| 45.8–52.9 | `MinimalRoomScene` | Quiet line-art room, tiny curled figure, glowing phone, notification bubble. |
| 52.8–57.0 | `HandScene` | Close-up of the orange hand tapping the phone in a framed panel. |
| 56.8–58.6 | `EndingScene` | Neutral grey, then black. |

## Usage

```bash
# from repo root
npm run prepare:assets -w addiction-ds   # only if public/audio.mp3 is missing
npm run dev:addiction-ds                 # Remotion Studio
npm run render:addiction-ds              # out/addiction-ds.mp4
```

The soundtrack is extracted from the local study reference by
`scripts/prepare-assets.mjs`; the generated `public/` files are git-ignored in
the repository, so run the script once after a fresh clone.
