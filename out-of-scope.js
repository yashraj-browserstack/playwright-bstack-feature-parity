/**
 * Items from the parity-matrix list that were intentionally NOT tested in
 * Phase 2, with the reason. These are not failures of the audit; they are
 * out-of-scope for a "Playwright session-level audit on BrowserStack".
 *
 * Buckets:
 *   Other frameworks         — N/A by definition (we are testing Playwright)
 *   Mobile real-device only  — needs a real-device session, not desktop CDP
 *   Dashboard / UX           — product UI feature, not session-runnable
 *   Integrations / admin     — separate auth flows / 3rd-party
 *   Docs / content           — manual review only
 *   Infrastructure required  — needs Local binary, VPN, custom data centre, etc.
 *   Server-side / opaque     — log not exposed to Playwright client
 */

module.exports = [
  // ── Other frameworks ──────────────────────────────────────────────────────
  { feature: 'Run tests on Selenium', bucket: 'Other frameworks', reason: 'Selenium is the parity baseline; not a Playwright-runtime concern.' },
  { feature: 'Run tests on Cypress', bucket: 'Other frameworks', reason: 'Different framework; cannot test from a Playwright session.' },
  { feature: 'Run tests on Puppeteer', bucket: 'Other frameworks', reason: 'Different framework.' },
  { feature: 'Run tests on TestCafe', bucket: 'Other frameworks', reason: 'Different framework.' },
  { feature: 'Run tests on JS Testing API', bucket: 'Other frameworks', reason: 'Generic JS-runner; not Playwright-specific.' },
  { feature: 'Selenium versions coverage', bucket: 'Other frameworks', reason: 'Selenium-specific; N/A for Playwright client matrix.' },
  { feature: 'Cypress version coverage', bucket: 'Other frameworks', reason: 'Cypress-specific.' },

  // ── Mobile real-device only ───────────────────────────────────────────────
  { feature: 'Test on real device', bucket: 'Mobile real-device only', reason: 'Real-device sessions are a separate harness; this audit is desktop CDP.' },
  { feature: 'Test on Asian OEMs', bucket: 'Mobile real-device only', reason: 'Real-device only.' },
  { feature: 'Test with virtual devices', bucket: 'Mobile real-device only', reason: 'Mobile emulator/VM specific.' },
  { feature: 'Test with foldable devices', bucket: 'Mobile real-device only', reason: 'Real-device only.' },
  { feature: 'Test with tablets', bucket: 'Mobile real-device only', reason: 'Real-device only.' },
  { feature: 'Test with Smart TVs', bucket: 'Mobile real-device only', reason: 'Real-device only.' },
  { feature: 'Apple Pay and other wallets', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Biometric authentication', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Image injection', bucket: 'Mobile real-device only', reason: 'Mobile real-device camera/gallery feature.' },
  { feature: 'Video injection', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Audio injection', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Audio capture', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Custom media upload', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Preloaded media libraries', bucket: 'Mobile real-device only', reason: 'Mobile real-device feature.' },
  { feature: 'Device orientation', bucket: 'Mobile real-device only', reason: 'BrowserStack cap is mobile-only; no desktop equivalent.' },
  { feature: 'Network conditions simulation (BS networkProfile / customNetwork)', bucket: 'Mobile real-device only', reason: 'BrowserStack-specific mobile cap. Playwright has its own throttling via CDP, not exercised here.' },
  { feature: 'Device logs', bucket: 'Mobile real-device only', reason: 'Real-device system logs.' },

  // ── Dashboard / UX ────────────────────────────────────────────────────────
  { feature: 'Generate sample code from dashboard', bucket: 'Dashboard / UX', reason: 'UI feature, not session-runnable.' },
  { feature: 'Generate code for configured capability and Browser/OS setting', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Capability builder', bucket: 'Dashboard / UX', reason: 'UI feature; output validated informally during cap audit.' },
  { feature: 'Build dashboard / build insights', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Build-level trends, pass/fail counts', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Quality reports at build/run level', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Build lists and filters', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Session lists and filters', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Historical trends and coverage reports', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Build health reports', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Reliability dashboards', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Quality metrics for a test-suite run', bucket: 'Dashboard / UX', reason: 'UI / reporter integration.' },
  { feature: 'Usage analytics: parallel and queue usage', bucket: 'Dashboard / UX', reason: 'UI feature.' },
  { feature: 'Interactive debugging (live view / interaction)', bucket: 'Dashboard / UX', reason: 'UI streaming feature.' },
  { feature: 'AI-assisted test authoring', bucket: 'Dashboard / UX', reason: 'Authoring UX.' },
  { feature: 'AI-based test healing', bucket: 'Dashboard / UX', reason: 'Authoring/runner UX.' },
  { feature: 'Smart test selection', bucket: 'Dashboard / UX', reason: 'Runner / orchestration UX.' },
  { feature: 'Fail fast', bucket: 'Dashboard / UX', reason: 'Runner / orchestration option.' },
  { feature: 'Auto re-runs', bucket: 'Dashboard / UX', reason: 'Runner / orchestration option.' },
  { feature: 'Prioritising tests', bucket: 'Dashboard / UX', reason: 'Runner / orchestration option.' },

  // ── Integrations / admin ──────────────────────────────────────────────────
  { feature: 'User and group management', bucket: 'Integrations / admin', reason: 'Account-management UI.' },
  { feature: 'Single sign-on, 2FA', bucket: 'Integrations / admin', reason: 'Account-auth flow.' },
  { feature: 'Bug trackers', bucket: 'Integrations / admin', reason: '3rd-party integration.' },
  { feature: 'Project management tools', bucket: 'Integrations / admin', reason: '3rd-party integration.' },
  { feature: 'Collaboration tools', bucket: 'Integrations / admin', reason: '3rd-party integration.' },
  { feature: 'Test management', bucket: 'Integrations / admin', reason: '3rd-party integration.' },
  { feature: 'Analytics tools', bucket: 'Integrations / admin', reason: '3rd-party integration.' },
  { feature: 'LCNC tools', bucket: 'Integrations / admin', reason: '3rd-party integration.' },
  { feature: 'IDE plugins', bucket: 'Integrations / admin', reason: 'Editor extension.' },
  { feature: 'CI/CD integrations', bucket: 'Integrations / admin', reason: 'Plugin/SDK integrations; REST API path proven separately.' },

  // ── Docs / content ────────────────────────────────────────────────────────
  { feature: 'Status page', bucket: 'Docs / content', reason: 'Public status site.' },
  { feature: 'Status subscriptions', bucket: 'Docs / content', reason: 'Notification flow.' },
  { feature: 'Support SLAs', bucket: 'Docs / content', reason: 'Policy.' },
  { feature: 'Docs landing UX', bucket: 'Docs / content', reason: 'Docs structure review.' },
  { feature: 'Basic vs advanced topics coverage', bucket: 'Docs / content', reason: 'Docs review.' },
  { feature: 'Code samples in multiple languages', bucket: 'Docs / content', reason: 'Docs review.' },
  { feature: 'Test University & learning content', bucket: 'Docs / content', reason: 'External content.' },
  { feature: 'Quick integration guides', bucket: 'Docs / content', reason: 'Docs review.' },
  { feature: '"Getting started" flows per framework', bucket: 'Docs / content', reason: 'Docs review.' },
  { feature: 'API references', bucket: 'Docs / content', reason: 'Docs review.' },
  { feature: 'API playground', bucket: 'Docs / content', reason: 'Docs/UX feature.' },

  // ── Infrastructure required ───────────────────────────────────────────────
  { feature: 'IP whitelisting & VPN connectivity', bucket: 'Infrastructure required', reason: 'Customer network setup needed.' },
  { feature: 'Direct access to hosted web apps for testing', bucket: 'Infrastructure required', reason: 'Hosted-app feature; needs an uploaded app.' },
  { feature: 'Data centre region selection', bucket: 'Infrastructure required', reason: 'Cap acceptance only; cannot prove geo-routing without observing remote IP.' },
  { feature: 'GRR', bucket: 'Infrastructure required', reason: 'Acronym unclear; likely Geo-Restricted-Region — needs server-side observation.' },
  { feature: 'Queueing behaviour, max queue timeout', bucket: 'Infrastructure required', reason: 'Requires exceeding parallel limit deliberately; not done to avoid burning the account.' },
  { feature: 'Autoscaling of parallels per need', bucket: 'Infrastructure required', reason: 'Account-level orchestration feature.' },
  { feature: 'Private device support', bucket: 'Infrastructure required', reason: 'Private device pool; needs account configuration.' },
  { feature: 'Dynamic Device Allocation', bucket: 'Infrastructure required', reason: 'Real-device pool orchestration.' },
  { feature: 'RCA Agent', bucket: 'Infrastructure required', reason: 'Service-side analysis; not exposed to Playwright client.' },

  // ── Server-side / opaque ──────────────────────────────────────────────────
  { feature: 'Crash logs', bucket: 'Server-side / opaque', reason: 'Browser/server crash artefacts; not deterministically reproducible.' },
  { feature: 'Terminal logs', bucket: 'Server-side / opaque', reason: 'Server-side log; not exposed via Playwright.' },
  { feature: 'Change date/time', bucket: 'Server-side / opaque', reason: 'No BrowserStack cap, no Playwright-native API; OS-level.' },
];
