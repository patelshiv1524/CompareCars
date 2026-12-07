import type { Car } from './types';

/**
 * Real Canadian starting prices (CAD), matched to the NRCan model names.
 *
 * Each rule: make + a pattern tested against the model name. First match wins, so put specific
 * variants (Type R, Raptor, Hybrid) above the base model. `msrp: null` means "known variant, no
 * verified price" and stops a cheaper base price from being shown for it.
 *
 * Prices are the manufacturer's starting MSRP for the base trim named in `basis`, before freight,
 * PDI, dealer fees and taxes, unless `basis` says otherwise. Checked 2026-12-04/05. Re-check before launch.
 */
type PriceRule = { make: string; model: RegExp; msrp: number | null; basis?: string; source?: string };

const AT = (brand: string) => `https://www.autotrader.ca/research/${brand}/`;
const T = AT('toyota'), H = AT('honda'), HY = AT('hyundai'), K = AT('kia'), F = AT('ford'), C = AT('chevrolet');
const G = AT('gmc'), MZ = AT('mazda'), N = AT('nissan'), S = AT('subaru'), VW = AT('volkswagen'), TS = AT('tesla');
const R = AT('ram'), J = AT('jeep');
const BM = AT('bmw'), AU = AT('audi'), MB = AT('mercedes-benz'), LX = AT('lexus'), PO = AT('porsche'), VO = AT('volvo');
const GE = AT('genesis'), CA = AT('cadillac'), BU = AT('buick'), LI = AT('lincoln'), MI = AT('mitsubishi'), MN = AT('mini');
const LR = AT('land-rover'), IN = AT('infiniti'), DO = AT('dodge'), RI = AT('rivian'), PS = AT('polestar'), AC = AT('acura');
const GC = 'https://media.stellantisnorthamerica.com/newsrelease.do?id=27288';
const PAC = 'https://www.auto123.com/en/news/2027-chrysler-pacifica-price-reductions-canada/73831/';
const ALFA = 'https://motorillustrated.com/the-2026-alfa-romeo-tonale-starts-at-52290-in-canada/168801/';

