// All screen texts live here, so the app can be translated later.
// Keys are grouped by screen area. Some keys use the same codes the rules
// return ('wrong batch', 'not on invoice'...), so the screen can look them up
// directly without a mapping table in between.

export const LANGUAGES = {
  en: { label: 'EN', locale: 'en-US', name: 'English' },
};

const messages = {
  en: {
    'page.title': 'Invoice Load Check — truck load vs. invoices',
    'header.subtitle': 'Check every box on the truck against its invoice before it leaves the dock',
    'header.language': 'Language',
    'header.blind': 'Blind count',
    'header.blindHint': 'Hides expected quantities until the invoice is closed',
    'header.reset': 'Reset sample data',

    'loads.title': "Today's loads",
    'load.title': 'Load {id}',
    'load.details': 'Vehicle {vehicle} · Dock {dock} · Leaves at {time}',
    'load.invoicesClosed': '{closed}/{total} invoices closed',
    'load.progress': '{n}% checked',

    'verdict.release': 'Ready to dispatch',
    'verdict.hold': 'On hold',
    'verdict.checking': 'Check in progress',
    'verdict.releaseHint': 'Every invoice was closed with no divergences. The truck can leave.',
    'verdict.holdHint': 'Divergences found: {n}. Fix them or get the invoice corrected before the truck leaves.',
    'verdict.checkingHint': 'No problems so far. Invoices still open: {open}.',

    'stats.invoices': 'Invoices closed',
    'stats.units': 'Units checked',
    'stats.divergences': 'Divergences',
    'stats.hidden': 'Hidden during blind count',

    'scan.title': 'Scan a box',
    'scan.hint': 'Type what is on the box label. Each line you register is one scan, and scans of the same item add up.',
    'scan.invoice': 'Invoice',
    'scan.invoiceOption': '{number} — {customer}',
    'scan.sku': 'SKU',
    'scan.batch': 'Batch',
    'scan.qty': 'Units',
    'scan.damaged': 'Damaged packaging',
    'scan.submit': 'Register',
    'scan.undo': 'Undo last scan',
    'scan.undone': 'Removed: {qty} × {product} (batch {batch}).',
    'scan.nothingToUndo': 'Nothing to undo on this load.',
    'scan.undoClosed': 'The last scan belongs to a closed invoice. Reopen it first.',
    'scan.match': '+{qty} × {product} (batch {batch}) on invoice {invoice}.',
    'scan.over': '+{qty} × {product}: that is more than invoice {invoice} asks for. Set the extra units aside.',
    'scan.damagedOk': 'Damaged units registered: {qty} × {product}. They won’t count as delivered.',
    'scan.wrong batch': 'Batch {batch} is not on invoice {invoice} for {product}. Set this box aside.',
    'scan.not on invoice': '{product} is not on invoice {invoice}. Set this box aside.',

    'error.unknown invoice': 'Choose an invoice from this load.',
    'error.invoice closed': 'Invoice {invoice} is already closed. Reopen it to change the count.',
    'error.missing sku': 'Type the SKU from the label.',
    'error.missing batch': 'Type the batch too — the invoice lists it, so it has to be checked.',
    'error.invalid qty': 'Units must be a whole number from 1 to {max}.',

    'invoice.title': 'Invoice {number}',
    'invoice.close': 'Close invoice',
    'invoice.reopen': 'Reopen',
    'invoice.closedTag': 'Closed',

    'status.not started': 'Not started',
    'status.counting': 'Counting',
    'status.complete': 'Complete — ready to close',
    'status.ok': 'OK',
    'status.divergent': 'Divergent',

    'line.pending': 'Pending',
    'line.counting': 'Counting',
    'line.ok': 'OK',

    'issue.short': 'Short {n}',
    'issue.over': 'Over {n}',
    'issue.damaged': '{n} damaged',

    'table.product': 'Product',
    'table.batch': 'Batch',
    'table.expected': 'Expected',
    'table.counted': 'Counted',
    'table.damaged': 'Damaged',
    'table.status': 'Status',

    'extras.title': 'Set aside — not part of this invoice',
    'extras.line': '{qty} × {product} — batch {batch} ({reason})',
    'extras.wrong batch': 'wrong batch',
    'extras.not on invoice': 'not on the invoice',

    'report.title': 'Divergence report',
    'report.hint': 'Plain text, ready to paste in a message to the shipping supervisor.',
    'report.copy': 'Copy report',
    'report.copied': 'Copied!',
    'report.copyFailed': 'Could not copy. Select the text and copy it by hand.',
    'report.header': 'Load {id} · {route} · {vehicle}',
    'report.verdict.release': 'Status: READY TO DISPATCH',
    'report.verdict.hold': 'Status: ON HOLD — fix the divergences before dispatch',
    'report.verdict.checking': 'Status: CHECK IN PROGRESS',
    'report.invoice': 'Invoice {number} — {customer}',
    'report.open': '(still open)',
    'report.clean': 'OK, no divergences',
    'report.noIssues': 'no divergences so far',
    'report.short': 'Short: {n} × {product} (batch {batch})',
    'report.over': 'Over: {n} × {product} (batch {batch})',
    'report.damaged': 'Damaged: {n} × {product} (batch {batch})',
    'report.wrongBatch': 'Wrong batch: {n} × {product} (batch {batch} is not on the invoice)',
    'report.notOnInvoice': 'Not on the invoice: {n} × {product} (batch {batch})',

    'footer.text': 'Fictional data, built for study. Made by',

    'product.DIP-500': 'Dipyrone 500mg — 10 tablets',
    'product.AMX-875': 'Amoxicillin 875mg — 14 tablets',
    'product.INS-NPH': 'NPH Insulin 100 IU/ml — vial',
    'product.VTC-1G': 'Vitamin C 1g — 10 effervescent tablets',
    'product.SRO-500': 'Saline solution 0.9% — 500ml',
    'product.LOS-50': 'Losartan 50mg — 30 tablets',
    'product.OMP-20': 'Omeprazole 20mg — 28 capsules',
    'product.PCT-750': 'Paracetamol 750mg — 20 tablets',
  },
};

const STORAGE_KEY = 'invoice-load-check:language';

// First visit: follow the browser language if it's one of ours, otherwise English.
export function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && messages[saved]) return saved;
  } catch {
    // storage blocked — just fall through to the browser language
  }
  const browser = (globalThis.navigator?.language || 'en').slice(0, 2).toLowerCase();
  return messages[browser] ? browser : 'en';
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // not a big deal: the choice just won't be remembered next time
  }
}

// Looks up a key and fills {placeholders}. Falls back to English, and then to
// the key itself, so a missing translation shows up on screen instead of crashing.
export function translate(lang, key, params = {}) {
  const text = messages[lang]?.[key] ?? messages.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (name in params ? params[name] : `{${name}}`));
}

export function hasTranslation(lang, key) {
  return key in (messages[lang] ?? {});
}

// Exported only for the tests, to make sure no language is missing a key.
export function allKeys(lang) {
  return Object.keys(messages[lang] ?? {});
}
