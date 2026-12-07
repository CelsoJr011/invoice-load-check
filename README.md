<h1 align="center">📦 Invoice Load Check</h1>

<p align="center">
  Check a truck load <strong>box by box against its invoices</strong> before it leaves the dock:<br>
  shortages, overages, swapped batches and damaged packaging — and a clear <em>release / hold</em> verdict.<br>
  Plain HTML, CSS and JavaScript — no frameworks, no back-end.
</p>

<p align="center">
  <a href="https://celsojr011.github.io/invoice-load-check/"><img src="https://img.shields.io/badge/Live%20demo-GitHub%20Pages-1f3a5f?style=for-the-badge&logo=github" alt="Live demo"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Tests-node%3Atest-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node test runner">
  <img src="https://img.shields.io/badge/i18n-EN%20%C2%B7%20PT%20%C2%B7%20FR-f5b301?style=flat" alt="EN PT FR">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat" alt="MIT License">
</p>

---

## Why I built this

I work in operations at a distribution center that ships medicines to pharmacies. One of the last steps before a truck leaves is the **load check** (in Portuguese, *conferência de carga*): someone goes through the boxes on the dock and checks them against the invoices that will travel with the driver.

It looks like simple counting, but the problems that show up here are always the same few: a box missing, a box too many, the right product from the **wrong batch**, a crushed package, or a box that belongs to another pharmacy. If any of that leaves with the truck, it comes back later as a complaint, a return or an incident report — and fixing it after delivery costs a lot more than fixing it at the dock.

So I built a small tool around that moment: register what is on each box, see the divergences as they happen, and get a straight answer to the only question that matters at the end — **can this truck leave?**

> ⚠️ All loads, invoices, pharmacies, plates, batches and quantities here are **fictional**. Route names use real cities of the Campinas region just so the demo looks familiar. Nothing comes from a real company.

---

## Features

**Today's loads**
- One card per truck: route, invoices closed and % checked
- Color-coded verdict: 🟢 ready to dispatch · 🔴 on hold · 🟠 check in progress

**Checking a load**
- Register a box by invoice, SKU, batch and units (scans of the same item add up)
- Instant feedback for each scan: matched, over the invoice, **wrong batch** or **not on the invoice** ("set this box aside")
- "Damaged packaging" option — the box is counted, but not as deliverable
- Undo the last scan
- Close an invoice when its count is done (and reopen it if needed)
- Per-line status: pending, counting, OK, short *n*, over *n*, *n* damaged
- "Set aside" list for boxes that don't belong to the invoice

**Blind count**
- Optional mode that hides expected quantities until the invoice is closed (more on this below)

**Divergence report**
- Plain-text summary per invoice, ready to paste in a message to the shipping supervisor
- One-click copy

**Three languages: 🇺🇸 EN · 🇧🇷 PT · 🇫🇷 FR**
- Buttons in the header switch the whole screen: labels, statuses, scan messages, the report and even the product names
- The choice is remembered; on the first visit the app follows the browser language

**Other**
- Progress saved in the browser (`localStorage`), with a "Reset sample data" button
- Responsive: on a phone, each invoice line becomes a small card
- 28 unit tests for the rules, the sample data and the translations

---

## How it works

### 1. Everything comes from a list of scans

The app doesn't keep counters. Each box registered is one entry in a list:

```js
{ invoice: '104520', sku: 'LOS-50', batch: 'LS1180', qty: 13, damaged: false }
```

Counted quantities, divergences and the verdict are **recalculated from that list every time**. This made two things easy: *undo* is just removing the last entry, and there's no way for a counter to get out of sync with what was actually scanned.

### 2. What a scan means

Every scan belongs to the invoice on the box label. Inside that invoice:

| Scan | Result | What the checker should do |
|---|---|---|
| SKU **and** batch are on the invoice | ✅ match | Load it |
| SKU is on the invoice, batch isn't | ⚠️ wrong batch | Set the box aside |
| SKU isn't on the invoice at all | ⚠️ not on the invoice | Set the box aside |

Why is a swapped batch a problem if the product is the same? Because in this demo each invoice line carries its batch — and in pharma distribution, batch traceability matters (a recall, for example, is traced by batch). The right product from the wrong batch is still a divergence.

