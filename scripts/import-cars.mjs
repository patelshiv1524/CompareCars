#!/usr/bin/env node
/**
 * Builds the app's car list from Natural Resources Canada's official Fuel Consumption Ratings
 * (Open Government Licence – Canada): https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64
 *
 * Usage (from the project folder):   node scripts/import-cars.mjs
 * Optional: pass local CSV files instead of downloading:
 *   node scripts/import-cars.mjs --fuel my2026.csv --bev bev.csv --phev phev.csv
 *
 * Output: src/features/cars/data/cars.generated.json  (don't edit by hand; re-run the script instead)
 * Each year, update MODEL_YEAR and the FUEL_URL below when NRCan publishes the new file.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MODEL_YEAR = '2026';
const BASE = 'https://open.canada.ca/data/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource';
const FUEL_URL = `${BASE}/9df1b18d-d036-4783-a61c-99f1f75b3ac5/download/my2026-fuel-consumption-ratings.csv`;
const BEV_URL = `${BASE}/026e45b4-eb63-451f-b34f-d9308ea3a3d9/download/my2012-2026-battery-electric-vehicles.csv`;
const PHEV_URL = `${BASE}/8812228b-a6aa-4303-b3d0-66489225120d/download/my2012-2026-plug-in-hybrid-electric-vehicles.csv`;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'src/features/cars/data/cars.generated.json');

// ---------- CSV helpers ----------
export function parseCsv(text) {
  const rows = [];
  let row = [], cur = '', q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
    } else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const header = rows.shift().map((h) => h.trim());
  return rows
    .filter((r) => r.length >= header.length - 1 && /^\d{4}$/.test((r[0] || '').trim()))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])));
}

const num = (v) => {
  if (v == null) return null;
  const n = Number(String(v).replace(/[^0-9.\-]/g, ''));
  return v === '' || v === 'n/a' || Number.isNaN(n) ? null : n;
};
const pick = (row, ...names) => {
  const norm = (k) => k.toLowerCase().replace(/\s+/g, ' ').trim();
  for (const n of names) {
    const want = n.toLowerCase();
    const key = Object.keys(row).find((k) => norm(k) === want) ?? Object.keys(row).find((k) => norm(k).startsWith(want));
    if (key) return row[key];
  }
  return '';
};

// ---------- Code lookups (from NRCan's "Understanding the tables") ----------
const FUEL = { X: 'Regular gasoline', Z: 'Premium gasoline', D: 'Diesel', E: 'E85 ethanol', N: 'Natural gas', B: 'Electricity' };
export function transmissionText(code) {
  const m = /^([A-Z]+)(\d*)$/.exec(code || '');
  if (!m) return code || null;
  const [, kind, gears] = m;
  const kinds = { A: 'automatic', AS: 'automatic (select shift)', AM: 'automated manual', AV: 'CVT', M: 'manual' };
  if (kind === 'AV') return gears ? `CVT (${gears} simulated gears)` : 'CVT';
  if (kind === 'A' && gears === '1') return 'Single-speed';
  return `${gears ? `${gears}-speed ` : ''}${kinds[kind] ?? kind}`;
}
export function bodyTypeFromClass(cls) {
  const c = (cls || '').toLowerCase();
  if (c.startsWith('sport utility')) return 'SUV';
  if (c.startsWith('pickup')) return 'Pickup';
  if (c.startsWith('minivan') || c.startsWith('van')) return 'Minivan';
  if (c.startsWith('station wagon')) return 'Wagon';
  if (c.startsWith('two-seater')) return 'Sports car';
  return 'Car';
}
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fuelName = (code) => FUEL[(code || '').replace('*', '').split('/').pop()] ?? (code || null);

// ---------- Row mappers ----------
export function fromFuelRow(r) {
  const model = pick(r, 'Model');
  const engine = num(pick(r, 'Engine size'));
  const cyl = num(pick(r, 'Cylinders'));
  const trans = pick(r, 'Transmission');
  const hybrid = /hybrid/i.test(model);
  return {
    make: pick(r, 'Make'),
    model,
    year: Number(pick(r, 'Model year')),
    bodyType: bodyTypeFromClass(pick(r, 'Vehicle class')),
    powertrain: hybrid ? 'Hybrid' : 'Gas',
    trim: `${engine ?? '?'} L ${cyl ? `${cyl}-cyl` : ''} · ${transmissionText(trans)}`.replace(/\s+·/, ' ·'),
    specs: {
      vehicleClass: pick(r, 'Vehicle class'),
      drivetrain: drivetrain(model),
      powertrain: hybrid ? 'Hybrid' : 'Gasoline',
      engine: engine != null ? `${engine} L${cyl ? `, ${cyl} cylinders` : ''}` : null,
      cylinders: cyl,
      transmission: transmissionText(trans),
      fuelType: fuelName(pick(r, 'Fuel type')),
      fuelCity: num(pick(r, 'City (L/100')),
      fuelHighway: num(pick(r, 'Highway (L/100')),
      fuelCombined: num(pick(r, 'Combined (L/100')),
      co2: num(pick(r, 'CO2 emissions')),
      co2Rating: num(pick(r, 'CO2 rating')),
      smogRating: num(pick(r, 'Smog rating')),
    },
  };
}

/** NRCan has no drivetrain column; the model name often says it ("AWD", "4X4", "xDrive"...). */
const AWD_RE = /(AWD|4WD|4X4|4MATIC|quattro|xDrive|ALL4|4MOTION|e-4ORCE|Dual Motor|Dual |Tri |Quad )/i;
const drivetrain = (model) => (AWD_RE.test(model) ? 'AWD / 4WD' : null);

