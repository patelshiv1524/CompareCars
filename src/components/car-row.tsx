import { Pressable, StyleSheet, View } from 'react-native';

import { CarArt } from '@/components/car-art';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { SPEC_DEFINITIONS } from '@/features/cars/spec-definitions';
import type { Car } from '@/features/cars/types';
import { formatSpec } from '@/features/compare/compare';
import { useSelection } from '@/features/compare/selection-context';
import { tapFeedback } from '@/features/haptics';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const msrpDef = SPEC_DEFINITIONS.find((d) => d.key === 'msrpCad')!;

/** One car in a list: art tile, name, trim and price. With showCompare, a quick "add to compare" button. */
export function CarRow({ car, onPress, selected, showCompare }: { car: Car; onPress: () => void; selected?: boolean; showCompare?: boolean }) {
  const theme = useTheme();
  const { t, lang } = useT();
  const selection = useSelection();
  const inCompare = showCompare && selection.has(car.id);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <Card style={[styles.row, selected && { borderColor: theme.accent, borderWidth: 2 }]}>
        <CarArt car={car} height={64} style={styles.art} showMake={false} />
        <View style={styles.text}>
          <ThemedText type="overline" themeColor="textSecondary">
            {car.make} · {car.year}
          </ThemedText>
          <ThemedText type="heading" numberOfLines={1}>
            {car.model}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
            {car.trim}
          </ThemedText>
        </View>
        <View style={styles.right}>
          <ThemedText type="caption" themeColor="textSecondary">
            {car.msrpCad != null ? t('list.from') : t('list.price')}
          </ThemedText>
          <ThemedText type="smallBold">{car.msrpCad != null ? formatSpec(msrpDef, car.msrpCad, lang) : t('list.comingSoon')}</ThemedText>
          {showCompare ? (
            <Pressable
              onPress={() => {
                if (inCompare) return;
                tapFeedback();
                selection.add(car.id);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityState={{ selected: inCompare }}
              accessibilityLabel={inCompare ? t('list.inCompare') : t('list.quickCompare')}
              style={({ pressed }) => [styles.compare, { backgroundColor: inCompare ? theme.accent : theme.accentSoft }, pressed && { opacity: 0.7 }]}>
              <Icon name={inCompare ? 'checkmark' : 'plus'} size={12} color={inCompare ? theme.textOnAccent : theme.accent} />
              <ThemedText type="caption" style={{ color: inCompare ? theme.textOnAccent : theme.accent }}>
                {inCompare ? t('list.inCompare') : t('list.quickCompare')}
              </ThemedText>
            </Pressable>
          ) : (
            <Icon
              name={selected ? 'checkmark.circle.fill' : 'chevron.right'}
              size={selected ? 20 : 14}
              color={selected ? theme.accent : theme.textSecondary}
            />
          )}
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.two + 4 },
  art: { width: 84 },
  text: { flex: 1, gap: 1 },
  right: { alignItems: 'flex-end', gap: 2 },
  compare: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, marginTop: 2 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