Codes are trimmed and uppercased before comparing, so `" l25a042 "` and `L25A042` are the same batch.

### 3. Line status

For each invoice line: `good units = counted − damaged`.

| Status | Rule |
|---|---|
| Pending | nothing scanned yet |
| Counting | some units scanned, count not finished |
| OK | good units = expected |
| **Over *n*** | good units > expected — flagged right away |
| ***n* damaged** | any damaged unit — flagged right away |
| **Short *n*** | good units < expected — **only after the invoice is closed** |

That last rule took me a while to get right. While the checker is still working, "8 of 10" doesn't mean anything is missing — the other two boxes might be the next ones. It only becomes a shortage when the checker says "I'm done with this invoice" and closes it.

A closed invoice is frozen: new scans and undo are refused until it's reopened. That way nothing gets added by accident after the count was signed off.

### 4. The verdict for the truck

| Verdict | Rule |
|---|---|
| 🔴 **On hold** | at least one divergence anywhere in the load |
| 🟢 **Ready to dispatch** | every invoice closed, zero divergences |
| 🟠 **Check in progress** | no divergences so far, but some invoices still open |

"On hold" wins over everything else on purpose: a known problem shouldn't travel. Either it gets fixed at the dock, or the invoice gets corrected.

Example with the sample load **C-1206-02**:

```
Load C-1206-02 · Hortolândia / Sumaré · GHB7C19
Status: ON HOLD — fix the divergences before dispatch

Invoice 104520 — Drogaria Jardim Popular
  • Short: 2 × Losartan 50mg — 30 tablets (batch LS1180)
  • Short: 1 × NPH Insulin 100 IU/ml — vial (batch IN5604)
  • Damaged: 1 × NPH Insulin 100 IU/ml — vial (batch IN5604)
Invoice 104521 — Farmácia Santa Clara (still open)
  • Wrong batch: 8 × Amoxicillin 875mg — 14 tablets (batch AX0990 is not on the invoice)
Invoice 104522 — Drogaria Bem Estar (still open)
  no divergences so far
```

The insulin line shows both "damaged" and "short": 6 vials were on the dock, but one was damaged, so only 5 can be delivered.

### 5. Blind count

In a blind count (*conferência cega*), the checker counts **without seeing how many units the invoice expects**. The idea is that the number written down comes from the boxes, not from the paper — if you know you're supposed to find 15, it's very easy to "find" 15.

In this mode:
- the **Expected** column shows `•••` and the units total is hidden;
- lines show only *pending* / *counting* — "OK" or "over" would give the number away;
- damage and boxes that aren't on the invoice still show up, because they don't reveal any quantity;
- when the invoice is closed, everything is compared and the real result appears.

My first version only hid things on the screen, and the verdict banner and the report still said "over" — the number leaked anyway. So I moved the rule into `loadcheck.js` (`reconcileLoad(load, state, { blind: true })`): in blind mode the rules don't compare open invoices at all, and the whole screen stays consistent.

### 6. Translations

I speak Portuguese, English and French, so the tool works in all three. Every text comes from `js/i18n.js`, one dictionary per language, with `{placeholders}`:

```js
translate('pt', 'issue.short', { n: 2 });     // "Falta 2"
translate('fr', 'load.progress', { n: 40 });  // "40 % contrôlé"
```

A few details I cared about:
- I used the words people use on the floor: *NF*, *doca*, *lote trocado*, *avaria*, *falta / sobra* in Portuguese; *quai*, *lot*, *écart*, *avarie*, *manquant / excédent*, *comptage à l'aveugle* in French.
- French puts a non-breaking space before `:` `!` and `%`. A test fails if I forget it.
- Another test checks that PT and FR have exactly the same keys **and the same placeholders** as EN — a translation that drops `{qty}` would still "exist", but the number would vanish from the screen.
- The last scan message is stored as a key + values, not as finished text, so switching languages translates it too instead of leaving it in the old language.
- If a key is missing, it falls back to English and then to the key itself, so the screen never breaks.
- Pharmacy names and routes are proper names, so they stay as they are.

---

## Technical decisions

