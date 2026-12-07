import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CarArt } from '@/components/car-art';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon, type IconName } from '@/components/ui/icon';
import { VsBadge } from '@/components/ui/vs-badge';
import { Wordmark } from '@/components/wordmark';
import { BottomTabInset, Gradients, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { ALL_CARS, BRANDS } from '@/features/cars/api';
import { BODY_FILTERS, POPULAR_COMPARISONS } from '@/features/cars/car-style';
import { useCar } from '@/features/cars/use-cars';
import { useSelection, type Slot } from '@/features/compare/selection-context';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Home: hero header, the two-car picker, popular matchups and shortcuts. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { a, b, c, swap, choose, clear } = useSelection();
  const { t } = useT();
  const { favourites, recent, clearRecent } = usePrefs();
  const { car: carC } = useCar(c);
  const recentCars = recent.map((id) => ALL_CARS.find((x) => x.id === id)).filter((x) => x != null).slice(0, 8);
  const ready = Boolean(a && b);

  // White status-bar text over the dark hero while this screen is showing.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('auto');
    }, []),
  );

  const openComparison = (carA: string, carB: string, carC?: string | null) =>
    router.push({ pathname: '/compare', params: carC ? { a: carA, b: carB, c: carC } : { a: carA, b: carB } });

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={Gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + Spacing.three }]}>
        <View style={styles.brandRow}>
          <Image source={require('@/assets/images/icon.png')} style={styles.logo} />
          <Wordmark size={22} />
          <View style={styles.flag}>
            <ThemedText type="caption" style={styles.white}>
              {t('home.canada')}
            </ThemedText>
          </View>
        </View>
        <Animated.View entering={FadeInDown.delay(150).duration(500)}>
          <ThemedText type="display" style={[styles.white, styles.heroTitle]}>
            {t('home.heroTitle')}
          </ThemedText>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(300).duration(500)}>
          <ThemedText type="default" style={styles.heroSub}>
            {t('home.heroSub')}
          </ThemedText>
        </Animated.View>
      </LinearGradient>

      <View style={styles.body}>
        <Card style={styles.pickerCard}>
          <View style={styles.slots}>
            <SlotCard slot="a" carId={a} />
            <SlotCard slot="b" carId={b} />
            <View style={styles.vs} pointerEvents="none">
              <VsBadge />
            </View>
          </View>
          <Button
            title={ready ? t('home.compareNow') : t('home.pickTwo')}
            icon={ready ? 'arrow.left.arrow.right' : undefined}
            disabled={!ready}
            onPress={() => a && b && openComparison(a, b, c)}
          />
          {ready &&
            (carC ? (
              <View style={[styles.third, { borderColor: theme.border }]}>
                <Icon name="3.circle.fill" size={18} color={theme.accent} />
                <ThemedText type="smallBold" style={styles.flex} numberOfLines={1} onPress={() => router.push({ pathname: '/select', params: { slot: 'c' } })}>
                  {carC.make} {carC.model}
                </ThemedText>
                <Pressable onPress={() => clear('c')} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('home.removeThird')}>
                  <Icon name="xmark.circle.fill" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={() => router.push({ pathname: '/select', params: { slot: 'c' } })} style={styles.swap} accessibilityRole="button">
                <Icon name="plus.circle" size={13} color={theme.accent} />
                <ThemedText type="linkPrimary">{t('home.addThird')}</ThemedText>
              </Pressable>
            ))}
          {(a || b) && (
            <Pressable onPress={swap} style={styles.swap} accessibilityRole="button">
              <Icon name="arrow.up.arrow.down" size={13} color={theme.accent} />
              <ThemedText type="linkPrimary">{t('home.swap')}</ThemedText>
            </Pressable>
          )}
        </Card>

        <View style={styles.tools}>
          <ToolCard icon="sparkles" title={t('home.quizTitle')} text={t('home.quizText')} onPress={() => router.push('/quiz')} />
          <ToolCard icon="barcode.viewfinder" title={t('home.vinTitle')} text={t('home.vinText')} onPress={() => router.push('/vin')} />
        </View>
        <View style={styles.tools}>
          <ToolCard
            icon="heart.fill"
            title={t('home.savedTitle')}
            text={t('home.savedText', { n: favourites.length })}
            onPress={() => router.push('/saved')}
          />
          <ToolCard icon="building.2.fill" title={t('home.brandsTitle')} text={t('home.brandsText', { n: BRANDS.length })} onPress={() => router.push('/brands')} />
        </View>

        {recentCars.length > 0 && (
          <>
            <SectionHeader title={t('home.recent')} action={t('home.clear')} onAction={clearRecent} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel} style={styles.bleed}>
              {recentCars.map((car) => (
                <Pressable
                  key={car.id}
                  onPress={() => router.push({ pathname: '/car/[id]', params: { id: car.id } })}
                  accessibilityRole="button"
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Card style={styles.recentCard}>
                    <CarArt car={car} height={72} showMake={false} />
                    <ThemedText type="overline" themeColor="textSecondary" numberOfLines={1}>
                      {car.make}
                    </ThemedText>
                    <ThemedText type="smallBold" numberOfLines={1}>
                      {car.model}
                    </ThemedText>
                  </Card>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}

        <SectionHeader title={t('home.popular')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel} style={styles.bleed}>
          {POPULAR_COMPARISONS.map((m) => (
            <MatchupCard
              key={`${m.a}-${m.b}`}
              a={m.a}
              b={m.b}
              tag={t(`matchup.${m.tag}`)}
              onPress={() => {
                choose('a', m.a);
                choose('b', m.b);
                openComparison(m.a, m.b);
              }}
            />
          ))}
        </ScrollView>

        <SectionHeader title={t('home.byBrand')} action={t('home.seeAll')} onAction={() => router.push('/brands')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel} style={styles.bleed}>
          {BRANDS.filter((br) => br.fromCad != null)
            .sort((x, y) => y.count - x.count)
            .slice(0, 12)
            .map((br) => (
              <Pressable
                key={br.make}
                onPress={() => router.push({ pathname: '/explore', params: { make: br.make } })}
                accessibilityRole="button"
                style={({ pressed }) => pressed && styles.pressed}>
                <Card style={styles.brandCard}>
                  <CarArt car={br.sample} height={110} showMake={false} />
                  <ThemedText type="smallBold" numberOfLines={1}>
                    {br.make}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                    {t('list.count', { n: br.count })}
                  </ThemedText>
                </Card>
              </Pressable>
            ))}
        </ScrollView>

        <SectionHeader title={t('home.byType')} action={t('home.seeAll')} onAction={() => router.push('/explore')} />
        <View style={styles.chips}>
          {BODY_FILTERS.filter((f) => f.key !== 'all').map((f) => (
            <Chip key={f.key} label={t(`filter.${f.key}`)} icon={f.icon} onPress={() => router.push({ pathname: '/explore', params: { type: f.key } })} />
          ))}
        </View>

        <Card style={styles.perks}>
          <Perk icon="list.bullet.rectangle.portrait.fill" title={t('home.perk1Title')} text={t('home.perk1Text')} />
          <Perk icon="checkmark.seal.fill" title={t('home.perk2Title')} text={t('home.perk2Text')} />
          <Perk icon="square.and.arrow.up" title={t('home.perk3Title')} text={t('home.perk3Text')} />
        </Card>
      </View>
    </ScrollView>
  );
}

function SlotCard({ slot, carId }: { slot: Slot; carId: string | null }) {
  const { car } = useCar(carId);
  const theme = useTheme();
  const { t } = useT();
  const open = () => router.push({ pathname: '/select', params: { slot } });

  if (!car) {
    return (
      <Pressable onPress={open} accessibilityRole="button" style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
        <View style={[styles.emptyArt, { borderColor: theme.border, backgroundColor: theme.muted }]}>
          <Icon name="plus.circle.fill" size={30} color={theme.accent} />
        </View>
        <ThemedText type="smallBold">{slot === 'a' ? t('home.addFirst') : t('home.addSecond')}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('home.tapToChoose')}
        </ThemedText>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={open} accessibilityRole="button" style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
      <CarArt car={car} height={104} />
      <ThemedText type="heading" numberOfLines={1}>
        {car.model}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
        {car.year} · {car.trim}
      </ThemedText>
    </Pressable>
  );
}

function MatchupCard({ a, b, tag, onPress }: { a: string; b: string; tag: string; onPress: () => void }) {
  const { car: carA } = useCar(a);
  const { car: carB } = useCar(b);
  if (!carA || !carB) return null;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.matchup}>
        <View style={styles.matchupArt}>
          <CarArt car={carA} height={72} style={styles.flex} showMake={false} />
          <CarArt car={carB} height={72} style={styles.flex} showMake={false} />
          <View style={styles.vsSmall} pointerEvents="none">
            <VsBadge size={30} />
          </View>
        </View>
        <ThemedText type="overline" themeColor="textSecondary">
          {tag}
        </ThemedText>
        <ThemedText type="heading" numberOfLines={1}>
          {carA.model} vs {carB.model}
        </ThemedText>
      </Card>
    </Pressable>
  );
}

