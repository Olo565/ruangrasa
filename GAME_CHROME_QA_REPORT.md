# Mini Game Chrome QA Report

Date: 2026-12-23. Browser: Google Chrome 159.0.8154.113, **headed**. The local Laravel server ran at `http://127.0.0.1:8000` with an isolated SQLite QA database and a dedicated test account. The project's `.env` MySQL database was not migrated or modified.

## PASS

- Opened all 30 game routes in Chrome.
- Opened the tutorial dialog on all 30 routes.
- Started all 30 game boards and confirmed each board container became active.
- Sudoku: 81 cells and 10 keypad buttons rendered; candidate note mode accepted an entry; undo control worked; long press highlighted matching digits.
- Sudoku: browser-driven backtracking filled the generated puzzle through visible cell/keypad controls; win overlay appeared and the server returned a saved-score confirmation.
- Star Route: a valid alternate path different from the former hard-coded route completed and saved.
- Treasure Map: three location investigations revealed two map fragments and the chest; the objective completed and saved.
- Memory Trail: a MutationObserver captured the five preview points in headed Chrome; the same sequence was replayed through the 5×5 UI, the result appeared and the score saved. Repeated run passed at 320px with `scrollWidth === viewportWidth` and no console exceptions.
- Wildlife Rescue: Chrome completed a case by contacting a wildlife helper, securing the scene, lowering disturbance, preparing the carrier, and passing the evacuation gate. The score saved; 393px mobile emulation had no horizontal overflow and the browser reported no console exceptions.
- Cipher Cove: Chrome opened the generated mapping hints, reconstructed a plaintext word from visible cipher pairs, submitted it in the game, and received a saved win result. 320px emulation had no horizontal overflow and no console exceptions.
- Quick Catch: Chrome observed a moving target, verified pause held the target/timer, caught four targets, completed the level-mode goal and received a saved-score confirmation; 393px mobile no-overflow PASS.
- Signal Sleuth: Chrome completed four scans, read the rules and channel measurements, selected the unique matching channel, completed the level and received a saved-score confirmation; 320px mobile no-overflow PASS.
- Market Maker: Chrome checked supplier stock, restocked depleted flowers, served four actual customers at the cashier, and reached a 23-coin net margin against the 20-coin level target. The browser showed a saved result. The tall result panel was visually clipped on mobile before an overlay CSS fix; the rerun screenshot now shows the whole result card at 393px with no horizontal overflow.
- Memory Cards: Chrome used a visible hint to identify a pair, waited for the hint to clear, matched the two cards through the UI and toggled pause. Full deck completion remains NOT TESTED.
- Minesweeper: Chrome verified the first cell opens safely, toggled flag mode on an unopened cell, used a safe-cell hint, and measured 393px mobile with no overflow. Full board win/loss remains NOT TESTED.
- Number Merge: the bounded undo control restored the exact prior board; the focused headed Chrome runner reached target 256 on move 122 with score 1,756, showed the win overlay and saved a new high score. At 393px, `scrollWidth` equaled the viewport.
- Number Merge progression: the saved Level 1 win unlocked Level 2; Chrome opened the level map, started Level 2, rendered the board, and passed the 393px no-overflow check.
- Star Route progression: Chrome completed and saved all 30 levels through the visible 5×5 cells, verified 30 distinct configurations and no overflow at 393px. This exposed an unsolvable star ordering in the old generator; star waypoints are now ordered along its validated route. Two results affected by the local rate limit were retried and saved successfully.
- Tutorial accuracy: Chrome verified rule steps and demo labels for Cipher Cove, Breath Orbit, Wildlife Rescue, Treasure Map, Number Merge, Unblock Puzzle, Light Weaver, Signal Sleuth, and Market Maker; all nine matched the current gameplay with no console exceptions.
- Flow Connect: Chrome solved the displayed 5×5 board by routing all four color pairs through the actual pointer interaction layer; completion saved successfully and 393px mobile had no horizontal overflow.
- Pattern Pulse: Chrome observed the four generated pulses in order, replayed them using the visible symbol controls and received a saved result. The dedicated light display fits at 393px with no horizontal overflow.
- Story Choices: Chrome traversed two choice points, confirmed narrative text changed at both branches, reached the ending and received a saved result. This test exposed and helped fix a pending-session race. Mobile 393px had no horizontal overflow.
- Word Forge: Chrome matched the visible definition to JEDA, selected the shuffled letter tiles in order, completed the puzzle and received a saved result. Mobile 393px had no horizontal overflow.
- Detektif Emosi: Chrome opened three case clues, selected a response, verified the contextual reflection feedback and saved the case result. Mobile 393px had no horizontal overflow.
- Breath Orbit: Chrome followed the breathing guide, confirmed timer freeze during pause, resumed and ended the session voluntarily; the result saved. Mobile 393px had no horizontal overflow.
- Unblock Puzzle: Chrome moved the lower horizontal block left, moved two vertical blockers down, slid the target to the exit, and saved the result. Mobile 393px had no horizontal overflow.
- Color Sort: Chrome read the generated tube arrangement, computed legal pour moves, executed 12 pours through the visible tube controls, grouped all colors, and received a saved result. At mobile 393px the result card fits without horizontal overflow.
- Block Puzzle: Chrome parsed the generated tray shapes, selected pieces and placed them through the actual tray/grid UI, cleared the level's three-line target in 13 placements, and got a saved result. Mobile 393px showed the full result card without horizontal overflow.
- Minesweeper: Chrome performed a safe first click, used visible clue constraints to derive safe squares and mines, marked the derived mines with the real flag control, opened all 54 safe squares and got a saved win result. The 393px result layout had no horizontal overflow.
- Number Riddle: Chrome read the displayed sequence 3, 6, 9, 12, derived the next value, selected 15 through the live answer control and got the saved result. Mobile 393px had no horizontal overflow.
- Tile Tactician: Chrome read the generated 3×3 tile state, found a shortest legal route, clicked each adjacent tile in the real board, reached the target arrangement in 11 moves and received the saved result. Mobile 393px had no horizontal overflow.
- Logic Lock: Chrome used feedback for exact-position and misplaced digits to filter valid codes, unlocked the visible 874 code in five attempts and got a saved result. Mobile 393px had no horizontal overflow.
- Echo Rhythm: Chrome timed all eight visible beats to the animated pulse, received eight GOOD-or-better judgments and got a saved result. Mobile 393px had no horizontal overflow.
- Balance Bridge: Chrome chose a budget-fitting set of five wood supports, triggered the vehicle load test, watched the successful crossing and received a saved result. Mobile 393px had no horizontal overflow.
- Word Search: Chrome read the visible 8×8 letter grid and five-word list, found each straight/diagonal target, selected the first and last cells through the game UI, and got a saved result. Mobile 393px had no horizontal overflow.
- Snake: Chrome read the rendered canvas cells, planned safe routes around the live snake and obstacles, steered to three food targets, completed the level and got a saved result. Mobile 393px had no horizontal overflow.
- Light Weaver: Chrome rotated the primary mirror, watched the ray simulation reach and illuminate the target, and got a saved result. Mobile 393px had no horizontal overflow.
- Memory Cards: Chrome revealed three hint pairs, waited for each preview to clear, then tracked shown icons and matched the full six-pair deck through the card controls. It received the saved win result; mobile 393px had no horizontal overflow.
- Maze Garden: Chrome extracted the generated open-passage graph, traversed a route through the placed key to the exit, and saved the result.
- Sudoku at 393px mobile emulation: `scrollWidth` equaled viewport width (394 CSS px, no horizontal overflow).
- No uncaught browser exceptions and no non-cancelled failed network requests in this run.
- Actual PNG screenshots were captured from Chrome under `artifacts/game-qa/<slug>/` for menu, tutorial and started gameplay states. `artifacts/game-qa/chrome-capture-results.json` records the dedicated headed capture run at emulated 1366×900; the repeatable runner is `scripts/capture-mini-game-screenshots.mjs`.
- Visual review caught an obstructing chat prompt in an initial Memory Trail mobile result capture. The runner was corrected to dismiss it and center the game area; the replacement result screenshots show the actual result on desktop and mobile. Focused desktop and mobile result captures now also exist for Wildlife Rescue, Cipher Cove, Quick Catch, Signal Sleuth, Market Maker, Minesweeper, Number Merge, Flow Connect, Pattern Pulse, Story Choices, Word Forge, Detektif Emosi, Breath Orbit and Unblock Puzzle; the artifacts directory contains 153 PNGs after the focused Number Merge win rerun.
- Sudoku result was captured at desktop and mobile emulation sizes. Maze Garden and Treasure Map result screens were captured at desktop and 320px mobile.
- The 30-route sweep shares a 30-request/minute application throttle. One initial batched Treasure Map save returned HTTP 429 after the 30 game session starts and earlier result writes. The game was rerun separately in the headed browser with a fresh QA account; completion and save then PASS. The failure is retained in `artifacts/game-qa/browser-results.json`, and the isolated passing run is in `artifacts/game-qa/browser-results-special.json`.

