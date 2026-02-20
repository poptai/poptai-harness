import type { NormalizedEmail } from '../../src/pipeline/types.js';

export const bazenyEmails: NormalizedEmail[] = [
  {
    id: 'bazeny-1',
    category: 'bazeny',
    timestamp: new Date('2026-02-02'),
    name: 'Jan Majtan',
    email: 'tradeplast@seznam.cz',
    phone: '724203078',
    message: 'Dobrý den, žádáme o cenovou nabídku na krytý bazén, obdélníkový s pravými úhly, rozměry: délka 8 m x šířka 4 m, hloubka od 1,2 do 1,4 m, se šikmým sklonem',
    dimensions: { width: 4, length: 8, poolType: 'Fóliový bazén' },
    rawFields: {},
  },
  {
    id: 'bazeny-2',
    category: 'bazeny',
    timestamp: new Date('2026-01-15'),
    name: 'Petr Novák',
    email: 'petr@email.cz',
    phone: '602123456',
    message: 'Dobrý den, chtěl bych cenovou nabídku na venkovní bazén 6x3m, hloubka 1.5m. Betonový bazén. Děkuji.',
    dimensions: { height: undefined, width: 3, length: 6, poolType: 'Betonový bazén' },
    rawFields: {},
  },
  {
    id: 'bazeny-3',
    category: 'bazeny',
    timestamp: new Date('2026-01-20'),
    name: 'Eva Svobodová',
    email: 'eva.s@centrum.cz',
    phone: '777888999',
    message: 'Prosím o nabídku na plastový bazén 5x2.5m. Umístění na zahradě, Brno-venkov.',
    dimensions: { width: 2.5, length: 5, poolType: 'Plastový bazén' },
    rawFields: {},
  },
];
