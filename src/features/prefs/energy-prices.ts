/** Energy prices used by the cost-to-own estimate. Canadian averages, editable in the app. */
export type EnergyPrices = {
  /** $/L */
  regular: number;
  premium: number;
  diesel: number;
  /** $/kWh, home charging */
  electricity: number;
};

/**
 * Defaults checked 2026-12-05: national average regular 150.1 ¢/L and diesel 228.7 ¢/L (BNN Bloomberg, Nov 21 2026).
 * Premium is usually about 25 ¢ more than regular. Electricity is a typical all-in home rate.
 */
export const DEFAULT_PRICES: EnergyPrices = { regular: 1.5, premium: 1.75, diesel: 2.29, electricity: 0.17 };
