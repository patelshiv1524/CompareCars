import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import type { BadgeKey, Verdict } from '@/features/compare/verdict';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const BADGE_ICONS: Record<BadgeKey, 'dollarsign.circle.fill' | 'fuelpump.fill' | 'calendar' | 'battery.100percent.bolt' | 'gauge.with.dots.needle.67percent' | 'leaf.fill' | 'bolt.fill'> = {
  cheaper: 'dollarsign.circle.fill',
  cheaperToRun: 'fuelpump.fill',
  cheaperOver5: 'calendar',
  longerRange: 'battery.100percent.bolt',
  moreEfficient: 'gauge.with.dots.needle.67percent',
  cleaner: 'leaf.fill',
  morePowerful: 'bolt.fill',
};

/** "Quick verdict": winner badges for each car and the overall pick. */
export function VerdictCard({ carA, carB, verdict }: { carA: Car; carB: Car; verdict: Verdict }) {
  const theme = useTheme();
  const { t } = useT();
  const winner = verdict.overall === 'a' ? carA : verdict.overall === 'b' ? carB : null;
  return (
    <Card style={styles.card}>
      <ThemedText type="overline" themeColor="textSecondary">
        {t('verdict.title')}
      </ThemedText>
      <View style={[styles.overall, { backgroundColor: theme.successSoft }]}>
        <Icon name="trophy.fill" size={22} color={theme.success} />
        <View style={styles.flex}>
          <ThemedText type="caption" themeColor="textSecondary">
            {t('verdict.overall')}
          </ThemedText>
          <ThemedText type="heading" style={{ color: theme.success }}>
            {winner ? `${winner.make} ${winner.model}` : t('verdict.tie')}
          </ThemedText>
        </View>
      </View>
      <View style={styles.columns}>
        <BadgeColumn car={carA} badges={verdict.a} color={theme.accent} />
        <BadgeColumn car={carB} badges={verdict.b} color="#FF3D7F" />
      </View>
    </Card>
  );
}

function BadgeColumn({ car, badges, color }: { car: Car; badges: BadgeKey[]; color: string }) {
  const { t } = useT();
  return (
    <View style={styles.column}>
      <ThemedText type="smallBold" style={{ color }} numberOfLines={1}>
        {car.model}
      </ThemedText>
      {badges.length === 0 ? (
        <ThemedText type="caption" themeColor="textSecondary">
          {t('verdict.noBadges')}
        </ThemedText>
      ) : (
        badges.map((b) => (
          <View key={b} style={[styles.badge, { borderColor: color }]}>
            <Icon name={BADGE_ICONS[b]} size={12} color={color} />
            <ThemedText type="caption" style={{ color }}>
              {t(`verdict.badge.${b}`)}
            </ThemedText>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  overall: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: Radius.md },
  columns: { flexDirection: 'row', gap: Spacing.three },
  column: { flex: 1, gap: Spacing.one + 2 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', borderWidth: 1, borderRadius: Radius.pill, paddingVertical: 3, paddingHorizontal: 8 },
  flex: { flex: 1 },
});
