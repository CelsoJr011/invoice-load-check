import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES, translate, allKeys } from '../js/i18n.js';
import { PRODUCTS } from '../js/sample-data.js';

// If I add a text in English and forget PT or FR, this test catches it.
test('every language has the same keys as English', () => {
  const english = allKeys('en').sort();
  for (const lang of Object.keys(LANGUAGES)) {
    assert.deepEqual(allKeys(lang).sort(), english, `missing or extra keys in "${lang}"`);
  }
});

// A translation that drops {qty} or renames it to {quantity} would still have
// the right key, but the number would disappear from the screen.
test('translations keep the same placeholders as English', () => {
  const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(',');
  for (const key of allKeys('en')) {
    const english = placeholders(translate('en', key));
    for (const lang of ['pt', 'fr']) {
      assert.equal(placeholders(translate(lang, key)), english, `"${key}" in ${lang}`);
    }
  }
});

test('every sample product has a name in every language', () => {
  for (const sku of Object.keys(PRODUCTS)) {
    for (const lang of Object.keys(LANGUAGES)) {
      assert.ok(allKeys(lang).includes(`product.${sku}`), `product.${sku} missing in ${lang}`);
    }
  }
});

// French typography: a non-breaking space before ":" "!" and "%".
test('French uses a non-breaking space before colons and exclamation marks', () => {
  for (const key of allKeys('fr')) {
    const text = translate('fr', key);
    assert.doesNotMatch(text, /[^ ][:!]/, `"${key}" → ${text}`);
  }
});

test('fills placeholders', () => {
  assert.equal(translate('pt', 'issue.short', { n: 2 }), 'Falta 2');
  assert.equal(translate('fr', 'load.progress', { n: 40 }), '40 % contrôlé');
});

test('falls back to English, then to the key itself', () => {
  assert.equal(translate('de', 'status.ok'), 'OK');
  assert.equal(translate('pt', 'does.not.exist'), 'does.not.exist');
});
