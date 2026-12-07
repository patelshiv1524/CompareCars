import * as Sharing from 'expo-sharing';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ComponentRef } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { CarArt } from '@/components/car-art';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { VsBadge } from '@/components/ui/vs-badge';
import { Wordmark } from '@/components/wordmark';
import { Gradients, Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import type { Verdict } from '@/features/compare/verdict';
import { costToOwn } from '@/features/ownership/cost';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';

/**
 * A branded picture of the comparison (both cars, prices, running cost and the verdict),
 * shown as a preview and shared as a PNG through the phone's share sheet.
 */
export function ShareComparison({ carA, carB, verdict }: { carA: Car; carB: Car; verdict: Verdict }) {
  const { t, cad, num } = useT();
  const prefs = usePrefs();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  const costA = costToOwn(carA, prefs);
  const costB = costToOwn(carB, prefs);
  const winner = verdict.overall === 'a' ? carA : verdict.overall === 'b' ? carB : null;

  const share = async () => {
    setBusy(true);
    try {
      const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('share.dialogTitle'), UTI: 'public.png' });
      } else {
        await Share.share({ message: t('share.text', { a: `${carA.make} ${carA.model}`, b: `${carB.make} ${carB.model}` }) });
      }
    } catch {
      // The user closed the share sheet, or capture failed: fall back to a text share.
      await Share.share({ message: t('share.text', { a: `${carA.make} ${carA.model}`, b: `${carB.make} ${carB.model}` }) }).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  const rows: { label: string; a: string; b: string }[] = [
    { label: t('share.price'), a: carA.msrpCad != null ? cad(carA.msrpCad) : '—', b: carB.msrpCad != null ? cad(carB.msrpCad) : '—' },
    {
      label: t('share.runningCost', { km: num(prefs.kmPerYear) }),
      a: costA.hasData ? cad(costA.perYear) : '—',
      b: costB.hasData ? cad(costB.perYear) : '—',
    },
    { label: t('share.badges'), a: String(verdict.a.length), b: String(verdict.b.length) },
  ];

  return (
    <View style={styles.wrap}>
      <View ref={ref} collapsable={false} style={styles.shot}>
        <LinearGradient colors={Gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          <Wordmark size={20} />
          <View style={styles.cars}>
            <SideCar car={carA} />
            <View style={styles.vs}>
              <VsBadge size={34} />
            </View>
            <SideCar car={carB} />
          </View>
          {rows.map((r) => (
            <View key={r.label} style={styles.row}>
              <ThemedText type="smallBold" style={[styles.white, styles.cell]}>
                {r.a}
              </ThemedText>
              <ThemedText type="caption" style={[styles.dim, styles.label]}>
                {r.label}
              </ThemedText>
              <ThemedText type="smallBold" style={[styles.white, styles.cell, styles.right]}>
                {r.b}
              </ThemedText>
            </View>
          ))}
          <View style={styles.verdict}>
            <ThemedText type="caption" style={styles.dim}>
              {t('verdict.overall')}
            </ThemedText>
            <ThemedText type="heading" style={styles.white}>
              {winner ? `🏆 ${winner.make} ${winner.model}` : t('verdict.tie')}
            </ThemedText>
          </View>
          <ThemedText type="caption" style={[styles.dim, styles.center]}>
            {t('share.footer')}
          </ThemedText>
        </LinearGradient>
      </View>
      <Button title={busy ? t('share.preparing') : t('share.button')} icon="square.and.arrow.up" onPress={share} disabled={busy} />
    </View>
  );
}

function SideCar({ car }: { car: Car }) {
  return (
    <View style={styles.side}>
      <CarArt car={car} height={86} showMake={false} />
      <ThemedText type="overline" style={styles.dim} numberOfLines={1}>
        {car.make}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.white} numberOfLines={2}>
        {car.model}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.three },
  shot: { borderRadius: Radius.lg, overflow: 'hidden' },
  card: { padding: Spacing.three, gap: Spacing.two + 4 },
  cars: { flexDirection: 'row', gap: Spacing.three },
  side: { flex: 1, gap: 2 },
  vs: { position: 'absolute', left: 0, right: 0, top: 26, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: 4, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.15)' },
  cell: { flex: 1 },
  label: { flex: 1.2, textAlign: 'center' },
  right: { textAlign: 'right' },
  verdict: { alignItems: 'center', gap: 2, paddingVertical: Spacing.two, borderRadius: Radius.md, backgroundColor: 'rgba(255,255,255,0.08)' },
  white: { color: '#FFFFFF' },
  dim: { color: 'rgba(255,255,255,0.65)' },
  center: { textAlign: 'center' },
});
