# RuangRasa Seasonal Asset Guide

## V5 authoring and licensing note

The expanded scenes in `public/seasonal/scripts/themes-immersive.js` are original inline SVG made for this project. They use no third-party bitmap, Lottie, Rive, Spline, icon pack, or copied portfolio artwork. `themes-festivals.js` remains the source for the other configured observances. Inline SVG has no separate asset download, and current implementation adds no new package dependency.

Reference galleries and asset libraries are not blanket licenses. If a future design uses external work, record its exact item URL, creator, license/plan, attribution requirements, download date, and the local destination before adding it. Check the specific file's license and commercial-use restrictions; don't assume that a library landing page grants reuse. Never use a preview watermark or rehost an animation file without rights. Prefer an original RuangRasa illustration where the item license cannot be confirmed.

The art and motion references studied for V5 are in `RUANGRASA_SEASONAL_ART_DIRECTION.md`. They informed composition, pacing, and narrative only; none of their art was imported. The present SVG uses hand-authored gradients, paths, and low-contrast patterns to suggest masonry, snow, textile, foliage, and light without pretending to be photographic texture.

## Asset rules

The new seasonal environments are original inline SVG, drawn from vector shapes in `public/seasonal/scripts/`. The design uses layered scenery and ambient light so the artwork can scale without raster downloads. Use the existing RuangRasa logo component as the base identity. Ornament is drawn inside the same SVG viewBox; it must not replace or obscure the mark or wordmark.

SVG gradients and clip-path ids are prefixed per rendered instance by `engine.js`, preventing collisions when a page or preview renders multiple scenes. Art is decorative (`aria-hidden`) and cannot capture pointer input. Keep foreground and text in separate layers; never embed essential page controls into the illustration.

## Current art directions

| Theme id | Art direction |
| --- | --- |
| `normal` | Sage hills, quiet sky and a soft light source. |
| `christmas` | Snowy night, layered mountains, fir trees, a warm-lit cabin and snow foreground. |
| `newyear` | Night sky, distant ridge and restrained celebration lights. |
| `imlek` | Layered red evening skyline, lantern string, warm moonlight and roofline silhouettes. |
| `ramadan` | Dusk sky, crescent, stars, mosque dome/minarets and warm lanterns. |
| `fitri` | Indonesian house, trees, sunrise glow and ketupat detail. |
| `nyepi` | Quiet Balinese gate silhouettes, mountain ridges, stars and a still moon. |
| `merdeka` | Red/white ribbon and flag forms over a landscape. |
| `isra`, `nuzulul`, `hijriah`, `maulid`, `adha` | Crescent/lantern spiritual scenes; date and copy remain tied to the calendar record. |
| `paskah`, `jumatagung`, `kenaikan` | Spring, reflective and sunrise treatments respectively. |
| `waisak` | Lotus and warm light on a quiet landscape. |
| `buruh`, `pancasila`, `pemuda`, `batik`, `mental`, `earth`, `kartini`, `pahlawan`, `guru`, `ibu`, `anak`, `literasi` | Distinct work/community, civic, youth, textile, wellbeing, earth, cultural, remembrance, education, care, play and reading scenes. |

Some established seasonal theme functions predate this revision and remain in the project; the new `themes-festivals.js` adds original annual/event scenes. If adding a theme, update its calendar id, original art, logo ornament treatment, testing fixture and this map together.

## Responsive and motion guidance

- Keep a central focal area for the compact contexts and test `320–1920 px` widths.
- Preserve legibility with the dark scene overlay and cream copy; keep buttons outside artwork details.
- Avoid independent continuous animation for every SVG node. Prefer a small number of slow layers (`d1`/`d2`/`d3`, `tw`, `sway`, `drift`) and one-shot interaction particles.
- Respect reduced motion. Do not add audio to seasonal decorations.
- Avoid external image, icon, or font downloads for seasonal art; this keeps the scene local and reduces network requests.

## Logo ornament mapping

`resources/views/components/logo.blade.php` keeps the existing forest tile, arch and center form. Its small vector additions currently cover crescent themes, Christmas star, Imlek lantern, Eid ornament, Indonesian red/white ribbon, and nature/lotus-like themes. Add any new theme id to a deliberate branch, keeping the logo legible at the 34 px header size and 64 px error-page size. Do not use emoji or replace the mark with a festival graphic.

## Screenshots

Chrome headless screenshots from the seasonal QA run are in `artifacts/seasonal-qa/ultimate-v3/`:

- `home-christmas-mobile.png`
- `home-christmas-desktop.png`
- `home-ramadan-mobile.png`
- `help-christmas-mobile.png`
- `login-christmas-desktop.png`

These are local preview captures using the local-only date simulation. They show the public home/help/login routes; they are not captures of an authenticated dashboard or mini-game.
