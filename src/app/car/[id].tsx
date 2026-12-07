import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { CarArt } from '@/components/car-art';
import { CostCard } from '@/components/cost-card';
import { DealerCard } from '@/components/dealer-card';
import { FavouriteButton } from '@/components/favourite-button';
import { RebateCard } from '@/components/rebate-card';
import { RoadTripCard } from '@/components/road-trip-card';
import { SafetyCard } from '@/components/safety-card';
import { PaymentCalculator } from '@/components/payment-calculator';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { SkeletonPage } from '@/components/ui/skeleton';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { DATA_SOURCE } from '@/features/cars/api';
import { carPhoto } from '@/features/cars/photos';
import { isElectric } from '@/features/cars/car-style';
import { SPEC_DEFINITIONS } from '@/features/cars/spec-definitions';
import type { SpecCategory, SpecDefinition } from '@/features/cars/types';
import { useCar } from '@/features/cars/use-cars';
import { CATEGORY_ICONS } from '@/features/compare/category-icons';
import { formatSpec, specValue } from '@/features/compare/compare';
import { useSelection } from '@/features/compare/selection-context';
import { tapFeedback } from '@/features/haptics';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const def = (key: string) => SPEC_DEFINITIONS.find((d) => d.key === key)!;

const HERO = 260;
const TABS = ['overview', 'costs', 'safety', 'dealer'] as const;
type Tab = (typeof TABS)[number];

