# RuangRasa Seasonal Design System

## V5 art direction and surface refinements (2026-12-24)

The seasonal surface now follows the art direction in `RUANGRASA_SEASONAL_ART_DIRECTION.md`. The 12 primary celebration scenes have independent compositions and environmental details: Christmas, New Year, Imlek, Ramadan, Idulfitri, Nyepi, Waisak, Iduladha, Maulid, Merdeka, Kartini, and Heroes Day. The other 16 celebration/observance scenes retain their own distinct authored scene subjects from the existing seasonal modules; all 29 theme IDs now have desktop and mobile browser captures. Shared CSS adds page-edge fades, restrained motion, reduced-motion overrides, and a mobile copy scrim.

Existing Laravel layouts continue to render one seasonal host. View contexts retain their existing height and role: landing/dashboard are the storytelling surfaces, while auth, reflection, music, profile, help, and games use compact context treatment. Decoration remains behind content and the game board. No external illustration library or runtime was introduced.

The V5 visuals are original authored SVG/CSS; references are listed in the art direction report. Browser capture and visual sampling were performed for all 29 theme IDs. The report records the finite set of screenshots and test limits; game mechanics were not individually played.

## Purpose and visual direction

Seasonal atmosphere is a shared application layer. The implementation borrows the reference's use of a broad illustrated environment and clear foreground/background separation, while using original RuangRasa vector scenes, copy, logo mark, and sage/forest/cream palette. It does not use DockHosting assets or copy its dashboard.

Core tokens: forest `#344638`, sage `#82977A`, warm cream `#F7F4EC`, paper `#FFFDF8`, and brass `#C39A52`. Seasonal scenes can add celebration colors while keeping the RuangRasa logo mark and wordmark intact.

## Page compositions

| Context | Treatment |
| --- | --- |
| Landing and dashboard | 300–370 px wide environmental scene with title, short copy, and one optional seasonal reflection action. |
| Curhat, journal, mood, music, exploration and mini-games | 132–180 px context strip. The game scene sits before the game board; it does not cover controls or play space. |
| Profile and settings | Compact shared atmosphere and seasonal logo detail. |
| Public, help, guide, reviews and auth | Compact scene; copy stays concise and page content remains the focus. |
| No active season | Original quiet RuangRasa landscape and neutral copy. |

Seasonal context is rendered once by the shared Laravel layouts, rather than copied into individual Blade pages. Scene composition is intentionally different from a banner: SVG art layers provide sky/light, middle-ground forms, and foreground silhouettes; the layout and fade into the page remain part of the composition.

## Architecture

- `config/seasonal.php`: annual fixed dates, year-specific schedules, date provenance, status and priority.
- `app/Support/SeasonalExperience.php`: Jakarta date resolution, event windows, overlap priority, phase and route context.
- `AppServiceProvider`: shares server-resolved state with the app and guest layouts.
- `resources/views/partials/seasonal.blade.php`: one accessible mount point and no-JavaScript fallback.
- `resources/views/components/logo.blade.php`: keeps the original mark and adds small inline SVG seasonal ornaments.
- `public/seasonal/scripts/themes*.js`: original theme illustrations and descriptions; `themes-immersive.js` provides the winter mountain/cabin scene, Ramadan mosque-at-dusk, Indonesian Eid home, Imlek lantern street and quiet Nyepi landscape.
- `public/seasonal/scripts/engine.js`, `cinema.js`, `init.js`: rendering, restrained home interaction and lifecycle.
- `public/seasonal/seasonal.css`: layout, theme atmosphere, responsive rules and reduced-motion behavior.

The server chooses the theme. Browser code does not maintain a second holiday calendar. On Jakarta midnight, the current page reloads to receive the new server-resolved date; returning to a visible tab also checks for a date change. `?seasonal-date=YYYY-MM-DD` is accepted only in local/testing environments for previews.

## Motion, accessibility and performance

Motion is limited to slow environmental layers and a bounded, one-shot reflection interaction. The SVG is decorative and hidden from assistive technology; the season name is represented in the accessible section label. The action uses a real button with a visible focus state and 44 px minimum height. `prefers-reduced-motion` disables ambient motion and transitions. The renderer disconnects its `ResizeObserver`, pointer listener and midnight/visibility handlers during unmount; particle count is bounded.

Only vanilla JavaScript, CSS and SVG are used. No game framework or runtime dependency was added. The game canvas/board is not replaced by the seasonal scene.

## Review references

- [DockHosting](https://dockhosting.dev/): composition and environmental depth reference only.
- [Material Motion](https://m1.material.io/motion/material-motion.html) and [duration/easing](https://m1.material.io/motion/duration-easing.html): motion should communicate hierarchy and stay brief.
- [MDN reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion): reduced motion behavior.

## Known boundaries

The seasonal schedule currently contains the 2027 year-specific dates and recurring fixed dates. Future moveable dates stay inactive until a year schedule is recorded. No external API or database is needed to render the experience. The application does not yet have an admin UI or automated official-calendar import; a reviewed config revision is the update mechanism.
