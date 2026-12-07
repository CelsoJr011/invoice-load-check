import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeCode, validateScan, classifyScan, addScan, undoLastScan,
  closeInvoice, reopenInvoice, reconcileInvoice, reconcileLoad, buildReport,
} from '../js/loadcheck.js';

// A small load I can reason about by hand: two pharmacies, three lines.
const load = {
  id: 'T-01',
  route: 'Test route',
  vehicle: 'AAA-0000',
  invoices: [
    {
      number: '1001',
      customer: 'Pharmacy A',
      items: [
        { sku: 'DIP-500', batch: 'L1', qty: 10 },
        { sku: 'AMX-875', batch: 'A1', qty: 4 },
      ],
    },
    {
      number: '1002',
      customer: 'Pharmacy B',
      items: [{ sku: 'DIP-500', batch: 'L1', qty: 6 }],
    },
  ],
};

const empty = { scans: [], closed: [] };

function scanAll(state, scans) {
  return scans.reduce((acc, scan) => addScan(acc, scan), state);
}

test('normalizeCode trims and uppercases', () => {
  assert.equal(normalizeCode('  l25a042 '), 'L25A042');
  assert.equal(normalizeCode(undefined), '');
});

test('validateScan catches the usual typing mistakes', () => {
  const base = { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 1 };
  assert.equal(validateScan(load, empty, base), null);
  assert.equal(validateScan(load, empty, { ...base, invoice: '9999' }), 'unknown invoice');
  assert.equal(validateScan(load, empty, { ...base, sku: '  ' }), 'missing sku');
  assert.equal(validateScan(load, empty, { ...base, batch: '' }), 'missing batch');
  assert.equal(validateScan(load, empty, { ...base, qty: 0 }), 'invalid qty');
  assert.equal(validateScan(load, empty, { ...base, qty: 2.5 }), 'invalid qty');
  assert.equal(validateScan(load, empty, { ...base, qty: 10000 }), 'invalid qty');
});

test('a closed invoice refuses new scans', () => {
  const state = closeInvoice(empty, '1001');
  assert.equal(validateScan(load, state, { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 1 }), 'invoice closed');
});

test('classifyScan tells a match from a swapped batch and a stranger', () => {
  const invoice = load.invoices[0];
  assert.equal(classifyScan(invoice, { sku: 'dip-500', batch: 'l1' }), 'match');
  assert.equal(classifyScan(invoice, { sku: 'DIP-500', batch: 'L9' }), 'wrong batch');
  assert.equal(classifyScan(invoice, { sku: 'VTC-1G', batch: 'V1' }), 'not on invoice');
});

test('a partial count is "counting" while open and "short" once closed', () => {
  const state = scanAll(empty, [{ invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 8 }]);

  const open = reconcileInvoice(load.invoices[0], state.scans, false);
  assert.equal(open.lines[0].status, 'counting');
  assert.equal(open.lines[1].status, 'pending');
  assert.equal(open.status, 'counting');

  const closed = reconcileInvoice(load.invoices[0], state.scans, true);
  assert.deepEqual(closed.lines[0].issues, ['short']);
  assert.equal(closed.lines[0].missing, 2);
  // The AMX line was never scanned: the whole line is missing.
  assert.equal(closed.lines[1].missing, 4);
  assert.equal(closed.status, 'divergent');
  assert.equal(closed.divergences, 2);
});

test('several scans of the same line add up', () => {
  const state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 6 },
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 4 },
    { invoice: '1001', sku: 'AMX-875', batch: 'A1', qty: 4 },
  ]);
  const result = reconcileInvoice(load.invoices[0], state.scans, false);
  assert.equal(result.lines[0].counted, 10);
  assert.equal(result.status, 'complete');
});

test('counting more than the invoice is an "over" right away', () => {
  const state = scanAll(empty, [{ invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 12 }]);
  const result = reconcileInvoice(load.invoices[0], state.scans, false);
  assert.deepEqual(result.lines[0].issues, ['over']);
  assert.equal(result.lines[0].extra, 2);
  assert.equal(result.status, 'divergent');
});

test('damaged units are counted but not treated as good', () => {
  const state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 9 },
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 1, damaged: true },
    { invoice: '1001', sku: 'AMX-875', batch: 'A1', qty: 4 },
  ]);
  const line = reconcileInvoice(load.invoices[0], state.scans, true).lines[0];
  assert.equal(line.counted, 10);
  assert.equal(line.damaged, 1);
  assert.equal(line.good, 9);
  assert.deepEqual(line.issues, ['damaged', 'short']);
});

test('scans that are not invoice lines become grouped extras', () => {
  const state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L9', qty: 3 },
    { invoice: '1001', sku: 'DIP-500', batch: 'l9', qty: 2 },
    { invoice: '1001', sku: 'VTC-1G', batch: 'V1', qty: 1 },
  ]);
  const result = reconcileInvoice(load.invoices[0], state.scans, false);
  assert.deepEqual(result.extras, [
    { sku: 'DIP-500', batch: 'L9', qty: 5, reason: 'wrong batch' },
    { sku: 'VTC-1G', batch: 'V1', qty: 1, reason: 'not on invoice' },
  ]);
  // Extras don't count as progress on the real lines.
  assert.equal(result.checkedUnits, 0);
});

