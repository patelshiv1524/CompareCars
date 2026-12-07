/** Shapes shared by the app, the future backend API and the admin panel. */

export type SpecCategory = 'Overview' | 'Engine' | 'Fuel economy' | 'Electric' | 'Emissions' | 'Dimensions' | 'Safety' | 'Features';

/** `true`: higher wins, `false`: lower wins, `null`: no winner (text, colours, etc.). */
export type BetterDirection = boolean | null;

export type SpecDefinition = {
  key: string;
  label: { en: string; fr: string };
  unit?: string;
  category: SpecCategory;
  higherIsBetter: BetterDirection;
  type: 'number' | 'boolean' | 'text';
};

export type SpecValue = number | boolean | string | null;

export type Car = {
  id: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  /** Manufacturer's suggested retail price in CAD, before freight, PDI and taxes. */
  msrpCad: number | null;
  bodyType: string;
  /** 'Gas' | 'Hybrid' | 'Electric' | 'Plug-in hybrid'. */
  powertrain?: string;
  /** Which trim/year the starting price belongs to, e.g. "2026 LE". */
  priceBasis?: string;
  /** Where the price was checked. */
  priceSource?: string;
  specs: Record<string, SpecValue>;
};
