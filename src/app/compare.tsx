import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import { CarArt } from '@/components/car-art';
import { MultiCompare } from '@/components/multi-compare';
import { ShareComparison } from '@/components/share-comparison';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SkeletonPage } from '@/components/ui/skeleton';
import { VsBadge } from '@/components/ui/vs-badge';
import { VerdictCard } from '@/components/verdict-card';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { SPEC_DEFINITIONS } from '@/features/cars/spec-definitions';
import type { Car } from '@/features/cars/types';
import { useCar } from '@/features/cars/use-cars';
import { CATEGORY_ICONS } from '@/features/compare/category-icons';
import { buildComparison, formatSpec, type CompareRow } from '@/features/compare/compare';
import { buildVerdict } from '@/features/compare/verdict';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const msrpDef = SPEC_DEFINITIONS.find((d) => d.key === 'msrpCad')!;

/** Head-to-head comparison: hero, score summary and spec sections with the winner marked. */
export default function CompareScreen() {
  const params = useLocalSearchParams<{ a: string; b: string; c?: string }>();
  const { car: carA, loading: loadingA } = useCar(params.a);
  const { car: carB, loading: loadingB } = useCar(params.b);
  const { car: carC, loading: loadingC } = useCar(params.c);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const theme = useTheme();
  const { t } = useT();
  const prefs = usePrefs();

  const all = useMemo(() => (carA && carB ? buildComparison(carA, carB) : []), [carA, carB]);
  const sections = useMemo(
    () => (carA && carB ? buildComparison(carA, carB, differencesOnly) : []),
    [carA, carB, differencesOnly],
  );
  const score = useMemo(() => {
    const rows = all.flatMap((s) => s.rows);
    return {
      a: rows.filter((r) => r.winner === 'a').length,
      b: rows.filter((r) => r.winner === 'b').length,
      tie: rows.filter((r) => r.winner === 'tie').length,
    };
  }, [all]);
  const verdict = useMemo(
    () => (carA && carB ? buildVerdict(carA, carB, all, { kmPerYear: prefs.kmPerYear, prices: prefs.prices, province: prefs.province }) : null),
    [carA, carB, all, prefs.kmPerYear, prefs.prices, prefs.province],
  );

  if (loadingA || loadingB || loadingC) {
    return (
      <SkeletonPage />
    );
  }
  if (!carA || !carB) {
    return (
      <View style={styles.center}>
        <ThemedText>{t('compare.notFound')}</ThemedText>
      </View>
    );
  }

  if (carC) {
    return (
      <>
        <Stack.Screen options={{ title: t('compare.threeTitle') }} />
        <MultiCompare cars={[carA, carB, carC]} />
      </>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: `${carA.model} vs ${carB.model}` }} />

      <Card style={styles.hero}>
        <HeroCar car={carA} />
        <View style={styles.heroVs}>
          <VsBadge size={40} />
        </View>
        <HeroCar car={carB} />
      </Card>

      {verdict && <VerdictCard carA={carA} carB={carB} verdict={verdict} />}

      <ScoreCard carA={carA} carB={carB} score={score} />

      <Card style={styles.toggle}>
        <View style={styles.toggleText}>
          <Icon name="line.3.horizontal.decrease.circle.fill" size={20} color={theme.accent} />
          <ThemedText type="defaultSemiBold">{t('compare.diffOnly')}</ThemedText>
        </View>
        <Switch value={differencesOnly} onValueChange={setDifferencesOnly} trackColor={{ true: theme.accent }} />
      </Card>

      {sections.length === 0 && (
        <ThemedText themeColor="textSecondary" style={styles.centerText}>
          {t('compare.identical')}
        </ThemedText>
      )}

      {sections.map((section) => (
        <Card key={section.category} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: theme.accentSoft }]}>
              <Icon name={CATEGORY_ICONS[section.category]} size={16} color={theme.accent} />
            </View>
            <ThemedText type="heading">{t(`cat.${section.category}`)}</ThemedText>
          </View>
          {section.rows.map((row, i) => (
            <SpecRow key={row.def.key} row={row} first={i === 0} />
          ))}
        </Card>
      ))}

      {verdict && <ShareComparison carA={carA} carB={carB} verdict={verdict} />}
      <ThemedText type="caption" themeColor="textSecondary" style={styles.centerText}>
        {t('compare.footer')}
      </ThemedText>
    </ScrollView>
  );
}

function HeroCar({ car }: { car: Car }) {
  const { lang } = useT();
  return (
    <View style={styles.heroCar}>
      <CarArt car={car} height={96} />
      <ThemedText type="overline" themeColor="textSecondary" numberOfLines={1}>
        {car.make}
      </ThemedText>
      <ThemedText type="heading" numberOfLines={1}>
        {car.model}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
        {car.trim}
      </ThemedText>
      <Badge label={formatSpec(msrpDef, car.msrpCad, lang)} />
    </View>
  );
}

