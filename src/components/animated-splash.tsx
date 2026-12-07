import * as SplashScreen from 'expo-splash-screen';
import LottieView from 'lottie-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { Wordmark } from '@/components/wordmark';
import { useT } from '@/i18n';

/**
 * Plays the Lottie intro (assets/animations/splash-car.json) on top of the app, then fades away.
 * The first frame matches the native splash image, so the hand-off is seamless.
 * To use a different animation from LottieFiles, download its "Lottie JSON" and change the require().
 */
const SIZE = 300; // keep in sync with "imageWidth" for expo-splash-screen in app.json

export function AnimatedSplash() {
  const [done, setDone] = useState(false);
  const { t } = useT();
  if (done) return null;

  return (
    <Animated.View exiting={FadeOut.duration(350)} style={styles.overlay} pointerEvents="none">
      <View onLayout={() => SplashScreen.hideAsync()} style={styles.center}>
        {/* Same size and position as the native splash image, so the first frame lines up. */}
        <LottieView
          source={require('@/assets/animations/splash-car.json')}
          autoPlay
          loop={false}
          speed={1}
          resizeMode="contain"
          style={styles.lottie}
          onAnimationFinish={() => setDone(true)}
        />
      </View>
      <View style={styles.below}>
        <Animated.View entering={FadeInDown.delay(1300).duration(500)}>
          <Wordmark size={34} />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(1500).duration(500)} style={styles.tagline}>
          {t('app.tagline')}
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: '#0B1530', zIndex: 1000 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lottie: { width: SIZE, height: SIZE },
  below: { position: 'absolute', top: '50%', left: 0, right: 0, marginTop: SIZE * 0.22, alignItems: 'center' },
  tagline: { color: 'rgba(255,255,255,0.65)', fontSize: 15, marginTop: 6, fontFamily: 'PlusJakartaSans_500Medium' },
});
