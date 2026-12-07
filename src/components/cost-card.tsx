import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import type { Car } from '@/features/cars/types';
import { costToOwn, KM_OPTIONS, YEARS } from '@/features/ownership/cost';
import { usePrefs, type EnergyPrices } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** "Cost to own" on the car page: fuel or charging per year, maintenance, and a 5-year total. */
export function CostCard({ car }: { car: Car }) {
  const theme = useTheme();
  const { t, cad, num } = useT();
  const prefs = usePrefs();
  const [editPrices, setEditPrices] = useState(false);
  const cost = costToOwn(car, prefs);
  if (!cost.hasData) return null;

  const pt = car.powertrain ?? 'Gas';
  const energyLabel = pt === 'Electric' ? t('cost.charging') : pt === 'Plug-in hybrid' ? t('cost.fuelAndCharging') : t('cost.fuel');

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="chart.bar.fill" size={16} color={theme.accent} />
        </View>
        <ThemedText type="heading">{t('cost.title')}</ThemedText>
      </View>

      <ThemedText type="smallBold">{t('cost.kmPerYear')}</ThemedText>
      <View style={styles.row}>
        {KM_OPTIONS.map((km) => (
          <Chip key={km} label={`${num(km / 1000)}k km`} selected={prefs.kmPerYear === km} onPress={() => prefs.setKmPerYear(km)} />
        ))}
      </View>

      <View style={[styles.result, { backgroundColor: theme.accentSoft }]}>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('cost.runningPerYear')}
        </ThemedText>
        <ThemedText type="title" style={{ color: theme.accent }}>
          {cad(cost.perYear)}
          <ThemedText type="small" themeColor="textSecondary">
            {' '}
            {t('cost.perYearShort')}
          </ThemedText>
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('cost.perMonth', { amount: cad(cost.perYear / 12) })} · {t('cost.centsPerKm', { cents: num(cost.centsPerKm, 1) })}
        </ThemedText>
      </View>

      <View style={styles.breakdown}>
        <Line label={`${energyLabel} ${t('cost.perYearShort')}`} value={cad(cost.energyPerYear)} />
        <Line label={`${t('cost.maintenance')} ${t('cost.perYearShort')}`} value={cad(cost.maintenancePerYear)} />
        {cost.purchase != null && <Line label={t('cost.purchaseWithTax', { prov: prefs.province })} value={cad(cost.purchase)} />}
        {cost.fiveYearTotal != null && <Line label={t('cost.fiveYearTotal', { years: YEARS })} value={cad(cost.fiveYearTotal)} bold />}
      </View>

      {pt === 'Plug-in hybrid' && (
        <ThemedText type="caption" themeColor="textSecondary">
          {t('cost.phevShare', { pct: Math.round(cost.electricShare * 100) })}
        </ThemedText>
      )}

      <Pressable onPress={() => setEditPrices((v) => !v)} accessibilityRole="button" style={styles.toggle}>
        <Icon name={editPrices ? 'chevron.up' : 'chevron.down'} size={12} color={theme.accent} />
        <ThemedText type="linkPrimary">{t('cost.editPrices')}</ThemedText>
      </Pressable>
      {editPrices && <PriceFields />}

      <ThemedText type="caption" themeColor="textSecondary">
        {t('cost.note')}
      </ThemedText>
    </Card>
  );
}

/** Fuel and electricity prices, shared by every car (saved on the phone). */
export function PriceFields() {
  const { t } = useT();
  const { prices, setPrices } = usePrefs();
  const fields: { key: keyof EnergyPrices; label: string; unit: string }[] = [
    { key: 'regular', label: t('prices.regular'), unit: '$/L' },
    { key: 'premium', label: t('prices.premium'), unit: '$/L' },
    { key: 'diesel', label: t('prices.diesel'), unit: '$/L' },
    { key: 'electricity', label: t('prices.electricity'), unit: '$/kWh' },
  ];
  return (
    <View style={styles.fields}>
      {fields.map((f) => (
        <PriceField key={f.key} label={f.label} unit={f.unit} value={prices[f.key]} onChange={(v) => setPrices({ [f.key]: v })} />
      ))}
    </View>
  );
}

function PriceField({ label, unit, value, onChange }: { label: string; unit: string; value: number; onChange: (v: number) => void }) {
  const theme = useTheme();
  const [text, setText] = useState(String(value));
  return (
    <View style={styles.field}>
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
      <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
        <TextInput
          value={text}
          onChangeText={(s) => {
            setText(s);
            const n = Number(s.replace(',', '.').replace(/[^0-9.]/g, ''));
            if (Number.isFinite(n) && n > 0) onChange(n);
          }}
          keyboardType="decimal-pad"
          style={[styles.input, { color: theme.text }]}
          accessibilityLabel={label}
        />
        <ThemedText type="caption" themeColor="textSecondary">
          {unit}
        </ThemedText>
      </View>
    </View>
  );
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.line}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
        {label}
      </ThemedText>
      <ThemedText type={bold ? 'smallBold' : 'small'}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  result: { borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.one },
  breakdown: { gap: Spacing.two },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one + 2 },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  field: { flexGrow: 1, flexBasis: 130, gap: Spacing.one },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.two },
  input: { flex: 1, paddingVertical: 10, fontSize: 16, fontFamily: FontFamily.semibold },
  flex: { flex: 1 },
});
