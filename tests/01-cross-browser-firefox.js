/**
 * Test #1 — Cross-browser: Firefox via Playwright (`playwright-firefox`).
 *
 * Goal: prove BrowserStack accepts a Playwright Firefox session and the UA
 * actually identifies as Firefox.
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '01-cross-browser-firefox',
  feature: 'Test on Firefox',
  group: 'Cross-browser parity',
  async run({ buildName }) {
    const caps = {
      browser: 'playwright-firefox',
      browser_version: 'latest',
      os: 'Windows',
      os_version: '11',
      project: 'pw-feature-parity',
      build: buildName,
      name: '01-cross-browser-firefox',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto('https://example.com');
      const ua = await page.evaluate(() => navigator.userAgent);
      const pass = /Firefox/i.test(ua);
      await markSession(page, pass ? 'passed' : 'failed', `UA=${ua}`);
      return { pass, detail: `userAgent=${ua}` };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