function ScoreCard({ carA, carB, score }: { carA: Car; carB: Car; score: { a: number; b: number; tie: number } }) {
  const theme = useTheme();
  const { t } = useT();
  const total = Math.max(1, score.a + score.b);
  const leader = score.a === score.b ? null : score.a > score.b ? carA : carB;
  return (
    <Card style={styles.score}>
      <ThemedText type="overline" themeColor="textSecondary">
        {t('compare.headToHead')}
      </ThemedText>
      <ThemedText type="subtitle">{leader ? t('compare.leads', { model: leader.model }) : t('compare.tie')}</ThemedText>
      <View style={styles.scoreBar}>
        <View style={{ flex: score.a / total || 0.5, backgroundColor: theme.accent, borderRadius: Radius.pill }} />
        <View style={{ flex: score.b / total || 0.5, backgroundColor: '#FF3D7F', borderRadius: Radius.pill }} />
      </View>
      <View style={styles.scoreLegend}>
        <ThemedText type="smallBold" style={{ color: theme.accent }}>
          {carA.model} · {score.a}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('compare.tied', { n: score.tie })}
        </ThemedText>
        <ThemedText type="smallBold" style={{ color: '#FF3D7F' }}>
          {score.b} · {carB.model}
        </ThemedText>
      </View>
    </Card>
  );
}

function SpecRow({ row, first }: { row: CompareRow; first: boolean }) {
  const theme = useTheme();
  const { lang } = useT();
  const showBars = row.def.type === 'number' && typeof row.a === 'number' && typeof row.b === 'number' && row.def.unit !== 'CAD';
  const max = showBars ? Math.max(Math.abs(row.a as number), Math.abs(row.b as number)) || 1 : 1;
  return (
    <View style={[styles.row, !first && { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
      <ThemedText type="caption" themeColor="textSecondary" style={styles.rowLabel}>
        {row.def.label[lang]}
      </ThemedText>
      <View style={styles.rowValues}>
        <Value row={row} side="a" />
        <Value row={row} side="b" />
      </View>
      {showBars && (
        <View style={styles.bars}>
          <Bar fraction={(row.a as number) / max} win={row.winner === 'a'} align="right" />
          <Bar fraction={(row.b as number) / max} win={row.winner === 'b'} align="left" />
        </View>
      )}
    </View>
  );
}

function Value({ row, side }: { row: CompareRow; side: 'a' | 'b' }) {
  const theme = useTheme();
  const { t, lang } = useT();
  const value = row[side];
  const win = row.winner === side;
  return (
    <View
      style={[styles.value, side === 'b' && styles.valueRight, win && { backgroundColor: theme.successSoft }]}
      accessibilityLabel={`${formatSpec(row.def, value, lang)}${win ? t('compare.better') : ''}`}>
      {win && <Icon name="checkmark.circle.fill" size={14} color={theme.success} />}
      <ThemedText
        type={win ? 'smallBold' : 'small'}
        themeColor={value === null ? 'textSecondary' : 'text'}
        style={[win && { color: theme.success }, side === 'b' && styles.textRight]}>
        {formatSpec(row.def, value, lang)}
      </ThemedText>
    </View>
  );
}

function Bar({ fraction, win, align }: { fraction: number; win: boolean; align: 'left' | 'right' }) {
  const theme = useTheme();
  return (
    <View style={[styles.barTrack, { backgroundColor: theme.muted, alignItems: align === 'right' ? 'flex-end' : 'flex-start' }]}>
      <View style={{ width: `${Math.max(6, fraction * 100)}%`, height: '100%', borderRadius: Radius.pill, backgroundColor: win ? theme.success : theme.textSecondary, opacity: win ? 1 : 0.35 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  centerText: { textAlign: 'center' },
  hero: { flexDirection: 'row', gap: Spacing.three },
  heroCar: { flex: 1, gap: 2 },
  heroVs: { position: 'absolute', left: 0, right: 0, top: Spacing.three + 28, alignItems: 'center' },
  score: { gap: Spacing.two },
  scoreBar: { flexDirection: 'row', height: 10, gap: 4, marginTop: Spacing.one },
  scoreLegend: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.two + 4 },
  toggleText: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  section: { gap: 0, paddingBottom: Spacing.two },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.two },
  sectionIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  row: { paddingVertical: Spacing.two + 2, gap: 6 },
  rowLabel: { textAlign: 'center' },
  rowValues: { flexDirection: 'row', gap: Spacing.two },
  value: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: Spacing.two, borderRadius: Radius.sm },
  valueRight: { justifyContent: 'flex-end' },
  textRight: { textAlign: 'right' },
  bars: { flexDirection: 'row', gap: Spacing.two, height: 6 },
  barTrack: { flex: 1, borderRadius: Radius.pill, overflow: 'hidden' },
});
