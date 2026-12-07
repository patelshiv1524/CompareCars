import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import { PROVINCES } from '@/features/finance/payments';
import { usePrefs } from '@/features/prefs/prefs-context';
import { CHECKED_ON, likelyTotal, rebatesFor, type Rebate } from '@/features/rebates/rebates';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Federal and provincial EV rebates that may apply to this car in the user's province. */
export function RebateCard({ car }: { car: Car }) {
  const theme = useTheme();
  const { t, cad } = useT();
  const { province, setProvince } = usePrefs();
  const rebates = rebatesFor(car, province);
  if (rebates.length === 0) return null;
  const total = likelyTotal(rebates);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: theme.successSoft }]}>
          <Icon name="gift.fill" size={16} color={theme.success} />
        </View>
        <ThemedText type="heading">{t('rebate.title')}</ThemedText>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {PROVINCES.map((p) => (
          <Chip key={p.code} label={p.code} selected={province === p.code} onPress={() => setProvince(p.code)} />
        ))}
      </ScrollView>

      <View style={[styles.total, { backgroundColor: theme.successSoft }]}>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('rebate.youCouldSave', { prov: province })}
        </ThemedText>
        <ThemedText type="title" style={{ color: theme.success }}>
          {total > 0 ? t('rebate.upTo', { amount: cad(total) }) : t('rebate.none')}
        </ThemedText>
      </View>

      {rebates.map((r) => (
        <RebateRow key={r.program} rebate={r} />
      ))}

      <ThemedText type="caption" themeColor="textSecondary">
        {t('rebate.note', { date: CHECKED_ON })}
      </ThemedText>
    </Card>
  );
}

function RebateRow({ rebate }: { rebate: Rebate }) {
  const theme = useTheme();
  const { t, cad } = useT();
  const tone = rebate.status === 'likely' ? 'success' : rebate.status === 'check' ? 'accent' : 'neutral';
  return (
    <View style={[styles.rebate, { borderColor: theme.border }]}>
      <View style={styles.rebateHead}>
        <ThemedText type="smallBold" style={styles.flex}>
          {t(`rebate.program.${rebate.program}`)}
        </ThemedText>
        <ThemedText type="smallBold">{rebate.upTo ? t('rebate.upTo', { amount: cad(rebate.amount) }) : cad(rebate.amount)}</ThemedText>
      </View>
      <Badge label={t(`rebate.status.${rebate.status}`)} tone={tone} />
      {rebate.reasons.map((reason) => (
        <ThemedText key={reason} type="caption" themeColor="textSecondary">
          • {t(`rebate.reason.${reason}`)}
        </ThemedText>
      ))}
      <ThemedText type="caption" themeColor="accent" onPress={() => Linking.openURL(rebate.url)}>
        {t('rebate.officialPage')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: Spacing.two },
  total: { borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.one },
  rebate: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.sm, padding: Spacing.two + 4, gap: Spacing.one + 2 },
  rebateHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
