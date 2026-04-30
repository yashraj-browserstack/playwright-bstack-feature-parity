/**
 * CDP connection helpers for BrowserStack Playwright sessions.
 *
 * BrowserStack accepts Playwright clients on a single endpoint:
 *   wss://cdp.browserstack.com/playwright?caps=<url-encoded JSON>
 *
 * The `browser` capability tells the server which engine to spin up:
 *   - browser: 'chrome'              → use playwright.chromium.connect()
 *   - browser: 'edge'                → use playwright.chromium.connect()
 *   - browser: 'playwright-firefox'  → use playwright.firefox.connect()
 *   - browser: 'playwright-webkit'   → use playwright.webkit.connect()
 *
 * IMPORTANT: BrowserStack's CDP silently closes connections from unsupported
 * Playwright client versions (WS code 1005, no error). Pin to 1.42.1 in
 * package.json AND pass client.playwrightVersion in caps.
 */

const playwright = require('playwright');

const USERNAME = process.env.BROWSERSTACK_USERNAME;
const ACCESS_KEY = process.env.BROWSERSTACK_ACCESS_KEY;

if (!USERNAME || !ACCESS_KEY) {
  throw new Error('Set BROWSERSTACK_USERNAME and BROWSERSTACK_ACCESS_KEY');
}

const PINNED_PLAYWRIGHT = '1.42.1';

function buildWsEndpoint(caps) {
  const merged = {
    'browserstack.username': USERNAME,
    'browserstack.accessKey': ACCESS_KEY,
    'client.playwrightVersion': PINNED_PLAYWRIGHT,
    ...caps,
  };
  return `wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(JSON.stringify(merged))}`;
}

function clientFor(browserCap) {
  if (browserCap === 'playwright-firefox') return playwright.firefox;
  if (browserCap === 'playwright-webkit')  return playwright.webkit;
  return playwright.chromium; // 'chrome', 'edge', default
}

async function connect(caps, opts = {}) {
  const endpoint = buildWsEndpoint(caps);
  const client = clientFor(caps.browser);
  return await client.connect({ wsEndpoint: endpoint, timeout: opts.timeout || 90_000 });
}

async function markSession(page, status, reason) {
  try {
    await page.evaluate(
      () => {},
      `browserstack_executor: ${JSON.stringify({
        action: 'setSessionStatus',
        arguments: { status, reason: String(reason || '').slice(0, 250) },
      })}`
    );
  } catch { /* swallow — status is best-effort */ }
}

module.exports = { connect, markSession, buildWsEndpoint, PINNED_PLAYWRIGHT };
