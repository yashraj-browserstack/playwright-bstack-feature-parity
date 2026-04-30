/**
 * Test #4 — Header injection via Playwright `extraHTTPHeaders`.
 *
 * Goal: prove Playwright's native header injection works through the
 * BrowserStack CDP session. Verified by hitting httpbin.org/headers and
 * checking the echoed `X-Audit-Test` header.
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '04-header-injection',
  feature: 'Header injection',
  group: 'Behaviour',
  async run({ buildName }) {
    const caps = {
      browser: 'chrome',
      browser_version: 'latest',
      os: 'Windows',
      os_version: '11',
      project: 'pw-feature-parity',
      build: buildName,
      name: '04-header-injection',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext({
        extraHTTPHeaders: { 'X-Audit-Test': 'feature-parity-header' },
      });
      const page = await ctx.newPage();
      const resp = await page.goto('https://httpbin.org/headers');
      const body = await page.evaluate(() => document.body.innerText);
      let headers = {};
      try {
        headers = JSON.parse(body).headers || {};
      } catch { /* no-op */ }
      const echoed = headers['X-Audit-Test'] || headers['x-audit-test'];
      const pass = echoed === 'feature-parity-header';
      await markSession(page, pass ? 'passed' : 'failed',
        pass ? 'X-Audit-Test echoed' : `header NOT echoed; saw keys=${Object.keys(headers).join(',')}`);
      return {
        pass,
        detail: pass
          ? 'X-Audit-Test echoed via httpbin.org/headers'
          : `header NOT echoed (status ${resp && resp.status()}; echoed value=${echoed})`,
      };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
