/**
 * Test #5 — Offline mode via Playwright `context.setOffline(true)`.
 *
 * Goal: prove that toggling offline on the remote context actually blocks
 * outbound requests through the BrowserStack session.
 */

const { connect, markSession } = require('../lib/connect');

module.exports = {
  id: '05-offline-mode',
  feature: 'Offline mode',
  group: 'Behaviour',
  async run({ buildName }) {
    const caps = {
      browser: 'chrome',
      browser_version: 'latest',
      os: 'Windows',
      os_version: '11',
      project: 'pw-feature-parity',
      build: buildName,
      name: '05-offline-mode',
    };

    let browser;
    try {
      browser = await connect(caps);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();

      // Step 1: load while online (sanity)
      const onlineResp = await page.goto('https://example.com', { timeout: 20_000 });
      if (!onlineResp || !onlineResp.ok()) {
        const detail = `pre-flight load failed: status=${onlineResp && onlineResp.status()}`;
        await markSession(page, 'failed', detail);
        return { pass: false, detail };
      }

      // Step 2: go offline, expect navigation to fail
      await ctx.setOffline(true);
      let blocked = false;
      let observed = '';
      try {
        await page.goto('https://example.org', { timeout: 8000 });
        observed = 'navigation succeeded despite offline';
      } catch (e) {
        blocked = /ERR_INTERNET_DISCONNECTED|net::ERR|failed|aborted|timeout/i.test(e.message);
        observed = e.message.slice(0, 120);
      }

      await ctx.setOffline(false);
      await markSession(page, blocked ? 'passed' : 'failed', observed);
      return {
        pass: blocked,
        detail: blocked
          ? `offline blocked navigation (${observed})`
          : `offline did NOT block navigation (${observed})`,
      };
    } catch (e) {
      return { pass: false, detail: `connect/run error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
