/**
 * Test #2 — Cross-browser: WebKit (Safari) via Playwright (`playwright-webkit`).
 *
 * Goal: prove BrowserStack accepts a Playwright WebKit session on macOS and
 * the UA identifies as Safari/WebKit.
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '02-cross-browser-webkit',
  feature: 'Test on Safari (WebKit)',
  group: 'Cross-browser parity',
  async run({ buildName }) {
    const caps = {
      browser: 'playwright-webkit',
      browser_version: 'latest',
      os: 'OS X',
      os_version: 'Ventura',
      project: 'pw-feature-parity',
      build: buildName,
      name: '02-cross-browser-webkit',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto('https://example.com');
      const ua = await page.evaluate(() => navigator.userAgent);
      const pass = /Safari|WebKit/i.test(ua);
      await markSession(page, pass ? 'passed' : 'failed', `UA=${ua}`);
      return { pass, detail: `userAgent=${ua}` };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
