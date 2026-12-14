import { useRouter } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import BrandEmblem from '@/components/BrandEmblem';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '@/constants/colors';

export default function IndexScreen() {
  const router = useRouter();
  const { isOnboarded, isLoading } = useApp();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    const reviewHold = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('review') === '1';
    if (!isLoading && !reviewHold) {
      setTimeout(() => {
        if (isOnboarded) {
          router.replace('/dashboard' as any);
        } else {
          router.replace('/onboarding/welcome' as any);
        }
      }, 1500);
    }
  }, [isOnboarded, isLoading, router]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, colors.background, colors.background]}
        style={StyleSheet.absoluteFillObject}
      />
      
      <Animated.View 
        style={[
          styles.iconContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.pulseOuter} />
        <View style={styles.pulseMid} />
        <View style={styles.pulseInner} />
        <View style={styles.logoWrapper}>
          <BrandEmblem size={72} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.textContainer, { opacity: fadeAnim }]}>
        <Text style={styles.appName}>Loan Agent</Text>
        <Text style={styles.tagline}>Your Intelligent Guide</Text>
        <Text style={[styles.tagline, { marginTop: 6 }]}>Compare loans. Understand your credit.</Text>
      </Animated.View>

      <Animated.View style={[styles.loader, { opacity: fadeAnim }]}>
        <View style={styles.loaderTrack}>
          <View style={styles.loaderFill} />
        </View>
        <Text style={styles.loaderFine}>Illustrative demo · sample data only</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.black,
  },
  iconContainer: {
    width: 220,
    height: 220,
    marginBottom: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pulseOuter: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1.5,
    borderColor: 'rgba(43,224,122,0.28)',
  },
  pulseMid: {
    position: 'absolute',
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 1.5,
    borderColor: 'rgba(43,224,122,0.4)',
  },
  pulseInner: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 1.5,
    borderColor: 'rgba(43,224,122,0.55)',
  },
  logo: {
    width: 100,
    height: 100,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 80,
  },
  appName: {
    fontSize: 42,
    fontWeight: Platform.select({ ios: '800', default: '800' }) as any,
    color: colors.text,
    letterSpacing: -1.5,
    marginBottom: 8,
    ...(Platform.OS === 'ios' && { fontFamily: 'System' }),
  },
  tagline: {
    fontSize: 17,
    fontWeight: Platform.select({ ios: '500', default: '500' }) as any,
    color: colors.textSecondary,
    letterSpacing: -0.4,
    ...(Platform.OS === 'ios' && { fontFamily: 'System' }),
  },
  loader: {
    position: 'absolute',
    left: 60,
    right: 60,
    bottom: 70,
    alignItems: 'center',
  },
  loaderTrack: {
    width: '100%',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#24272B',
    overflow: 'hidden',
  },
  loaderFill: {
    width: '62%',
    height: '100%',
    backgroundColor: colors.primary,
  },
  loaderFine: {
    marginTop: 12,
    color: colors.textTertiary,
    fontSize: 11,
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
});