/** One car's spec sheet with a hero, key-spec chips and grouped specs. */
export default function CarDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { car, loading } = useCar(id);
  const selection = useSelection();
  const theme = useTheme();
  const { t, lang, tv } = useT();
  const { addRecent } = usePrefs();
  const [tab, setTab] = useState<Tab>('overview');
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  // Photo drifts up at half speed as you scroll, and stretches when you pull down.
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [-HERO, 0, HERO], [-HERO / 2, 0, HERO * 0.5], 'clamp') },
      { scale: interpolate(scrollY.value, [-HERO, 0], [2, 1], 'clamp') },
    ],
    opacity: interpolate(scrollY.value, [0, HERO], [1, 0.4], 'clamp'),
  }));
  useEffect(() => {
    if (car) addRecent(car.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [car?.id]);

  if (loading) {
    return (
      <SkeletonPage />
    );
  }
  if (!car) {
    return (
      <View style={styles.center}>
        <ThemedText>{t('car.notFound')}</ThemedText>
      </View>
    );
  }

  const addToCompare = () => {
    const slot = !selection.a ? 'a' : !selection.b ? 'b' : !selection.c ? 'c' : 'b';
    selection.choose(slot, car.id);
    tapFeedback();
    router.navigate('/');
  };

  const keySpecs = [
    { icon: 'bolt.fill' as const, value: car.specs.horsepower, key: 'horsepower' },
    isElectric(car)
      ? { icon: 'battery.100percent.bolt' as const, value: car.specs.evRange, key: 'evRange' }
      : { icon: 'fuelpump.fill' as const, value: car.specs.fuelCombined ?? car.specs.fuelCity, key: car.specs.fuelCombined != null ? 'fuelCombined' : 'fuelCity' },
    { icon: 'leaf.fill' as const, value: car.specs.co2Rating, key: 'co2Rating', prefix: 'CO₂ ' },
    { icon: 'person.2.fill' as const, value: car.specs.seats, key: 'seats' },
    { icon: 'road.lanes' as const, value: car.specs.drivetrain, key: 'drivetrain' },
  ].filter((s) => s.value != null);

  // Only specs this car actually has; empty sections disappear.
  const present = SPEC_DEFINITIONS.filter((d) => {
    const v = specValue(car, d.key);
    return v !== null && v !== '';
  });
  const photo = carPhoto(car);
  const groups = present.reduce<{ category: SpecCategory; defs: SpecDefinition[] }[]>((acc, d) => {
    const last = acc.at(-1);
    if (last && last.category === d.category) last.defs.push(d);
    else acc.push({ category: d.category, defs: [d] });
    return acc;
  }, []);

  const pane = (name: Tab) => [styles.pane, tab !== name && styles.hidden];

  return (
    <Animated.ScrollView
      onScroll={onScroll}
      scrollEventThrottle={16}
      stickyHeaderIndices={[2]}
      contentContainerStyle={styles.scroll}
      contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: car.model, headerRight: () => <FavouriteButton carId={car.id} /> }} />
      <View style={styles.heroClip}>
        <Animated.View style={heroStyle}>
          <CarArt car={car} height={HERO} style={styles.hero} />
        </Animated.View>
      </View>

      <View style={[styles.content, { backgroundColor: theme.background }]}>
        <View style={styles.titleBlock}>
          <ThemedText type="overline" themeColor="textSecondary">
            {car.make} · {car.year} · {tv(car.bodyType)}
          </ThemedText>
          <ThemedText type="title">{car.model}</ThemedText>
          <ThemedText themeColor="textSecondary">{car.trim}</ThemedText>
          {car.msrpCad != null ? (
            <View style={styles.priceRow}>
              <Badge label={t('car.from', { price: formatSpec(def('msrpCad'), car.msrpCad, lang) })} />
              {car.priceBasis && (
                <ThemedText type="caption" themeColor="textSecondary">
                  {t('car.beforeFreight', { basis: car.priceBasis })}
                </ThemedText>
              )}
            </View>
          ) : (
            <ThemedText type="caption" themeColor="textSecondary">
              {t('car.priceSoon')}
            </ThemedText>
          )}
        </View>

        <View style={styles.chips}>
          {keySpecs.map((s) => (
            <Chip key={s.key} icon={s.icon} label={`${s.prefix ?? ''}${formatSpec(def(s.key), s.value, lang)}`} />
          ))}
        </View>

        <Button title={t('car.addToCompare')} icon="plus" onPress={addToCompare} />
      </View>

      <View style={[styles.tabBarWrap, { backgroundColor: theme.background }]}>
        <View style={[styles.tabBar, { backgroundColor: theme.muted }]} accessibilityRole="tablist">
          {TABS.map((name) => {
            const on = tab === name;
            return (
              <Pressable
                key={name}
                onPress={() => {
                  if (!on) tapFeedback();
                  setTab(name);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.tab, on && [styles.tabOn, { backgroundColor: theme.backgroundElement }]]}>
                <ThemedText type="smallBold" themeColor={on ? 'text' : 'textSecondary'} numberOfLines={1}>
                  {t(`car.tab.${name}`)}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.content, styles.panes, { backgroundColor: theme.background }]}>
        {/* Every tab stays mounted, so a dealer search or safety lookup isn't lost when you switch tabs. */}
        <View style={pane('overview')}>
          <RoadTripCard key={`trip-${car.id}`} car={car} />
          {groups.map((g) => (
            <Card key={g.category} style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: theme.accentSoft }]}>
                  <Icon name={CATEGORY_ICONS[g.category]} size={16} color={theme.accent} />
                </View>
                <ThemedText type="heading">{t(`cat.${g.category}`)}</ThemedText>
              </View>
              {g.defs.map((d, i) => {
                const value = specValue(car, d.key);
                return (
                  <View key={d.key} style={[styles.row, i > 0 && { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                    <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                      {d.label[lang]}
                    </ThemedText>
                    <ThemedText type="smallBold" themeColor={value === null ? 'textSecondary' : 'text'} style={[styles.flex, styles.right]}>
                      {formatSpec(d, value, lang)}
                    </ThemedText>
                  </View>
                );
              })}
            </Card>
          ))}
        </View>

        <View style={pane('costs')}>
          {car.msrpCad != null && <PaymentCalculator msrp={car.msrpCad} />}
          <CostCard car={car} />
          <RebateCard car={car} />
        </View>

        <View style={pane('safety')}>
          <SafetyCard key={`safety-${car.id}`} car={car} />
        </View>

        <View style={pane('dealer')}>
          <DealerCard key={car.id} car={car} />
        </View>

        <ThemedText type="caption" themeColor="textSecondary" style={styles.source}>
          {t('car.specs', { source: DATA_SOURCE })}
          {car.priceSource ? t('car.priceChecked') : ''}
          {car.priceSource && (
            <ThemedText type="caption" themeColor="accent" onPress={() => Linking.openURL(car.priceSource!)}>
              {car.priceSource.includes('autotrader') ? 'AutoTrader.ca' : t('car.theSource')}
            </ThemedText>
          )}
          {photo && '. '}
          {photo && (
            <ThemedText type="caption" themeColor="accent" onPress={() => Linking.openURL(photo.credit)}>
              {t('car.photoCredit')}
            </ThemedText>
          )}
        </ThemedText>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: Spacing.six },
  heroClip: { height: HERO, overflow: 'visible' },
  hero: { borderRadius: 0 },
  content: { padding: Spacing.three, gap: Spacing.three, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  panes: { paddingTop: Spacing.one },
  pane: { gap: Spacing.three },
  hidden: { display: 'none' },
  tabBarWrap: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  tabBar: { flexDirection: 'row', borderRadius: Radius.md, padding: 3 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.two, borderRadius: Radius.md - 3 },
  tabOn: { shadowColor: '#0B1220', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  titleBlock: { gap: Spacing.one },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap' },
  source: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  section: { paddingBottom: Spacing.two },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.one },
  sectionIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', paddingVertical: Spacing.two + 2, gap: Spacing.three },
  flex: { flex: 1 },
  right: { textAlign: 'right' },
});
