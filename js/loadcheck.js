// Rules for checking a truck load against its invoices.
// No DOM code in here on purpose: the same functions run in the browser and
// in the Node tests (npm test).
//
// The idea: every box the checker scans becomes a "scan" entry in a list.
// Nothing else is stored. Counted quantities, divergences and the final
// verdict are always recalculated from that list, so undoing a scan is just
// removing the last entry — no counters to keep in sync.

export const MAX_SCAN_QTY = 9999;

// Codes come from labels and people type them in a hurry, so " l25a042 " and
// "L25A042" have to be treated as the same batch.
export function normalizeCode(value) {
  return String(value ?? '').trim().toUpperCase();
}

const lineKey = (sku, batch) => `${normalizeCode(sku)}|${normalizeCode(batch)}`;

// Returns an error code (translated by the screen) or null when the scan is fine.
export function validateScan(load, state, scan) {
  const invoice = load.invoices.find((inv) => inv.number === scan.invoice);
  if (!invoice) return 'unknown invoice';
  // A closed invoice is frozen. Reopening first makes any change deliberate,
  // instead of a box being added by accident after the count was signed off.
  if (state.closed.includes(scan.invoice)) return 'invoice closed';
  if (!normalizeCode(scan.sku)) return 'missing sku';
  if (!normalizeCode(scan.batch)) return 'missing batch';
  if (!Number.isInteger(scan.qty) || scan.qty <= 0 || scan.qty > MAX_SCAN_QTY) return 'invalid qty';
  return null;
}

// What a single scan means for its invoice, so the screen can react right
// away ("wrong batch — set this box aside") instead of only at the end.
export function classifyScan(invoice, scan) {
  const sku = normalizeCode(scan.sku);
  const batch = normalizeCode(scan.batch);
  if (invoice.items.some((item) => item.sku === sku && item.batch === batch)) return 'match';
  // Same product, different batch: the invoice says which batch the pharmacy
  // is getting, so a swapped batch is a divergence even if the count is right.
  if (invoice.items.some((item) => item.sku === sku)) return 'wrong batch';
  return 'not on invoice';
}

// State is never changed in place. Returning a new object keeps the screen
// code honest and makes the tests straightforward.
export function addScan(state, scan) {
  const entry = {
    invoice: scan.invoice,
    sku: normalizeCode(scan.sku),
    batch: normalizeCode(scan.batch),
    qty: scan.qty,
    damaged: Boolean(scan.damaged),
  };
  return { ...state, scans: [...state.scans, entry] };
}

export function undoLastScan(state) {
  if (state.scans.length === 0) return state;
  // Don't undo into a closed invoice — same reason as in validateScan.
  const last = state.scans[state.scans.length - 1];
  if (state.closed.includes(last.invoice)) return state;
  return { ...state, scans: state.scans.slice(0, -1) };
}

export function closeInvoice(state, number) {
  if (state.closed.includes(number)) return state;
  return { ...state, closed: [...state.closed, number] };
}

export function reopenInvoice(state, number) {
  return { ...state, closed: state.closed.filter((n) => n !== number) };
}

// Blind count ("conferência cega"): the checker counts without seeing the
// expected quantities, so the number they write down isn't influenced by the
// invoice. In that mode nothing is compared with the invoice until it's
// closed — otherwise an "OK" or "over" badge would give the number away.
function checkLine(item, counted, damaged, closed, blind) {
  const good = counted - damaged;
  const compare = closed || !blind;
  const issues = [];

  // A damaged box was physically there, but it can't be delivered.
  // Damage doesn't reveal any quantity, so it shows up even in blind mode.
  if (damaged > 0) issues.push('damaged');
  if (compare && good > item.qty) issues.push('over');
  // While the invoice is open, "8 of 10" just means the count isn't done.
  // It only becomes a shortage when the checker closes the invoice.
  if (closed && good < item.qty) issues.push('short');

  let status;
  if (issues.length > 0) status = 'divergent';
  else if (counted === 0) status = 'pending';
  else if (compare && good === item.qty) status = 'ok';
  else status = 'counting';

  return {
    sku: item.sku,
    batch: item.batch,
    expected: item.qty,
    counted,
    damaged,
    good,
    missing: Math.max(item.qty - good, 0),
    extra: Math.max(good - item.qty, 0),
    status,
    issues,
  };
}

