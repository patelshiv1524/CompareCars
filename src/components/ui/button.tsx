import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Gradients, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: IconName;
  disabled?: boolean;
  style?: ViewStyle;
};

/** Primary = gradient pill, secondary = soft accent, ghost = text only. */
export function Button({ title, onPress, variant = 'primary', icon, disabled, style }: Props) {
  const theme = useTheme();
  const textColor = variant === 'primary' ? theme.textOnAccent : theme.accent;

  const content = (
    <View style={styles.row}>
      {icon && <Icon name={icon} size={17} color={textColor} />}
      <ThemedText type="defaultSemiBold" style={{ color: textColor }}>
        {title}
      </ThemedText>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      {variant === 'primary' ? (
        <LinearGradient colors={Gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.fill, variant === 'secondary' && { backgroundColor: theme.accentSoft }]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: Radius.pill, overflow: 'hidden' },
  fill: { paddingVertical: 16, paddingHorizontal: Spacing.four, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
