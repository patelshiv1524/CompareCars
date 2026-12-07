import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { CarArt } from '@/components/car-art';
import { SearchBar } from '@/components/search-bar';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { BRANDS } from '@/features/cars/api';
import { useT } from '@/i18n';

/** All car brands in a grid. Tapping one opens Browse filtered to that brand. */
export default function BrandsScreen() {
  const { t, cad } = useT();
  const [query, setQuery] = useState('');
  const brands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? BRANDS.filter((b) => b.make.toLowerCase().includes(q)) : BRANDS;
  }, [query]);

  return (
    <FlatList
      data={brands}
      keyExtractor={(b) => b.make}
      numColumns={2}
      columnWrapperStyle={styles.columns}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Stack.Screen options={{ title: t('brands.title') }} />
          <SearchBar value={query} onChangeText={setQuery} placeholder={t('brands.search')} />
          <ThemedText type="caption" themeColor="textSecondary">
            {t('brands.count', { n: brands.length })}
          </ThemedText>
        </View>
      }
      ListEmptyComponent={<ThemedText themeColor="textSecondary">{t('list.noResults')}</ThemedText>}
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/explore', params: { make: item.make } })}>
          <Card style={styles.card}>
            <CarArt car={item.sample} height={84} showMake={false} />
            <ThemedText type="heading" numberOfLines={1}>
              {item.make}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
              {item.count === 1 ? t('list.countOne') : t('list.count', { n: item.count })}
              {item.electricCount > 0 ? ` · ${t('brands.ev', { n: item.electricCount })}` : ''}
            </ThemedText>
            <ThemedText type="smallBold" numberOfLines={1}>
              {item.fromCad != null ? t('car.from', { price: cad(item.fromCad) }) : t('car.priceSoon')}
            </ThemedText>
          </Card>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  header: { gap: Spacing.three, marginBottom: Spacing.one },
  columns: { gap: Spacing.three },
  cell: { flex: 1 },
  card: { gap: 3, padding: Spacing.two + 4 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
