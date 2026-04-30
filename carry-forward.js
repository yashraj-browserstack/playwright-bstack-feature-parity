/**
 * Findings carried forward from the prior session-capability audit
 * (https://github.com/yashraj-browserstack/playwright-bstack-cap-audit).
 *
 * Every entry here was either positively asserted or affirmatively-absent in
 * the cap audit; we do not re-run them in Phase 2.
 *
 * Each entry maps a feature in the parity matrix to the cap-audit row that
 * settled it.
 */

module.exports = [
  {
    feature: 'Run tests on Playwright',
    group: 'Framework support',
    status: 'covered',
    verdict: 'PASS',
    detail: 'Cap audit ran 31 live Playwright sessions on BrowserStack via direct CDP.',
    sourceRun: 'cap-audit build playwright-cap-audit-cdp-1777215955',
  },
  {
    feature: 'Test on Windows',
    group: 'Cross-OS parity',
    status: 'covered',
    verdict: 'PASS',
    detail: 'Cap audit ran on Windows 11; UA contained "Windows NT 10.0".',
    sourceRun: 'cap-audit row "os + osVersion"',
  },
  {
    feature: 'Test on Chrome',
    group: 'Cross-browser parity',
    status: 'covered',
    verdict: 'PASS',
    detail: 'Cap audit ran on Chrome latest; UA contained "Chrome/".',
    sourceRun: 'cap-audit row "browserName + browserVersion"',
  },
  {
    feature: 'Timezone',
    group: 'Behaviour',
    status: 'covered',
    verdict: 'PASS',
    detail: 'browserstack.timezone: New_York → Intl.DateTimeFormat reported America/New_York.',
    sourceRun: 'cap-audit row "timezone"',
  },
  {
    feature: 'GPS / IP geolocation',
    group: 'Behaviour',
    status: 'covered',
    verdict: 'PASS',
    detail: 'browserstack.geoLocation: US → ipinfo.io country=US.',
    sourceRun: 'cap-audit row "geoLocation"',
  },
  {
    feature: 'Video logs',
    group: 'Logs / artifacts',
    status: 'covered',
    verdict: 'PASS',
    detail: 'browserstack.video: true → REST video_url non-null on every session.',
    sourceRun: 'cap-audit row "video"',
  },
  {
    feature: 'Text logs (browser console)',
    group: 'Logs / artifacts',
    status: 'covered',
    verdict: 'PASS',
    detail: 'browserstack.consoleLogs: verbose → REST browser_console_logs_url non-null.',
    sourceRun: 'cap-audit row "consoleLogs"',
  },
  {
    feature: 'Selenium logs',
    group: 'Logs / artifacts',
    status: 'covered',
    verdict: 'N/A (correctly absent for Playwright)',
    detail: 'Playwright uses CDP, not WebDriver. selenium_logs_url confirmed null in REST.',
    sourceRun: 'cap-audit row "seleniumLogs"',
  },

  // Partial / acknowledged from the cap audit
  {
    feature: 'Network logs (HAR)',
    group: 'Logs / artifacts',
    status: 'covered',
    verdict: 'FAIL — listed for Playwright but no HAR generated',
    detail: 'browserstack.networkLogs: true → REST network_logs_url remained null. ENG-1 in Confluence brief.',
    sourceRun: 'cap-audit row "networkLogs"',
  },
  {
    feature: 'Telemetry logs',
    group: 'Logs / artifacts',
    status: 'covered',
    verdict: 'FAIL — listed for Playwright but no telemetry generated',
    detail: 'browserstack.telemetryLogs: true → REST telemetry_logs_url remained null. ENG-2 in Confluence brief.',
    sourceRun: 'cap-audit row "telemetryLogs"',
  },
  {
    feature: 'Resolution',
    group: 'Behaviour',
    status: 'covered',
    verdict: 'FAIL — capability ignored on Playwright',
    detail: 'browserstack.resolution: 1920x1080 → screen stayed 1280x720. ENG-3 in Confluence brief.',
    sourceRun: 'cap-audit row "resolution"',
  },
  {
    feature: 'Visual logs (debug screenshots)',
    group: 'Logs / artifacts',
    status: 'covered',
    verdict: 'PASS',
    detail: 'browserstack.debug: true → REST logs URL non-null.',
    sourceRun: 'cap-audit row "debug"',
  },
  {
    feature: 'Disable CORS restrictions',
    group: 'Behaviour',
    status: 'covered',
    verdict: 'PASS',
    detail: 'cross-origin fetch succeeded with disableCorsRestrictions: true.',
    sourceRun: 'cap-audit row "disableCorsRestrictions"',
  },
  {
    feature: 'Mask basic auth',
    group: 'Behaviour',
    status: 'covered',
    verdict: 'PASS',
    detail: 'basic-auth navigation returned 200; masking server-side.',
    sourceRun: 'cap-audit row "maskBasicAuth"',
  },
  {
    feature: 'Build dashboard / project + build name grouping',
    group: 'Build management',
    status: 'covered',
    verdict: 'PASS',
    detail: 'projectName + buildName + buildIdentifier all reflected in REST /builds/{id}/sessions.json.',
    sourceRun: 'cap-audit rows "projectName + buildName", "buildIdentifier"',
  },
  {
    feature: 'CLI / REST API for CI/CD',
    group: 'Integrations',
    status: 'covered',
    verdict: 'PASS',
    detail: 'REST /builds.json, /builds/{id}/sessions.json, /sessions/{id}.json all functioned for build/session lookup throughout cap audit.',
    sourceRun: 'cap-audit teardown / verification',
  },
  {
    feature: 'Browser settings (chromeOptions.args)',
    group: 'Behaviour',
    status: 'covered',
    verdict: 'FAIL — args ignored',
    detail: 'chromeOptions.args = [\'--user-agent=AuditCustomUA/1.0\'] did not override navigator.userAgent. PROD-3 in Confluence brief.',
    sourceRun: 'cap-audit row "chromeOptions.args"',
  },
  {
    feature: 'Local tunnel (browserstackLocal)',
    group: 'Connectivity',
    status: 'partial',
    verdict: 'PARTIAL — cap accepted, full effect requires running BS Local binary',
    detail: 'browserstackLocal: false accepted by CDP; functional verification needs an active tunnel (out of scope for this audit).',
    sourceRun: 'cap-audit row "browserstackLocal"',
  },
  {
    feature: 'Playwright version coverage',
    group: 'Framework support',
    status: 'partial',
    verdict: 'PARTIAL — known boundary: 1.42.x works, 1.59.x silently rejected (WS 1005)',
    detail: 'Discovered during cap audit setup. Full version-matrix probe deferred (would require installing each version).',
    sourceRun: 'cap-audit setup notes; ENG-4 in Confluence brief',
  },
  {
    feature: 'Test on IE',
    group: 'Cross-browser parity',
    status: 'covered',
    verdict: 'N/A — Playwright does not support Internet Explorer',
    detail: 'IE-specific caps (ie.driver, ie.compatibility, etc.) are no-ops on any Playwright session.',
    sourceRun: 'cap-audit row "ie.* group"',
  },
];
