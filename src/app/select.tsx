import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { CarRow } from '@/components/car-row';
import { FilterChips } from '@/components/filter-chips';
import { SearchBar } from '@/components/search-bar';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { matchesFilter, type BodyFilter } from '@/features/cars/car-style';
import { useCarSearch } from '@/features/cars/use-cars';
import { useSelection } from '@/features/compare/selection-context';
import { useT } from '@/i18n';

/** Sheet that fills slot "a" or "b" with a car. */
export default function SelectCarScreen() {
  const { slot } = useLocalSearchParams<{ slot: string }>();
  const target = slot === 'b' ? 'b' : slot === 'c' ? 'c' : 'a';
  const selection = useSelection();
  const { t } = useT();
  const otherId = (['a', 'b', 'c'] as const).some((s) => s !== target && selection[s]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<BodyFilter>('all');
  const results = useCarSearch(query);
  const cars = useMemo(() => results.filter((c) => matchesFilter(c, filter)), [results, filter]);

  return (
    <FlatList
      data={cars}
      keyExtractor={(car) => car.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <ThemedText type="title">{target === 'a' ? t('select.first') : target === 'b' ? t('select.second') : t('select.third')}</ThemedText>
          <SearchBar value={query} onChangeText={setQuery} />
          <FilterChips value={filter} onChange={setFilter} />
          {otherId && (
            <ThemedText type="caption" themeColor="textSecondary">
              {t('select.swapHint')}
            </ThemedText>
          )}
        </View>
      }
      ListEmptyComponent={<ThemedText themeColor="textSecondary">{t('list.noResults')}</ThemedText>}
      renderItem={({ item }) => (
        <CarRow
          car={item}
          selected={item.id === selection[target]}
          onPress={() => {
            selection.choose(target, item.id);
            router.back();
          }}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.three, gap: Spacing.two + 4, paddingBottom: Spacing.six },
  header: { gap: Spacing.three, marginBottom: Spacing.one },
});
