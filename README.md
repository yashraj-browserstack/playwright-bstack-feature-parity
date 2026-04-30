# Playwright × BrowserStack — Feature Parity Audit (Phase 2)

Phase 2 of the BrowserStack-on-Playwright audit programme. Builds on
[`yashraj-browserstack/playwright-bstack-cap-audit`](https://github.com/yashraj-browserstack/playwright-bstack-cap-audit) (Phase 1 — session-level capabilities) and extends it to cover the wider feature-parity matrix from BrowserStack's product surface.

**Scope:** features that are **runnable from inside a Playwright session on BrowserStack**. Anything that requires a different framework (Selenium/Cypress/Puppeteer/TestCafe), real-device hardware, dashboard UX, account admin, third-party integrations, or pure docs/policy review is documented as out-of-scope with the reason — see `out-of-scope.js`.

## Coverage at a glance

|    | Count | Source |
|---|---|---|
| Carried forward from Phase 1 cap audit | 20 | `carry-forward.js` |
| New Phase 2 tests | 9 | `tests/*.js` |
| Out of scope (with documented reason) | ~70 | `out-of-scope.js` |

The full parity matrix had 102 items. Filtering noise (mobile-real-device, dashboard UI, integrations, docs) leaves ~29 things genuinely testable from a Playwright session — split across the 20 carried-forward and 9 new.

## What Phase 2 tests

| # | Feature | Mechanism | Pass criterion |
|---|---|---|---|
| 01 | Test on Firefox | `playwright-firefox` browser cap | UA matches `Firefox` |
| 02 | Test on Safari (WebKit) | `playwright-webkit` on macOS | UA matches `Safari` / `WebKit` |
| 03 | Test on Mac | `chrome` + `os: 'OS X'` | UA matches `Macintosh` |
| 04 | Header injection | Playwright `extraHTTPHeaders` | Header echoed by `httpbin.org/headers` |
| 05 | Offline mode | `context.setOffline(true)` | Subsequent navigation throws `ERR_INTERNET_DISCONNECTED` |
| 06 | Locale | `newContext({ locale: 'fr-FR' })` | `navigator.language` reports `fr-*` |
| 07 | Performance & resource visibility | Playwright request/response listeners + `performance.*` | Counts > 0, navigation timing present |
| 08 | Parallel concurrency | `Promise.all([connect, connect, connect])` | All three sessions reach running state |
| 09 | Session lifecycle | CDP start, browser.close, REST DELETE | `GET 200 → DELETE 200 → GET 404` |

## Run

```bash
git clone https://github.com/yashraj-browserstack/playwright-bstack-feature-parity.git
cd playwright-bstack-feature-parity
npm install
export BROWSERSTACK_USERNAME=<your-username>
export BROWSERSTACK_ACCESS_KEY=<your-access-key>
npm run audit          # ~2-3 minutes for the 9 new tests
node build-report.js   # rebuild md + xlsx from feature-parity-report.json
```

Outputs (gitignored — regenerated each run):
- `feature-parity-report.json` — raw run data (carry-forward + new + metadata)
- `feature-parity-report.md` — human-readable report
- `feature-parity-report.xlsx` — three-sheet workbook (New Phase 2 results / Carry-forward / Out of scope)
- `audit-run.log` — runner stdout

## Important: Playwright version pin

Same as Phase 1: BrowserStack's Playwright CDP endpoint silently closes connections from unsupported client versions (WS 1005, no error message). Pinned to `playwright@1.42.1` and `client.playwrightVersion: '1.42.1'` in `lib/connect.js`. Don't bump without testing.

## Layout

| Path | Purpose |
|---|---|
| `runner.js` | Sequentially executes every test in `tests/` and writes `feature-parity-report.json` |
| `build-report.js` | Renders the JSON to `.md` and `.xlsx` |
| `tests/*.js` | One test per file. Each exports `{ id, feature, group, run({ buildName }) }` |
| `lib/connect.js` | Shared CDP connect, client selection (`chromium`/`firefox`/`webkit`), session-status helper |
| `lib/rest.js` | Minimal BrowserStack Automate REST wrapper used by lifecycle test + reports |
| `carry-forward.js` | Findings from Phase 1 surfaced into the same report so the spreadsheet shows full picture |
| `out-of-scope.js` | The ~70 features intentionally not tested, each with an explicit reason |

## Adding a new test

1. Create `tests/NN-feature-name.js` exporting `{ id, feature, group, async run({ buildName }) }` returning `{ pass, detail }`.
2. Inside `run`, call `connect(caps)` from `lib/connect.js` to open a session, then assert behaviour.
3. Re-run `npm run audit`. The runner picks up the new file automatically.

## Phase 3 candidates (not in this run)

These are testable but skipped here to keep the audit cheap:
- Playwright version matrix probe (currently a single 1.42.1 ✓ / 1.59.1 ✗ data point — formalising would mean installing a dozen versions)
- Queueing behaviour under intentional over-subscription (would burn parallels on the account)
- Network-throttling parity (Playwright's CDP `Network.emulateNetworkConditions` vs BrowserStack `networkProfile`)
- Real-device session smoke (mobile)
- Local tunnel functional test (start the BrowserStackLocal binary, route a private URL, verify reachability)

See `out-of-scope.js` for the full list of items deliberately not run.