- **Rules separated from the screen.** `js/loadcheck.js` has no DOM code, so it runs in the browser *and* in Node. Even the report is a pure function: it receives the translate function as a parameter.
- **State never changed in place.** `addScan`, `closeInvoice`, `undoLastScan`… all return a new object. It made the tests simple and avoided bugs where the screen and the data disagree.
- **Derived data instead of stored data.** Only scans and closed invoices are saved. Everything else is calculated — less to store, nothing to keep in sync.
- **No framework.** For one screen, vanilla JS keeps the logic visible. React + TypeScript is the next step if this grows (more screens, users, a back-end).
- **Escaping user input.** SKUs and batches are typed by people, so everything goes through `escapeHtml` before being shown.
- **`localStorage` with a fallback.** If the browser blocks storage, the app just uses the sample data.

---

## Project structure

```
invoice-load-check/
├── index.html              # Single page: loads, verdict, scan form, invoices, report
├── css/
│   └── style.css           # Layout, status colors, phone layout for the tables
├── js/
│   ├── loadcheck.js        # Business rules: scans, line/invoice status, verdict, report
│   ├── sample-data.js      # Three fictional loads, each in a different stage
│   ├── i18n.js             # EN / PT / FR texts and the translate() helper
│   └── app.js              # Screen: rendering, events, language, blind mode, localStorage
├── tests/
│   ├── loadcheck.test.js   # Rules (node:test)
│   ├── sample-data.test.js # Sample data is consistent with itself
│   └── i18n.test.js        # No missing keys, placeholders or French spacing
├── package.json
└── LICENSE
```

---

## Running locally

The app uses ES modules, so it needs to be served (opening `index.html` straight from the file system won't load the scripts).

```bash
git clone https://github.com/CelsoJr011/invoice-load-check.git
cd invoice-load-check

# any static server works
python3 -m http.server 8000
# or
npx serve .
```

Then open **http://localhost:8000**.

### Running the tests

Requires Node.js 18+ (no dependencies to install):

```bash
npm test
```

---

## What I learned

- **"When" a rule applies matters as much as the rule.** A shortage isn't a shortage until the count is closed. Getting that timing wrong would make the screen scream about problems that don't exist yet.
- **Storing events and deriving the rest** is simpler than it sounds and makes undo almost free.
- **Hiding something on the screen isn't the same as not calculating it.** Blind mode only became consistent when the rule moved into the logic.
- **Tests for the data, not just the code.** A typo in a sample batch would look like a real divergence in the demo, so the sample data has its own tests.

---

## Next steps

- [ ] Read real barcodes with the phone camera instead of typing
- [ ] Count by box/volume as well as by unit (labels like "box 3 of 7")
- [ ] Reason field when a divergence is accepted by the supervisor
- [ ] Import invoices from a CSV/XML file instead of sample data
- [ ] Rewrite the screen in React + TypeScript
- [ ] Simple back-end (Node + SQLite) so two checkers can work on the same truck

---

## 🇧🇷 Resumo em português

Ferramenta de **conferência de carga por nota fiscal** para um centro de distribuição de medicamentos. O conferente registra cada volume (NF, SKU, lote, unidades e se tem avaria) e o app mostra na hora se está certo, se passou da quantidade, se o **lote está trocado** ou se o produto nem é daquela nota. Falta só vira falta quando a nota é fechada. No fim, a carga recebe um veredito: **liberada**, **retida** ou **em conferência**, com um relatório de divergências pronto para mandar ao supervisor. Tem modo de **conferência cega** (esconde as quantidades esperadas até fechar a nota) e funciona em português, inglês e francês (botões EN / PT / FR no topo). Feito com HTML, CSS e JavaScript puro, com testes das regras, dos dados de exemplo e das traduções. Todos os dados são fictícios.

---

## License

MIT — see [LICENSE](LICENSE).

## Author

**Celso de Azevedo Rodrigues Junior**
Logistics Operations · Data · IT Support | Building with JavaScript and TypeScript

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/celso-j-a25688153)
[![GitHub](https://img.shields.io/badge/GitHub-CelsoJr011-181717?style=flat&logo=github&logoColor=white)](https://github.com/CelsoJr011)
