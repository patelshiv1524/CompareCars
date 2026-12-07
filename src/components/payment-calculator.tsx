import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { estimateFinance, estimateLease, PROVINCES, TERMS_MONTHS } from '@/features/finance/payments';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const toNumber = (text: string) => {
  const n = Number(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

/** Finance and lease estimates from the car's starting MSRP. Everything stays on the phone. */
export function PaymentCalculator({ msrp }: { msrp: number }) {
  const theme = useTheme();
  const { t, cad } = useT();
  const { province, setProvince } = usePrefs();
  const [mode, setMode] = useState<'finance' | 'lease'>('finance');
  const [down, setDown] = useState(String(Math.round(msrp * 0.1 / 500) * 500));
  const [apr, setApr] = useState('6.49');
  const [fees, setFees] = useState('2400');
  const [term, setTerm] = useState<number>(60);

  const input = { msrp, fees: toNumber(fees), downPayment: toNumber(down), aprPercent: toNumber(apr), termMonths: term, province };
  const finance = estimateFinance(input);
  const lease = estimateLease(input);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="dollarsign.circle.fill" size={16} color={theme.accent} />
        </View>
        <ThemedText type="heading">{t('pay.title')}</ThemedText>
      </View>

      <View style={styles.row}>
        <Chip label={t('pay.finance')} selected={mode === 'finance'} onPress={() => setMode('finance')} />
        <Chip label={t('pay.lease')} selected={mode === 'lease'} onPress={() => setMode('lease')} />
      </View>

      <View style={[styles.result, { backgroundColor: theme.accentSoft }]}>
        <ThemedText type="caption" themeColor="textSecondary">
          {mode === 'finance' ? t('pay.monthly') : t('pay.monthlyLease')}
        </ThemedText>
        <ThemedText type="title" style={{ color: theme.accent }}>
          {cad(mode === 'finance' ? finance.monthly : lease.monthly)}
          <ThemedText type="small" themeColor="textSecondary"> {t('pay.perMonth')}</ThemedText>
        </ThemedText>
        {mode === 'finance' ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {t('pay.biweekly', { amount: cad(finance.biweekly), term })}
          </ThemedText>
        ) : (
          <ThemedText type="caption" themeColor="textSecondary">
            {t('pay.residual', { term, pct: Math.round(lease.residualPercent * 100), amount: cad(lease.residual) })}
          </ThemedText>
        )}
      </View>

      <View style={styles.fields}>
        <Field label={t('pay.down')} prefix="$" value={down} onChange={setDown} />
        <Field label={mode === 'finance' ? t('pay.rate') : t('pay.leaseRate')} suffix="%" value={apr} onChange={setApr} />
        <Field label={t('pay.fees')} prefix="$" value={fees} onChange={setFees} />
      </View>

      <ThemedText type="smallBold">{t('pay.term')}</ThemedText>
      <View style={styles.row}>
        {TERMS_MONTHS.map((m) => (
          <Chip key={m} label={t('pay.months', { n: m })} selected={term === m} onPress={() => setTerm(m)} />
        ))}
      </View>

      <ThemedText type="smallBold">{t('pay.province')}</ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {PROVINCES.map((p) => (
          <Chip key={p.code} label={`${p.code} ${+(p.tax * 100).toFixed(3)}%`} selected={province === p.code} onPress={() => setProvince(p.code)} />
        ))}
      </ScrollView>

      {mode === 'finance' && (
        <View style={styles.breakdown}>
          <Line label={t('pay.priceFees')} value={cad(finance.price)} />
          <Line label={t('pay.tax')} value={cad(finance.tax)} />
          <Line label={t('pay.financed')} value={cad(finance.amountFinanced)} />
          <Line label={t('pay.interest')} value={cad(finance.totalInterest)} />
          <Line label={t('pay.total')} value={cad(finance.totalCost)} bold />
        </View>
      )}

      <ThemedText type="caption" themeColor="textSecondary">
        {t('pay.note')}
      </ThemedText>
    </Card>
  );
}

function Field({ label, value, onChange, prefix, suffix }: { label: string; value: string; onChange: (t: string) => void; prefix?: string; suffix?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
      <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
        {prefix && <ThemedText themeColor="textSecondary">{prefix}</ThemedText>}
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          style={[styles.input, { color: theme.text }]}
          accessibilityLabel={label}
        />
        {suffix && <ThemedText themeColor="textSecondary">{suffix}</ThemedText>}
      </View>
    </View>
  );
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.line}>
      <ThemedText type="small" themeColor="textSecondary">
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
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  field: { flexGrow: 1, flexBasis: 100, gap: Spacing.one },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.two },
  input: { flex: 1, paddingVertical: 10, fontSize: 16, fontFamily: FontFamily.semibold },
  breakdown: { gap: Spacing.two },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
});
