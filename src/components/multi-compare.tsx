import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CarArt } from '@/components/car-art';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import { CATEGORY_ICONS } from '@/features/compare/category-icons';
import { formatSpec } from '@/features/compare/compare';
import { buildMultiComparison, winsPerCar } from '@/features/compare/compare-multi';
import { costToOwn } from '@/features/ownership/cost';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const COLORS = ['#3D6BFF', '#FF3D7F', '#00B386'];

/** Three cars side by side: one column each, best value in every row marked. */
export function MultiCompare({ cars }: { cars: Car[] }) {
  const theme = useTheme();
  const { t, lang, cad, num } = useT();
  const prefs = usePrefs();
  const sections = buildMultiComparison(cars);
  const wins = winsPerCar(sections, cars.length);
  const costs = cars.map((c) => costToOwn(c, prefs));
  const cheapestRun = Math.min(...costs.filter((c) => c.hasData).map((c) => c.perYear));
  const leader = wins.indexOf(Math.max(...wins));
  const tie = wins.filter((w) => w === wins[leader]).length > 1;

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <Card style={styles.hero}>
        {cars.map((car, i) => (
          <Pressable key={car.id} style={styles.col} onPress={() => router.push({ pathname: '/car/[id]', params: { id: car.id } })}>
            <CarArt car={car} height={70} showMake={false} />
            <ThemedText type="overline" themeColor="textSecondary" numberOfLines={1}>
              {car.make}
            </ThemedText>
            <ThemedText type="smallBold" numberOfLines={2} style={{ color: COLORS[i] }}>
              {car.model}
            </ThemedText>
            <Badge label={t('compare.wins', { n: wins[i] })} tone={!tie && i === leader ? 'success' : 'neutral'} />
          </Pressable>
        ))}
      </Card>

      <Card style={styles.summary}>
        <ThemedText type="overline" themeColor="textSecondary">
          {t('verdict.overall')}
        </ThemedText>
        <ThemedText type="subtitle">{tie ? t('verdict.tie') : `${cars[leader].make} ${cars[leader].model}`}</ThemedText>
        <View style={styles.costRow}>
          {costs.map((c, i) => (
            <View key={cars[i].id} style={styles.col}>
              <ThemedText type="caption" themeColor="textSecondary">
                {t('share.runningCost', { km: num(prefs.kmPerYear) })}
              </ThemedText>
              <ThemedText type="smallBold" style={c.hasData && c.perYear === cheapestRun ? { color: theme.success } : undefined}>
                {c.hasData ? cad(c.perYear) : '—'}
              </ThemedText>
            </View>
          ))}
        </View>
      </Card>

      {sections.map((section) => (
        <Card key={section.category} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: theme.accentSoft }]}>
              <Icon name={CATEGORY_ICONS[section.category]} size={16} color={theme.accent} />
            </View>
            <ThemedText type="heading">{t(`cat.${section.category}`)}</ThemedText>
          </View>
          {section.rows.map((row, r) => (
            <View key={row.def.key} style={[styles.row, r > 0 && { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
              <ThemedText type="caption" themeColor="textSecondary" style={styles.label}>
                {row.def.label[lang]}
              </ThemedText>
              <View style={styles.values}>
                {row.values.map((v, i) => {
                  const win = row.best.includes(i);
                  return (
                    <View key={i} style={[styles.value, win && { backgroundColor: theme.successSoft }]}>
                      <ThemedText
                        type={win ? 'smallBold' : 'caption'}
                        themeColor={v === null ? 'textSecondary' : 'text'}
                        style={[styles.valueText, win && { color: theme.success }]}>
                        {formatSpec(row.def, v, lang)}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </Card>
      ))}

      <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
        {t('compare.footer')}
      </ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  hero: { flexDirection: 'row', gap: Spacing.two },
  col: { flex: 1, gap: 2 },
  summary: { gap: Spacing.two },
  costRow: { flexDirection: 'row', gap: Spacing.two },
  section: { paddingBottom: Spacing.two },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.two },
  sectionIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  row: { paddingVertical: Spacing.two, gap: 4 },
  label: { textAlign: 'center' },
  values: { flexDirection: 'row', gap: Spacing.one },
  value: { flex: 1, paddingVertical: 5, paddingHorizontal: 4, borderRadius: Radius.sm },
  valueText: { textAlign: 'center' },
  center: { textAlign: 'center' },
});
