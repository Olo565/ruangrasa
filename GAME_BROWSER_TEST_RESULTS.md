# Game Browser Test Results

The repeatable headed Chrome runner is `scripts/qa-games-chrome.mjs`. It uses the Chrome DevTools Protocol directly (Node 22 WebSocket), so it does not require Playwright or Puppeteer dependencies. Focused runners share the local `gameqa-capture@ruangrasa.test` test account and do not clear browser cookies or call logout; their opened tabs are closed after testing.

Memory Trail's focused gameplay runner is `scripts/qa-memory-trail-chrome.mjs`; it observes the actual preview sequence in the browser and replays it through the visible UI.

Wildlife Rescue's focused gameplay runner is `scripts/qa-wildlife-rescue-chrome.mjs`; it performs the case response and verifies evacuation and result persistence.

Cipher Cove's focused gameplay runner is `scripts/qa-cipher-cove-chrome.mjs`; it uses the in-game hint ledger to derive and submit the plaintext through the visible UI.

Quick Catch's focused gameplay runner is `scripts/qa-quick-catch-chrome.mjs`; it checks target movement, pause/resume, catches, the timed result, and score persistence.

Signal Sleuth's focused gameplay runner is `scripts/qa-signal-sleuth-chrome.mjs`; it runs all four scans, derives the matching channel from displayed readings, submits the deduction, and checks score persistence.

Market Maker's focused gameplay runner is `scripts/qa-market-maker-chrome.mjs`; it pauses and resets the store, restocks depleted inventory through the supplier UI, serves customer orders through the cashier, checks the calculated profit target and saved result, and captures desktop/mobile results.

Flow Connect's focused gameplay runner is `scripts/qa-flow-connect-chrome.mjs`; it reads the visible endpoint grid, plans non-crossing routes, sends pointer interactions through the game's board, and checks level completion and score persistence.

Pattern Pulse's focused gameplay runner is `scripts/qa-pattern-pulse-chrome.mjs`; it observes the actual light sequence shown to the player, reproduces it using the six visible controls, and checks completion and score persistence.

Story Choices' focused gameplay runner is `scripts/qa-story-choices-chrome.mjs`; it checks each narrative branch transition, pause/resume, the ending, and the score-save response.

Word Forge's focused gameplay runner is `scripts/qa-word-forge-chrome.mjs`; it reads the visible definition, assembles the matching word from shuffled letter tiles, and checks saved completion.

Detektif Emosi's focused gameplay runner is `scripts/qa-detective-emotion-chrome.mjs`; it opens all case clues, follows the response choices, checks the non-diagnostic reflection feedback and saved result.

Breath Orbit's focused gameplay runner is `scripts/qa-breath-orbit-chrome.mjs`; it checks the guided breathing phase, pause-held timer, resume, user-controlled early stop and saved session result.

Unblock Puzzle's focused gameplay runner is `scripts/qa-unblock-puzzle-chrome.mjs`; it clears the vertical blockers through their directional movement controls, moves the target block to the exit, and checks the saved result.

Run with a headed Chrome instance listening on port 9222 and the local app/database started:

```powershell
node scripts/qa-games-chrome.mjs
```

Machine-readable all-game sweep: `artifacts/game-qa/browser-results.json`. Dedicated result/save rerun: `artifacts/game-qa/browser-results-special.json`.

## Results

