import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';

import { CarRow } from '@/components/car-row';
import { FilterChips } from '@/components/filter-chips';
import { SearchBar } from '@/components/search-bar';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Spacing } from '@/constants/theme';
import { BRANDS } from '@/features/cars/api';
import { BODY_FILTERS, matchesFilter, type BodyFilter } from '@/features/cars/car-style';
import { useCarSearch } from '@/features/cars/use-cars';
import { useT } from '@/i18n';

/** Browse the catalogue, filter by brand and body type, and open a car's spec sheet. */
export default function BrowseCarsScreen() {
  const params = useLocalSearchParams<{ type?: string; make?: string }>();
  const initial = BODY_FILTERS.find((f) => f.key === params.type)?.key ?? 'all';
  const [filter, setFilter] = useState<BodyFilter>(initial);
  const [make, setMake] = useState<string | null>(BRANDS.some((b) => b.make === params.make) ? params.make! : null);
  const [query, setQuery] = useState('');
  const { t } = useT();
  const results = useCarSearch(query);
  const cars = useMemo(() => results.filter((c) => matchesFilter(c, filter) && (!make || c.make === make)), [results, filter, make]);

  return (
    <FlatList
      data={cars}
      keyExtractor={(car) => car.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          {make && <Stack.Screen options={{ title: make }} />}
          <SearchBar value={query} onChangeText={setQuery} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandRow} style={styles.flat}>
            <Chip label={t('brands.all')} icon="building.2.fill" selected={!make} onPress={() => setMake(null)} />
            {BRANDS.map((b) => (
              <Chip key={b.make} label={b.make} selected={make === b.make} onPress={() => setMake(make === b.make ? null : b.make)} />
            ))}
          </ScrollView>
          <FilterChips value={filter} onChange={setFilter} />
          <View style={styles.countRow}>
            <ThemedText type="caption" themeColor="textSecondary">
              {cars.length === 1 ? t('list.countOne') : t('list.count', { n: cars.length })}
            </ThemedText>
            <ThemedText type="linkPrimary" onPress={() => router.push('/brands')}>
              {t('brands.seeAll')}
            </ThemedText>
          </View>
        </View>
      }
      ListEmptyComponent={<ThemedText themeColor="textSecondary">{t('list.noResults')}</ThemedText>}
      renderItem={({ item }) => <CarRow car={item} showCompare onPress={() => router.push({ pathname: '/car/[id]', params: { id: item.id } })} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.three, gap: Spacing.two + 4, paddingBottom: Spacing.six },
  header: { gap: Spacing.three, marginBottom: Spacing.one },
  brandRow: { gap: Spacing.two, paddingVertical: Spacing.one },
  flat: { flexGrow: 0 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