function ToolCard({ icon, title, text, onPress }: { icon: IconName; title: string; text: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.flex, pressed && styles.pressed]}>
      <Card style={styles.tool}>
        <View style={[styles.perkIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name={icon} size={18} color={theme.accent} />
        </View>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {text}
        </ThemedText>
      </Card>
    </Pressable>
  );
}

function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <ThemedText type="subtitle">{title}</ThemedText>
      {action && (
        <Pressable onPress={onAction} accessibilityRole="button">
          <ThemedText type="linkPrimary">{action}</ThemedText>
        </Pressable>
      )}
    </View>
  );
}

function Perk({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.perk}>
      <View style={[styles.perkIcon, { backgroundColor: theme.accentSoft }]}>
        <Icon name={icon} size={18} color={theme.accent} />
      </View>
      <View style={styles.flex}>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {text}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: Spacing.six + BottomTabInset },
  white: { color: '#FFFFFF' },
  hero: { paddingHorizontal: Spacing.four, paddingBottom: 96, gap: Spacing.three },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  logo: { width: 34, height: 34, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  flag: { marginLeft: 'auto', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill, backgroundColor: 'rgba(255,255,255,0.16)' },
  heroTitle: { marginTop: Spacing.three },
  heroSub: { color: 'rgba(255,255,255,0.78)' },
  body: { paddingHorizontal: Spacing.three, marginTop: -72, gap: Spacing.three, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  pickerCard: { gap: Spacing.three, padding: Spacing.three },
  slots: { flexDirection: 'row', gap: Spacing.three },
  slot: { flex: 1, gap: Spacing.one },
  emptyArt: { height: 104, borderRadius: Radius.md, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  vs: { position: 'absolute', left: 0, right: 0, top: 30, alignItems: 'center' },
  vsSmall: { position: 'absolute', left: 0, right: 0, top: 21, alignItems: 'center' },
  swap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: Spacing.three },
  bleed: { marginHorizontal: -Spacing.three },
  carousel: { gap: Spacing.three, paddingHorizontal: Spacing.three, paddingBottom: Spacing.three },
  matchup: { width: 250, gap: Spacing.one, padding: Spacing.two + 4 },
  matchupArt: { flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  perks: { gap: Spacing.three, marginTop: Spacing.three },
  perk: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
  perkIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tools: { flexDirection: 'row', gap: Spacing.three },
  third: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderWidth: 1, borderRadius: Radius.md, paddingVertical: Spacing.two, paddingHorizontal: Spacing.three },
  recentCard: { width: 150, gap: 2, padding: Spacing.two + 2 },
  brandCard: { width: 180, gap: 4, padding: Spacing.two + 2 },
  tool: { gap: Spacing.one + 2, flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
