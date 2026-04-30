/**
 * Test #7 — Frontend performance & resource visibility.
 *
 * Goal: prove that Playwright's native request/response listeners and
 * `performance.timing` API are observable inside a BrowserStack session.
 *
 * Pass criteria: at least 1 request and 1 response captured client-side, and
 * `performance.getEntriesByType('navigation')` returns timing data.
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '07-performance-resources',
  feature: 'Frontend performance & resource visibility',
  group: 'Observability',
  async run({ buildName }) {
    const caps = {
      browser: 'chrome',
      browser_version: 'latest',
      os: 'Windows',
      os_version: '11',
      project: 'pw-feature-parity',
      build: buildName,
      name: '07-performance-resources',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();

      let reqCount = 0;
      let resCount = 0;
      page.on('request', () => { reqCount++; });
      page.on('response', () => { resCount++; });

      await page.goto('https://example.com');
      await page.evaluate(async () => {
        await fetch('https://httpbin.org/get').catch(() => {});
      });

      const navTiming = await page.evaluate(() => {
        const e = performance.getEntriesByType('navigation')[0];
        if (!e) return null;
        return { duration: e.duration, type: e.type, transferSize: e.transferSize };
      });
      const resourceCount = await page.evaluate(() => performance.getEntriesByType('resource').length);

      const pass = reqCount > 0 && resCount > 0 && !!navTiming;
      const detail = `requests=${reqCount}, responses=${resCount}, navTiming=${navTiming ? 'present' : 'missing'}, resources=${resourceCount}`;
      await markSession(page, pass ? 'passed' : 'failed', detail);
      return { pass, detail };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