export const PRICE_RULES: PriceRule[] = [
  // Toyota
  { make: 'Toyota', model: /^Corolla Cross Hybrid/, msrp: null },
  { make: 'Toyota', model: /^Corolla Cross/, msrp: 28580, basis: '2026 L', source: T },
  { make: 'Toyota', model: /^Corolla Hybrid/, msrp: 28580, basis: '2027 LE', source: T },
  { make: 'Toyota', model: /^Corolla Hatchback/, msrp: 25770, basis: '2027 SE', source: T },
  { make: 'Toyota', model: /^Corolla/, msrp: 24520, basis: '2026 L', source: T },
  { make: 'Toyota', model: /^GR Corolla/, msrp: 50045, basis: '2026 Core', source: T },
  { make: 'Toyota', model: /^Camry/, msrp: 34575, basis: '2026 SE', source: T },
  { make: 'Toyota', model: /^Prius Plug-in/, msrp: 41080, basis: '2027 SE', source: T },
  { make: 'Toyota', model: /^Prius/, msrp: 39000, basis: '2027 XLE AWD', source: T },
  { make: 'Toyota', model: /^Crown Signia/, msrp: 58305, basis: '2026 Limited', source: T },
  { make: 'Toyota', model: /^Crown/, msrp: 55365, basis: '2027 Limited', source: T },
  { make: 'Toyota', model: /^RAV4 Plug-in/, msrp: 48750, basis: '2026 SE', source: T },
  { make: 'Toyota', model: /^RAV4/, msrp: 37500, basis: '2026 LE', source: T },
  { make: 'Toyota', model: /^Grand Highlander Hybrid MAX/, msrp: null },
  { make: 'Toyota', model: /^Grand Highlander/, msrp: 51635, basis: '2026 XLE', source: T },
  { make: 'Toyota', model: /^Highlander/, msrp: 51285, basis: '2026 XLE', source: T },
  { make: 'Toyota', model: /^4Runner/, msrp: 55270, basis: '2026 SR5', source: T },
  { make: 'Toyota', model: /^Land Cruiser/, msrp: 71670, basis: '2027 1958', source: T },
  { make: 'Toyota', model: /^Sequoia/, msrp: 84940, basis: '2026 SR5 TRD Off Road', source: T },
  { make: 'Toyota', model: /^Tacoma/, msrp: 48895, basis: '2026 SR5', source: T },
  { make: 'Toyota', model: /^Tundra.*TRD PRO/, msrp: null },
  { make: 'Toyota', model: /^Tundra/, msrp: 54340, basis: '2026 SR 4x2', source: T },
  { make: 'Toyota', model: /^Sienna/, msrp: 49370, basis: '2026 LE', source: T },
  { make: 'Toyota', model: /^C-HR/, msrp: 44895, basis: '2027 SE', source: T },
  { make: 'Toyota', model: /^bZ Woodland/, msrp: 59905, basis: '2027', source: T },
  { make: 'Toyota', model: /^bZ/, msrp: 45985, basis: '2027 XLE', source: T },
  { make: 'Toyota', model: /^GR86/, msrp: 33400, basis: '2027', source: T },
  { make: 'Toyota', model: /^GR Supra/, msrp: 69685, basis: '2026 3.0 Premium', source: T },

  // Honda
  { make: 'Honda', model: /^Civic Type R/, msrp: 54850, basis: '2027', source: H },
  { make: 'Honda', model: /^Civic.*Si\b/, msrp: null },
  { make: 'Honda', model: /^Civic Hatchback Hybrid/, msrp: 36600, basis: 'Hatchback Hybrid', source: H },
  { make: 'Honda', model: /^Civic Sedan Hybrid/, msrp: 34850, basis: 'Sedan Hybrid', source: H },
  { make: 'Honda', model: /^Civic Hatchback/, msrp: 35300, basis: '2027 Sport-L', source: H },
  { make: 'Honda', model: /^Civic/, msrp: 29090, basis: '2027 LX', source: H },
  { make: 'Honda', model: /^Accord Hybrid/, msrp: 43700, basis: 'Sport-L Hybrid', source: H },
  { make: 'Honda', model: /^Accord/, msrp: 38500, basis: '2026 SE', source: H },
  { make: 'Honda', model: /^HR-V/, msrp: 30300, basis: '2026 LX FWD', source: H },
  { make: 'Honda', model: /^CR-V Hybrid/, msrp: 45900, basis: 'Hybrid AWD', source: H },
  { make: 'Honda', model: /^CR-V/, msrp: 36975, basis: '2026 LX FWD', source: H },
  { make: 'Honda', model: /^Passport/, msrp: 58740, basis: '2027 TrailSport', source: H },
  { make: 'Honda', model: /^Pilot/, msrp: 55550, basis: '2026 Sport', source: H },
  { make: 'Honda', model: /^Prologue/, msrp: 59990, basis: '2026 EX', source: H },
  { make: 'Honda', model: /^Odyssey/, msrp: 51420, basis: '2026 Sport', source: H },
  { make: 'Honda', model: /^Ridgeline/, msrp: 52990, basis: '2026 Sport', source: H },
  { make: 'Honda', model: /^Prelude/, msrp: 49990, basis: '2026', source: H },

  // Hyundai
  { make: 'Hyundai', model: /^Elantra N/, msrp: 40949, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Elantra Hybrid/, msrp: null },
  { make: 'Hyundai', model: /^Elantra/, msrp: 22999, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^IONIQ 5 N/, msrp: null },
  { make: 'Hyundai', model: /^IONIQ 5/, msrp: 55499, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^IONIQ 9/, msrp: 59999, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Tucson (Hybrid|Plug-in)/, msrp: null },
  { make: 'Hyundai', model: /^Tucson/, msrp: 35099, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Kona Electric/, msrp: 43999, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Kona/, msrp: 26749, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Sonata Hybrid/, msrp: null },
  { make: 'Hyundai', model: /^Sonata/, msrp: 36099, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Venue/, msrp: 21999, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Santa Fe Hybrid/, msrp: null },
  { make: 'Hyundai', model: /^Santa Fe/, msrp: 43799, basis: '2026', source: HY },
  { make: 'Hyundai', model: /^Palisade/, msrp: 53699, basis: '2026', source: HY },

  // Kia
  { make: 'Kia', model: /^K4/, msrp: 24295, basis: '2026 LX sedan', source: K },
  { make: 'Kia', model: /^Seltos/, msrp: 28495, basis: '2027 LX FWD', source: K },
  { make: 'Kia', model: /^Niro (EV|Plug)/, msrp: null },
  { make: 'Kia', model: /^Niro/, msrp: 30845, basis: '2026', source: K },
  { make: 'Kia', model: /^Sportage Plug/, msrp: 46245, basis: 'EX, launch price', source: K },
  { make: 'Kia', model: /^Sportage Hybrid/, msrp: 41245, basis: 'EX, launch price', source: K },
  { make: 'Kia', model: /^Sportage/, msrp: 31995, basis: '2026 LX FWD', source: K },
  { make: 'Kia', model: /^Carnival/, msrp: 41895, basis: '2026 LX', source: K },
  { make: 'Kia', model: /^Sorento Hybrid/, msrp: 43695, basis: '2026 Hybrid LX', source: K },
  { make: 'Kia', model: /^EV9/, msrp: 59995, basis: '2026 Light RWD', source: K },
  { make: 'Kia', model: /^EV4/, msrp: 38995, basis: '2026 Light', source: K },

  // Ford
  { make: 'Ford', model: /^Maverick/, msrp: 38195, basis: '2026', source: F },
  { make: 'Ford', model: /^Ranger Raptor/, msrp: 82315, basis: 'Raptor', source: F },
  { make: 'Ford', model: /^Ranger/, msrp: 46065, basis: '2026 XL', source: F },
  { make: 'Ford', model: /^F-150 Raptor R/, msrp: null },
  { make: 'Ford', model: /^F-150 Raptor/, msrp: 113420, basis: 'Raptor', source: F },
  { make: 'Ford', model: /^F-150 (Hybrid|Tremor|Lightning)/, msrp: null },
  { make: 'Ford', model: /^F-150/, msrp: 48235, basis: '2026 XL', source: F },
  { make: 'Ford', model: /^Bronco Sport/, msrp: 38140, basis: '2026', source: F },
  { make: 'Ford', model: /^Bronco Raptor/, msrp: 108690, basis: 'Raptor', source: F },
  { make: 'Ford', model: /^Bronco/, msrp: 54460, basis: '2026', source: F },
  { make: 'Ford', model: /^Explorer ST/, msrp: 73695, basis: 'ST', source: F },
  { make: 'Ford', model: /^Explorer/, msrp: 55195, basis: '2027 Active', source: F },
  { make: 'Ford', model: /^Expedition/, msrp: 89295, basis: '2027 Active', source: F },
  { make: 'Ford', model: /^Mustang Mach-E/, msrp: 46590, basis: '2026 Select', source: F },
  { make: 'Ford', model: /^Mustang (Dark Horse|GTD)/, msrp: null },
  { make: 'Ford', model: /^Mustang/, msrp: 41425, basis: '2026 EcoBoost Fastback', source: F },

  // Chevrolet
  { make: 'Chevrolet', model: /^Trax/, msrp: 26699, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Trailblazer/, msrp: 28499, basis: '2026 LS FWD', source: C },
  { make: 'Chevrolet', model: /^Equinox EV/, msrp: 46199, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Equinox/, msrp: 33999, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Blazer EV SS/, msrp: null },
  { make: 'Chevrolet', model: /^Blazer EV/, msrp: 55699, basis: '2026 LT FWD', source: C },
  { make: 'Chevrolet', model: /^Blazer/, msrp: 44299, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Traverse/, msrp: 51499, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Tahoe/, msrp: 78399, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Suburban/, msrp: 81899, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Corvette( Stingray)?$/, msrp: 89799, basis: '2026 Stingray', source: C },
  { make: 'Chevrolet', model: /^Bolt/, msrp: 39999, basis: '2027 LT', source: C },
  { make: 'Chevrolet', model: /^Silverado EV/, msrp: 63999, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Colorado ZR2/, msrp: null },
  { make: 'Chevrolet', model: /^Colorado/, msrp: 39099, basis: '2026', source: C },
  { make: 'Chevrolet', model: /^Silverado.*(ZR2|Trail Boss|HD)/, msrp: null },
  { make: 'Chevrolet', model: /^Silverado/, msrp: 52999, basis: '2027 WT', source: C },

  // GMC
  { make: 'GMC', model: /^Terrain/, msrp: 38499, basis: '2027 Elevation AWD', source: G },
  { make: 'GMC', model: /^Acadia/, msrp: 54399, basis: '2026 Elevation', source: G },
  { make: 'GMC', model: /^Yukon XL/, msrp: 97699, basis: '2026 Elevation V8', source: G },
  { make: 'GMC', model: /^Yukon/, msrp: 94199, basis: '2026 Elevation V8', source: G },
  { make: 'GMC', model: /^Canyon AT4X/, msrp: null },
  { make: 'GMC', model: /^Canyon/, msrp: 51799, basis: '2026 Elevation', source: G },
  { make: 'GMC', model: /^Sierra EV/, msrp: 79999, basis: '2026 Elevation Std Range', source: G },
  { make: 'GMC', model: /^Sierra.*(AT4X|HD)/, msrp: null },
  { make: 'GMC', model: /^Sierra/, msrp: 53899, basis: '2027 Pro', source: G },
  { make: 'GMC', model: /^Hummer EV/, msrp: 131198, basis: '2026 EV2X', source: G },

  // Mazda
  { make: 'Mazda', model: /^(Mazda ?)?3\b.*(Sport|Hatch|5-Door)/i, msrp: 26000, basis: '2026 Mazda3 Sport GX', source: MZ },
  { make: 'Mazda', model: /^(Mazda ?)?3\b/i, msrp: 25250, basis: '2026 Mazda3 GX', source: MZ },
  { make: 'Mazda', model: /^CX-30/, msrp: 29300, basis: '2026 GX', source: MZ },
  { make: 'Mazda', model: /^CX-50/, msrp: null },
  { make: 'Mazda', model: /^CX-5\b/, msrp: 36300, basis: '2026 GX', source: MZ },
  { make: 'Mazda', model: /^MX-5 RF/, msrp: 42700, basis: '2026 RF', source: MZ },
  { make: 'Mazda', model: /^MX-5/, msrp: 35700, basis: '2026 GS (manual)', source: MZ },
  { make: 'Mazda', model: /^CX-90 PHEV/, msrp: 49999, basis: '2026 GS', source: MZ },
  { make: 'Mazda', model: /^CX-90/, msrp: 47100, basis: '2026 GS', source: MZ },
  { make: 'Mazda', model: /^CX-70 (SC )?PHEV/, msrp: 48999, basis: '2026 GS SC', source: MZ },
  { make: 'Mazda', model: /^CX-70/, msrp: 49750, basis: '2026 GS-L', source: MZ },

  // Nissan
  { make: 'Nissan', model: /^Sentra/, msrp: 25868, basis: '2027 S', source: N },
  { make: 'Nissan', model: /^Kicks Play/, msrp: null },
  { make: 'Nissan', model: /^Kicks/, msrp: 27798, basis: '2027 S FWD', source: N },
  { make: 'Nissan', model: /^Rogue Plug-in/, msrp: 58698, basis: '2026 Platinum', source: N },
  { make: 'Nissan', model: /^Rogue e-POWER/, msrp: 39998, basis: '2027 SV AWD', source: N },
  { make: 'Nissan', model: /^Rogue/, msrp: 34848, basis: '2026 S AWD', source: N },
  { make: 'Nissan', model: /^LEAF/, msrp: 34998, basis: '2027 S', source: N },
  { make: 'Nissan', model: /^ARIYA/, msrp: 48998, basis: '2027 SV FWD', source: N },
  { make: 'Nissan', model: /^Pathfinder/, msrp: 55398, basis: '2026 Rock Creek', source: N },
  { make: 'Nissan', model: /^Murano/, msrp: 58498, basis: '2026 Platinum', source: N },
  { make: 'Nissan', model: /^Frontier/, msrp: 56498, basis: '2026 PRO-4X', source: N },
  { make: 'Nissan', model: /^Z Nismo/, msrp: null },
  { make: 'Nissan', model: /^Z\b/, msrp: 49998, basis: '2027 Sport', source: N },
  { make: 'Nissan', model: /^Armada/, msrp: 85998, basis: '2027 SL', source: N },

  // Subaru
  { make: 'Subaru', model: /^Impreza/, msrp: 28295, basis: '2026 Convenience', source: S },
  { make: 'Subaru', model: /^Crosstrek/, msrp: 30695, basis: '2027 Convenience', source: S },
  { make: 'Subaru', model: /^Forester Hybrid/, msrp: null },
  { make: 'Subaru', model: /^Forester/, msrp: 34195, basis: '2026 Convenience', source: S },
  { make: 'Subaru', model: /^Outback/, msrp: 40895, basis: '2026 Touring', source: S },
  { make: 'Subaru', model: /^WRX/, msrp: 38595, basis: '2026', source: S },
  { make: 'Subaru', model: /^BRZ/, msrp: 33395, basis: '2026', source: S },
  { make: 'Subaru', model: /^Uncharted/, msrp: 40995, basis: '2027 FWD', source: S },
  { make: 'Subaru', model: /^Solterra/, msrp: 47995, basis: '2027 Touring', source: S },
  { make: 'Subaru', model: /^Trailseeker/, msrp: 49995, basis: '2027 Touring', source: S },

  // Volkswagen
  { make: 'Volkswagen', model: /^Jetta GLI/, msrp: 35395, basis: '2026 GLI', source: VW },
  { make: 'Volkswagen', model: /^Jetta/, msrp: 27495, basis: '2026 Trendline', source: VW },
  { make: 'Volkswagen', model: /^Golf R/, msrp: 51995, basis: '2026', source: VW },
  { make: 'Volkswagen', model: /^Golf GTI|^GTI/, msrp: 37295, basis: '2026', source: VW },
  { make: 'Volkswagen', model: /^Taos/, msrp: 30595, basis: '2026 Trendline FWD', source: VW },
  { make: 'Volkswagen', model: /^Tiguan/, msrp: 37495, basis: '2026', source: VW },
  { make: 'Volkswagen', model: /^Atlas Cross Sport/, msrp: 51095, basis: '2026', source: VW },
  { make: 'Volkswagen', model: /^Atlas/, msrp: 53795, basis: '2027 Comfortline', source: VW },
  { make: 'Volkswagen', model: /^ID\.4/, msrp: 48495, basis: '2025', source: VW },
  { make: 'Volkswagen', model: /^ID\.? ?Buzz/, msrp: 77495, basis: '2025', source: VW },

  // Tesla (before roughly $2,500 delivery fees)
  { make: 'Tesla', model: /^Model 3 Performance/, msrp: 74990, basis: 'Performance', source: TS },
  { make: 'Tesla', model: /^Model 3 Premium AWD/, msrp: 49990, basis: 'Premium AWD', source: TS },
  { make: 'Tesla', model: /^Model 3 Premium/, msrp: 39490, basis: 'Premium RWD', source: TS },
  { make: 'Tesla', model: /^Model Y Performance/, msrp: 74990, basis: 'Performance', source: TS },
  { make: 'Tesla', model: /^Model Y Premium AWD/, msrp: 64990, basis: 'Premium AWD', source: TS },
  { make: 'Tesla', model: /^Model Y RWD/, msrp: 49990, basis: 'RWD', source: TS },
  { make: 'Tesla', model: /^Cybertruck AWD/, msrp: 139990, basis: 'Premium AWD', source: TS },

  // Ram and Jeep (advertised prices; read `basis`)
  { make: 'Ram', model: /^1500 .*(TRX|RHO)/, msrp: null },
  { make: 'Ram', model: /^1500/, msrp: 62190, basis: '2026, includes destination', source: R },
  { make: 'Jeep', model: /^Compass/, msrp: 34495, basis: 'Sport, advertised price', source: J },
  { make: 'Jeep', model: /^Cherokee/, msrp: 42390, basis: 'advertised price', source: J },
  { make: 'Jeep', model: /^Gladiator/, msrp: 52890, basis: 'Sport S, advertised price', source: J },
  { make: 'Jeep', model: /^Wrangler JL Unlimited 4X4 392/, msrp: null },
  { make: 'Jeep', model: /^Wrangler/, msrp: 41495, basis: 'advertised price, incl. discounts', source: J },
  { make: 'Jeep', model: /^Grand Cherokee L/, msrp: null },
  { make: 'Jeep', model: /^Grand Cherokee/, msrp: 58390, basis: '2026, advertised price, incl. discounts', source: J },
  { make: 'Jeep', model: /^Wagoneer S/, msrp: 77790, basis: '2025, advertised price', source: J },
  { make: 'Jeep', model: /^Recon/, msrp: 87790, basis: 'Moab, includes freight', source: J },
  { make: 'Jeep', model: /^Grand Wagoneer 4X4$/, msrp: 90085, basis: 'advertised price', source: J },

  // ----- Luxury and other brands. Only the base version gets the starting price;
  // performance versions (M, AMG, RS, Type S, Turbo...) stay null rather than show a price that's too low.

  // BMW
  { make: 'BMW', model: /^M2 Coupe$/, msrp: 81900, basis: '2026 M2', source: BM },
  { make: 'BMW', model: /^M3 Sedan$/, msrp: 95900, basis: '2026 M3', source: BM },
  { make: 'BMW', model: /^M4 Coupe$/, msrp: 97900, basis: '2026 M4', source: BM },
  { make: 'BMW', model: /^M5 Sedan$/, msrp: 139900, basis: '2026 M5', source: BM },
  { make: 'BMW', model: /^XM/, msrp: 220000, basis: '2026 XM', source: BM },
  { make: 'BMW', model: /^M850i xDrive Gran Coupe/, msrp: 122500, basis: '2026 8 Series', source: BM },
  { make: 'BMW', model: /^330i/, msrp: 59900, basis: '2026 330i xDrive', source: BM },
  { make: 'BMW', model: /^430i xDrive Coupe/, msrp: 61900, basis: '2026 430i Coupe', source: BM },
  { make: 'BMW', model: /^530i/, msrp: 72900, basis: '2026 530i xDrive', source: BM },
  { make: 'BMW', model: /^Z4 sDrive30i/, msrp: 70900, basis: '2026', source: BM },
  { make: 'BMW', model: /^X1 xDrive28i/, msrp: 50900, basis: '2026', source: BM },
  { make: 'BMW', model: /^X2 xDrive28i/, msrp: 52900, basis: '2026', source: BM },
  { make: 'BMW', model: /^X3 30 xDrive/, msrp: 60400, basis: '2026', source: BM },
  { make: 'BMW', model: /^X5 xDrive40i/, msrp: 95500, basis: '2027', source: BM },
  { make: 'BMW', model: /^X6 xDrive40i/, msrp: 95900, basis: '2026', source: BM },
  { make: 'BMW', model: /^X7 xDrive40i/, msrp: 116900, basis: '2026', source: BM },
  { make: 'BMW', model: /^i4 eDrive40/, msrp: 64990, basis: '2026', source: BM },
  { make: 'BMW', model: /^i5 xDrive40/, msrp: 83700, basis: '2026', source: BM },
  { make: 'BMW', model: /^iX xDrive45/, msrp: 89900, basis: '2026', source: BM },
  { make: 'BMW', model: /^i7 xDrive60/, msrp: 153900, basis: '2026', source: BM },

  // Audi
  { make: 'Audi', model: /^A3 40 TFSI/, msrp: 43950, basis: '2026', source: AU },
  { make: 'Audi', model: /^A5 TFSI/, msrp: 59100, basis: '2026', source: AU },
  { make: 'Audi', model: /^A6 55 TFSI/, msrp: 81700, basis: '2026', source: AU },
  { make: 'Audi', model: /^A8/, msrp: 108400, basis: '2026', source: AU },
  { make: 'Audi', model: /^Q3/, msrp: 51800, basis: '2026', source: AU },
  { make: 'Audi', model: /^Q5 TFSI/, msrp: 59800, basis: '2026', source: AU },
  { make: 'Audi', model: /^Q7 45 TFSI/, msrp: 94400, basis: '2027', source: AU },
  { make: 'Audi', model: /^Q8 55 TFSI/, msrp: 94300, basis: '2026', source: AU },
  { make: 'Audi', model: /^Q4 45 e-tron/, msrp: 59990, basis: '2026', source: AU },
  { make: 'Audi', model: /^S e-tron GT/, msrp: 154000, basis: '2026 e-tron GT', source: AU },

  // Mercedes-Benz
  { make: 'Mercedes-Benz', model: /^C 300/, msrp: 54500, basis: '2026 C-Class', source: MB },
  { make: 'Mercedes-Benz', model: /^CLA 350 4MATIC with EQ/, msrp: 49900, basis: '2027 CLA Electric', source: MB },
  { make: 'Mercedes-Benz', model: /^CLA 250/, msrp: 45000, basis: '2026 CLA', source: MB },
  { make: 'Mercedes-Benz', model: /^CLE 300 4MATIC Coupe/, msrp: 64950, basis: '2026 CLE', source: MB },
  { make: 'Mercedes-Benz', model: /^E 350/, msrp: 75550, basis: '2026 E-Class', source: MB },
  { make: 'Mercedes-Benz', model: /^S 500/, msrp: 149100, basis: '2026 S-Class', source: MB },
  { make: 'Mercedes-Benz', model: /^GLA 250/, msrp: 44500, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^GLB 250/, msrp: 56200, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^GLC 300 4MATIC SUV/, msrp: 60450, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^GLE 350/, msrp: 85400, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^GLS 450/, msrp: 121400, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^G 550/, msrp: 191900, basis: '2026 G-Class', source: MB },
  { make: 'Mercedes-Benz', model: /^EQE 320 4MATIC Sedan/, msrp: 83500, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^EQE 320 4MATIC SUV/, msrp: 92800, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^EQS 450 4MATIC Sedan/, msrp: 133500, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^EQS 400 4MATIC SUV/, msrp: 131800, basis: '2026', source: MB },
  { make: 'Mercedes-Benz', model: /^AMG SL 43/, msrp: 134550, basis: '2026 SL', source: MB },

  // Lexus
  { make: 'Lexus', model: /^UX 300h/, msrp: 44795, basis: '2026', source: LX },
  { make: 'Lexus', model: /^RX 350 AWD/, msrp: 60635, basis: '2026', source: LX },
  { make: 'Lexus', model: /^TX 350/, msrp: 69605, basis: '2026', source: LX },
  { make: 'Lexus', model: /^GX 550/, msrp: 87140, basis: '2026', source: LX },
  { make: 'Lexus', model: /^LX 600/, msrp: 124050, basis: '2026', source: LX },
  { make: 'Lexus', model: /^ES 350h/, msrp: 59685, basis: '2027 ES', source: LX },
  { make: 'Lexus', model: /^ES 350e/, msrp: 62650, basis: '2027 ES 350e', source: LX },
  { make: 'Lexus', model: /^LC 500$/, msrp: 116680, basis: '2026', source: LX },
  { make: 'Lexus', model: /^RZ 350e/, msrp: 59990, basis: '2026', source: LX },

  // Porsche (base versions only)
  { make: 'Porsche', model: /^911 Carrera$/, msrp: 144900, basis: '2027', source: PO },
  { make: 'Porsche', model: /^Macan$/, msrp: 67700, basis: '2026', source: PO },
  { make: 'Porsche', model: /^Macan Electric$/, msrp: 101900, basis: '2026', source: PO },
  { make: 'Porsche', model: /^Cayenne$/, msrp: 111000, basis: '2026', source: PO },
  { make: 'Porsche', model: /^Cayenne Electric$/, msrp: 131300, basis: '2027', source: PO },
  { make: 'Porsche', model: /^Panamera$/, msrp: 124200, basis: '2027', source: PO },

  // Volvo
  { make: 'Volvo', model: /^EX30 Single Motor/, msrp: 49950, basis: 'starting price', source: VO },
  { make: 'Volvo', model: /^XC40 B5/, msrp: 45650, basis: 'starting price', source: VO },
  { make: 'Volvo', model: /^XC60 B5/, msrp: 57600, basis: 'starting price', source: VO },
  { make: 'Volvo', model: /^XC90 B6/, msrp: 76950, basis: 'starting price', source: VO },
  { make: 'Volvo', model: /^EX40$/, msrp: 63600, basis: 'starting price', source: VO },
  { make: 'Volvo', model: /^EC40$/, msrp: 63600, basis: 'starting price', source: VO },
  { make: 'Volvo', model: /^V60 CC/, msrp: 62250, basis: 'V60 Cross Country', source: VO },
  { make: 'Volvo', model: /^V90 CC/, msrp: 73950, basis: 'V90 Cross Country', source: VO },

  // Genesis
  { make: 'Genesis', model: /^G70/, msrp: 57150, basis: '2027', source: GE },
  { make: 'Genesis', model: /^G80/, msrp: 75650, basis: '2027', source: GE },
  { make: 'Genesis', model: /^G90/, msrp: 118150, basis: '2026', source: GE },
  { make: 'Genesis', model: /^GV70/, msrp: 60150, basis: '2027', source: GE },
  { make: 'Genesis', model: /^GV80/, msrp: 85650, basis: '2027', source: GE },
  { make: 'Genesis', model: /^GV60 Advanced/, msrp: 84150, basis: '2026', source: GE },
  { make: 'Genesis', model: /^Electrified GV70/, msrp: 89650, basis: '2027', source: GE },

  // Cadillac
  { make: 'Cadillac', model: /^OPTIQ$/, msrp: 57399, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^OPTIQ-V$/, msrp: 78599, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^LYRIQ$/, msrp: 70399, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^LYRIQ-V$/, msrp: 91299, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^VISTIQ$/, msrp: 92999, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^CT4$/, msrp: 43799, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^CT5$/, msrp: 57799, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^XT5$/, msrp: 50399, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^Escalade 4WD$/, msrp: 120299, basis: '2026', source: CA },
  { make: 'Cadillac', model: /^Escalade-V/, msrp: 210599, basis: '2026', source: CA },

  // Buick, Lincoln, Mitsubishi, MINI
  { make: 'Buick', model: /^Envista/, msrp: 29399, basis: '2026', source: BU },
  { make: 'Buick', model: /^Encore GX$/, msrp: 30999, basis: '2026', source: BU },
  { make: 'Buick', model: /^Envision/, msrp: 45699, basis: '2026', source: BU },
  { make: 'Buick', model: /^Enclave/, msrp: 60699, basis: '2026', source: BU },
  { make: 'Lincoln', model: /^Corsair AWD/, msrp: 52885, basis: '2026', source: LI },
  { make: 'Lincoln', model: /^Nautilus AWD/, msrp: 60850, basis: '2026', source: LI },
  { make: 'Lincoln', model: /^Aviator/, msrp: 77200, basis: '2026', source: LI },
  { make: 'Lincoln', model: /^Navigator/, msrp: 119495, basis: '2026', source: LI },
  { make: 'Mitsubishi', model: /^RVR$/, msrp: 25278, basis: '2027', source: MI },
  { make: 'Mitsubishi', model: /^Eclipse Cross/, msrp: 29798, basis: '2026', source: MI },
  { make: 'Mitsubishi', model: /^Outlander PHEV/, msrp: 46998, basis: '2026', source: MI },
  { make: 'Mitsubishi', model: /^Outlander/, msrp: 36398, basis: '2026', source: MI },
  { make: 'MINI', model: /^Cooper 3 Door/, msrp: 35990, basis: '2026', source: MN },
  { make: 'MINI', model: /^Cooper 5 Door/, msrp: 36990, basis: '2026', source: MN },
  { make: 'MINI', model: /^Cooper Convertible/, msrp: 43990, basis: '2026', source: MN },
  { make: 'MINI', model: /^Countryman S ALL4/, msrp: 45990, basis: '2026', source: MN },
  { make: 'MINI', model: /^Countryman SE ALL4/, msrp: 59990, basis: '2026', source: MN },

  // Land Rover (starting prices, no model year given)
  { make: 'Land Rover', model: /^Defender 90 P300/, msrp: 77100, basis: 'Defender 90', source: LR },
  { make: 'Land Rover', model: /^Defender 110 P300/, msrp: 78700, basis: 'Defender 110', source: LR },
  { make: 'Land Rover', model: /^Defender 110 OCTA/, msrp: 179400, basis: 'Defender OCTA', source: LR },
  { make: 'Land Rover', model: /^Discovery Sport/, msrp: 65460, basis: 'starting price', source: LR },
  { make: 'Land Rover', model: /^Discovery P300/, msrp: 92660, basis: 'starting price', source: LR },
  { make: 'Land Rover', model: /^Range Rover Evoque/, msrp: 66910, basis: 'starting price', source: LR },
  { make: 'Land Rover', model: /^Range Rover Velar P250/, msrp: 95610, basis: 'starting price', source: LR },

  // Infiniti, Dodge, Chrysler, Alfa Romeo
  { make: 'Infiniti', model: /^QX60/, msrp: 67945, basis: '2027', source: IN },
  { make: 'Infiniti', model: /^QX80/, msrp: 107995, basis: '2027', source: IN },
  { make: 'Dodge', model: /^Durango AWD$/, msrp: 59995, basis: '2027 SXT', source: DO },
  { make: 'Dodge', model: /^Charger R\/T$/, msrp: 59995, basis: '2026 Sixpack R/T 2-door', source: DO },
  { make: 'Chrysler', model: /^Grand Caravan/, msrp: 49895, basis: '2026, includes $2,195 destination', source: GC },
  { make: 'Chrysler', model: /^Pacifica$/, msrp: 52995, basis: '2027 Select FWD, includes $2,195 destination', source: PAC },
  { make: 'Alfa Romeo', model: /^Tonale/, msrp: 52290, basis: '2026', source: ALFA },

  // EV makers
  { make: 'Polestar', model: /^4 Long Range Single Motor/, msrp: 79850, basis: 'starting price', source: PS },
  { make: 'Polestar', model: /^3 Long Range Single Motor/, msrp: 98800, basis: 'starting price', source: PS },
  { make: 'Rivian', model: /^R1T Dual Standard/, msrp: 129990, basis: '2026', source: RI },
  { make: 'Rivian', model: /^R1S Dual Standard/, msrp: 140990, basis: '2026', source: RI },

  // Acura
  { make: 'Acura', model: /^ADX/, msrp: 45980, basis: '2026', source: AC },
  { make: 'Acura', model: /^RDX SH-AWD$/, msrp: 54600, basis: '2026', source: AC },
  { make: 'Acura', model: /^MDX SH-AWD$/, msrp: 68380, basis: '2026', source: AC },
];

export const PRICES_CHECKED = '2026-12-04';

/** Fills msrpCad, priceBasis and priceSource on each car from PRICE_RULES. */
export function applyPrices(cars: Car[]): Car[] {
  return cars.map((car) => {
    if (car.msrpCad != null) return car;
    const rule = PRICE_RULES.find((r) => r.make.toLowerCase() === car.make.toLowerCase() && r.model.test(car.model));
    if (!rule || rule.msrp == null) return car;
    return { ...car, msrpCad: rule.msrp, priceBasis: rule.basis, priceSource: rule.source };
  });
}
