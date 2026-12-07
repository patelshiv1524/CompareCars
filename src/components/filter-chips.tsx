import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Spacing } from '@/constants/theme';
import { BODY_FILTERS, type BodyFilter } from '@/features/cars/car-style';
import { useT } from '@/i18n';

export function FilterChips({ value, onChange }: { value: BodyFilter; onChange: (f: BodyFilter) => void }) {
  const { t } = useT();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} style={styles.scroll}>
      {BODY_FILTERS.map((f) => (
        <Chip key={f.key} label={t(`filter.${f.key}`)} icon={f.icon} selected={value === f.key} onPress={() => onChange(f.key)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  row: { gap: Spacing.two, paddingVertical: Spacing.one },
});
