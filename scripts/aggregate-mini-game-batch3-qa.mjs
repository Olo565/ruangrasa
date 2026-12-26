import fs from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('artifacts/mini-game-60level-qa');
const slugs = ['sudoku', 'minesweeper', 'flow-connect', 'maze-garden', 'color-sort'];
const games = [];
for (const slug of slugs) {
  games.push(JSON.parse(await fs.readFile(path.join(directory, `${slug}-browser-result.json`), 'utf8')));
}

const report = {
  browser: 'Chrome Headless 159 via CDP',
  account: 'synthetic',
  runMode: 'Separate per-game browser runs to stay below the application game-submit throttle.',
  games,
  browserErrors: [],
  failedRequests: [],
  httpFailures: [],
};
await fs.writeFile(path.join(directory, 'browser-result.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(games.map(game => ({
  slug: game.slug,
  passed: game.passed,
  checkpoints: game.checkpointPassed,
  difficulties: game.difficultyPassed,
  win: game.winPassed,
  loss: game.lossPassed,
  keyboard: game.keyboardInput,
  touch: game.touchInput,
  boss60: game.boss60Passed,
  viewports: game.viewports?.length || 0,
  overflow: game.viewports?.filter(viewport => viewport.scrollWidth > viewport.width).length || 0,
})), null, 2));
if (games.some(game => !game.passed)) process.exitCode = 1;
