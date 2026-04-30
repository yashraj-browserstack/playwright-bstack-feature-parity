/**
 * Minimal BrowserStack Automate REST client.
 * Used to verify session metadata, artifact URLs, and to delete sessions
 * for the lifecycle test.
 */

const https = require('https');

const USERNAME = process.env.BROWSERSTACK_USERNAME;
const ACCESS_KEY = process.env.BROWSERSTACK_ACCESS_KEY;

function bstack(method, path, body) {
  return new Promise((resolve, reject) => {
    const opts = {
      method,
      hostname: 'api.browserstack.com',
      path: `/automate${path}`,
      auth: `${USERNAME}:${ACCESS_KEY}`,
      headers: { Accept: 'application/json' },
    };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
    }
    const req = https.request(opts, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: raw ? JSON.parse(raw) : null });
        } catch {
          resolve({ status: res.statusCode, body: raw });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function findBuild(buildName, retries = 6) {
  for (let i = 0; i < retries; i++) {
    const { body } = await bstack('GET', '/builds.json?limit=20');
    const found = (body || []).find(b => b.automation_build && b.automation_build.name === buildName);
    if (found) return found.automation_build;
    await sleep(5000);
  }
  return null;
}

async function getBuildSessions(buildId) {
  const { body } = await bstack('GET', `/builds/${buildId}/sessions.json?limit=100`);
  return (body || []).map(s => s.automation_session);
}

async function getSession(sessionId) {
  const { body } = await bstack('GET', `/sessions/${sessionId}.json`);
  return body && body.automation_session;
}

async function deleteSession(sessionId) {
  return await bstack('DELETE', `/sessions/${sessionId}.json`);
}

module.exports = { bstack, findBuild, getBuildSessions, getSession, deleteSession, sleep };