- Focused full-objective/result/save browser coverage: 30/30 titles PASS at least one Level 1 objective, including Number Merge reaching 256 on move 122. See `GAME_BROWSER_TEST_RESULTS.md` and per-game JSON artifacts.

## NOT TESTED

- Per-game items, scoring integrity, level progression, persistence across a completed result, and pause/resume for every game.
- Responsive viewport sweep across all requested widths, Safari/Firefox/Edge, and touch interaction on physical devices. Sudoku at 393px, Maze Garden/Treasure Map/Memory Trail/Cipher Cove/Signal Sleuth at 320px, and Wildlife Rescue/Quick Catch/Market Maker at 393px were measured in Chrome emulation.
- Production website. No production account or production data was used.
- Full multi-level/difficulty coverage for Number Merge. Level 1 easy target 256 passed; normal/hard move budgets were not separately run to completion.

These focused runs validate one objective/result path per title. They do not establish complete professional readiness across every item, difficulty, level, edge case, platform, and reference requirement.

The current worktree also contains a later shared listener-lifecycle adjustment for expansion games. Its source checks and PHP regression tests pass, but this specific adjustment is marked NOT TESTED in Chrome because reusing the existing headed browser without changing or closing any of its current pages has not yet been verified for the new run.

Additional source changes after the captured browser runs collapse the game control guide and leaderboard above the board, and make Market Maker customer budgets independent of the active price slider. Their current Chrome status is NOT TESTED; earlier screenshots and Market Maker results predate those changes.

