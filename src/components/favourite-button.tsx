import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { successFeedback, tapFeedback } from '@/features/haptics';
import { usePrefs } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** Heart toggle that saves a car on the phone. */
export function FavouriteButton({ carId, size = 22 }: { carId: string; size?: number }) {
  const theme = useTheme();
  const { t } = useT();
  const { isFavourite, toggleFavourite } = usePrefs();
  const on = isFavourite(carId);
  return (
    <Pressable
      onPress={() => {
        if (on) tapFeedback();
        else successFeedback();
        toggleFavourite(carId);
      }}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={on ? t('saved.remove') : t('saved.add')}
      style={({ pressed }) => [styles.btn, pressed && { opacity: 0.6 }]}>
      <Icon name={on ? 'heart.fill' : 'heart'} size={size} color={on ? '#FF3D7F' : theme.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({ btn: { padding: 4 } });
