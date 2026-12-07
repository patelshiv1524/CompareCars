import { Stack, router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { CarRow } from '@/components/car-row';
import { FavouriteButton } from '@/components/favourite-button';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { ALL_CARS } from '@/features/cars/api';
import { useSelection } from '@/features/compare/selection-context';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Cars the user saved with the heart button. Stored on the phone only. */
export default function SavedScreen() {
  const theme = useTheme();
  const { t } = useT();
  const { favourites } = usePrefs();
  const selection = useSelection();
  // Skip ids that no longer exist after a data update.
  const cars = favourites.map((id) => ALL_CARS.find((c) => c.id === id)).filter((c) => c != null);

  return (
    <FlatList
      data={cars}
      keyExtractor={(car) => car.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <>
          <Stack.Screen options={{ title: t('saved.title') }} />
          {cars.length >= 2 && (
            <Button
              title={t('saved.compareFirstTwo')}
              icon="arrow.left.arrow.right"
              variant="secondary"
              onPress={() => {
                selection.choose('a', cars[0].id);
                selection.choose('b', cars[1].id);
                router.push({ pathname: '/compare', params: { a: cars[0].id, b: cars[1].id } });
              }}
            />
          )}
        </>
      }
      ListEmptyComponent={
        <Card style={styles.empty}>
          <Icon name="heart" size={30} color={theme.accent} />
          <ThemedText type="heading">{t('saved.emptyTitle')}</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.center}>
            {t('saved.emptyText')}
          </ThemedText>
          <Button title={t('home.browseAll')} onPress={() => router.push('/explore')} />
        </Card>
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <View style={styles.flex}>
            <CarRow car={item} showCompare onPress={() => router.push({ pathname: '/car/[id]', params: { id: item.id } })} />
          </View>
          <FavouriteButton carId={item.id} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.three, gap: Spacing.two + 4, paddingBottom: Spacing.six },
  empty: { alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.five },
  center: { textAlign: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