export function fromBevRow(r) {
  const model = pick(r, 'Model');
  return {
    make: pick(r, 'Make'),
    model,
    year: Number(pick(r, 'Model year')),
    bodyType: bodyTypeFromClass(pick(r, 'Vehicle class')),
    powertrain: 'Electric',
    trim: `Electric · ${num(pick(r, 'Motor')) ?? '?'} kW`,
    specs: {
      vehicleClass: pick(r, 'Vehicle class'),
      drivetrain: drivetrain(model),
      powertrain: 'Electric',
      motorKw: num(pick(r, 'Motor')),
      transmission: transmissionText(pick(r, 'Transmission')),
      fuelType: 'Electricity',
      energyUse: num(pick(r, 'Combined (kWh')),
      fuelCombined: num(pick(r, 'Combined (Le')),
      evRange: num(pick(r, 'Range')),
      chargeTime: num(pick(r, 'Recharge time')),
      co2: num(pick(r, 'CO2 emissions')),
      co2Rating: num(pick(r, 'CO2 rating')),
      smogRating: num(pick(r, 'Smog rating')),
    },
  };
}

export function fromPhevRow(r) {
  const model = pick(r, 'Model');
  const engine = num(pick(r, 'Engine size'));
  const cyl = num(pick(r, 'Cylinders'));
  const le = pick(r, 'Combined Le');
  const kwh = /\[([\d.]+)\s*kWh/i.exec(le);
  return {
    make: pick(r, 'Make'),
    model,
    year: Number(pick(r, 'Model year')),
    bodyType: bodyTypeFromClass(pick(r, 'Vehicle class')),
    powertrain: 'Plug-in hybrid',
    trim: `Plug-in hybrid · ${engine ?? '?'} L`,
    specs: {
      vehicleClass: pick(r, 'Vehicle class'),
      drivetrain: drivetrain(model),
      powertrain: 'Plug-in hybrid',
      engine: engine != null ? `${engine} L${cyl ? `, ${cyl} cylinders` : ''}` : null,
      cylinders: cyl,
      motorKw: num(pick(r, 'Motor')),
      transmission: transmissionText(pick(r, 'Transmission')),
      fuelType: fuelName(pick(r, 'Fuel type 2')),
      evRange: num(pick(r, 'Range 1')),
      totalRange: num(pick(r, 'Range 2')),
      energyUse: kwh ? Number(kwh[1]) : null,
      chargeTime: num(pick(r, 'Recharge time')),
      fuelCity: num(pick(r, 'City (L/100')),
      fuelHighway: num(pick(r, 'Highway (L/100')),
      fuelCombined: num(pick(r, 'Combined (L/100')),
      co2: num(pick(r, 'CO2 emissions')),
      co2Rating: num(pick(r, 'CO2 rating')),
      smogRating: num(pick(r, 'Smog rating')),
    },
  };
}

export function buildCars({ fuel, bev, phev }) {
  const rows = [
    ...parseCsv(fuel).filter((r) => pick(r, 'Model year') === MODEL_YEAR).map(fromFuelRow),
    ...parseCsv(bev).filter((r) => pick(r, 'Model year') === MODEL_YEAR).map(fromBevRow),
    ...parseCsv(phev).filter((r) => pick(r, 'Model year') === MODEL_YEAR).map(fromPhevRow),
  ];
  for (const c of rows) for (const k of Object.keys(c.specs)) if (c.specs[k] == null || c.specs[k] === '') delete c.specs[k];
  return dedupeCars(rows);
}

// ---------- Duplicates ----------

/**
 * NRCan lists the same car several times when only a test detail differs: wheel or tire size,
 * home charger (11.5 vs 19.2 kW), drive-mode count, stop/start, Tesla build codes (-I/-B), or a
 * flex-fuel truck tested again on E85. For shoppers these are one car, so strip those details
 * from the name and keep one row per make + model + engine/transmission.
 */
const VARIANT_DETAIL = [
  /\s*\((\d+"?\s*(Wheels?|AS Tire|Aero Design Wheels)[^)]*|[^)]*\bTire|\d+(\.\d+)? kW( Charger)?|SIL|Stop\/Start|Without DMS|pre-[^)]*|\d-mode|Range Setup)\)/gi,
  /\s+\d{3}\/\d{2}Z?R\d{2}.*$/i, // Dodge tire sizes, e.g. "245/55ZR18"
  /-[IB](?=\s|$)/g, // Tesla factory codes, e.g. "Model Y Premium AWD-B"
];
export const cleanModelName = (model) =>
  VARIANT_DETAIL.reduce((m, re) => m.replace(re, ''), model).replace(/\s{2,}/g, ' ').trim();

/** Prefer the variant with the longest range, then the lowest fuel use, then regular fuel over E85. */
function better(a, b) {
  const ra = a.specs.evRange ?? 0, rb = b.specs.evRange ?? 0;
  if (ra !== rb) return ra > rb ? a : b;
  const ea = a.specs.fuelType === 'E85 ethanol', eb = b.specs.fuelType === 'E85 ethanol';
  if (ea !== eb) return ea ? b : a;
  const fa = a.specs.fuelCombined ?? Infinity, fb = b.specs.fuelCombined ?? Infinity;
  return fb < fa ? b : a;
}

export function dedupeCars(rows) {
  const groups = new Map();
  for (const row of rows) {
    const c = { ...row, model: cleanModelName(row.model) };
    const key = `${c.make}|${c.model}|${c.trim}|${c.powertrain}`;
    const prev = groups.get(key);
    if (!prev) groups.set(key, { car: c, flex: c.specs.fuelType === 'E85 ethanol' });
    else groups.set(key, { car: better(prev.car, c), flex: prev.flex || c.specs.fuelType === 'E85 ethanol' });
  }
  const seen = new Map();
  const cars = [];
  for (const { car, flex } of groups.values()) {
    if (flex && car.specs.fuelType !== 'E85 ethanol') car.specs.fuelType = `${car.specs.fuelType} or E85`;
    const base = slug(`${car.year}-${car.make}-${car.model}-${car.trim}`);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    cars.push({ ...car, id: n > 1 ? `${base}-${n}` : base, msrpCad: null });
  }
  cars.sort((a, b) => `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`));
  return cars;
}

async function load(url, file) {
  if (file) return readFileSync(file, 'utf8');
  process.stdout.write(`Downloading ${url.split('/').pop()} ... `);
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const text = await res.text();
  console.log(`${Math.round(text.length / 1024)} KB`);
  return text;
}

async function main() {
  const arg = (name) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > -1 ? process.argv[i + 1] : undefined;
  };
  const [fuel, bev, phev] = await Promise.all([load(FUEL_URL, arg('fuel')), load(BEV_URL, arg('bev')), load(PHEV_URL, arg('phev'))]);
  const cars = buildCars({ fuel, bev, phev });
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(
    OUT,
    JSON.stringify({ source: 'Natural Resources Canada, Fuel Consumption Ratings (Open Government Licence – Canada)', modelYear: Number(MODEL_YEAR), generatedAt: new Date().toISOString(), cars }, null, 0),
  );
  const by = cars.reduce((m, c) => ((m[c.powertrain] = (m[c.powertrain] ?? 0) + 1), m), {});
  console.log(`\nWrote ${cars.length} cars to ${OUT}`);
  console.log(`  ${Object.entries(by).map(([k, v]) => `${k}: ${v}`).join(', ')}`);
  console.log(`  ${new Set(cars.map((c) => c.make)).size} makes`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    console.error('\nImport failed:', e.message);
    process.exit(1);
  });
}
