# Mini Game Reference Research

Status: research ledger for the current rebuild. A source is marked **checked** only when it was opened and its rules were inspected in this task. Mobile-app store links and search-result URLs are not treated as playable-game evidence.

| Game | Reference | Research status / notes |
|---|---|---|
| Block Puzzle | [Official Block Blast](https://www.blockblast.com/) | **Checked.** Official page describes drag-and-drop block placement and strategic line-clearing at a high level; it does not expose playable gameplay in the browser. |
| Number Merge | [2048](https://play2048.co/) | **Checked.** Browser page requires JavaScript; core sliding and equal-tile merge model is the reference. |
| Sudoku | [Sudoku.com](https://sudoku.com/) | **Checked.** Inspected 9×9 row/column/3×3 rules, difficulty menu, notes, undo, erase, hint, timer and mistake UI. |
| Minesweeper | [Minesweeper Online gameplay help](https://classic.minesweeper.online/help/gameplay) | **Checked.** Inspected safe-cell reveal, flags, adjacent mine counts, chording, timer and mine counter. |
| Memory Cards | [CrazyGames Memory Match](https://www.crazygames.com/game/memory-match) | **Not accessible through research browser.** A directly playable replacement reference is still required. |
| Flow Connect | [Big Duck Games: Flow Free / Bridges](https://www.bigduckgames.com/flowfree) | **Checked.** The developer documents paired same-colour paths, full-board coverage, and that paths cannot cross or overlap. The Bridges variant can cross at marked bridge cells; RuangRasa Flow Connect currently uses base non-crossing rules. |
| Unblock Puzzle | [Kiragames FAQ](https://www.kiragames.com/faq.html) | **Checked.** Inspected orientation-constrained sliding blocks, red target block and exit, move tracking and hint guidance. |
| Word Search | [CrazyGames Word Search](https://www.crazygames.com/game/word-search) | **Checked.** Inspected straight-line words in horizontal, vertical, diagonal and reverse directions, drag selection and themed word sets. |
| Color Sort | [Color Sort listing](https://play.google.com/store/apps/details?id=br.com.bgsoft.colorsort) | **Not checked in this pass.** Store listing alone is insufficient; gameplay needs a playable or official demonstration reference. |
| Snake | [PlaySnake](https://playsnake.org/) | **Checked.** Inspected classic food pursuit, growing tail, collision avoidance and speed/level choices. |
| Detektif Emosi | [IMD Emotional Code](https://www.imd.org/ibyimd/brain-circuits/social-judgment-emotional-intelligence/) | **Checked.** IMD describes a word-to-face emotion matching activity and frames social judgment as recognizing others’ emotions. The interactive game link itself is inaccessible from the research browser. RuangRasa’s case/clue/response format is an original extension, not a validated assessment. |
| Pattern Pulse | [Sequence-memory search](https://play.google.com/store/search?q=Simon%20Says%20Memory%20Game&c=apps) | **Not checked.** |
| Cipher Cove | [Cryptogram puzzle rules](https://cryptogram-puzzles.com/) | **Checked.** The reference uses one-to-one letter substitution, preserves repeated-letter consistency and uses linguistic pattern clues. RuangRasa now generates a level-specific substitution alphabet and exposes optional mapping hints. |
| Word Forge | [Word Connect search](https://play.google.com/store/search?q=Word%20Connect%20Game&c=apps) | **Not checked.** |
| Memory Trail | [Path-memory search](https://play.google.com/store/search?q=Path%20Memory%20Puzzle&c=apps) | **Not checked.** |
| Maze Garden | [Maze puzzle search](https://play.google.com/store/search?q=Labyrinth%20Maze%20Puzzle&c=apps) | **Not checked.** |
| Star Route | [Star path puzzle search](https://play.google.com/store/search?q=Path%20Puzzle%20Connect%20Stars&c=apps) | **Not checked.** |
| Light Weaver | [Laser reflection puzzle search](https://play.google.com/store/search?q=laser%20reflection%20puzzle&c=apps) | **Not checked.** |
| Quick Catch | [Human Benchmark reaction test](https://humanbenchmark.com/tests/reactiontime) | **Not checked.** Reaction-time benchmark is only a partial reference for a catch/avoid arcade game. |
| Echo Rhythm | [Rhythm memory search](https://play.google.com/store/search?q=Simon%20Rhythm%20Memory%20Game&c=apps) | **Not checked.** |
| Story Choices | [Interactive story search](https://play.google.com/store/search?q=interactive%20story%20games&c=apps) | **Not checked.** |
| Balance Bridge | [Steam bridge-constructor search](https://store.steampowered.com/search/?term=bridge%20constructor) | **Not checked.** |
| Number Riddle | [Math Riddles search](https://play.google.com/store/search?q=Math%20Riddles&c=apps) | **Not checked.** |
| Tile Tactician | [Tile logic search](https://play.google.com/store/search?q=tile%20logic%20puzzle&c=apps) | **Not checked.** |
| Signal Sleuth | [Signal logic search](https://play.google.com/store/search?q=logic%20signal%20puzzle&c=apps) | **Not checked.** |
| Breath Orbit | [Breathing exercise search](https://play.google.com/store/search?q=breathing%20exercise%20app&c=apps) | **Not checked.** |
| Treasure Map | [Treasure hunt search](https://play.google.com/store/search?q=treasure%20hunt%20puzzle%20game&c=apps) | **Not checked.** |
| Logic Lock | [Hasbro Mastermind rules](https://www.hasbro.com/common/documents/430e4f3f6bfd10148a8ef35124427085/E0A7EB4950569047F5C0080A51F685F8.pdf) | **Checked.** Guesses retain position, with separate feedback counts for exact-position and correct-but-misplaced code elements. |
| Wildlife Rescue | [Animal rescue search](https://play.google.com/store/search?q=animal%20rescue%20puzzle%20game&c=apps) | **Not checked.** |
| Market Maker | [Supermarket Simulator search](https://play.google.com/store/search?q=Supermarket%20Simulator&c=apps) | **Not checked.** The two supplementary store searches from the brief are also not checked. |

## Findings that informed this change

- Sudoku's reference has row, column and box rules, cell selection, difficulty, notes, undo, erase, hints, a timer and a mistake counter. RuangRasa now adds peer/digit highlighting, pencil notes, undo and erase to its generated unique-solution board; five difficulty choices are exposed.
- Existing Star Route enforced one hard-coded path despite presenting route planning. The path restriction was removed; the player now chooses a non-repeating adjacent route under a move budget and must collect both intermediate stars before the gate.
- This file is not a claim that all 30 references have been researched. The remaining entries must be inspected before their redesign is considered reference-complete.
