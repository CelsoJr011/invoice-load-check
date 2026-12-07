// Fictional data for the demo. Pharmacies, invoice numbers, plates, batches
// and quantities are all made up — nothing here comes from a real company.
// Routes use real city names from the Campinas region only to look familiar.

// English names are the default. js/i18n.js has the PT and FR versions.
export const PRODUCTS = {
  'DIP-500': 'Dipyrone 500mg — 10 tablets',
  'AMX-875': 'Amoxicillin 875mg — 14 tablets',
  'INS-NPH': 'NPH Insulin 100 IU/ml — vial',
  'VTC-1G': 'Vitamin C 1g — 10 effervescent tablets',
  'SRO-500': 'Saline solution 0.9% — 500ml',
  'LOS-50': 'Losartan 50mg — 30 tablets',
  'OMP-20': 'Omeprazole 20mg — 28 capsules',
  'PCT-750': 'Paracetamol 750mg — 20 tablets',
};

export const SAMPLE_LOADS = [
  {
    id: 'C-1206-01',
    route: 'Campinas — Centro',
    vehicle: 'FKT2B41',
    dock: 2,
    departure: '07:30',
    invoices: [
      {
        number: '104512',
        customer: 'Drogaria Vida Nova',
        city: 'Campinas',
        items: [
          { sku: 'DIP-500', batch: 'L25A042', qty: 24 },
          { sku: 'AMX-875', batch: 'AX1003', qty: 12 },
          { sku: 'OMP-20', batch: 'OM4410', qty: 10 },
        ],
      },
      {
        number: '104513',
        customer: 'Farmácia São Bento',
        city: 'Campinas',
        items: [
          { sku: 'PCT-750', batch: 'PC2207', qty: 30 },
          { sku: 'VTC-1G', batch: 'VC7790', qty: 12 },
        ],
      },
    ],
  },
  {
    id: 'C-1206-02',
    route: 'Hortolândia / Sumaré',
    vehicle: 'GHB7C19',
    dock: 4,
    departure: '09:00',
    invoices: [
      {
        number: '104520',
        customer: 'Drogaria Jardim Popular',
        city: 'Sumaré',
        items: [
          { sku: 'DIP-500', batch: 'L25A042', qty: 20 },
          { sku: 'LOS-50', batch: 'LS1180', qty: 15 },
          { sku: 'INS-NPH', batch: 'IN5604', qty: 6 },
        ],
      },
      {
        number: '104521',
        customer: 'Farmácia Santa Clara',
        city: 'Hortolândia',
        items: [
          { sku: 'SRO-500', batch: 'SF3410', qty: 24 },
          { sku: 'AMX-875', batch: 'AX1003', qty: 8 },
        ],
      },
      {
        number: '104522',
        customer: 'Drogaria Bem Estar',
        city: 'Sumaré',
        items: [
          { sku: 'OMP-20', batch: 'OM4410', qty: 12 },
          { sku: 'PCT-750', batch: 'PC2207', qty: 18 },
        ],
      },
    ],
  },
  {
    id: 'C-1206-03',
    route: "Americana / Santa Bárbara d'Oeste",
    vehicle: 'RTE4A62',
    dock: 1,
    departure: '13:30',
    invoices: [
      {
        number: '104530',
        customer: 'Drogaria Nova Esperança',
        city: 'Americana',
        items: [
          { sku: 'VTC-1G', batch: 'VC7790', qty: 10 },
          { sku: 'PCT-750', batch: 'PC2207', qty: 24 },
          { sku: 'DIP-500', batch: 'L25A042', qty: 12 },
        ],
      },
      {
        number: '104531',
        customer: 'Farmácia Recanto',
        city: "Santa Bárbara d'Oeste",
        items: [
          { sku: 'LOS-50', batch: 'LS1180', qty: 20 },
          { sku: 'OMP-20', batch: 'OM4410', qty: 6 },
        ],
      },
    ],
  },
];

// Each load starts in a different moment of the day, so the demo shows every
// verdict without anyone having to type 200 scans first:
//   C-1206-01 → fully checked and released
//   C-1206-02 → half way, with a short line, a damaged vial and a swapped batch
//   C-1206-03 → nothing checked yet
export function buildSampleState() {
  return {
    'C-1206-01': {
      scans: [
        { invoice: '104512', sku: 'DIP-500', batch: 'L25A042', qty: 24, damaged: false },
        { invoice: '104512', sku: 'AMX-875', batch: 'AX1003', qty: 12, damaged: false },
        { invoice: '104512', sku: 'OMP-20', batch: 'OM4410', qty: 10, damaged: false },
        { invoice: '104513', sku: 'PCT-750', batch: 'PC2207', qty: 30, damaged: false },
        { invoice: '104513', sku: 'VTC-1G', batch: 'VC7790', qty: 12, damaged: false },
      ],
      closed: ['104512', '104513'],
    },
    'C-1206-02': {
      scans: [
        { invoice: '104520', sku: 'DIP-500', batch: 'L25A042', qty: 20, damaged: false },
        { invoice: '104520', sku: 'LOS-50', batch: 'LS1180', qty: 13, damaged: false },
        { invoice: '104520', sku: 'INS-NPH', batch: 'IN5604', qty: 5, damaged: false },
        { invoice: '104520', sku: 'INS-NPH', batch: 'IN5604', qty: 1, damaged: true },
        { invoice: '104521', sku: 'SRO-500', batch: 'SF3410', qty: 24, damaged: false },
        { invoice: '104521', sku: 'AMX-875', batch: 'AX0990', qty: 8, damaged: false },
      ],
      closed: ['104520'],
    },
    'C-1206-03': { scans: [], closed: [] },
  };
}
