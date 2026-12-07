// Texts for the three languages I speak: English, Portuguese and French.
// Keys are grouped by screen area. Some keys use the same codes the rules
// return ('wrong batch', 'not on invoice'...), so the screen can look them up
// directly without a mapping table in between.
//
// French note: French puts a (non-breaking) space before ":" "!" "?" and "%".
//   is that space — a normal one would let the line break right before
// the colon.

export const LANGUAGES = {
  en: { label: 'EN', locale: 'en-US', name: 'English' },
  pt: { label: 'PT', locale: 'pt-BR', name: 'Português' },
  fr: { label: 'FR', locale: 'fr-FR', name: 'Français' },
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

  pt: {
    'page.title': 'Invoice Load Check — conferência de carga por nota fiscal',
    'header.subtitle': 'Confira cada volume do caminhão contra a nota fiscal antes de ele sair da doca',
    'header.language': 'Idioma',
    'header.blind': 'Conferência cega',
    'header.blindHint': 'Esconde as quantidades esperadas até a nota ser fechada',
    'header.reset': 'Restaurar dados de exemplo',

    'loads.title': 'Cargas do dia',
    'load.title': 'Carga {id}',
    'load.details': 'Veículo {vehicle} · Doca {dock} · Sai às {time}',
    'load.invoicesClosed': '{closed}/{total} notas fechadas',
    'load.progress': '{n}% conferido',

    'verdict.release': 'Liberada para expedição',
    'verdict.hold': 'Carga retida',
    'verdict.checking': 'Em conferência',
    'verdict.releaseHint': 'Todas as notas foram fechadas sem divergência. O caminhão pode sair.',
    'verdict.holdHint': 'Divergências encontradas: {n}. Resolva ou peça a correção da nota antes de o caminhão sair.',
    'verdict.checkingHint': 'Nenhum problema até agora. Notas ainda abertas: {open}.',

    'stats.invoices': 'Notas fechadas',
    'stats.units': 'Unidades conferidas',
    'stats.divergences': 'Divergências',
    'stats.hidden': 'Oculto na conferência cega',

    'scan.title': 'Bipar um volume',
    'scan.hint': 'Digite o que está na etiqueta do volume. Cada registro é uma bipagem, e bipagens do mesmo item vão somando.',
    'scan.invoice': 'Nota fiscal',
    'scan.invoiceOption': 'NF {number} — {customer}',
    'scan.sku': 'SKU',
    'scan.batch': 'Lote',
    'scan.qty': 'Unidades',
    'scan.damaged': 'Embalagem avariada',
    'scan.submit': 'Registrar',
    'scan.undo': 'Desfazer última bipagem',
    'scan.undone': 'Removido: {qty} × {product} (lote {batch}).',
    'scan.nothingToUndo': 'Não há nada para desfazer nesta carga.',
    'scan.undoClosed': 'A última bipagem é de uma nota já fechada. Reabra a nota primeiro.',
    'scan.match': '+{qty} × {product} (lote {batch}) na NF {invoice}.',
    'scan.over': '+{qty} × {product}: passou da quantidade da NF {invoice}. Separe as unidades a mais.',
    'scan.damagedOk': 'Avaria registrada: {qty} × {product}. Essas unidades não contam como entregues.',
    'scan.wrong batch': 'O lote {batch} de {product} não está na NF {invoice}. Separe este volume.',
    'scan.not on invoice': '{product} não está na NF {invoice}. Separe este volume.',

    'error.unknown invoice': 'Escolha uma nota fiscal desta carga.',
    'error.invoice closed': 'A NF {invoice} já está fechada. Reabra para mudar a contagem.',
    'error.missing sku': 'Digite o SKU da etiqueta.',
    'error.missing batch': 'Digite também o lote — ele vem na nota, então precisa ser conferido.',
    'error.invalid qty': 'As unidades precisam ser um número inteiro de 1 a {max}.',

    'invoice.title': 'NF {number}',
    'invoice.close': 'Fechar nota',
    'invoice.reopen': 'Reabrir',
    'invoice.closedTag': 'Fechada',

    'status.not started': 'Não iniciada',
    'status.counting': 'Conferindo',
    'status.complete': 'Completa — pode fechar',
    'status.ok': 'OK',
    'status.divergent': 'Com divergência',

    'line.pending': 'Pendente',
    'line.counting': 'Conferindo',
    'line.ok': 'OK',

    'issue.short': 'Falta {n}',
    'issue.over': 'Sobra {n}',
    'issue.damaged': '{n} avariado(s)',

    'table.product': 'Produto',
    'table.batch': 'Lote',
    'table.expected': 'Esperado',
    'table.counted': 'Contado',
    'table.damaged': 'Avaria',
    'table.status': 'Status',

    'extras.title': 'Separado — não pertence a esta nota',
    'extras.line': '{qty} × {product} — lote {batch} ({reason})',
    'extras.wrong batch': 'lote trocado',
    'extras.not on invoice': 'fora da nota',

    'report.title': 'Relatório de divergências',
    'report.hint': 'Texto simples, pronto para colar numa mensagem para o supervisor da expedição.',
    'report.copy': 'Copiar relatório',
    'report.copied': 'Copiado!',
    'report.copyFailed': 'Não deu para copiar. Selecione o texto e copie manualmente.',
    'report.header': 'Carga {id} · {route} · {vehicle}',
    'report.verdict.release': 'Status: LIBERADA PARA EXPEDIÇÃO',
    'report.verdict.hold': 'Status: RETIDA — resolver as divergências antes de expedir',
    'report.verdict.checking': 'Status: EM CONFERÊNCIA',
    'report.invoice': 'NF {number} — {customer}',
    'report.open': '(ainda aberta)',
    'report.clean': 'OK, sem divergências',
    'report.noIssues': 'sem divergências até agora',
    'report.short': 'Falta: {n} × {product} (lote {batch})',
    'report.over': 'Sobra: {n} × {product} (lote {batch})',
    'report.damaged': 'Avaria: {n} × {product} (lote {batch})',
    'report.wrongBatch': 'Lote trocado: {n} × {product} (lote {batch} não está na nota)',
    'report.notOnInvoice': 'Fora da nota: {n} × {product} (lote {batch})',

    'footer.text': 'Dados fictícios, feito para estudo. Criado por',

    'product.DIP-500': 'Dipirona 500mg — 10 comprimidos',
    'product.AMX-875': 'Amoxicilina 875mg — 14 comprimidos',
    'product.INS-NPH': 'Insulina NPH 100 UI/ml — frasco',
    'product.VTC-1G': 'Vitamina C 1g — 10 comprimidos efervescentes',
    'product.SRO-500': 'Soro fisiológico 0,9% — 500ml',
    'product.LOS-50': 'Losartana 50mg — 30 comprimidos',
    'product.OMP-20': 'Omeprazol 20mg — 28 cápsulas',
    'product.PCT-750': 'Paracetamol 750mg — 20 comprimidos',
  },

  fr: {
    'page.title': 'Invoice Load Check — contrôle du chargement par facture',
    'header.subtitle': 'Contrôler chaque colis du camion par rapport à sa facture avant le départ du quai',
    'header.language': 'Langue',
    'header.blind': 'Comptage à l’aveugle',
    'header.blindHint': 'Masque les quantités attendues jusqu’à la clôture de la facture',
    'header.reset': 'Réinitialiser les données',

    'loads.title': 'Chargements du jour',
    'load.title': 'Chargement {id}',
    'load.details': 'Véhicule {vehicle} · Quai {dock} · Départ à {time}',
    'load.invoicesClosed': '{closed}/{total} factures clôturées',
    'load.progress': '{n} % contrôlé',

    'verdict.release': 'Prêt pour l’expédition',
    'verdict.hold': 'Chargement bloqué',
    'verdict.checking': 'Contrôle en cours',
    'verdict.releaseHint': 'Toutes les factures sont clôturées sans écart. Le camion peut partir.',
    'verdict.holdHint': 'Écarts constatés : {n}. Corrigez-les ou faites rectifier la facture avant le départ du camion.',
    'verdict.checkingHint': 'Aucun problème pour l’instant. Factures encore ouvertes : {open}.',

    'stats.invoices': 'Factures clôturées',
    'stats.units': 'Unités contrôlées',
    'stats.divergences': 'Écarts',
    'stats.hidden': 'Masqué pendant le comptage à l’aveugle',

    'scan.title': 'Scanner un colis',
    'scan.hint': 'Saisissez ce qui figure sur l’étiquette du colis. Chaque saisie est un scan, et les scans d’un même article s’additionnent.',
    'scan.invoice': 'Facture',
    'scan.invoiceOption': 'Facture {number} — {customer}',
    'scan.sku': 'Réf. (SKU)',
    'scan.batch': 'Lot',
    'scan.qty': 'Unités',
    'scan.damaged': 'Emballage endommagé',
    'scan.submit': 'Enregistrer',
    'scan.undo': 'Annuler le dernier scan',
    'scan.undone': 'Retiré : {qty} × {product} (lot {batch}).',
    'scan.nothingToUndo': 'Rien à annuler sur ce chargement.',
    'scan.undoClosed': 'Le dernier scan appartient à une facture clôturée. Rouvrez-la d’abord.',
    'scan.match': '+{qty} × {product} (lot {batch}) sur la facture {invoice}.',
    'scan.over': '+{qty} × {product} : c’est plus que la quantité de la facture {invoice}. Mettez les unités en trop de côté.',
    'scan.damagedOk': 'Avarie enregistrée : {qty} × {product}. Ces unités ne comptent pas comme livrées.',
    'scan.wrong batch': 'Le lot {batch} de {product} ne figure pas sur la facture {invoice}. Mettez ce colis de côté.',
    'scan.not on invoice': '{product} ne figure pas sur la facture {invoice}. Mettez ce colis de côté.',

    'error.unknown invoice': 'Choisissez une facture de ce chargement.',
    'error.invoice closed': 'La facture {invoice} est déjà clôturée. Rouvrez-la pour modifier le comptage.',
    'error.missing sku': 'Saisissez la référence indiquée sur l’étiquette.',
    'error.missing batch': 'Saisissez aussi le lot — il figure sur la facture, il doit donc être contrôlé.',
    'error.invalid qty': 'Les unités doivent être un nombre entier de 1 à {max}.',

    'invoice.title': 'Facture {number}',
    'invoice.close': 'Clôturer la facture',
    'invoice.reopen': 'Rouvrir',
    'invoice.closedTag': 'Clôturée',

    'status.not started': 'Non commencée',
    'status.counting': 'Comptage en cours',
    'status.complete': 'Complète — prête à clôturer',
    'status.ok': 'OK',
    'status.divergent': 'Avec écarts',

    'line.pending': 'En attente',
    'line.counting': 'En cours',
    'line.ok': 'OK',

    'issue.short': 'Manque {n}',
    'issue.over': 'Excédent {n}',
    'issue.damaged': '{n} avarié(s)',

    'table.product': 'Produit',
    'table.batch': 'Lot',
    'table.expected': 'Attendu',
    'table.counted': 'Compté',
    'table.damaged': 'Avarie',
    'table.status': 'Statut',

    'extras.title': 'Mis de côté — hors de cette facture',
    'extras.line': '{qty} × {product} — lot {batch} ({reason})',
    'extras.wrong batch': 'mauvais lot',
    'extras.not on invoice': 'absent de la facture',

    'report.title': 'Rapport d’écarts',
    'report.hint': 'Texte brut, prêt à coller dans un message au responsable de l’expédition.',
    'report.copy': 'Copier le rapport',
    'report.copied': 'Copié !',
    'report.copyFailed': 'Copie impossible. Sélectionnez le texte et copiez-le à la main.',
    'report.header': 'Chargement {id} · {route} · {vehicle}',
    'report.verdict.release': 'Statut : PRÊT POUR L’EXPÉDITION',
    'report.verdict.hold': 'Statut : BLOQUÉ — régler les écarts avant l’expédition',
    'report.verdict.checking': 'Statut : CONTRÔLE EN COURS',
    'report.invoice': 'Facture {number} — {customer}',
    'report.open': '(encore ouverte)',
    'report.clean': 'OK, aucun écart',
    'report.noIssues': 'aucun écart pour l’instant',
    'report.short': 'Manquant : {n} × {product} (lot {batch})',
    'report.over': 'Excédent : {n} × {product} (lot {batch})',
    'report.damaged': 'Avarie : {n} × {product} (lot {batch})',
    'report.wrongBatch': 'Mauvais lot : {n} × {product} (le lot {batch} ne figure pas sur la facture)',
    'report.notOnInvoice': 'Hors facture : {n} × {product} (lot {batch})',

    'footer.text': 'Données fictives, projet d’étude. Réalisé par',

    'product.DIP-500': 'Métamizole 500 mg — 10 comprimés',
    'product.AMX-875': 'Amoxicilline 875 mg — 14 comprimés',
    'product.INS-NPH': 'Insuline NPH 100 UI/ml — flacon',
    'product.VTC-1G': 'Vitamine C 1 g — 10 comprimés effervescents',
    'product.SRO-500': 'Solution saline 0,9 % — 500 ml',
    'product.LOS-50': 'Losartan 50 mg — 30 comprimés',
    'product.OMP-20': 'Oméprazole 20 mg — 28 gélules',
    'product.PCT-750': 'Paracétamol 750 mg — 20 comprimés',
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
