/**
 * Phase 2 feature-parity audit runner.
 *
 * Loads every test in ./tests, runs them serially (each test internally may
 * spawn parallel sessions), and writes feature-parity-report.json.
 *
 * Carry-forward findings (from the prior cap audit) are merged into the same
 * report so the final spreadsheet/markdown shows full coverage at a glance.
 */

const fs = require('fs');
const path = require('path');

const USERNAME = process.env.BROWSERSTACK_USERNAME;
const ACCESS_KEY = process.env.BROWSERSTACK_ACCESS_KEY;

if (!USERNAME || !ACCESS_KEY) {
  console.error('Set BROWSERSTACK_USERNAME and BROWSERSTACK_ACCESS_KEY');
  process.exit(1);
}

const BUILD_NAME = process.env.BUILD_NAME || `pw-feature-parity-${Date.now()}`;

const carryForward = require('./carry-forward');

const testsDir = path.join(__dirname, 'tests');
const tests = fs.readdirSync(testsDir)
  .filter(f => /^\d.*\.js$/.test(f))
  .sort()
  .map(f => require(path.join(testsDir, f)));

(async () => {
  console.log(`\n▶ Phase 2 feature-parity audit — build "${BUILD_NAME}"`);
  console.log(`  ${tests.length} new tests to run; ${carryForward.length} findings carried forward from cap audit\n`);

  const newResults = [];
  for (const t of tests) {
    process.stdout.write(`  [${t.id}] ${t.feature.padEnd(45)} `);
    const t0 = Date.now();
    let r;
    try {
      r = await t.run({ buildName: BUILD_NAME });
    } catch (e) {
      r = { pass: false, detail: `runner error: ${e.message}` };
    }
    const ms = Date.now() - t0;
    const mark = r.pass ? '✓' : '✗';
    console.log(`${mark} (${(ms / 1000).toFixed(1)}s) ${(r.detail || '').slice(0, 100)}`);
    newResults.push({
      id: t.id,
      feature: t.feature,
      group: t.group,
      durationMs: ms,
      ...r,
    });
  }

  const report = {
    timestamp: new Date().toISOString(),
    build: BUILD_NAME,
    carryForwardCount: carryForward.length,
    newCount: newResults.length,
    carryForward,
    newResults,
  };

  fs.writeFileSync('feature-parity-report.json', JSON.stringify(report, null, 2));
  console.log(`\n✅ Report written: feature-parity-report.json`);
  console.log(`Run \`node build-report.js\` to render the spreadsheet and markdown summary.`);
})().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
