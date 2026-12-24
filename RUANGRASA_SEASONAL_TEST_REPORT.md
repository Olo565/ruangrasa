# RuangRasa Seasonal Test Report

## V5 redesign run (2026-12-24)

The visual implementation was checked in a local Laravel server using a one-off SQLite database created under the OS temporary directory and a synthetic QA user. The temporary database and server were stopped after the run. Production database and `.env` were not accessed. Full Laravel tests ran against the project test configuration.

| Check | Result | Evidence |
| --- | --- | --- |
| Full Laravel suite | Pass | `php artisan test`: 218 passed, 2,150 assertions. |
| Seasonal JS syntax | Pass | `node --check` on `themes-immersive.js`, `themes-festivals.js`, and `engine.js`; the V5 QA script also parsed and ran. |
| Theme renderer | Pass | 29/29 configured theme IDs produced one active SVG scene in Chrome. The QA preview selected themes directly through the project renderer. |
| Key scene captures | Captured | 24 PNGs: Christmas, New Year, Imlek, Ramadan, Idulfitri, Nyepi, Waisak, Iduladha, Maulid, Merdeka, Kartini, and Heroes Day at 1440 px and 390 px. See `artifacts/seasonal-qa/v5/after/`. These are local renderer previews; they do not prove calendar date selection. |
| Responsive document width | Pass | No horizontal document overflow at 320, 360, 375, 390, 414, 768, 1024, 1280, 1440, and 1920 px on the landing page. |
| Copy geometry assertion | Inconclusive | The browser assertion reported full copy containment at only one of ten widths, despite the reviewed desktop and mobile captures showing the copy inside the scene. The assertion needs better geometry instrumentation before this can be called a pass. |
| Seasonal reflection interaction | Pass | Button click showed feedback; one active scene remained. |
| Renderer lifecycle | Pass | After 20 repeated renders, one scene node and one active scene remained; the visibility observer was present. |
| Reduced motion | Pass | Chrome emulated `prefers-reduced-motion: reduce`; scene remained present and seasonal animation overrides applied. |
| Public route browser checks | Partial | 8/9 routes mounted a seasonal host. `/rating-ulasan` returned HTTP 500 in the temporary local browser run and had no host. |
| Console / network | Fail | 178 captured console errors: 176 CSP `unsafe-eval` errors from page scripts and 2 HTTP 500 errors. No network failures were captured. These require a separate application-level investigation; they are not errors emitted by the seasonal renderer in the theme-render check. |
| Authenticated browser pages / games | Not verified | The synthetic QA login did not reach `/dashboard`; 0 private pages and 0 game routes were exercised in Chrome. The Laravel feature suite passed, including existing route/game assertions, but that is not browser gameplay verification. |

Browser evidence: `artifacts/seasonal-qa/v5/after/report.json`. Result is **FAIL / PARTIAL**, not a full QA pass. The browser run did not verify all game interactions, dashboard, Curhat, journal, music, profile/settings, or an authenticated session. Screenshots are provided for visual review and show a distinctly layered winter house and a tighter Ramadan mobile crop; no claim is made that every scene has been manually art-reviewed at every size.

Run date: 2026-12-24 (Asia/Bangkok host; application calendar runs in Asia/Jakarta).

## Results

| Check | Result | Evidence |
| --- | --- | --- |
| PHP syntax | Pass | `php -l` on changed PHP/config/Blade test files. |
| Seasonal calendar unit tests | Pass | 5 seasonal tests: fixed year boundaries, event overlap/priority, preparation/celebration/transition, route contexts, local date preview and invalid-date fallback. |
| Full Laravel suite | Pass | `php artisan test`: 218 tests, 2,150 assertions. Test configuration uses SQLite `:memory:`. |
| Mini-game route rendering | Pass | Feature test asserts all 30 catalog routes render and carry `data-view="game"` plus the matching game slug. |
| Browser route rendering | Pass | Chrome headless / DevTools Protocol matrix: home, help, about, guide, reviews, privacy, login, registration and password reset. One host, one active scene, SVG artwork and contained copy on each. |
| Responsive seasonal surface | Pass | 320, 360, 393, 430, 600, 768, 820, 1024, 1366 and 1920 px. No document horizontal overflow. |
| Theme art rendering | Pass | 29 theme ids rendered at 393 px and 1366 px with an active SVG and contained copy; no theme overflows. |
| Reduced motion | Pass | Browser emulated `prefers-reduced-motion: reduce`; seasonal scene loaded. CSS disables ambience/transitions. |
| Browser console/network | Pass | No console errors or non-aborted network failures in the headless public-route run. |
| Screenshots | Pass | Five PNG captures listed in the asset guide. |
| Playwright | Not run | No local Playwright package exists. Chrome DevTools Protocol was used directly; no Playwright installation was added. |

Browser report: `artifacts/seasonal-qa/ultimate-v3/report.json` (`status: PASS`, 0 console errors, 0 network failures).

## Scope limitations

The local browser run had no authenticated browser session. Private user pages, dashboard, Curhat, journal, music and profile/settings were therefore not opened in Chrome and no user credentials were requested. All 30 mini-game pages were checked as authenticated Laravel feature requests; their pointer/touch gameplay, canvas layout and browser interaction were not exercised.

The new seasonal scene does not modify mini-game runtime code. Gameplay regression, game-specific memory profiling, long-session mobile heat/battery checks, performance tracing and audio behavior were not measured. There is no Playwright package or existing seasonal browser-test dependency, so no Playwright claim is made. No production database or `.env` was read or changed.

## Manual follow-up for authenticated browser QA

When a dedicated local QA account/session is available, open dashboard, Curhat, journal, mood, music, exploration, every game, profile, settings, history and calendar at desktop/tablet/mobile widths. Verify theme scene stays outside gameplay controls, inspect console/network, test browser navigation/unmount/re-entry, and record a game-by-game regression and memory profile. Do not use production user data for that run.
