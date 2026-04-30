# Playwright × BrowserStack — Feature Parity Audit (Phase 2)

Build: `pw-feature-parity-1777528950` · Run: 2026-04-30T06:04:17.243Z

Phase 1 = session-capability audit (separate repo). Phase 2 = this run.

## Headline

- Carry-forward (cap audit): 20 — 12 PASS, 4 FAIL, 2 N/A, 2 PARTIAL
- New Phase 2 tests: 9 — 9 PASS, 0 FAIL
- Out of scope (documented): 77

## New Phase 2 results

| ID | Feature | Group | Verdict | Detail |
|---|---|---|---|---|
| 01-cross-browser-firefox | Test on Firefox | Cross-browser parity | ✅ PASS | userAgent=Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:148.0) Gecko/20100101 Firefox/148.0 |
| 02-cross-browser-webkit | Test on Safari (WebKit) | Cross-browser parity | ✅ PASS | userAgent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15 |
| 03-cross-os-macos | Test on Mac | Cross-OS parity | ✅ PASS | userAgent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36 |
| 04-header-injection | Header injection | Behaviour | ✅ PASS | X-Audit-Test echoed via httpbin.org/headers |
| 05-offline-mode | Offline mode | Behaviour | ✅ PASS | offline blocked navigation (page.goto: net::ERR_INTERNET_DISCONNECTED at https://example.org/
Call log:
  - navigating to "https://example.org/", wa) |
| 06-locale | Language / Locale testing | Behaviour | ✅ PASS | navigator.language=fr-FR, navigator.languages=fr-FR |
| 07-performance-resources | Frontend performance & resource visibility | Observability | ✅ PASS | requests=2, responses=2, navTiming=present, resources=2 |
| 08-parallel-sessions | Parallel / concurrency configuration | Orchestration | ✅ PASS | 3/3 parallel sessions OK in 10041ms (individual: 8518ms \| 9317ms \| 10038ms) |
| 09-session-lifecycle | Test Session Lifecycle (Start, Stop, Delete) | Orchestration | ✅ PASS | start✓ stop✓ getStatus=200 sessionStatus=passed deleteStatus=200 postDeleteGet=404 |

## Carry-forward findings (from cap audit)

| Feature | Group | Verdict | Detail | Source |
|---|---|---|---|---|
| Run tests on Playwright | Framework support | PASS | Cap audit ran 31 live Playwright sessions on BrowserStack via direct CDP. | cap-audit build playwright-cap-audit-cdp-1777215955 |
| Test on Windows | Cross-OS parity | PASS | Cap audit ran on Windows 11; UA contained "Windows NT 10.0". | cap-audit row "os + osVersion" |
| Test on Chrome | Cross-browser parity | PASS | Cap audit ran on Chrome latest; UA contained "Chrome/". | cap-audit row "browserName + browserVersion" |
| Timezone | Behaviour | PASS | browserstack.timezone: New_York → Intl.DateTimeFormat reported America/New_York. | cap-audit row "timezone" |
| GPS / IP geolocation | Behaviour | PASS | browserstack.geoLocation: US → ipinfo.io country=US. | cap-audit row "geoLocation" |
| Video logs | Logs / artifacts | PASS | browserstack.video: true → REST video_url non-null on every session. | cap-audit row "video" |
| Text logs (browser console) | Logs / artifacts | PASS | browserstack.consoleLogs: verbose → REST browser_console_logs_url non-null. | cap-audit row "consoleLogs" |
| Selenium logs | Logs / artifacts | N/A (correctly absent for Playwright) | Playwright uses CDP, not WebDriver. selenium_logs_url confirmed null in REST. | cap-audit row "seleniumLogs" |
| Network logs (HAR) | Logs / artifacts | FAIL — listed for Playwright but no HAR generated | browserstack.networkLogs: true → REST network_logs_url remained null. ENG-1 in Confluence brief. | cap-audit row "networkLogs" |
| Telemetry logs | Logs / artifacts | FAIL — listed for Playwright but no telemetry generated | browserstack.telemetryLogs: true → REST telemetry_logs_url remained null. ENG-2 in Confluence brief. | cap-audit row "telemetryLogs" |
| Resolution | Behaviour | FAIL — capability ignored on Playwright | browserstack.resolution: 1920x1080 → screen stayed 1280x720. ENG-3 in Confluence brief. | cap-audit row "resolution" |
| Visual logs (debug screenshots) | Logs / artifacts | PASS | browserstack.debug: true → REST logs URL non-null. | cap-audit row "debug" |
| Disable CORS restrictions | Behaviour | PASS | cross-origin fetch succeeded with disableCorsRestrictions: true. | cap-audit row "disableCorsRestrictions" |
| Mask basic auth | Behaviour | PASS | basic-auth navigation returned 200; masking server-side. | cap-audit row "maskBasicAuth" |
| Build dashboard / project + build name grouping | Build management | PASS | projectName + buildName + buildIdentifier all reflected in REST /builds/{id}/sessions.json. | cap-audit rows "projectName + buildName", "buildIdentifier" |
| CLI / REST API for CI/CD | Integrations | PASS | REST /builds.json, /builds/{id}/sessions.json, /sessions/{id}.json all functioned for build/session lookup throughout cap audit. | cap-audit teardown / verification |
| Browser settings (chromeOptions.args) | Behaviour | FAIL — args ignored | chromeOptions.args = ['--user-agent=AuditCustomUA/1.0'] did not override navigator.userAgent. PROD-3 in Confluence brief. | cap-audit row "chromeOptions.args" |
| Local tunnel (browserstackLocal) | Connectivity | PARTIAL — cap accepted, full effect requires running BS Local binary | browserstackLocal: false accepted by CDP; functional verification needs an active tunnel (out of scope for this audit). | cap-audit row "browserstackLocal" |
| Playwright version coverage | Framework support | PARTIAL — known boundary: 1.42.x works, 1.59.x silently rejected (WS 1005) | Discovered during cap audit setup. Full version-matrix probe deferred (would require installing each version). | cap-audit setup notes; ENG-4 in Confluence brief |
| Test on IE | Cross-browser parity | N/A — Playwright does not support Internet Explorer | IE-specific caps (ie.driver, ie.compatibility, etc.) are no-ops on any Playwright session. | cap-audit row "ie.* group" |

