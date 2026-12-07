import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SkeletonLines } from '@/components/ui/skeleton';
import { Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import { fetchSafetyRating, type SafetyRating } from '@/features/safety/nhtsa';
import { fetchRecalls, TC_RECALLS_URL, type Recall } from '@/features/safety/recalls';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

type Load<T> = { status: 'loading' } | { status: 'ok'; data: T } | { status: 'error' };

// Results don't change during a session: keep them so going back and forth is instant.
const ratingCache = new Map<string, SafetyRating | null>();
const recallCache = new Map<string, { recalls: Recall[]; total: number }>();

function useLoad<T>(key: string, cache: Map<string, T>, load: () => Promise<T>, retry: number): Load<T> {
  const [state, setState] = useState<Load<T>>(() => (cache.has(key) ? { status: 'ok', data: cache.get(key)! } : { status: 'loading' }));
  useEffect(() => {
    if (cache.has(key)) {
      setState({ status: 'ok', data: cache.get(key)! });
      return;
    }
    let active = true;
    setState({ status: 'loading' });
    load()
      .then((data) => {
        cache.set(key, data);
        if (active) setState({ status: 'ok', data });
      })
      .catch(() => active && setState({ status: 'error' }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, retry]);
  return state;
}

/** Crash-test stars (NHTSA) and Canadian recalls (Transport Canada) for this model and year. */
export function SafetyCard({ car }: { car: Car }) {
  const theme = useTheme();
  const { t } = useT();
  const [retry, setRetry] = useState(0);
  const rating = useLoad(car.id, ratingCache, () => fetchSafetyRating(car), retry);
  const recalls = useLoad(car.id, recallCache, () => fetchRecalls(car), retry);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="shield.lefthalf.filled" size={16} color={theme.accent} />
        </View>
        <ThemedText type="heading">{t('safety.title')}</ThemedText>
      </View>

      <ThemedText type="smallBold">{t('safety.crashTests')}</ThemedText>
      {rating.status === 'loading' && <Loading text={t('safety.loadingRatings')} />}
      {rating.status === 'error' && <Retry text={t('safety.error')} onRetry={() => setRetry((r) => r + 1)} />}
      {rating.status === 'ok' && (rating.data ? <Ratings rating={rating.data} /> : <Muted text={t('safety.noRating')} />)}

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <ThemedText type="smallBold">{t('safety.recalls', { year: car.year })}</ThemedText>
      {recalls.status === 'loading' && <Loading text={t('safety.loadingRecalls')} />}
      {recalls.status === 'error' && <Retry text={t('safety.error')} onRetry={() => setRetry((r) => r + 1)} />}
      {recalls.status === 'ok' && <RecallList recalls={recalls.data.recalls} total={recalls.data.total} />}

      <ThemedText type="caption" themeColor="textSecondary">
        {t('safety.note')}{' '}
        <ThemedText type="caption" themeColor="accent" onPress={() => Linking.openURL(TC_RECALLS_URL)}>
          {t('safety.tcLink')}
        </ThemedText>
      </ThemedText>
    </Card>
  );
}

function Ratings({ rating }: { rating: SafetyRating }) {
  const { t } = useT();
  const rows: { label: string; value: number | null }[] = [
    { label: t('safety.overall'), value: rating.overall },
    { label: t('safety.front'), value: rating.front },
    { label: t('safety.side'), value: rating.side },
    { label: t('safety.rollover'), value: rating.rollover },
  ];
  return (
    <View style={styles.ratings}>
      {rows.map((r) => (
        <View key={r.label} style={styles.ratingRow}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
            {r.label}
          </ThemedText>
          <ThemedText type="smallBold" style={{ color: '#F5A623' }}>
            {r.value != null ? '★★★★★'.slice(0, r.value) + '☆☆☆☆☆'.slice(0, 5 - r.value) : t('safety.notRated')}
          </ThemedText>
        </View>
      ))}
      <ThemedText type="caption" themeColor="textSecondary" onPress={() => Linking.openURL(rating.url)}>
        {t('safety.ratingSource', { vehicle: rating.description })} ↗
      </ThemedText>
    </View>
  );
}

function RecallList({ recalls, total }: { recalls: Recall[]; total: number }) {
  const theme = useTheme();
  const { t, lang } = useT();
  const [open, setOpen] = useState<string | null>(null);
  if (total === 0) {
    return (
      <View style={styles.row}>
        <Icon name="checkmark.seal.fill" size={16} color={theme.success} />
        <ThemedText type="small">{t('safety.noRecalls')}</ThemedText>
      </View>
    );
  }
  return (
    <View style={styles.recalls}>
      <Badge label={total === 1 ? t('safety.oneRecall') : t('safety.recallCount', { n: total })} tone="accent" />
      {recalls.map((r) => {
        const expanded = open === r.number;
        return (
          <Pressable
            key={r.number}
            onPress={() => setOpen(expanded ? null : r.number)}
            accessibilityRole="button"
            style={[styles.recall, { borderColor: theme.border }]}>
            <View style={styles.row}>
              <ThemedText type="smallBold" style={styles.flex}>
                {r.system[lang] || r.system.en || t('safety.recall')}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {r.date}
              </ThemedText>
            </View>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={expanded ? undefined : 2}>
              {r.summary[lang] || r.summary.en}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {t('safety.recallNumber', { n: r.number })}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

function Loading({ text }: { text: string }) {
  return (
    <View style={styles.loading} accessibilityLabel={text}>
      <SkeletonLines lines={3} />
    </View>
  );
}

function Retry({ text, onRetry }: { text: string; onRetry: () => void }) {
  const { t } = useT();
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
        {text}
      </ThemedText>
      <ThemedText type="linkPrimary" onPress={onRetry}>
        {t('dealer.tryAgain')}
      </ThemedText>
    </View>
  );
}

const Muted = ({ text }: { text: string }) => (
  <ThemedText type="small" themeColor="textSecondary">
    {text}
  </ThemedText>
);

const styles = StyleSheet.create({
  card: { gap: Spacing.two + 4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  ratings: { gap: Spacing.one + 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  divider: { height: StyleSheet.hairlineWidth },
  recalls: { gap: Spacing.two },
  recall: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.sm, padding: Spacing.two + 2, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
  loading: { paddingVertical: Spacing.one },
});
