import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { CarRow } from '@/components/car-row';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Skeleton, SkeletonLines } from '@/components/ui/skeleton';
import { FontFamily, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { ALL_CARS } from '@/features/cars/api';
import type { Car } from '@/features/cars/types';
import { modelScore } from '@/features/safety/match-model';
import { cleanVin, decodeVin, VIN_RE, type VinInfo } from '@/features/safety/nhtsa';
import { fetchRecalls, type Recall } from '@/features/safety/recalls';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; info: VinInfo; matches: Car[]; recalls: { recalls: Recall[]; total: number } | null }
  | { status: 'error'; message: string };

const powertrainOf = (info: VinInfo): string => {
  const e = (info.electrification ?? '').toUpperCase();
  if (e.startsWith('BEV')) return 'Electric';
  if (e.startsWith('PHEV')) return 'Plug-in hybrid';
  if (e.includes('HEV')) return 'Hybrid';
  return 'Gas';
};

/** Our catalogue's cars that look like the decoded vehicle (same make, closest model names). */
function similarCars(info: VinInfo): Car[] {
  const sameMake = ALL_CARS.filter((c) => c.make.toLowerCase() === info.make.toLowerCase());
  const scored = sameMake.map((car) => ({ car, s: modelScore(car, info.model) })).filter((x) => x.s > 0);
  const top = Math.max(0, ...scored.map((x) => x.s));
  return scored
    .filter((x) => x.s >= top - 4)
    .map((x) => x.car)
    .slice(0, 5);
}

