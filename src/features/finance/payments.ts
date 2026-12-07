/**
 * Finance and lease payment estimates for Canada. Pure functions, no network: the numbers come from
 * the car's starting MSRP plus what the user types. Real offers depend on the dealer, credit and
 * current manufacturer rates, so the screen always labels these as estimates.
 */

/** Sales tax on a vehicle purchase by province (GST + PST/QST, or HST). Checked 2026-12. */
export const PROVINCES = [
  { code: 'AB', name: 'Alberta', tax: 0.05 },
  { code: 'BC', name: 'British Columbia', tax: 0.12 },
  { code: 'MB', name: 'Manitoba', tax: 0.12 },
  { code: 'NB', name: 'New Brunswick', tax: 0.15 },
  { code: 'NL', name: 'Newfoundland and Labrador', tax: 0.15 },
  { code: 'NS', name: 'Nova Scotia', tax: 0.14 },
  { code: 'NT', name: 'Northwest Territories', tax: 0.05 },
  { code: 'NU', name: 'Nunavut', tax: 0.05 },
  { code: 'ON', name: 'Ontario', tax: 0.13 },
  { code: 'PE', name: 'Prince Edward Island', tax: 0.15 },
  { code: 'QC', name: 'Quebec', tax: 0.14975 },
  { code: 'SK', name: 'Saskatchewan', tax: 0.11 },
  { code: 'YT', name: 'Yukon', tax: 0.05 },
] as const;

export type ProvinceCode = (typeof PROVINCES)[number]['code'];

export const TERMS_MONTHS = [36, 48, 60, 72, 84] as const;

export type PaymentInput = {
  msrp: number;
  /** Freight, PDI and dealer fees added before tax. */
  fees: number;
  downPayment: number;
  /** Annual rate in percent, e.g. 6.49. */
  aprPercent: number;
  termMonths: number;
  province: ProvinceCode;
};

export type FinanceEstimate = {
  price: number;
  tax: number;
  amountFinanced: number;
  monthly: number;
  biweekly: number;
  totalInterest: number;
  totalCost: number;
};

export type LeaseEstimate = {
  residual: number;
  residualPercent: number;
  monthly: number;
  totalPaid: number;
};

const taxRate = (code: ProvinceCode) => PROVINCES.find((p) => p.code === code)?.tax ?? 0.13;

/** Standard amortized loan payment. Works for 0% too. */
export function loanPayment(principal: number, annualRatePercent: number, periods: number, periodsPerYear = 12): number {
  if (principal <= 0 || periods <= 0) return 0;
  const r = annualRatePercent / 100 / periodsPerYear;
  if (r === 0) return principal / periods;
  return (principal * r) / (1 - Math.pow(1 + r, -periods));
}

export function estimateFinance(input: PaymentInput): FinanceEstimate {
  const price = input.msrp + input.fees;
  const tax = price * taxRate(input.province);
  const amountFinanced = Math.max(0, price + tax - input.downPayment);
  const monthly = loanPayment(amountFinanced, input.aprPercent, input.termMonths, 12);
  const biweeklyPeriods = Math.round((input.termMonths / 12) * 26);
  const biweekly = loanPayment(amountFinanced, input.aprPercent, biweeklyPeriods, 26);
  const totalInterest = monthly * input.termMonths - amountFinanced;
  return { price, tax, amountFinanced, monthly, biweekly, totalInterest, totalCost: price + tax + totalInterest };
}

/** Typical residual values for a mainstream car; luxury and EV residuals vary a lot more. */
export function typicalResidualPercent(termMonths: number): number {
  if (termMonths <= 36) return 0.58;
  if (termMonths <= 48) return 0.5;
  if (termMonths <= 60) return 0.42;
  return 0.35;
}

/**
 * Lease payment: depreciation + rent charge (money factor = APR / 2400), with sales tax on each
 * payment, which is how most provinces tax leases.
 */
export function estimateLease(input: PaymentInput, residualPercent = typicalResidualPercent(input.termMonths)): LeaseEstimate {
  const capCost = Math.max(0, input.msrp + input.fees - input.downPayment);
  const residual = input.msrp * residualPercent;
  const moneyFactor = input.aprPercent / 2400;
  const base = (capCost - residual) / input.termMonths + (capCost + residual) * moneyFactor;
  const monthly = Math.max(0, base) * (1 + taxRate(input.province));
  return { residual, residualPercent, monthly, totalPaid: monthly * input.termMonths + input.downPayment };
}
