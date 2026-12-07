import { StyleSheet, Text, type TextProps } from 'react-native';

import { FontFamily, Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'display'
    | 'title'
    | 'subtitle'
    | 'heading'
    | 'default'
    | 'defaultSemiBold'
    | 'small'
    | 'smallBold'
    | 'caption'
    | 'overline'
    | 'link'
    | 'linkPrimary'
    | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const color = type === 'linkPrimary' ? theme.accent : theme[themeColor ?? 'text'];
  return <Text style={[{ color }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: { fontFamily: FontFamily.extrabold, fontSize: 34, lineHeight: 40, letterSpacing: -0.8 },
  title: { fontFamily: FontFamily.extrabold, fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  subtitle: { fontFamily: FontFamily.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  heading: { fontFamily: FontFamily.bold, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  default: { fontFamily: FontFamily.medium, fontSize: 16, lineHeight: 22 },
  defaultSemiBold: { fontFamily: FontFamily.semibold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 19 },
  smallBold: { fontFamily: FontFamily.bold, fontSize: 14, lineHeight: 19 },
  caption: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: FontFamily.bold, fontSize: 11, lineHeight: 14, letterSpacing: 1.2, textTransform: 'uppercase' },
  link: { fontFamily: FontFamily.semibold, fontSize: 14, lineHeight: 20 },
  linkPrimary: { fontFamily: FontFamily.bold, fontSize: 14, lineHeight: 20 },
  code: { fontFamily: Fonts.mono, fontSize: 12 },
});
