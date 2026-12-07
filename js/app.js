import {
  MAX_SCAN_QTY, validateScan, classifyScan, addScan, undoLastScan,
  closeInvoice, reopenInvoice, reconcileLoad, buildReport,
} from './loadcheck.js';
import { PRODUCTS, SAMPLE_LOADS, buildSampleState } from './sample-data.js';
import { LANGUAGES, detectLanguage, saveLanguage, translate, hasTranslation } from './i18n.js';

const CHECKS_KEY = 'invoice-load-check:checks';
const BLIND_KEY = 'invoice-load-check:blind';

const loads = SAMPLE_LOADS;
let checks = loadChecks();
let lang = detectLanguage();
let blind = loadBlindMode();
let selectedId = loads[0].id;

// The last message is kept as a key + params (not as finished text), so it
// can be shown again in the new language when the user switches.
let message = null;

const t = (key, params) => translate(lang, key, params);

// --- persistence ---------------------------------------------------------

function loadChecks() {
  // localStorage can be blocked (private mode, some browsers), so the app
  // falls back to the sample state instead of breaking.
  try {
    const saved = JSON.parse(localStorage.getItem(CHECKS_KEY));
    if (saved && loads.every((load) => saved[load.id])) return saved;
  } catch (err) {
    console.warn('Could not read saved checks, using sample data.', err);
  }
  return buildSampleState();
}

function saveChecks() {
  try {
    localStorage.setItem(CHECKS_KEY, JSON.stringify(checks));
  } catch (err) {
    console.warn('Could not save checks.', err);
  }
}

function loadBlindMode() {
  try {
    return localStorage.getItem(BLIND_KEY) === 'on';
  } catch {
    return false;
  }
}

function saveBlindMode() {
  try {
    localStorage.setItem(BLIND_KEY, blind ? 'on' : 'off');
  } catch {
    // only a preference, fine to lose it
  }
}

// --- small helpers -------------------------------------------------------

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text);
  return div.innerHTML;
}

const number = (n) => n.toLocaleString(LANGUAGES[lang].locale);

// Sample products have a name per language. A SKU typed by hand that isn't
// in the catalog (a label from another client, a typo) is shown as typed.
function productName(sku) {
  const key = `product.${sku}`;
  if (hasTranslation(lang, key)) return t(key);
  return PRODUCTS[sku] ?? sku;
}

const currentLoad = () => loads.find((load) => load.id === selectedId);
const currentState = () => checks[selectedId];

function setMessage(key, params = {}, type = 'info') {
  message = { key, params, type };
  renderMessage();
}

// --- static texts --------------------------------------------------------

function applyStaticTranslations() {
  document.documentElement.lang = LANGUAGES[lang].locale;
  document.title = t('page.title');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  document.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === lang;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  document.getElementById('blind-mode').checked = blind;
}

// --- rendering -----------------------------------------------------------

function renderLoadList() {
  document.getElementById('load-list').innerHTML = loads
    .map((load) => {
      const result = reconcileLoad(load, checks[load.id], { blind });
      const selected = load.id === selectedId;
      // In blind mode the % would hint at the expected totals, so the card
      // only shows how many invoices are closed.
      const progress = blind
        ? ''
        : `<div class="bar"><span style="width:${result.progress}%"></span></div>
           <div class="muted">${t('load.progress', { n: result.progress })}</div>`;

      return `
        <button type="button" class="load-card ${result.verdict} ${selected ? 'selected' : ''}"
                data-load-id="${load.id}" aria-pressed="${selected}">
          <span class="load-card-top">
            <strong>${escapeHtml(load.id)}</strong>
            <span class="badge ${result.verdict}">${t(`verdict.${result.verdict}`)}</span>
          </span>
          <span class="route">${escapeHtml(load.route)}</span>
          <span class="muted">${t('load.invoicesClosed', { closed: result.closedCount, total: load.invoices.length })}</span>
          ${progress}
        </button>`;
    })
    .join('');
}

function renderLoadPanel(load, result) {
  document.getElementById('load-header').innerHTML = `
    <h2>${t('load.title', { id: escapeHtml(load.id) })} · ${escapeHtml(load.route)}</h2>
    <p class="muted">${t('load.details', { vehicle: escapeHtml(load.vehicle), dock: load.dock, time: load.departure })}</p>`;

  const openCount = load.invoices.length - result.closedCount;
  const hint = {
    release: t('verdict.releaseHint'),
    hold: t('verdict.holdHint', { n: result.divergences }),
    checking: t('verdict.checkingHint', { open: openCount }),
  }[result.verdict];

  const verdict = document.getElementById('verdict');
  verdict.className = `verdict ${result.verdict}`;
  verdict.innerHTML = `<strong>${t(`verdict.${result.verdict}`)}</strong><span>${hint}</span>`;

  const units = blind
    ? `<span class="hidden-value" title="${t('stats.hidden')}">•••</span>`
    : `${number(result.checkedUnits)} / ${number(result.expectedUnits)}`;

  document.getElementById('stats').innerHTML = `
    <div class="stat"><div class="label">${t('stats.invoices')}</div><div class="value">${result.closedCount} / ${load.invoices.length}</div></div>
    <div class="stat"><div class="label">${t('stats.units')}</div><div class="value">${units}</div></div>
    <div class="stat ${result.divergences ? 'bad' : ''}"><div class="label">${t('stats.divergences')}</div><div class="value">${result.divergences}</div></div>`;
}

