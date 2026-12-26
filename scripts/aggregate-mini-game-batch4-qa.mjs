import fs from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('artifacts/mini-game-60level-qa');
const slugs = ['tile-tactician', 'signal-sleuth', 'logic-lock', 'treasure-map', 'wildlife-rescue'];
const games = [];
for (const slug of slugs) {
  games.push(JSON.parse(await fs.readFile(path.join(directory, `${slug}-browser-result.json`), 'utf8')));
}
const report = {
  browser: 'Chrome Headless 159 via CDP',
  generatedAt: new Date().toISOString(),
  games,
  exceptions: games.flatMap(game => game.browserErrors?.exceptions || []),
  failedRequests: games.flatMap(game => game.browserErrors?.failedRequests || []),
  passed: games.length === 5 && games.every(game => game.passed),
};
await fs.writeFile(path.join(directory, 'batch4-browser-result.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({
  passed: report.passed,
  games: games.map(game => ({ slug: game.slug, passed: game.passed, winSaved: game.winPassed, viewports: game.checks.filter(check => check.type === 'viewport').length, levels: game.checks.filter(check => check.type === 'level').length })),
  exceptions: report.exceptions.length,
  failedRequests: report.failedRequests.length,
}, null, 2));
if (!report.passed || report.exceptions.length || report.failedRequests.length) process.exitCode = 1;