QA harness safety: game browser scripts no longer auto-fill or submit login credentials and no longer close their Chrome target tabs. They start from the local dashboard and stop with an explicit signed-in-session requirement if Chrome redirects to `/masuk`. This prevents repeated automated login attempts and makes tab lifetime predictable. Browser runs still require an already-authenticated Chrome session.

A further live run reused an already-authenticated existing Chrome tab (no login, logout, tab creation, or tab close). Market Maker's fixed price-budget behavior passed: an over-budget customer left and an affordable order transacted with finance KPIs updated. The collapsed controls and no-overflow check passed too. The same run found the mobile board did not auto-scroll into view after Play. A source fix was then made, but the Chrome debugging endpoint had no open page targets afterward. In the follow-up, a single tab was created for the requested check; it initially remained `about:blank`, the dashboard request did not restore authentication, and the target later disappeared. No credentials were entered, no login form was submitted, and no tab was intentionally closed. The latest scroll revision remains NOT TESTED.

After that browser attempt, the local Laravel server was restarted. The home page returned HTTP 200 and the protected Sudoku route returned the expected guest redirect when requested outside an authenticated browser session. The full suite passed with 208 tests and 1,924 assertions, and JS/QA-script syntax checks plus `git diff --check` passed. These checks do not replace the pending headed Chrome verification.



