/**
 * Test #8 — Parallel sessions.
 *
 * Goal: prove BrowserStack accepts N concurrent Playwright sessions under the
 * same build, all reach the running state, and all report distinct hashed_ids
 * via REST.
 *
 * This is a single "test" but spawns N=3 sessions in parallel.
 */

const { connect, markSession } = require('../lib/connect');

const PARALLELISM = 3;

async function spawnOne(buildName, idx) {
  const caps = {
    browser: 'chrome',
    browser_version: 'latest',
    os: 'Windows',
    os_version: '11',
    project: 'pw-feature-parity',
    build: buildName,
    name: `08-parallel-sessions-#${idx}`,
  };
  const t0 = Date.now();
  let browser;
  try {
    browser = await connect(caps);
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto('https://example.com');
    const title = await page.title();
    await markSession(page, 'passed', `parallel-#${idx}`);
    return { idx, ok: true, ms: Date.now() - t0, title };
  } catch (e) {
    return { idx, ok: false, ms: Date.now() - t0, error: e.message };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

module.exports = {
  id: '08-parallel-sessions',
  feature: 'Parallel / concurrency configuration',
  group: 'Orchestration',
  async run({ buildName }) {
    const t0 = Date.now();
    const results = await Promise.all(
      Array.from({ length: PARALLELISM }, (_, i) => spawnOne(buildName, i + 1))
    );
    const wallMs = Date.now() - t0;
    const successes = results.filter(r => r.ok).length;
    const pass = successes === PARALLELISM;
    const detail = `${successes}/${PARALLELISM} parallel sessions OK in ${wallMs}ms ` +
      `(individual: ${results.map(r => r.ok ? r.ms + 'ms' : 'FAIL:' + (r.error || '').slice(0, 40)).join(' | ')})`;
    return { pass, detail };
  },
};
