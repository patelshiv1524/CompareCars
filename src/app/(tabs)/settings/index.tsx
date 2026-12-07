import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { PriceFields } from '@/components/cost-card';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { PROVINCES } from '@/features/finance/payments';
import { KM_OPTIONS } from '@/features/ownership/cost';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';

/** Language, province and the numbers used for cost estimates. All saved on the phone. */
export default function SettingsScreen() {
  const { t, num } = useT();
  const prefs = usePrefs();
  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: t('settings.title') }} />

      <Card style={styles.card}>
        <ThemedText type="heading">{t('settings.language')}</ThemedText>
        <View style={styles.row}>
          <Chip label="English" selected={prefs.lang === 'en'} onPress={() => prefs.setLang('en')} />
          <Chip label="Français" selected={prefs.lang === 'fr'} onPress={() => prefs.setLang('fr')} />
        </View>
      </Card>

      <Card style={styles.card}>
        <ThemedText type="heading">{t('settings.province')}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('settings.provinceHelp')}
        </ThemedText>
        <View style={styles.row}>
          {PROVINCES.map((p) => (
            <Chip key={p.code} label={p.code} selected={prefs.province === p.code} onPress={() => prefs.setProvince(p.code)} />
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <ThemedText type="heading">{t('cost.kmPerYear')}</ThemedText>
        <View style={styles.row}>
          {KM_OPTIONS.map((km) => (
            <Chip key={km} label={`${num(km)} km`} selected={prefs.kmPerYear === km} onPress={() => prefs.setKmPerYear(km)} />
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <ThemedText type="heading">{t('settings.energyPrices')}</ThemedText>
        <PriceFields />
        <ThemedText type="caption" themeColor="textSecondary">
          {t('settings.pricesHelp')}
        </ThemedText>
      </Card>

      <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
        {t('settings.privacy')}
      </ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  card: { gap: Spacing.two + 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  center: { textAlign: 'center' },
});
