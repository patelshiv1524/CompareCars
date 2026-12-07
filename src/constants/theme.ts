/**
 * CompareCars design tokens: colours, fonts, spacing and radii.
 * Change the look of the whole app from this one file.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0B1220',
    textSecondary: '#5B6478',
    textOnAccent: '#FFFFFF',
    background: '#F4F6FB',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E8EEFF',
    border: '#E3E8F2',
    accent: '#3D6BFF',
    accentSoft: '#E8EEFF',
    success: '#15803D',
    successSoft: '#E3F6EA',
    warning: '#B45309',
    muted: '#EEF1F7',
  },
  dark: {
    text: '#F3F5FA',
    textSecondary: '#9AA3B8',
    textOnAccent: '#FFFFFF',
    background: '#070B16',
    backgroundElement: '#111827',
    backgroundSelected: '#1C2A55',
    border: '#1F2937',
    accent: '#7B95FF',
    accentSoft: '#1C2A55',
    success: '#4ADE80',
    successSoft: '#0F2A1C',
    warning: '#FBBF24',
    muted: '#172033',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Gradients used for the hero header and primary buttons. */
export const Gradients = {
  hero: ['#0B1530', '#1E2A78', '#3D2BBF'] as const,
  primary: ['#3D6BFF', '#7C4DFF'] as const,
  vs: ['#FF6B3D', '#FF3D7F'] as const,
  splash: ['#0B1530', '#1E2A78'] as const,
};

/** Plus Jakarta Sans, loaded in src/app/_layout.tsx. */
export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  /** Brand font, used only for the CompareCars wordmark. */
  brand: 'Sora_800ExtraBold',
} as const;

export const Fonts = Platform.select({
  ios: { sans: FontFamily.regular, serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: FontFamily.regular, serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: { sans: 'var(--font-display)', serif: 'var(--font-serif)', rounded: 'var(--font-rounded)', mono: 'var(--font-mono)' },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const Shadow = Platform.select({
  ios: { shadowColor: '#0B1220', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  default: { elevation: 3 },
});

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
