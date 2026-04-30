/**
 * Test #6 — Language / Locale via Playwright `newContext({ locale })`.
 *
 * Goal: prove that Playwright's locale option propagates through the
 * BrowserStack CDP session and reflects in `navigator.language`.
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '06-locale',
  feature: 'Language / Locale testing',
  group: 'Behaviour',
  async run({ buildName }) {
    const caps = {
      browser: 'chrome',
      browser_version: 'latest',
      os: 'Windows',
      os_version: '11',
      project: 'pw-feature-parity',
      build: buildName,
      name: '06-locale',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext({ locale: 'fr-FR' });
      const page = await ctx.newPage();
      await page.goto('https://example.com');
      const lang = await page.evaluate(() => navigator.language);
      const langs = await page.evaluate(() => navigator.languages.join(','));
      const pass = /^fr/i.test(lang);
      await markSession(page, pass ? 'passed' : 'failed', `lang=${lang}, langs=${langs}`);
      return { pass, detail: `navigator.language=${lang}, navigator.languages=${langs}` };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
