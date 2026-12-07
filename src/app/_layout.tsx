import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Sora_800ExtraBold } from '@expo-google-fonts/sora';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as Sentry from '@sentry/react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplash } from '@/components/animated-splash';
import { Colors } from '@/constants/theme';
import { SelectionProvider } from '@/features/compare/selection-context';
import { PrefsProvider } from '@/features/prefs/prefs-context';
import { useT } from '@/i18n';
import { useStackOptions } from '@/hooks/use-stack-options';

SplashScreen.preventAutoHideAsync();

// Free crash reports (sentry.io free plan). Off until you put your DSN in .env.local.
const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;
if (SENTRY_DSN) {
  Sentry.init({ dsn: SENTRY_DSN, sendDefaultPii: false, tracesSampleRate: 0.2, enabled: !__DEV__ });
}

function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    Sora_800ExtraBold,
  });

  // Keep the splash screen up until the fonts are ready, so text never flashes in the wrong font.
  if (!fontsLoaded) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, background: colors.background, card: colors.background, primary: colors.accent, text: colors.text, border: colors.border },
  };

  return (
    <PrefsProvider>
      <ThemeProvider value={navTheme}>
        <SelectionProvider>
          <AppStack />
        </SelectionProvider>
        <AnimatedSplash />
      </ThemeProvider>
    </PrefsProvider>
  );
}

/** The screens. Inside the providers so titles follow the chosen language. */
function AppStack() {
  const { t } = useT();
  const screenOptions = useStackOptions();
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('nav.home') }} />
      <Stack.Screen name="select" options={{ title: t('nav.choose'), presentation: 'modal' }} />
      <Stack.Screen name="compare" options={{ title: t('nav.comparison') }} />
      <Stack.Screen name="car/[id]" options={{ title: '' }} />
      <Stack.Screen name="quiz" options={{ title: t('quiz.title') }} />
      <Stack.Screen name="brands" options={{ title: t('brands.title'), headerLargeTitle: true }} />
      <Stack.Screen name="vin" options={{ title: t('vin.title') }} />
    </Stack>
  );
}

export default SENTRY_DSN ? Sentry.wrap(RootLayout) : RootLayout;
