import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontFamily, Radius } from '@/constants/theme';
import { carStyle } from '@/features/cars/car-style';
import { carPhoto } from '@/features/cars/photos';
import type { Car } from '@/features/cars/types';

/**
 * The car's picture: a real photo of the model when we have one (see features/cars/photos.ts),
 * drawn over a colourful gradient tile with a car symbol, which also shows while the photo loads
 * or if there's no photo.
 */
export function CarArt({ car, height = 110, style, showMake = true }: { car: Car; height?: number; style?: ViewStyle; showMake?: boolean }) {
  const look = carStyle(car);
  // Bigger tiles ask for a bigger image; small list thumbnails stay light.
  const photo = carPhoto(car, height > 120 ? 960 : 400);
  return (
    <LinearGradient colors={look.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.tile, { height }, style]}>
      <View style={styles.glow} />
      {showMake && (
        <ThemedText style={[styles.make, { fontSize: Math.max(11, height * 0.11) }]} numberOfLines={1}>
          {car.make.toUpperCase()}
        </ThemedText>
      )}
      <Icon name={look.icon} size={height * 0.5} color="rgba(255,255,255,0.95)" weight="regular" />
      {photo && (
        <>
          <Image
            source={{ uri: photo.uri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={250}
            cachePolicy="disk"
            recyclingKey={photo.uri}
            accessibilityLabel={`${car.make} ${car.model}`}
          />
          {showMake && <LinearGradient colors={['rgba(0,0,0,0.45)', 'transparent']} style={styles.shade} pointerEvents="none" />}
        </>
      )}
      {showMake && photo && (
        <ThemedText style={[styles.make, { fontSize: Math.max(11, height * 0.11) }]} numberOfLines={1}>
          {car.make.toUpperCase()}
        </ThemedText>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glow: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    top: '-60%',
    right: '-50%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  shade: { position: 'absolute', top: 0, left: 0, right: 0, height: '45%' },
  make: { position: 'absolute', top: 10, left: 12, color: 'rgba(255,255,255,0.9)', fontFamily: FontFamily.extrabold, letterSpacing: 1.2 },
});
