type Lang = 'en' | 'fr';

/**
 * NRCan spec text is English ("Premium gasoline", "8-speed automatic"). In French we translate
 * the common values and patterns; anything else is shown as is.
 */
const VALUE_FR: Record<string, string> = {
  Gasoline: 'Essence',
  Electric: 'Électrique',
  Hybrid: 'Hybride',
  'Plug-in hybrid': 'Hybride rechargeable',
  'Premium gasoline': 'Essence super',
  'Regular gasoline': 'Essence ordinaire',
  'Regular gasoline or E85': 'Essence ordinaire ou E85',
  'Premium gasoline or E85': 'Essence super ou E85',
  Diesel: 'Diesel',
  Electricity: 'Électricité',
  'AWD / 4WD': 'Intégrale / 4RM',
  '2WD': '2 roues motrices',
  FWD: 'Traction',
  RWD: 'Propulsion',
  'Station wagon: Small': 'Familiale : petite',
  'Station wagon: Mid-size': 'Familiale : intermédiaire',
  'Full-size': 'Grande',
  'Mid-size': 'Intermédiaire',
  Compact: 'Compacte',
  Subcompact: 'Sous-compacte',
  Minicompact: 'Minicompacte',
  'Two-seater': 'Biplace',
  'Sport utility vehicle: Small': 'VUS : petit',
  'Sport utility vehicle: Standard': 'VUS : standard',
  'Pickup truck: Standard': 'Camionnette : standard',
  'Pickup truck: Small': 'Camionnette : petite',
  Minivan: 'Fourgonnette',
  SUV: 'VUS',
  Car: 'Auto',
  Pickup: 'Camionnette',
  Wagon: 'Familiale',
  'Sports car': 'Sport',
};

export function translateValue(lang: Lang, value: string): string {
  if (lang === 'en') return value;
  if (VALUE_FR[value]) return VALUE_FR[value];
  return value
    .replace(/(\d+)-speed automatic/i, 'automatique à $1 rapports')
    .replace(/(\d+)-speed automated manual/i, 'manuelle automatisée à $1 rapports')
    .replace(/(\d+)-speed manual/i, 'manuelle à $1 rapports')
    .replace(/(\d+) simulated gears/i, '$1 rapports simulés')
    .replace(/Automatic \(single speed\)|1-speed automatic/i, 'automatique à 1 rapport')
    .replace(/(\d+)\.(\d+) L/g, '$1,$2 L')
    .replace(/(\d+) cylinders/i, '$1 cylindres')
    .replace(/Electric motor/i, 'Moteur électrique');
}
