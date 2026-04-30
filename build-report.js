/**
 * Render the feature-parity report:
 *   - feature-parity-report.md (human-readable)
 *   - feature-parity-report.xlsx (3 sheets: Carry-forward, New tests, Out-of-scope)
 */

const fs = require('fs');
const ExcelJS = require('exceljs');

const report = JSON.parse(fs.readFileSync('feature-parity-report.json', 'utf8'));
const outOfScope = require('./out-of-scope');

// ── Markdown ────────────────────────────────────────────────────────────────
function md() {
  const lines = [];
  lines.push('# Playwright × BrowserStack — Feature Parity Audit (Phase 2)');
  lines.push('');
  lines.push(`Build: \`${report.build}\` · Run: ${report.timestamp}`);
  lines.push('');
  lines.push('Phase 1 = session-capability audit (separate repo). Phase 2 = this run.');
  lines.push('');
  lines.push('## Headline');
  lines.push('');
  const passNew = report.newResults.filter(r => r.pass).length;
  const failNew = report.newResults.length - passNew;
  const passCF = report.carryForward.filter(r => /PASS/i.test(r.verdict)).length;
  const failCF = report.carryForward.filter(r => /FAIL/i.test(r.verdict)).length;
  const naCF = report.carryForward.filter(r => /N\/A/i.test(r.verdict)).length;
  const partialCF = report.carryForward.filter(r => /PARTIAL/i.test(r.verdict)).length;
  lines.push(`- Carry-forward (cap audit): ${report.carryForward.length} — ${passCF} PASS, ${failCF} FAIL, ${naCF} N/A, ${partialCF} PARTIAL`);
  lines.push(`- New Phase 2 tests: ${report.newResults.length} — ${passNew} PASS, ${failNew} FAIL`);
  lines.push(`- Out of scope (documented): ${outOfScope.length}`);
  lines.push('');

  lines.push('## New Phase 2 results');
  lines.push('');
  lines.push('| ID | Feature | Group | Verdict | Detail |');
  lines.push('|---|---|---|---|---|');
  for (const r of report.newResults) {
    const v = r.pass ? '✅ PASS' : '❌ FAIL';
    lines.push(`| ${r.id} | ${r.feature} | ${r.group} | ${v} | ${(r.detail || '').replace(/\|/g, '\\|').slice(0, 200)} |`);
  }
  lines.push('');

  lines.push('## Carry-forward findings (from cap audit)');
  lines.push('');
  lines.push('| Feature | Group | Verdict | Detail | Source |');
  lines.push('|---|---|---|---|---|');
  for (const r of report.carryForward) {
    lines.push(`| ${r.feature} | ${r.group} | ${r.verdict} | ${r.detail.replace(/\|/g, '\\|')} | ${r.sourceRun} |`);
  }
  lines.push('');

  lines.push('## Out of scope (not testable from a Playwright session)');
  lines.push('');
  const byBucket = {};
  for (const o of outOfScope) {
    byBucket[o.bucket] = byBucket[o.bucket] || [];
    byBucket[o.bucket].push(o);
  }
  for (const bucket of Object.keys(byBucket)) {
    lines.push(`### ${bucket}`);
    lines.push('');
    for (const o of byBucket[bucket]) {
      lines.push(`- **${o.feature}** — ${o.reason}`);
    }
    lines.push('');
  }

  fs.writeFileSync('feature-parity-report.md', lines.join('\n'));
  console.log('Wrote feature-parity-report.md');
}

// ── Excel ───────────────────────────────────────────────────────────────────
async function xlsx() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'playwright-bstack-feature-parity';
  wb.created = new Date();

  const sNew = wb.addWorksheet('New Phase 2 results');
  sNew.columns = [
    { header: 'ID', key: 'id', width: 28 },
    { header: 'Feature', key: 'feature', width: 38 },
    { header: 'Group', key: 'group', width: 22 },
    { header: 'Verdict', key: 'verdict', width: 10 },
    { header: 'Duration', key: 'dur', width: 10 },
    { header: 'Detail', key: 'detail', width: 90 },
  ];
  styleHeader(sNew);
  for (const r of report.newResults) {
    const row = sNew.addRow({
      id: r.id, feature: r.feature, group: r.group,
      verdict: r.pass ? 'PASS' : 'FAIL',
      dur: ((r.durationMs || 0) / 1000).toFixed(1) + 's',
      detail: r.detail || '',
    });
    paint(row.getCell('verdict'), r.pass);
    row.getCell('detail').alignment = { wrapText: true, vertical: 'top' };
  }
  sNew.autoFilter = { from: 'A1', to: 'F1' };
  sNew.views = [{ state: 'frozen', ySplit: 1 }];

  const sCF = wb.addWorksheet('Carry-forward (cap audit)');
  sCF.columns = [
    { header: 'Feature', key: 'feature', width: 38 },
    { header: 'Group', key: 'group', width: 22 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Verdict', key: 'verdict', width: 56 },
    { header: 'Detail', key: 'detail', width: 80 },
    { header: 'Source', key: 'source', width: 50 },
  ];
  styleHeader(sCF);
  for (const r of report.carryForward) {
    const row = sCF.addRow({
      feature: r.feature, group: r.group, status: r.status,
      verdict: r.verdict, detail: r.detail, source: r.sourceRun,
    });
    if (/PASS/i.test(r.verdict)) paintArgb(row.getCell('verdict'), 'FFC6EFCE', 'FF006100');
    else if (/FAIL/i.test(r.verdict)) paintArgb(row.getCell('verdict'), 'FFFFC7CE', 'FF9C0006');
    else if (/PARTIAL/i.test(r.verdict)) paintArgb(row.getCell('verdict'), 'FFFFEB9C', 'FF9C5700');
    row.getCell('detail').alignment = { wrapText: true, vertical: 'top' };
  }
  sCF.autoFilter = { from: 'A1', to: 'F1' };
  sCF.views = [{ state: 'frozen', ySplit: 1 }];

  const sOOS = wb.addWorksheet('Out of scope');
  sOOS.columns = [
    { header: 'Feature', key: 'feature', width: 42 },
    { header: 'Bucket', key: 'bucket', width: 30 },
    { header: 'Reason not tested', key: 'reason', width: 80 },
  ];
  styleHeader(sOOS);
  for (const o of outOfScope) {
    const row = sOOS.addRow(o);
    row.getCell('reason').alignment = { wrapText: true, vertical: 'top' };
  }
  sOOS.autoFilter = { from: 'A1', to: 'C1' };
  sOOS.views = [{ state: 'frozen', ySplit: 1 }];

  await wb.xlsx.writeFile('feature-parity-report.xlsx');
  console.log('Wrote feature-parity-report.xlsx');
}

function styleHeader(s) {
  s.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  s.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
}
function paint(cell, ok) {
  paintArgb(cell, ok ? 'FFC6EFCE' : 'FFFFC7CE', ok ? 'FF006100' : 'FF9C0006');
}
function paintArgb(cell, bg, fg) {
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
  cell.font = { color: { argb: fg }, bold: true };
}

(async () => {
  md();
  await xlsx();
})();
