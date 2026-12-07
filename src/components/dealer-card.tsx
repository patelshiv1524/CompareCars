import { useState } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Skeleton, SkeletonLines } from '@/components/ui/skeleton';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import { mapsSearchUrl } from '@/features/dealers/osm';
import type { Dealer } from '@/features/dealers/types';
import { useNearestDealer, YOUR_LOCATION } from '@/features/dealers/use-nearest-dealer';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Free link, no key: the visible fallback whenever our own lookup can't help. */
const fallbackUrl = (make: string, near?: string) => mapsSearchUrl(`${make} dealership ${near ? `near ${near}` : 'near me'}`);

/** "Nearest dealer" section for the car page: address, phone, distance and a link to reviews. */
export function DealerCard({ car }: { car: Car }) {
  const theme = useTheme();
  const { ready, state, searchNearMe, searchPostal } = useNearestDealer(car);
  const { t } = useT();
  const place = (label: string) => (label === YOUR_LOCATION ? t('dealer.yourLocation') : label);
  const [postal, setPostal] = useState('');

  if (!ready) return null; // not a valid car from our list: show nothing rather than a broken card

  const postalRow = (
    <View style={styles.postalRow}>
      <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
        <Icon name="mappin.and.ellipse" size={15} color={theme.textSecondary} />
        <TextInput
          value={postal}
          onChangeText={setPostal}
          placeholder={t('dealer.postalPlaceholder')}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={7}
          returnKeyType="search"
          onSubmitEditing={() => searchPostal(postal)}
          style={[styles.input, { color: theme.text }]}
          accessibilityLabel={t('dealer.postalLabel')}
        />
      </View>
      <Button title={t('dealer.search')} variant="secondary" onPress={() => searchPostal(postal)} />
    </View>
  );

  const fallback = (
    <Button title={t('dealer.searchGoogle')} variant="ghost" icon="map.fill" onPress={() => Linking.openURL(fallbackUrl(car.make, postal || undefined))} />
  );

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="building.2.fill" size={16} color={theme.accent} />
        </View>
        <ThemedText type="heading">{t('dealer.title', { make: car.make })}</ThemedText>
      </View>

      {state.status === 'idle' && (
        <>
          <ThemedText type="small" themeColor="textSecondary">
            {t('dealer.intro', { make: car.make })}
          </ThemedText>
          <Button title={t('dealer.useLocation')} icon="location.fill" onPress={searchNearMe} />
          {postalRow}
        </>
      )}

      {(state.status === 'locating' || state.status === 'loading') && (
        <View style={styles.loading} accessibilityLiveRegion="polite">
          <Skeleton width={18} height={18} radius={9} />
          <ThemedText type="small" themeColor="textSecondary">
            {state.status === 'locating'
              ? t('dealer.locating')
              : t('dealer.looking', { make: car.make, where: state.where === YOUR_LOCATION ? t('dealer.nearYou') : t('dealer.near', { place: state.where }) })}
          </ThemedText>
        </View>
      )}
      {state.status === 'loading' && <SkeletonLines lines={3} />}

      {state.status === 'ok' && (
        <>
          <DealerDetails dealer={state.dealer} />
          {state.others.length > 0 && (
            <View style={[styles.others, { borderTopColor: theme.border }]}>
              <ThemedText type="caption" themeColor="textSecondary">
                {t('dealer.alsoNearby')}
              </ThemedText>
              {state.others.map((d) => (
                <Pressable key={d.id} onPress={() => Linking.openURL(d.mapsUrl)} accessibilityRole="link">
                  <ThemedText type="small">
                    {d.name} · {formatKm(d.distanceKm)}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          )}
          <ThemedText type="caption" themeColor="textSecondary">
            {t('dealer.distanceFrom', { place: place(state.origin.label) })}
            <ThemedText type="caption" themeColor="accent" onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}>
              {t('dealer.osm')}
            </ThemedText>
            .
          </ThemedText>
          {postalRow}
        </>
      )}

      {state.status === 'none' && (
        <>
          <Empty icon="mappin.slash" text={t('dealer.none', { make: car.make, place: place(state.origin.label) })} />
          {fallback}
          {postalRow}
        </>
      )}

      {state.status === 'error' && (
        <>
          <Empty
            icon={state.error === 'busy' ? 'hourglass' : 'exclamationmark.triangle.fill'}
            text={t(state.message, state.vars)}
          />
          {state.error !== 'invalid_request' && state.error !== 'permission' && <Button title={t('dealer.tryAgain')} variant="secondary" icon="arrow.clockwise" onPress={searchNearMe} />}
          {fallback}
          {postalRow}
        </>
      )}
    </Card>
  );
}

function DealerDetails({ dealer }: { dealer: Dealer }) {
  const { t } = useT();
  return (
    <View style={styles.details}>
      <View style={styles.nameRow}>
        <ThemedText type="defaultSemiBold" style={styles.flex}>
          {dealer.name}
        </ThemedText>
        <Badge label={formatKm(dealer.distanceKm)} />
      </View>

      <InfoRow icon="mappin.and.ellipse" text={dealer.address ?? t('dealer.openMaps')} onPress={() => Linking.openURL(dealer.mapsUrl)} />
      {dealer.phone ? (
        <InfoRow icon="phone.fill" text={dealer.phone} onPress={() => Linking.openURL(`tel:${dealer.phone!.split(/[;,]/)[0].replace(/[^\d+]/g, '')}`)} />
      ) : (
        <InfoRow icon="phone.fill" text={t('dealer.noPhone')} />
      )}
      {dealer.website && <InfoRow icon="globe" text={prettyUrl(dealer.website)} onPress={() => Linking.openURL(withScheme(dealer.website!))} />}

      <Button title={t('dealer.reviews')} variant="secondary" icon="star.fill" onPress={() => Linking.openURL(dealer.mapsUrl)} />
    </View>
  );
}

const withScheme = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
const prettyUrl = (u: string) => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

function InfoRow({ icon, text, onPress }: { icon: 'mappin.and.ellipse' | 'phone.fill' | 'globe'; text: string; onPress?: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'link' : undefined} style={styles.infoRow}>
      <Icon name={icon} size={15} color={theme.accent} />
      <ThemedText type="small" style={[styles.flex, onPress && { color: theme.accent }]}>
        {text}
      </ThemedText>
    </Pressable>
  );
}

function Empty({ icon, text }: { icon: 'mappin.slash' | 'hourglass' | 'exclamationmark.triangle.fill'; text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.empty} accessibilityLiveRegion="polite">
      <Icon name={icon} size={22} color={theme.textSecondary} />
      <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
        {text}
      </ThemedText>
    </View>
  );
}

const formatKm = (km: number) => (Number.isFinite(km) ? `${km < 10 ? km.toFixed(1) : Math.round(km)} km` : 'nearby');

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  loading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.three },
  details: { gap: Spacing.two },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two, paddingVertical: 2 },
  others: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.two, gap: Spacing.one },
  empty: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  postalRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'center' },
  inputBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.one + 2, borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.two + 2 },
  input: { flex: 1, paddingVertical: 10, fontSize: 15, fontFamily: FontFamily.medium },
  flex: { flex: 1 },
});
