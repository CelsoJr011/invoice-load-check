import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, SAMPLE_LOADS, buildSampleState } from '../js/sample-data.js';
import { reconcileLoad } from '../js/loadcheck.js';

// Typos in the sample data would show up as weird divergences in the demo,
// so these tests check that the data is consistent with itself.

test('every product on an invoice has a name', () => {
  for (const load of SAMPLE_LOADS) {
    for (const invoice of load.invoices) {
      for (const item of invoice.items) {
        assert.ok(PRODUCTS[item.sku], `${item.sku} has no name`);
      }
    }
  }
});

test('invoice numbers are unique', () => {
  const numbers = SAMPLE_LOADS.flatMap((load) => load.invoices.map((inv) => inv.number));
  assert.equal(new Set(numbers).size, numbers.length);
});

test('every scan and closed invoice points to an invoice of its own load', () => {
  const state = buildSampleState();
  for (const load of SAMPLE_LOADS) {
    const numbers = load.invoices.map((inv) => inv.number);
    assert.ok(state[load.id], `no state for ${load.id}`);
    for (const scan of state[load.id].scans) assert.ok(numbers.includes(scan.invoice));
    for (const number of state[load.id].closed) assert.ok(numbers.includes(number));
  }
});

test('the three sample loads show the three verdicts', () => {
  const state = buildSampleState();
  const verdicts = SAMPLE_LOADS.map((load) => reconcileLoad(load, state[load.id]).verdict);
  assert.deepEqual(verdicts, ['release', 'hold', 'checking']);
});
