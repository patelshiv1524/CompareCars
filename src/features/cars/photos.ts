import PHOTOS from './data/photos.json';
import type { Car } from './types';

/**
 * One overview photo per model line (every trim of a RAV4 shares the RAV4 photo).
 * Photos are free-licensed images from Wikimedia Commons, the same ones Wikipedia uses at the top of
 * each model's article. Their licences (mostly CC BY-SA) require credit, so the car page links to
 * each photo's Commons page, which names the photographer and licence.
 *
 * To add or change a photo, edit data/photos.json: the key is "Make Model" (any letter case),
 * the value is the file name from commons.wikimedia.org (the part after "File:").
 */
const BY_KEY = new Map(Object.entries(PHOTOS as Record<string, string>).map(([k, v]) => [k.toLowerCase(), v]));

const DRIVE =
  /\b(AWD|4WD|4X4|FWD|RWD|xDrive\d*|sDrive\d*|eDrive\d*|4MATIC\+?|quattro|ALL4|4MOTION|SH-AWD|e-4ORCE|FFV|Sedan|Coupe|Cabriolet|Roadster|SUV|Gran|Sportback|performance|with EQ Technology)\b/gi;

const words = (model: string) =>
  model
    .replace(/\([^)]*\)/g, ' ')
    .replace(DRIVE, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** Model names in the NRCan data don't always match the model line, e.g. BMW "330i" is the 3 Series. */
function special(make: string, model: string): string[] {
  const m = model;
  switch (make) {
    case 'BMW': {
      const mm = /^M([2345])\b/.exec(m);
      if (mm) return [`BMW M${mm[1]}`];
      const series = /^M?([2-8])\d\d[ie]?\b/.exec(m);
      if (series) return [`BMW ${series[1]} Series`];
      if (/^ALPINA XB7/.test(m)) return ['BMW X7'];
      const x = /^(X\d|XM|Z4|iX|i\d)/.exec(m);
      return x ? [`BMW ${x[1]}`] : [];
    }
    case 'Mercedes-Benz': {
      const base = m.replace(/^(Maybach |AMG )+/, '');
      if (/^AMG GT .*4-Door/.test(m)) return ['Mercedes-AMG GT 4-Door Coupé'];
      const k = /^(CLA|CLE|GLA|GLB|GLC|GLE|GLS|EQE|EQS|SL|C|E|S|G)\b/.exec(base)?.[1];
      if (!k) return [];
      const cls = ({ C: 'C-Class', E: 'E-Class', S: 'S-Class', G: 'G-Class' } as Record<string, string>)[k] ?? k;
      return [...((k === 'EQE' || k === 'EQS') && /SUV/.test(m) ? [`Mercedes-Benz ${k} SUV`] : []), `Mercedes-Benz ${cls}`];
    }
    case 'Audi': {
      if (/e-tron GT/.test(m)) return ['Audi e-tron GT'];
      if (/^Q4/.test(m)) return ['Audi Q4 e-tron'];
      if (/^RS 6/.test(m)) return ['Audi RS 6'];
      const q = /^(?:RS |SQ|S)?Q?(\d)/.exec(m);
      if (/^(RS )?Q|^SQ/.test(m) && q) return [`Audi Q${q[1]}`];
      if (q) return [`Audi A${q[1]}`];
      return [];
    }
    case 'MINI':
      return [/Countryman/.test(m) ? 'Mini Countryman' : 'Mini Hatch'];
    case 'Land Rover': {
      const k = ['Range Rover Evoque', 'Range Rover Velar', 'Range Rover Sport', 'Discovery Sport', 'Defender', 'Discovery', 'Range Rover'].find((x) => m.startsWith(x));
      return k ? [`Land Rover ${k}`] : [];
    }
    case 'Rolls-Royce':
      return [`Rolls-Royce ${m.replace('Black Badge ', '').split(' ')[0]}`];
    case 'INEOS':
      return ['Ineos Grenadier'];
    case 'VinFast':
      return ['VinFast VF 8'];
    case 'Polestar':
    case 'Rivian':
      return [`${make} ${m.split(' ')[0]}`];
    case 'Cadillac':
      return [`Cadillac ${words(m)[0]?.replace(/-V$/, '')}`];
    case 'Tesla':
      return [`Tesla ${m.split(' ').slice(0, 2).join(' ')}`];
    case 'Volvo':
      return /^E[CX]40/.test(m) ? ['Volvo XC40'] : [];
    case 'Mazda':
      return /^Mazda3/.test(m) ? ['Mazda3'] : [];
    case 'Ford':
      return /^F-150/.test(m) ? ['Ford F-150'] : [];
    case 'Ram':
      return ['Ram 1500'];
    case 'Dodge':
      return /^Charger/.test(m) ? ['Dodge Charger'] : [];
    case 'Toyota':
      return /^Prius Plug-in/.test(m) ? ['Toyota Prius Plug-in'] : [];
    default:
      return [];
  }
}

export type CarPhoto = { uri: string; credit: string };

const cache = new Map<string, CarPhoto | null>();

export function carPhoto(car: Car, width = 800): CarPhoto | null {
  const key = `${car.make}|${car.model}|${width}`;
  if (cache.has(key)) return cache.get(key)!;
  const w = words(car.model);
  const candidates = [...special(car.make, car.model), ...[3, 2, 1].filter((n) => w.length >= n).map((n) => `${car.make} ${w.slice(0, n).join(' ')}`)];
  const file = candidates.map((c) => BY_KEY.get(c.toLowerCase())).find(Boolean);
  const photo = file
    ? {
        uri: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`,
        credit: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
      }
    : null;
  cache.set(key, photo);
  return photo;
}
