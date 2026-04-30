/**
 * Test #3 — Cross-OS: macOS / Chrome.
 *
 * Goal: prove BrowserStack accepts a Playwright Chromium session on macOS
 * (the cap audit only covered Windows).
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '03-cross-os-macos',
  feature: 'Test on Mac',
  group: 'Cross-OS parity',
  async run({ buildName }) {
    const caps = {
      browser: 'chrome',
      browser_version: 'latest',
      os: 'OS X',
      os_version: 'Ventura',
      project: 'pw-feature-parity',
      build: buildName,
      name: '03-cross-os-macos',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto('https://example.com');
      const ua = await page.evaluate(() => navigator.userAgent);
      const pass = /Mac OS X|Macintosh/i.test(ua);
      await markSession(page, pass ? 'passed' : 'failed', `UA=${ua}`);
      return { pass, detail: `userAgent=${ua}` };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
