import { Stack } from 'expo-router';

import { useStackOptions } from '@/hooks/use-stack-options';
import { useT } from '@/i18n';

/** Each tab keeps its own header. Car pages open on top of the tabs from the root stack. */
export default function SettingsLayout() {
  const { t } = useT();
  const screenOptions = useStackOptions();
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="index" options={{ title: t('settings.title'), headerLargeTitle: true }} />
    </Stack>
  );
}
