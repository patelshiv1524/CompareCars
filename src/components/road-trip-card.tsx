import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { isElectric } from '@/features/cars/car-style';
import type { Car } from '@/features/cars/types';
import { chargersForTrip, chargerSearchUrl, mapsUrl, OCM_KEY, pointAlong, type StopChargers } from '@/features/trips/chargers';
import { planTrip, tripRange, TRIPS } from '@/features/trips/road-trip';
import { Button } from '@/components/ui/button';
import { SkeletonLines } from '@/components/ui/skeleton';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Electric cars only: charging stops for a popular Canadian road trip, summer or winter. */
export function RoadTripCard({ car }: { car: Car }) {
  const theme = useTheme();
  const { t, num } = useT();
  const [tripIndex, setTripIndex] = useState(0);
  const [winter, setWinter] = useState(false);
  const range = tripRange(car);
  if (!isElectric(car) || range == null) return null;

  const trip = TRIPS[tripIndex];
  const plan = planTrip(range, trip.km, winter);
  const hours = Math.floor(plan.chargingMinutes / 60);
  const mins = plan.chargingMinutes % 60;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="map.fill" size={16} color={theme.accent} />
        </View>
        <ThemedText type="heading">{t('trip.title')}</ThemedText>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {TRIPS.map((tr, i) => (
          <Chip key={`${tr.from}-${tr.to}`} label={`${tr.from} → ${tr.to}`} selected={i === tripIndex} onPress={() => setTripIndex(i)} />
        ))}
      </ScrollView>

      <View style={styles.winterRow}>
        <Icon name="snowflake" size={16} color={theme.accent} />
        <ThemedText type="defaultSemiBold" style={styles.flex}>
          {t('trip.winter')}
        </ThemedText>
        <Switch value={winter} onValueChange={setWinter} trackColor={{ true: theme.accent }} />
      </View>

      <View style={[styles.result, { backgroundColor: theme.accentSoft }]}>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('trip.summary', { from: trip.from, to: trip.to, km: num(trip.km) })}
        </ThemedText>
        <ThemedText type="title" style={{ color: theme.accent }}>
          {plan.stops === 0 ? t('trip.noStops') : t(plan.stops === 1 ? 'trip.oneStop' : 'trip.stops', { n: plan.stops })}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {plan.stops > 0 ? `${t('trip.chargingTime', { time: hours > 0 ? `${hours} h ${mins} min` : `${mins} min` })} · ` : ''}
          {t('trip.arrive', { pct: Math.round(plan.arrivePct * 100) })}
        </ThemedText>
      </View>

      <ChargerList from={trip.from} to={trip.to} km={trip.km} stopKm={plan.stopKm} />

      <ThemedText type="caption" themeColor="textSecondary">
        {t('trip.note', { rated: num(range), real: num(Math.round(plan.range)) })}
      </ThemedText>
    </Card>
  );
}

type ChargerState = { status: 'idle' } | { status: 'loading' } | { status: 'ok'; stops: StopChargers[] } | { status: 'error' };

/** Fast chargers near each stop, from Open Charge Map. Loads only when asked, to save data. */
function ChargerList({ from, to, km, stopKm }: { from: string; to: string; km: number; stopKm: number[] }) {
  const theme = useTheme();
  const { t, num } = useT();
  const [state, setState] = useState<ChargerState>({ status: 'idle' });
  const key = `${from}-${to}-${stopKm.join(',')}`;
  useEffect(() => setState({ status: 'idle' }), [key]);

  const points = stopKm.length ? stopKm : [km];
  const fallback = (stop: number) => {
    const p = pointAlong(from, to, stop / km);
    return p ? chargerSearchUrl(p.lat, p.lng) : null;
  };

  if (!OCM_KEY) {
    // No key yet: a free map search for each stop still helps.
    return (
      <View style={styles.chargers}>
        {points.map((stop, i) => {
          const url = fallback(stop);
          return url ? (
            <ThemedText key={stop} type="linkPrimary" onPress={() => Linking.openURL(url)}>
              {stopKm.length ? t('trip.findChargersStop', { n: i + 1, km: num(stop) }) : t('trip.findChargersEnd', { place: to })} ↗
            </ThemedText>
          ) : null;
        })}
      </View>
    );
  }

  if (state.status === 'idle' || state.status === 'error') {
    return (
      <View style={styles.chargers}>
        {state.status === 'error' && (
          <ThemedText type="small" themeColor="textSecondary">
            {t('trip.chargersError')}
          </ThemedText>
        )}
        <Button
          title={t('trip.showChargers')}
          variant="secondary"
          icon="bolt.fill"
          onPress={() => {
            setState({ status: 'loading' });
            chargersForTrip(from, to, km, stopKm)
              .then((stops) => setState({ status: 'ok', stops }))
              .catch(() => setState({ status: 'error' }));
          }}
        />
      </View>
    );
  }

  if (state.status === 'loading') {
    return (
      <View style={styles.chargers} accessibilityLabel={t('trip.loadingChargers')}>
        {points.map((p) => (
          <SkeletonLines key={p} lines={2} />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.chargers}>
      {state.stops.map((s, i) => (
        <View key={s.stopKm} style={styles.stop}>
          <ThemedText type="smallBold">
            {stopKm.length ? t('trip.stopAt', { n: i + 1, km: num(s.stopKm) }) : t('trip.chargersAt', { place: to })}
          </ThemedText>
          {s.chargers.length === 0 ? (
            <ThemedText type="caption" themeColor="textSecondary">
              {t('trip.noChargersNear')}{' '}
              {fallback(s.stopKm) && (
                <ThemedText type="caption" themeColor="accent" onPress={() => Linking.openURL(fallback(s.stopKm)!)}>
                  {t('trip.searchMaps')}
                </ThemedText>
              )}
            </ThemedText>
          ) : (
            s.chargers.map((c) => (
              <Pressable key={c.id} onPress={() => Linking.openURL(mapsUrl(c))} accessibilityRole="link" style={[styles.charger, { borderColor: theme.border }]}>
                <Icon name="bolt.fill" size={14} color={theme.accent} />
                <View style={styles.flex}>
                  <ThemedText type="small" numberOfLines={1}>
                    {c.name}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                    {[c.town, c.operator, c.maxKw ? `${num(c.maxKw)} kW` : null, c.ports ? t('trip.ports', { n: c.ports }) : null].filter(Boolean).join(' · ')}
                  </ThemedText>
                </View>
              </Pressable>
            ))
          )}
        </View>
      ))}
      <ThemedText type="caption" themeColor="textSecondary">
        {t('trip.chargerCredit')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: Spacing.two },
  winterRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  result: { borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.one },
  flex: { flex: 1 },
  chargers: { gap: Spacing.two },
  stop: { gap: Spacing.one + 2 },
  charger: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: Spacing.two },
});
