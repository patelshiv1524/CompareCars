import { useColorScheme } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

/** Header look shared by every stack (the root one and the one inside each tab). */
export function useStackOptions() {
  const colors = Colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  return {
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal' as const,
    headerTintColor: colors.accent,
    headerTitleStyle: { fontFamily: FontFamily.bold, color: colors.text },
    headerLargeTitleStyle: { fontFamily: FontFamily.extrabold, color: colors.text },
    contentStyle: { backgroundColor: colors.background },
  };
}
