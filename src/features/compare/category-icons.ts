import type { IconName } from '@/components/ui/icon';
import type { SpecCategory } from '@/features/cars/types';

export const CATEGORY_ICONS: Record<SpecCategory, IconName> = {
  Overview: 'info.circle.fill',
  Engine: 'engine.combustion.fill',
  'Fuel economy': 'fuelpump.fill',
  Electric: 'bolt.fill',
  Emissions: 'leaf.fill',
  Dimensions: 'ruler.fill',
  Safety: 'shield.lefthalf.filled',
  Features: 'sparkles',
};
