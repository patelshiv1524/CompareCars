import { Text, type TextStyle } from 'react-native';

import { FontFamily } from '@/constants/theme';

/** The app name in the brand font: "Compare" in white (or text colour) and "Car" in the accent orange. */
export function Wordmark({ size = 22, color = '#FFFFFF', style }: { size?: number; color?: string; style?: TextStyle }) {
  return (
    <Text
      accessibilityRole="header"
      style={[{ fontFamily: FontFamily.brand, fontSize: size, lineHeight: size * 1.2, letterSpacing: -0.04 * size, color }, style]}>
      Compare<Text style={{ color: '#FF6B3D' }}>Cars</Text>
    </Text>
  );
}