function renderScanForm(load) {
  const select = document.getElementById('scan-invoice');
  const current = select.value;
  select.innerHTML = load.invoices
    .map((inv) => `<option value="${inv.number}">${escapeHtml(t('scan.invoiceOption', { number: inv.number, customer: inv.customer }))}</option>`)
    .join('');
  // Keep the invoice the checker was working on, if it's still in this load.
  if (load.invoices.some((inv) => inv.number === current)) select.value = current;

  document.getElementById('sku-options').innerHTML = Object.keys(PRODUCTS)
    .map((sku) => `<option value="${sku}">${escapeHtml(productName(sku))}</option>`)
    .join('');
}

function lineStatusHtml(line) {
  if (line.status !== 'divergent') {
    return `<span class="badge ${line.status}">${t(`line.${line.status}`)}</span>`;
  }
  const amounts = { short: line.missing, over: line.extra, damaged: line.damaged };
  return line.issues
    .map((issue) => `<span class="badge divergent">${t(`issue.${issue}`, { n: amounts[issue] })}</span>`)
    .join(' ');
}

function renderInvoices(load, result) {
  document.getElementById('invoices').innerHTML = result.invoices
    .map((inv) => {
      const info = load.invoices.find((i) => i.number === inv.number);
      // Blind count: the rules already hold back the comparisons; the screen
      // only has to hide the expected numbers themselves.
      const hideExpected = blind && !inv.closed;

      const rows = inv.lines
        .map((line) => `
          <tr>
            <td data-label="${t('table.product')}">${escapeHtml(productName(line.sku))}</td>
            <td data-label="${t('table.batch')}">${escapeHtml(line.batch)}</td>
            <td data-label="${t('table.expected')}" class="num">${hideExpected ? `<span class="hidden-value" title="${t('stats.hidden')}">•••</span>` : line.expected}</td>
            <td data-label="${t('table.counted')}" class="num">${line.counted}</td>
            <td data-label="${t('table.damaged')}" class="num">${line.damaged || '–'}</td>
            <td data-label="${t('table.status')}">${lineStatusHtml(line)}</td>
          </tr>`)
        .join('');

      const extras = inv.extras.length
        ? `<div class="extras">
             <strong>${t('extras.title')}</strong>
             <ul>${inv.extras
               .map((extra) => `<li>${t('extras.line', {
                 qty: extra.qty,
                 product: escapeHtml(productName(extra.sku)),
                 batch: escapeHtml(extra.batch),
                 reason: t(`extras.${extra.reason}`),
               })}</li>`)
               .join('')}</ul>
           </div>`
        : '';

      const action = inv.closed
        ? `<button type="button" class="btn btn-secondary btn-small" data-reopen="${inv.number}">${t('invoice.reopen')}</button>`
        : `<button type="button" class="btn btn-small" data-close="${inv.number}">${t('invoice.close')}</button>`;

      return `
        <article class="panel invoice ${inv.closed ? 'is-closed' : ''}">
          <header class="invoice-header">
            <div>
              <h3>${t('invoice.title', { number: inv.number })} ${inv.closed ? `<span class="closed-tag">${t('invoice.closedTag')}</span>` : ''}</h3>
              <p class="muted">${escapeHtml(inv.customer)} · ${escapeHtml(info.city)}</p>
            </div>
            <div class="invoice-actions"><span class="badge ${inv.status.replace(' ', '-')}">${t(`status.${inv.status}`)}</span> ${action}</div>
          </header>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${t('table.product')}</th>
                  <th>${t('table.batch')}</th>
                  <th class="num">${t('table.expected')}</th>
                  <th class="num">${t('table.counted')}</th>
                  <th class="num">${t('table.damaged')}</th>
                  <th>${t('table.status')}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          ${extras}
        </article>`;
    })
    .join('');
}

function renderReport(load, result) {
  document.getElementById('report').textContent = buildReport(load, result, t, productName);
}

function renderMessage() {
  const box = document.getElementById('scan-message');
  if (!message) {
    box.textContent = '';
    box.className = 'message';
    return;
  }
  const params = { ...message.params };
  if (params.sku) params.product = productName(params.sku);
  box.textContent = t(message.key, params);
  box.className = `message ${message.type}`;
}

