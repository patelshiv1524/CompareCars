import { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** A grey placeholder block that gently pulses while content loads. */
export function Skeleton({ width = '100%', height = 14, radius = Radius.sm, style }: { width?: DimensionValue; height?: number; radius?: number; style?: ViewStyle }) {
  const theme = useTheme();
  const opacity = useSharedValue(0.5);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 750 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: theme.muted }, animated, style]} accessibilityLabel="Loading" />;
}

/** A few lines of text-shaped placeholders. */
export function SkeletonLines({ lines = 3 }: { lines?: number }) {
  return (
    <View style={styles.lines}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '60%' : '100%'} />
      ))}
    </View>
  );
}

/** Placeholder shaped like a car page or comparison while data loads. */
export function SkeletonPage() {
  return (
    <View style={styles.page}>
      <Skeleton height={200} radius={Radius.lg} />
      <Skeleton width="40%" height={12} />
      <Skeleton width="70%" height={28} />
      <View style={styles.row}>
        <Skeleton width={90} height={32} radius={Radius.pill} />
        <Skeleton width={90} height={32} radius={Radius.pill} />
        <Skeleton width={90} height={32} radius={Radius.pill} />
      </View>
      <Skeleton height={160} radius={Radius.lg} />
      <Skeleton height={160} radius={Radius.lg} />
    </View>
  );
}

const styles = StyleSheet.create({
  lines: { gap: Spacing.two },
  page: { padding: Spacing.three, gap: Spacing.three },
  row: { flexDirection: 'row', gap: Spacing.two },
});