/** Type or scan a VIN to see what the car is, open recalls and matching cars in the app. */
export default function VinScreen() {
  const theme = useTheme();
  const { t, lang } = useT();
  const [vin, setVin] = useState('');
  const [state, setState] = useState<State>({ status: 'idle' });
  const [scanning, setScanning] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const lookup = async (raw: string) => {
    const v = cleanVin(raw);
    setVin(v);
    if (!VIN_RE.test(v)) {
      setState({ status: 'error', message: t('vin.invalid') });
      return;
    }
    setState({ status: 'loading' });
    try {
      const info = await decodeVin(v);
      if (!info) {
        setState({ status: 'error', message: t('vin.notFound') });
        return;
      }
      const pseudo: Car = {
        id: `vin-${v}`,
        make: info.make,
        model: info.model,
        trim: info.trim ?? '',
        year: info.year ?? new Date().getFullYear(),
        msrpCad: null,
        bodyType: '',
        powertrain: powertrainOf(info),
        specs: {},
      };
      const recalls = info.year ? await fetchRecalls(pseudo).catch(() => null) : null;
      setState({ status: 'ok', info, matches: similarCars(info), recalls });
    } catch {
      setState({ status: 'error', message: t('vin.network') });
    }
  };

  const startScan = async () => {
    const p = permission?.granted ? permission : await requestPermission();
    if (p.granted) setScanning(true);
    else setState({ status: 'error', message: t('vin.cameraOff') });
  };

  const onScanned = (r: BarcodeScanningResult) => {
    // Door-jamb and windshield barcodes sometimes add a leading "I" or extra characters.
    const found = cleanVin(r.data).match(/[A-HJ-NPR-Z0-9]{17}/)?.[0];
    if (!found) return;
    setScanning(false);
    void lookup(found);
  };

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: t('vin.title') }} />
      <ThemedText themeColor="textSecondary">{t('vin.intro')}</ThemedText>

      <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}>
        <Icon name="barcode" size={18} color={theme.textSecondary} />
        <TextInput
          value={vin}
          onChangeText={(s) => setVin(cleanVin(s))}
          placeholder={t('vin.placeholder')}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={17}
          returnKeyType="search"
          onSubmitEditing={() => lookup(vin)}
          style={[styles.input, { color: theme.text }]}
          accessibilityLabel={t('vin.placeholder')}
        />
        <ThemedText type="caption" themeColor="textSecondary">
          {vin.length}/17
        </ThemedText>
      </View>
      <View style={styles.buttons}>
        <Button title={t('vin.lookUp')} icon="magnifyingglass" onPress={() => lookup(vin)} style={styles.flex} />
        <Button title={t('vin.scan')} icon="camera.fill" variant="secondary" onPress={startScan} style={styles.flex} />
      </View>

      {scanning && (
        <View style={styles.cameraWrap}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['code39', 'code128', 'datamatrix', 'qr', 'pdf417'] }}
            onBarcodeScanned={onScanned}
          />
          <Button title={t('vin.cancelScan')} variant="ghost" onPress={() => setScanning(false)} />
          <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
            {t('vin.scanHint')}
          </ThemedText>
        </View>
      )}

      {state.status === 'loading' && (
        <Card style={styles.card} accessibilityLabel={t('vin.loading')}>
          <Skeleton width="50%" height={12} />
          <Skeleton width="80%" height={26} />
          <SkeletonLines lines={2} />
        </Card>
      )}
      {state.status === 'error' && (
        <Card>
          <ThemedText>{state.message}</ThemedText>
        </Card>
      )}

      {state.status === 'ok' && (
        <>
          <Card style={styles.card}>
            <ThemedText type="overline" themeColor="textSecondary">
              {state.info.vin}
            </ThemedText>
            <ThemedText type="title">
              {state.info.year ?? ''} {state.info.make} {state.info.model}
            </ThemedText>
            {state.info.trim && <ThemedText themeColor="textSecondary">{state.info.trim}</ThemedText>}
            <View style={styles.facts}>
              {[state.info.body, state.info.drive, state.info.fuel, state.info.electrification].filter(Boolean).map((f) => (
                <Badge key={f} label={f!} tone="neutral" />
              ))}
            </View>
            {state.info.plantCountry && (
              <ThemedText type="small">
                {t('vin.builtIn', { country: state.info.plantCountry })}
                {/CHINA/i.test(state.info.plantCountry) && powertrainOf(state.info) !== 'Gas' ? ` ${t('vin.chinaRebate')}` : ''}
                {/CANADA/i.test(state.info.plantCountry) && powertrainOf(state.info) !== 'Gas' ? ` ${t('vin.canadaRebate')}` : ''}
              </ThemedText>
            )}
            {state.info.warning && (
              <ThemedText type="caption" themeColor="textSecondary">
                ⚠︎ {t('vin.warning')}
              </ThemedText>
            )}
          </Card>

          <Card style={styles.card}>
            <ThemedText type="heading">{t('vin.recallsTitle')}</ThemedText>
            {state.recalls == null ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('safety.error')}
              </ThemedText>
            ) : state.recalls.total === 0 ? (
              <ThemedText type="small">{t('safety.noRecalls')}</ThemedText>
            ) : (
              <>
                <Badge label={state.recalls.total === 1 ? t('safety.oneRecall') : t('safety.recallCount', { n: state.recalls.total })} />
                {state.recalls.recalls.map((r) => (
                  <View key={r.number} style={[styles.recall, { borderColor: theme.border }]}>
                    <ThemedText type="smallBold">{r.system[lang] || r.system.en}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {r.summary[lang] || r.summary.en}
                    </ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">
                      {r.date} · {t('safety.recallNumber', { n: r.number })}
                    </ThemedText>
                  </View>
                ))}
              </>
            )}
            <ThemedText type="caption" themeColor="textSecondary">
              {t('vin.recallNote')}
            </ThemedText>
          </Card>

          {state.matches.length > 0 && (
            <>
              <ThemedText type="subtitle">{t('vin.inApp')}</ThemedText>
              {state.matches.map((c) => (
                <CarRow key={c.id} car={c} onPress={() => router.push({ pathname: '/car/[id]', params: { id: c.id } })} />
              ))}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: Spacing.three },
  input: { flex: 1, paddingVertical: 14, fontSize: 17, letterSpacing: 1, fontFamily: FontFamily.semibold },
  buttons: { flexDirection: 'row', gap: Spacing.two },
  cameraWrap: { gap: Spacing.two },
  camera: { height: 260, borderRadius: Radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  card: { gap: Spacing.two },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one + 2 },
  recall: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.sm, padding: Spacing.two + 2, gap: Spacing.one },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
});