| Check | Status | Evidence |
|---|---|---|
| All 30 game routes | PASS | 30 individual route/title checks in JSON output |
| All 30 tutorials | PASS | Dialog open confirmed per route |
| All 30 gameplay shells | PASS | Active overlay hidden and game-board children present |
| Sudoku note/undo/long-press interaction | PASS | Counts and state in JSON output |
| Sudoku generated-puzzle completion/result save | PASS | Solver filled all non-given cells using UI controls; win overlay and saved-score response appeared |
| Maze Garden generated path/result save | PASS | Browser traversed generator-exposed passages through key to exit |
| Star Route alternate path/result save | PASS | A valid non-hard-coded route through both stars completed and saved |
| Treasure Map clue search/result save | PASS | Three hidden locations uncovered both row/column clues and chest, then completed and saved |
| Memory Trail generated route/result save | PASS | Headed Chrome observed five lit cells, replayed their exact sequence through the 5×5 UI, displayed completion and saved the score |
| Wildlife Rescue response planning/result save | PASS | Correct case action sequence satisfied prerequisites, unlocked evacuation, displayed result and saved score |
| Cipher Cove substitution decode/result save | PASS | Browser revealed letter pairs, reconstructed the plaintext from the visible cipher, submitted it and saved the result |
| Quick Catch moving target, pause/resume, level goal/result save | PASS | Chrome confirmed target movement, froze the round while paused, caught four targets to meet the level goal, and received a saved result |
| Signal Sleuth four-scan deduction/result save | PASS | Chrome inspected the four clue rules and six readings, selected the matching channel, and received a saved result |
| Market Maker supplier restock, cashier transactions, profit target/result save | PASS | Chrome restocked depleted flowers, served four actual customer orders, reached a 23-coin net item margin against a 20-coin target, and received a saved result |
| Memory Cards pair matching, hint and pause interaction | PASS | Chrome followed a visible hint pair, let the hint clear, matched both cards through the UI, and opened/closed pause |
| Minesweeper safe first click, flag mode, hint and mobile layout | PASS | Chrome verified a safe first reveal, placed a flag through flag mode, opened more safe cells with a hint, and measured the mobile layout |
| Number Merge target completion, tile movement, Undo, pause and saved result | PASS | Headed Chrome used the live 4x4 board to reach target 256 on move 122 (score 1,756); win result and new high score saved, and 393px mobile had no overflow |
| Flow Connect endpoint paths, non-crossing completion and result save | PASS | Chrome planned routes for all four displayed endpoint pairs, dragged them through the board interaction layer, and received a saved result |
| Pattern Pulse sequence observation, player replay and result save | PASS | Chrome recorded the four actual light pulses shown, replayed them with visible symbol controls, and received a saved result |
| Story Choices branching chapters, ending and result save | PASS | Chrome made two different choices, verified chapter text changed each time, reached the ending and received a saved result |
| Word Forge clue, letter-tile assembly and result save | PASS | Chrome matched the visible definition to its word, selected the shuffled tiles in order, and received a saved result |
| Detektif Emosi clue investigation, response feedback and result save | PASS | Chrome opened all three case clues, selected the helpful response, checked its reflection explanation, and received a saved result |
| Breath Orbit guided phase, pause/resume timer, early stop and save | PASS | Chrome followed the breathing phase, verified the timer held during pause, resumed, stopped by choice and received a saved session result |
| Unblock Puzzle directional blocks, exit and result save | PASS | Chrome moved the lower horizontal block left, cleared two vertical blockers, slid the target block through the exit and received a saved result |
| Color Sort tube interactions, solver-driven level completion and result save | PASS | Headed Chrome read the six tube states, executed 12 valid pours through the visible tube controls, grouped all four colors, and received a saved result |
| Color Sort 393px mobile result | PASS | The complete result panel is visible and readable; Chrome reports `scrollWidth` equal to viewport width |
| Block Puzzle placement, row-clear target, result save and mobile result | PASS | Chrome placed real pieces via the tray/grid UI, cleared three rows in 13 placements, received saved score, and measured no horizontal overflow at 393px |
| Minesweeper safe-first-click, deduction, flags, win/result save and mobile result | PASS | Chrome used visible clues to infer safe cells and mines, flagged the deductions, opened all 54 safe cells, received a saved win result, and had no 393px overflow |
| Number Riddle visible pattern, answer validation, result save and mobile result | PASS | Chrome parsed the visible arithmetic sequence 3, 6, 9, 12, selected 15, and received a saved result with no 393px overflow |
| Tile Tactician generated sliding puzzle, legal solution, result save and mobile result | PASS | Chrome solved the generated 3×3 arrangement in 11 legal UI moves, reached the target arrangement, and received a saved result with no 393px overflow |
| Logic Lock clue-feedback deduction, code unlock, result save and mobile result | PASS | Chrome narrowed all three-digit codes by exact-position/off-position feedback, opened code 874 on attempt five, and saved the result with no 393px overflow |
| Echo Rhythm beat timing, grading, result save and mobile result | PASS | Chrome timed all eight beats through the visible beat control; all scored GOOD or better, and the result saved with no 393px overflow |
| Balance Bridge structural support, load test, result save and mobile result | PASS | Chrome added five budgeted supports, ran the vehicle test successfully, saved the win, and measured no 393px overflow |
| Word Search target words, line-selection UI, result save and mobile result | PASS | Chrome found all five visible target words from the generated grid and selected each through the game control, then saved the win with no 393px overflow |
| Snake movement, food target, game result save and mobile result | PASS | Chrome navigated the live canvas snake to food until the level's three-fruit target completed and saved, with no 393px overflow |
| Light Weaver mirror rotation, simulated ray target, result save and mobile result | PASS | Chrome rotated the visible primary mirror, saw the simulated beam light the target, and received the saved result with no 393px overflow |
| Memory Cards all pairs, hints, result save and mobile result | PASS | Chrome used three visual hints, tracked exposed card faces and matched all six pairs through card controls; the win saved with no 393px overflow |
| Treasure Map 320px mobile overflow | PASS | `scrollWidth` did not exceed the 320px viewport |
| Memory Trail 320px mobile overflow | PASS | The 5×5 replay grid fits at 320px (`scrollWidth` 320px) |
| Wildlife Rescue 393px mobile overflow | PASS | Action cards fit; `scrollWidth` equals the viewport width |
| Cipher Cove 320px mobile overflow | PASS | Cipher panel and controls fit; `scrollWidth` equals the 320px viewport |
| Quick Catch 393px mobile overflow | PASS | Catch arena and controls fit; `scrollWidth` equals the 393px viewport |
| Signal Sleuth 320px mobile overflow | PASS | Signal panel and controls fit; `scrollWidth` equals the 320px viewport |
| Market Maker 393px mobile result screen | PASS | Result panel fits within the viewport and its internal layout remains readable; `scrollWidth` equals the viewport |
| Minesweeper 393px mobile overflow | PASS | Board remains within the viewport; `scrollWidth` equals the viewport |
| Number Merge 393px mobile overflow | PASS | The 4×4 board and D-pad remain within the viewport; `scrollWidth` equals the viewport |
| Flow Connect 393px mobile overflow | PASS | The 5×5 active puzzle and connection board remain within the viewport; `scrollWidth` equals the viewport |
| Pattern Pulse 393px mobile result | PASS | The sequence panel and result overlay fit the viewport; `scrollWidth` equals the viewport |
| Story Choices 393px mobile result | PASS | The branch ending and result overlay fit the viewport; `scrollWidth` equals the viewport |
| Word Forge 393px mobile result | PASS | Letter tiles and the result overlay fit the viewport; `scrollWidth` equals the viewport |
| Detektif Emosi 393px mobile result | PASS | Case, clues, response options and result overlay fit; `scrollWidth` equals the viewport |
| Breath Orbit 393px mobile result | PASS | The animated breathing session and result overlay fit; `scrollWidth` equals the viewport |
| Unblock Puzzle 393px mobile result | PASS | The sliding block board and result overlay fit; `scrollWidth` equals the viewport |
| Maze Garden 320px mobile overflow | PASS | `scrollWidth` did not exceed the 320px viewport |
| Sudoku 393px horizontal overflow | PASS | scroll width 394px equals viewport width 394px |
| Console exceptions | PASS | 0 |
| Failed network requests | PASS | 0 after excluding expected navigation cancellation |
| Number Merge first-level target/win path | PASS | Target 256 reached in a real headed Chrome run; evidence: `artifacts/game-qa/number-merge/solve-browser-result.json` and desktop/mobile screenshots |
| Number Merge level unlock and Level 2 launch | PASS | The saved Level 1 win unlocked Level 2; Chrome opened the level map, launched Level 2 with a 4×4 board, and found no console exception or mobile overflow. Evidence: `artifacts/game-qa/number-merge/progression-browser-result.json` |
| Star Route all 30 levels, variation, solvability, completion and save | PASS | Headed Chrome solved every live 5×5 board through visible cells, completed/saved all 30 objectives, and confirmed 30 distinct configurations with no console errors; 393px mobile had no overflow. Evidence: `artifacts/game-qa/star-route/all-30-levels-browser-result.json`. Levels 19–20 were rerun after local rate limiting and both saved successfully. |
| Tutorial rules and demo labels on nine corrected games | PASS | Headed Chrome checked rendered rule steps and interactive demo labels for Cipher Cove, Breath Orbit, Wildlife Rescue, Treasure Map, Number Merge, Unblock Puzzle, Light Weaver, Signal Sleuth and Market Maker; all matched and no browser exceptions occurred. Evidence: `artifacts/game-qa/tutorial-correctness/browser-result.json` |
| Expansion-game listener lifecycle after shared AbortController change | NOT TESTED | Source now aborts per-session listeners on teardown and removes the per-render cleanup-closure retention path. JavaScript syntax and Laravel tests passed; Chrome interaction was intentionally not repeated in this pass to avoid opening another login/test tab. |
| Collapsed guide/leaderboard and mobile horizontal overflow | PASS | Headed Chrome on a reused authenticated tab confirmed both native disclosures are collapsed and 393px emulation has `scrollWidth` equal to viewport width. |
| Market Maker fixed customer budgets and price sensitivity | PASS | Headed Chrome verified a customer left at price 15 versus budget 11; a subsequent sale at price 6 versus budget 6 completed and updated the finance KPIs. Evidence: `artifacts/game-qa/market-maker/existing-session-browser-result.json`. |
| Mobile board auto-focus after Play, first implementation | FAIL | Chrome showed the board remained below the visible region after starting on a 393px viewport (`scrollY=0`, board top 803px). |
| Mobile board auto-focus after direct scroll/fallback revision | NOT TESTED | Source uses a position-based `window.scrollTo` with a reduced-motion-aware fallback. The existing page target was gone. One tab was created for the requested follow-up, but it began at `about:blank`; navigating that same tab to the dashboard did not restore an authenticated session, and the target later disappeared. No credentials were entered and no login form was submitted. This revision remains unverified. |
| Full Laravel regression after the mobile-focus revision | PASS | `php artisan test`: 208 tests and 1,924 assertions passed. `node --check public/js/minigames.js`, every `scripts/*.mjs` syntax check, and `git diff --check` passed. |

Screenshots are actual PNGs captured with Chrome `Page.captureScreenshot`, not generated mockups. This QA run is local only.