function renderAll() {
  const load = currentLoad();
  const result = reconcileLoad(load, currentState(), { blind });

  applyStaticTranslations();
  renderLoadList();
  renderLoadPanel(load, result);
  renderScanForm(load);
  renderInvoices(load, result);
  renderReport(load, result);
  renderMessage();
}

// --- events --------------------------------------------------------------

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => {
    lang = button.dataset.lang;
    saveLanguage(lang);
    renderAll();
  });
});

document.getElementById('blind-mode').addEventListener('change', (event) => {
  blind = event.target.checked;
  saveBlindMode();
  renderAll();
});

document.getElementById('load-list').addEventListener('click', (event) => {
  const card = event.target.closest('[data-load-id]');
  if (!card || card.dataset.loadId === selectedId) return;
  selectedId = card.dataset.loadId;
  message = null;
  renderAll();
});

document.getElementById('scan-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const load = currentLoad();
  const skuInput = document.getElementById('scan-sku');
  const batchInput = document.getElementById('scan-batch');
  const qtyInput = document.getElementById('scan-qty');
  const damagedInput = document.getElementById('scan-damaged');

  const scan = {
    invoice: document.getElementById('scan-invoice').value,
    sku: skuInput.value,
    batch: batchInput.value,
    qty: Number(qtyInput.value),
    damaged: damagedInput.checked,
  };

  const error = validateScan(load, currentState(), scan);
  if (error) {
    setMessage(`error.${error}`, { invoice: scan.invoice, max: MAX_SCAN_QTY }, 'error');
    return;
  }

  checks[selectedId] = addScan(currentState(), scan);
  saveChecks();

  // Pick the message from what this scan did to the invoice, not just
  // "registered": the checker needs to know right away if the box goes aside.
  const saved = currentState().scans.at(-1);
  const invoice = load.invoices.find((inv) => inv.number === saved.invoice);
  const kind = classifyScan(invoice, saved);
  const params = { qty: saved.qty, sku: saved.sku, batch: saved.batch, invoice: saved.invoice };

  if (kind !== 'match') {
    setMessage(`scan.${kind}`, params, 'warning');
  } else if (saved.damaged) {
    setMessage('scan.damagedOk', params, 'warning');
  } else {
    const result = reconcileLoad(load, currentState(), { blind });
    const line = result.invoices
      .find((inv) => inv.number === saved.invoice)
      .lines.find((l) => l.sku === saved.sku && l.batch === saved.batch);
    // In blind mode an "over" warning would reveal the expected quantity;
    // the divergence still shows up when the invoice is closed.
    const over = line.extra > 0 && !blind;
    setMessage(over ? 'scan.over' : 'scan.match', params, over ? 'warning' : 'success');
  }

  // Ready for the next label, like a real scanner. The invoice stays the
  // same, because boxes of one invoice are usually checked together.
  skuInput.value = '';
  batchInput.value = '';
  qtyInput.value = 1;
  damagedInput.checked = false;
  renderAll();
  skuInput.focus();
});

document.getElementById('undo-scan').addEventListener('click', () => {
  const state = currentState();
  const last = state.scans.at(-1);
  if (!last) {
    setMessage('scan.nothingToUndo');
    return;
  }

  const next = undoLastScan(state);
  if (next === state) {
    setMessage('scan.undoClosed', {}, 'error');
    return;
  }

  checks[selectedId] = next;
  saveChecks();
  message = { key: 'scan.undone', params: { qty: last.qty, sku: last.sku, batch: last.batch }, type: 'info' };
  renderAll();
});

document.getElementById('invoices').addEventListener('click', (event) => {
  const closeBtn = event.target.closest('[data-close]');
  const reopenBtn = event.target.closest('[data-reopen]');
  if (!closeBtn && !reopenBtn) return;

  checks[selectedId] = closeBtn
    ? closeInvoice(currentState(), closeBtn.dataset.close)
    : reopenInvoice(currentState(), reopenBtn.dataset.reopen);
  saveChecks();
  message = null;
  renderAll();
});

document.getElementById('copy-report').addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  const text = document.getElementById('report').textContent;
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = t('report.copied');
    status.style.color = '';
  } catch {
    // Clipboard needs https (or localhost) and permission — not always there.
    status.textContent = t('report.copyFailed');
    status.style.color = 'var(--bad)';
  }
  // Short-lived on purpose: it's feedback for the click, not a state.
  setTimeout(() => { status.textContent = ''; }, 2500);
});

document.getElementById('reset-data').addEventListener('click', () => {
  checks = buildSampleState();
  message = null;
  saveChecks();
  renderAll();
});

renderAll();