## Out of scope (not testable from a Playwright session)

### Other frameworks

- **Run tests on Selenium** — Selenium is the parity baseline; not a Playwright-runtime concern.
- **Run tests on Cypress** — Different framework; cannot test from a Playwright session.
- **Run tests on Puppeteer** — Different framework.
- **Run tests on TestCafe** — Different framework.
- **Run tests on JS Testing API** — Generic JS-runner; not Playwright-specific.
- **Selenium versions coverage** — Selenium-specific; N/A for Playwright client matrix.
- **Cypress version coverage** — Cypress-specific.

### Mobile real-device only

- **Test on real device** — Real-device sessions are a separate harness; this audit is desktop CDP.
- **Test on Asian OEMs** — Real-device only.
- **Test with virtual devices** — Mobile emulator/VM specific.
- **Test with foldable devices** — Real-device only.
- **Test with tablets** — Real-device only.
- **Test with Smart TVs** — Real-device only.
- **Apple Pay and other wallets** — Mobile real-device feature.
- **Biometric authentication** — Mobile real-device feature.
- **Image injection** — Mobile real-device camera/gallery feature.
- **Video injection** — Mobile real-device feature.
- **Audio injection** — Mobile real-device feature.
- **Audio capture** — Mobile real-device feature.
- **Custom media upload** — Mobile real-device feature.
- **Preloaded media libraries** — Mobile real-device feature.
- **Device orientation** — BrowserStack cap is mobile-only; no desktop equivalent.
- **Network conditions simulation (BS networkProfile / customNetwork)** — BrowserStack-specific mobile cap. Playwright has its own throttling via CDP, not exercised here.
- **Device logs** — Real-device system logs.

### Dashboard / UX

- **Generate sample code from dashboard** — UI feature, not session-runnable.
- **Generate code for configured capability and Browser/OS setting** — UI feature.
- **Capability builder** — UI feature; output validated informally during cap audit.
- **Build dashboard / build insights** — UI feature.
- **Build-level trends, pass/fail counts** — UI feature.
- **Quality reports at build/run level** — UI feature.
- **Build lists and filters** — UI feature.
- **Session lists and filters** — UI feature.
- **Historical trends and coverage reports** — UI feature.
- **Build health reports** — UI feature.
- **Reliability dashboards** — UI feature.
- **Quality metrics for a test-suite run** — UI / reporter integration.
- **Usage analytics: parallel and queue usage** — UI feature.
- **Interactive debugging (live view / interaction)** — UI streaming feature.
- **AI-assisted test authoring** — Authoring UX.
- **AI-based test healing** — Authoring/runner UX.
- **Smart test selection** — Runner / orchestration UX.
- **Fail fast** — Runner / orchestration option.
- **Auto re-runs** — Runner / orchestration option.
- **Prioritising tests** — Runner / orchestration option.

### Integrations / admin

- **User and group management** — Account-management UI.
- **Single sign-on, 2FA** — Account-auth flow.
- **Bug trackers** — 3rd-party integration.
- **Project management tools** — 3rd-party integration.
- **Collaboration tools** — 3rd-party integration.
- **Test management** — 3rd-party integration.
- **Analytics tools** — 3rd-party integration.
- **LCNC tools** — 3rd-party integration.
- **IDE plugins** — Editor extension.
- **CI/CD integrations** — Plugin/SDK integrations; REST API path proven separately.

### Docs / content

- **Status page** — Public status site.
- **Status subscriptions** — Notification flow.
- **Support SLAs** — Policy.
- **Docs landing UX** — Docs structure review.
- **Basic vs advanced topics coverage** — Docs review.
- **Code samples in multiple languages** — Docs review.
- **Test University & learning content** — External content.
- **Quick integration guides** — Docs review.
- **"Getting started" flows per framework** — Docs review.
- **API references** — Docs review.
- **API playground** — Docs/UX feature.

### Infrastructure required

- **IP whitelisting & VPN connectivity** — Customer network setup needed.
- **Direct access to hosted web apps for testing** — Hosted-app feature; needs an uploaded app.
- **Data centre region selection** — Cap acceptance only; cannot prove geo-routing without observing remote IP.
- **GRR** — Acronym unclear; likely Geo-Restricted-Region — needs server-side observation.
- **Queueing behaviour, max queue timeout** — Requires exceeding parallel limit deliberately; not done to avoid burning the account.
- **Autoscaling of parallels per need** — Account-level orchestration feature.
- **Private device support** — Private device pool; needs account configuration.
- **Dynamic Device Allocation** — Real-device pool orchestration.
- **RCA Agent** — Service-side analysis; not exposed to Playwright client.

### Server-side / opaque

- **Crash logs** — Browser/server crash artefacts; not deterministically reproducible.
- **Terminal logs** — Server-side log; not exposed via Playwright.
- **Change date/time** — No BrowserStack cap, no Playwright-native API; OS-level.