test('scans only count for the invoice they were made for', () => {
  // Same SKU and batch on both invoices — the box label decides where it goes.
  const state = scanAll(empty, [{ invoice: '1002', sku: 'DIP-500', batch: 'L1', qty: 6 }]);
  assert.equal(reconcileInvoice(load.invoices[0], state.scans).lines[0].counted, 0);
  assert.equal(reconcileInvoice(load.invoices[1], state.scans).lines[0].counted, 6);
});

test('undo removes the last scan, but not from a closed invoice', () => {
  let state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 5 },
    { invoice: '1002', sku: 'DIP-500', batch: 'L1', qty: 6 },
  ]);
  assert.equal(undoLastScan(state).scans.length, 1);

  state = closeInvoice(state, '1002');
  assert.equal(undoLastScan(state), state);
  assert.equal(undoLastScan(empty), empty);
});

test('close and reopen do not mutate the original state', () => {
  const closed = closeInvoice(empty, '1001');
  assert.deepEqual(empty.closed, []);
  assert.deepEqual(closed.closed, ['1001']);
  assert.equal(closeInvoice(closed, '1001'), closed);
  assert.deepEqual(reopenInvoice(closed, '1001').closed, []);
});

test('blind count: no comparison with the invoice until it is closed', () => {
  const state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 12 },
    { invoice: '1001', sku: 'AMX-875', batch: 'A1', qty: 4 },
  ]);

  const open = reconcileInvoice(load.invoices[0], state.scans, false, { blind: true });
  // 12 of 10 would be "over", and 4 of 4 would be "ok" — both hidden for now.
  assert.deepEqual(open.lines.map((line) => line.status), ['counting', 'counting']);
  assert.equal(open.status, 'counting');
  assert.equal(reconcileLoad(load, state, { blind: true }).verdict, 'checking');

  const closed = reconcileInvoice(load.invoices[0], state.scans, true, { blind: true });
  assert.deepEqual(closed.lines[0].issues, ['over']);
  assert.equal(closed.lines[1].status, 'ok');
});

test('blind count still shows damage and boxes that are not on the invoice', () => {
  const state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 1, damaged: true },
    { invoice: '1001', sku: 'VTC-1G', batch: 'V1', qty: 1 },
  ]);
  const result = reconcileInvoice(load.invoices[0], state.scans, false, { blind: true });
  assert.deepEqual(result.lines[0].issues, ['damaged']);
  assert.equal(result.extras.length, 1);
  assert.equal(result.status, 'divergent');
});

test('load verdict: checking, then release when everything is closed and clean', () => {
  let state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 10 },
    { invoice: '1001', sku: 'AMX-875', batch: 'A1', qty: 4 },
    { invoice: '1002', sku: 'DIP-500', batch: 'L1', qty: 6 },
  ]);
  assert.equal(reconcileLoad(load, state).verdict, 'checking');
  assert.equal(reconcileLoad(load, state).progress, 100);

  state = closeInvoice(closeInvoice(state, '1001'), '1002');
  const result = reconcileLoad(load, state);
  assert.equal(result.verdict, 'release');
  assert.equal(result.closedCount, 2);
});

test('load verdict: one divergence anywhere holds the truck', () => {
  const state = scanAll(empty, [{ invoice: '1002', sku: 'DIP-500', batch: 'L1', qty: 1, damaged: true }]);
  const result = reconcileLoad(load, state);
  assert.equal(result.verdict, 'hold');
  assert.equal(result.divergences, 1);
});

test('progress is the share of expected units already checked', () => {
  const state = scanAll(empty, [{ invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 10 }]);
  // 10 of 20 expected units.
  assert.equal(reconcileLoad(load, state).progress, 50);
});

test('buildReport lists every divergence in plain text', () => {
  const t = (key, p = {}) => `${key}${Object.keys(p).length ? ' ' + JSON.stringify(p) : ''}`;
  let state = scanAll(empty, [
    { invoice: '1001', sku: 'DIP-500', batch: 'L1', qty: 7 },
    { invoice: '1001', sku: 'DIP-500', batch: 'L9', qty: 2 },
  ]);
  state = closeInvoice(state, '1001');

  const report = buildReport(load, reconcileLoad(load, state), t);
  assert.match(report, /report\.verdict\.hold/);
  assert.match(report, /report\.short \{"product":"DIP-500","batch":"L1","n":3\}/);
  assert.match(report, /report\.short \{"product":"AMX-875","batch":"A1","n":4\}/);
  assert.match(report, /report\.wrongBatch \{"product":"DIP-500","batch":"L9","n":2\}/);
  // Invoice 1002 is untouched and still open.
  assert.match(report, /report\.open/);
});
