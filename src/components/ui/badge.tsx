import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Badge({ label, tone = 'accent' }: { label: string; tone?: 'accent' | 'success' | 'neutral' }) {
  const theme = useTheme();
  const palette = {
    accent: { bg: theme.accentSoft, fg: theme.accent },
    success: { bg: theme.successSoft, fg: theme.success },
    neutral: { bg: theme.muted, fg: theme.textSecondary },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <ThemedText type="caption" style={{ color: palette.fg, fontFamily: 'PlusJakartaSans_700Bold' }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 8, borderRadius: Radius.pill },
});
