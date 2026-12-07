/**
 * EV purchase rebates in Canada. Checked 2026-12-05 — update this file when programs change.
 *
 * Federal: Electric Vehicle Affordability Program (EVAP), Transport Canada.
 *   Up to $5,000 battery-electric / $2,500 plug-in hybrid for 2026–2027 (then $3,000/$1,500 in 2028–29,
 *   $2,000/$1,000 in 2030–31). Final transaction value $50,000 or less, except Canadian-made vehicles (no cap).
 *   Must be built in Canada or a free-trade-agreement country. Purchases/leases Feb 16 2026 – Mar 31 2031.
 *   Applied by the dealer at sale.
 *   https://tc.canada.ca/en/road-transportation/innovative-technologies/electric-vehicles/electric-vehicle-affordability-program/overview
 * Quebec: Roulez vert — $2,000 new electric, $1,000 plug-in hybrid with 15 kWh+ battery ($500 for 8–15 kWh),
 *   MSRP under $65,000, ends Dec 31 2026.
 * Manitoba: EV Rebate — $4,000 new electric, MSRP under $70,000 (extended in Budget 2026).
 * Other provinces and territories: no vehicle rebate right now (BC and PEI paused; ON, AB, SK none; NS, NB, NL, YT ended).
 */
import type { Car } from '@/features/cars/types';
import type { ProvinceCode } from '@/features/finance/payments';

export type RebateStatus = 'likely' | 'check' | 'no';

export type Rebate = {
  /** i18n key for the program name. */
  program: 'federal' | 'quebec' | 'manitoba';
  amount: number;
  /** Up-to amount shown as "up to" (e.g. Quebec PHEV depends on battery size). */
  upTo: boolean;
  status: RebateStatus;
  /** i18n keys explaining the status. */
  reasons: RebateReason[];
  url: string;
};

export type RebateReason = 'notPlugIn' | 'overFederalCap' | 'checkOrigin' | 'overQcCap' | 'overMbCap' | 'qcBattery' | 'qcEnds' | 'noPrice' | 'mbEvOnly' | 'dealerApplies' | 'confirmProvince';

export const CHECKED_ON = '2026-12-05';
export const FEDERAL_URL =
  'https://tc.canada.ca/en/road-transportation/innovative-technologies/electric-vehicles/electric-vehicle-affordability-program/overview';
const QC_URL = 'https://quebec.ca/en/transports/electric-transportation/financial-assistance-electric-vehicle/new-vehicle/amount-financial-assistance';
const MB_URL = 'https://www.gov.mb.ca/lowercosts/evrebate/index.html';

export function rebatesFor(car: Car, province: ProvinceCode): Rebate[] {
  const pt = car.powertrain;
  const ev = pt === 'Electric';
  const phev = pt === 'Plug-in hybrid';
  if (!ev && !phev) return [];
  const price = car.msrpCad;
  const out: Rebate[] = [];

  // Federal EVAP
  const fed: Rebate = { program: 'federal', amount: ev ? 5000 : 2500, upTo: true, status: 'likely', reasons: ['dealerApplies', 'checkOrigin'], url: FEDERAL_URL };
  if (price == null) {
    fed.status = 'check';
    fed.reasons = ['noPrice', 'checkOrigin'];
  } else if (price > 50000) {
    // Over the cap unless it's built in Canada: the user has to check.
    fed.status = 'check';
    fed.reasons = ['overFederalCap', 'checkOrigin'];
  }
  out.push(fed);

  if (province === 'QC') {
    const qc: Rebate = { program: 'quebec', amount: ev ? 2000 : 1000, upTo: phev, status: 'likely', reasons: phev ? ['qcBattery', 'qcEnds'] : ['qcEnds'], url: QC_URL };
    if (price == null) {
      qc.status = 'check';
      qc.reasons = ['noPrice', ...qc.reasons];
    } else if (price >= 65000) {
      qc.status = 'no';
      qc.reasons = ['overQcCap'];
    }
    out.push(qc);
  }

  if (province === 'MB') {
    const mb: Rebate = { program: 'manitoba', amount: 4000, upTo: true, status: ev ? 'likely' : 'check', reasons: ev ? ['confirmProvince'] : ['mbEvOnly'], url: MB_URL };
    if (price != null && price >= 70000) {
      mb.status = 'no';
      mb.reasons = ['overMbCap'];
    } else if (price == null && ev) {
      mb.status = 'check';
      mb.reasons = ['noPrice'];
    }
    out.push(mb);
  }
  return out;
}

/** Sum of the rebates marked "likely". */
export const likelyTotal = (rebates: Rebate[]) => rebates.filter((r) => r.status === 'likely').reduce((s, r) => s + r.amount, 0);
