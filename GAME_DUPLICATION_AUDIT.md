# Mini Game Duplication Audit

Audit basis: inspected the active `MiniGameCatalog`, `MiniGameExpansionCatalog`, `public/js/minigames.js` and the Chrome-rendered game shells on 2026-12-23.

| Pair / cluster | Current core interaction | Assessment |
|---|---|---|
| Block Puzzle / Tile Tactician | Place several shapes on an 8×8 clearing board vs move adjacent numbered tiles into a blank 3×3 slot | Different core rules. Tile Tactician is a sliding permutation puzzle, not block placement. |
| Number Merge / Number Riddle | Slide and merge equal tiles vs infer a numeric sequence rule | Different core rules. Number Riddle still needs broader puzzle types and solution explanation. |
| Memory Cards / Memory Trail / Pattern Pulse | Match hidden pairs vs replay a generated adjacent route on a spatial board vs reproduce an ordered illuminated symbol sequence | Different input goals. Memory Trail now uses a numbered 5×5 preview/replay board while Pattern Pulse uses ordered symbol inputs. |
| Pattern Pulse / Echo Rhythm | Recall sequence order vs timing hits to a beat | Distinct intention. Echo Rhythm's audio/timing gameplay and latency correction remain unverified. |
| Cipher Cove / Logic Lock / Signal Sleuth | Crack a one-to-one alphabet substitution with linguistic clues vs infer a numeric code from exact/misplaced-position feedback vs identify a source from four measurement scans | Different representations and deduction rules. Signal Sleuth has four evidence scans and a unique-source deduction. Its first tested objective passed; multi-level case variety and all difficulty modes remain unverified. |
| Flow Connect / Star Route | Connect multiple endpoint pairs without crossing vs draw one non-repeating, step-limited route through star waypoints while avoiding obstacles | Different objectives and route rules. Star Route now generates distinct per-level layouts with a validated solution under the step budget; all 30 levels were solved and saved in headed Chrome. |
| Maze Garden / Treasure Map / Wildlife Rescue | Maze Garden is generated passage navigation with a key; Treasure Map is a limited-investigation hidden-location search with row/column clues; Wildlife Rescue is now an action-budget incident-response sequence with safety prerequisites | Three different primary loops: route navigation, clue-led search, and response planning. Wildlife Rescue's case variants and scoring still need multi-level gameplay validation. |
| Balance Bridge / Market Maker | Structural placement and load test vs stock, pricing, customer order and cash flow | Different simulation systems. Chrome verified Market Maker restocking, customer budgets, cashier transactions, costs, revenue and the level profit target. |

## Current conclusion

Focused headed-Chrome testing now demonstrates one completed objective/result/save path for every one of the 30 titles. The pairwise mechanics inspected here are distinct at the interaction-rule level. This does not establish 30/30 professional completeness: multiple levels and difficulties, item behavior, expanded case variety, platform coverage, and extensive reference research still need evidence.
