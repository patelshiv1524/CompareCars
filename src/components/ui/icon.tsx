import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

export type IconName = Extract<SymbolViewProps['name'], string>;

type Material = NonNullable<Exclude<SymbolViewProps['name'], string>['android']>;

/** Material Symbols used on Android and the web demo, where Apple's SF Symbols don't exist. */
const MATERIAL: Record<string, Material> = {
  '3.circle.fill': 'looks_3',
  'arrow.clockwise': 'refresh',
  'arrow.left.arrow.right': 'swap_horiz',
  'arrow.up.arrow.down': 'swap_vert',
  'barcode.viewfinder': 'barcode_scanner',
  'battery.100percent.bolt': 'battery_charging_full',
  'bolt.car.fill': 'electric_car',
  'bolt.fill': 'bolt',
  'building.2.fill': 'apartment',
  'bus.fill': 'directions_bus',
  'camera.fill': 'photo_camera',
  'car.rear.fill': 'directions_car',
  'car.side.fill': 'directions_car',
  'chart.bar.fill': 'bar_chart',
  'checkmark': 'check',
  'checkmark.circle.fill': 'check_circle',
  'checkmark.seal.fill': 'verified',
  'chevron.left': 'chevron_left',
  'chevron.right': 'chevron_right',
  'dollarsign.circle.fill': 'paid',
  'flag.checkered': 'sports_score',
  'fuelpump.fill': 'local_gas_station',
  'gift.fill': 'redeem',
  'globe': 'language',
  'heart': 'favorite',
  'heart.fill': 'favorite',
  'leaf.fill': 'eco',
  'line.3.horizontal.decrease.circle.fill': 'filter_list',
  'list.bullet.rectangle.portrait.fill': 'receipt_long',
  'location.fill': 'my_location',
  'magnifyingglass': 'search',
  'map.fill': 'map',
  'mappin.and.ellipse': 'location_on',
  'mappin.slash': 'location_off',
  'person.2.fill': 'group',
  'phone.fill': 'phone',
  'plus': 'add',
  'plus.circle': 'add_circle',
  'plus.circle.fill': 'add_circle',
  'road.lanes': 'add_road',
  'shield.lefthalf.filled': 'shield',
  'sparkles': 'auto_awesome',
  'square.and.arrow.up': 'ios_share',
  'square.grid.2x2.fill': 'grid_view',
  'star.fill': 'star',
  'suv.side.fill': 'airport_shuttle',
  'trophy.fill': 'emoji_events',
  'truck.pickup.side.fill': 'local_shipping',
  'xmark.circle.fill': 'cancel',
  'hourglass': 'hourglass_empty',
  'link': 'link',
  'arrow.up.right.square': 'open_in_new',
  'calendar': 'calendar_month',
  'chevron.down': 'expand_more',
  'chevron.up': 'expand_less',
  'engine.combustion.fill': 'build',
  'exclamationmark.triangle.fill': 'warning',
  'gauge.with.dots.needle.67percent': 'speed',
  'gearshape.fill': 'settings',
  'house.fill': 'home',
  'info.circle.fill': 'info',
  'ruler.fill': 'straighten',
  'snowflake': 'ac_unit',
};

/** An Apple SF Symbol on iPhone (browse names in Apple's free "SF Symbols" app), with a matching Material icon elsewhere. */
export function Icon({
  name,
  size = 20,
  color,
  weight = 'semibold',
}: {
  name: IconName;
  size?: number;
  color: ColorValue;
  weight?: SymbolViewProps['weight'];
}) {
  const material = MATERIAL[name] ?? 'circle';
  return <SymbolView name={{ ios: name, android: material, web: material }} size={size} tintColor={color} weight={weight} />;
}
