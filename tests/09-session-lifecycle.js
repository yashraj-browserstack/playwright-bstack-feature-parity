/**
 * Test #9 — Test session lifecycle (Start / Stop / Delete).
 *
 * Goal: prove the canonical session-management lifecycle works for a
 * Playwright BrowserStack session:
 *   1. Start a session (CDP connect)
 *   2. Capture its hashed_id via the executor bridge
 *   3. Stop it cleanly (browser.close)
 *   4. Verify it appears in REST /sessions/{id}.json with status 'done' / 'completed'
 *   5. Delete it via REST DELETE /sessions/{id}.json
 *   6. Verify subsequent GET returns 404 / 'session not found'
 */

const { connect, markSession } = require('../lib/connect');
const { bstack, sleep } = require('../lib/rest');

module.exports = {
  id: '09-session-lifecycle',
  feature: 'Test Session Lifecycle (Start, Stop, Delete)',
  group: 'Orchestration',
  async run({ buildName }) {
    const caps = {
      browser: 'chrome',
      browser_version: 'latest',
      os: 'Windows',
      os_version: '11',
      project: 'pw-feature-parity',
      build: buildName,
      name: '09-session-lifecycle',
    };

    let browser, sessionId;
    try {
      // 1. Start
      browser = await connect(caps);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto('https://example.com');

      // 2. Capture hashed_id via executor bridge
      try {
        const out = await page.evaluate(
          () => {},
          `browserstack_executor: ${JSON.stringify({ action: 'getSessionDetails' })}`
        );
        const parsed = typeof out === 'string' ? JSON.parse(out) : out;
        if (parsed && parsed.hashed_id) sessionId = parsed.hashed_id;
      } catch { /* fall back to REST lookup below */ }

      await markSession(page, 'passed', '09-session-lifecycle');

      // 3. Stop
      await browser.close();
      browser = null;

      // Give BS a moment to finalise the session
      await sleep(8000);

      // If we didn't grab the id from the executor, fall back to a build lookup
      if (!sessionId) {
        const { body: builds } = await bstack('GET', '/builds.json?limit=20');
        const build = (builds || []).find(b => b.automation_build && b.automation_build.name === buildName);
        if (build) {
          const { body: rawSessions } = await bstack('GET', `/builds/${build.automation_build.hashed_id}/sessions.json?limit=100`);
          const found = (rawSessions || []).map(s => s.automation_session)
            .find(s => s.name === '09-session-lifecycle');
          if (found) sessionId = found.hashed_id;
        }
      }

      if (!sessionId) {
        return { pass: false, detail: 'could not determine sessionId for lifecycle verification' };
      }

      // 4. Verify GET sees a finalised session
      const { status: getStatus, body: sessionDetails } = await bstack('GET', `/sessions/${sessionId}.json`);
      const sess = sessionDetails && sessionDetails.automation_session;
      const sessStatus = sess && sess.status;

      // 5. Delete
      const { status: delStatus, body: delBody } = await bstack('DELETE', `/sessions/${sessionId}.json`);

      // 6. Verify GET now reflects deletion (typically 404 or empty)
      await sleep(2000);
      const { status: postDelStatus } = await bstack('GET', `/sessions/${sessionId}.json`);

      const lifecycleOk =
        getStatus === 200 &&
        !!sess &&
        ['done', 'completed', 'passed', 'failed'].includes(String(sessStatus).toLowerCase()) &&
        (delStatus >= 200 && delStatus < 300) &&
        (postDelStatus === 404 || postDelStatus >= 400);

      return {
        pass: lifecycleOk,
        detail: `start✓ stop✓ getStatus=${getStatus} sessionStatus=${sessStatus} ` +
                `deleteStatus=${delStatus} postDeleteGet=${postDelStatus}`,
      };
    } catch (e) {
      return { pass: false, detail: `error: ${e.message}` };
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  },
};