export function reconcileInvoice(invoice, scans, closed = false, { blind = false } = {}) {
  const own = scans.filter((scan) => scan.invoice === invoice.number);
  const expectedKeys = new Set(invoice.items.map((item) => lineKey(item.sku, item.batch)));

  const lines = invoice.items.map((item) => {
    const matching = own.filter((scan) => lineKey(scan.sku, scan.batch) === lineKey(item.sku, item.batch));
    const counted = matching.reduce((sum, scan) => sum + scan.qty, 0);
    const damaged = matching.filter((scan) => scan.damaged).reduce((sum, scan) => sum + scan.qty, 0);
    return checkLine(item, counted, damaged, closed, blind);
  });

  // Anything scanned that isn't a line of this invoice, grouped by sku+batch
  // so ten scans of the same wrong box show up as one entry with qty 10.
  const extrasByKey = new Map();
  for (const scan of own) {
    const key = lineKey(scan.sku, scan.batch);
    if (expectedKeys.has(key)) continue;
    const extra = extrasByKey.get(key) ?? {
      sku: scan.sku,
      batch: scan.batch,
      qty: 0,
      reason: classifyScan(invoice, scan),
    };
    extra.qty += scan.qty;
    extrasByKey.set(key, extra);
  }
  const extras = [...extrasByKey.values()];

  const divergences = lines.filter((line) => line.status === 'divergent').length + extras.length;

  let status;
  if (divergences > 0) status = 'divergent';
  else if (closed) status = 'ok';
  else if (own.length === 0) status = 'not started';
  else if (lines.every((line) => line.status === 'ok')) status = 'complete';
  else status = 'counting';

  return {
    number: invoice.number,
    customer: invoice.customer,
    closed,
    lines,
    extras,
    divergences,
    status,
    expectedUnits: lines.reduce((sum, line) => sum + line.expected, 0),
    // Only units that really belong to the invoice count as progress —
    // an extra box shouldn't make the bar look fuller.
    checkedUnits: lines.reduce((sum, line) => sum + Math.min(line.good, line.expected), 0),
  };
}

// The question at the end of the day: can this truck leave?
//  - hold:     at least one divergence. The truck waits until it's fixed
//              (or the invoice is corrected) — known problems don't travel.
//  - release:  every invoice closed and clean.
//  - checking: no problems so far, but the count isn't finished.
export function reconcileLoad(load, state, options = {}) {
  const invoices = load.invoices.map((invoice) =>
    reconcileInvoice(invoice, state.scans, state.closed.includes(invoice.number), options));

  const divergences = invoices.reduce((sum, inv) => sum + inv.divergences, 0);
  const closedCount = invoices.filter((inv) => inv.closed).length;

  let verdict;
  if (divergences > 0) verdict = 'hold';
  else if (closedCount === invoices.length) verdict = 'release';
  else verdict = 'checking';

  const expectedUnits = invoices.reduce((sum, inv) => sum + inv.expectedUnits, 0);
  const checkedUnits = invoices.reduce((sum, inv) => sum + inv.checkedUnits, 0);

  return {
    invoices,
    verdict,
    divergences,
    closedCount,
    expectedUnits,
    checkedUnits,
    progress: expectedUnits === 0 ? 0 : Math.round((checkedUnits / expectedUnits) * 100),
  };
}

// Plain-text report to paste in a chat or e-mail to the shipping supervisor.
// It receives the translate function and a product-name function, so it stays
// pure and still comes out in the language selected on the screen.
export function buildReport(load, result, t, productName = (sku) => sku) {
  const out = [];
  out.push(t('report.header', { id: load.id, route: load.route, vehicle: load.vehicle }));
  out.push(t(`report.verdict.${result.verdict}`));
  out.push('');

  for (const inv of result.invoices) {
    const state = inv.closed ? '' : ` ${t('report.open')}`;
    out.push(`${t('report.invoice', { number: inv.number, customer: inv.customer })}${state}`);

    if (inv.divergences === 0) {
      out.push(`  ${inv.closed ? t('report.clean') : t('report.noIssues')}`);
      continue;
    }

    for (const line of inv.lines) {
      const params = { product: productName(line.sku), batch: line.batch };
      if (line.issues.includes('short')) out.push(`  • ${t('report.short', { ...params, n: line.missing })}`);
      if (line.issues.includes('over')) out.push(`  • ${t('report.over', { ...params, n: line.extra })}`);
      if (line.issues.includes('damaged')) out.push(`  • ${t('report.damaged', { ...params, n: line.damaged })}`);
    }
    for (const extra of inv.extras) {
      const key = extra.reason === 'wrong batch' ? 'report.wrongBatch' : 'report.notOnInvoice';
      out.push(`  • ${t(key, { product: productName(extra.sku), batch: extra.batch, n: extra.qty })}`);
    }
  }

  return out.join('\n');
}
