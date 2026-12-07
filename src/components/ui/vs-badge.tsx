import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontFamily, Gradients } from '@/constants/theme';

/** The round "VS" disc that sits between two cars. */
export function VsBadge({ size = 44 }: { size?: number }) {
  return (
    <LinearGradient
      colors={Gradients.vs}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}>
      <ThemedText style={[styles.text, { fontSize: size * 0.34 }]}>VS</ThemedText>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFFFF' },
  text: { color: '#FFFFFF', fontFamily: FontFamily.extrabold, letterSpacing: -0.5 },
});
