import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '@/constants/colors';
import { useVideoPlayer, VideoView } from 'expo-video';
import { onboardingMotionFallback, onboardingMotionVideo } from './onboardingMotionSource';

const poster = require('../assets/onboarding/onboarding-poster.jpg') as number;

const FRAME_WIDTH = 180;
const FRAME_HEIGHT = Math.round(FRAME_WIDTH * (540 / 620));
const EDGE_FADE = 32;

type Props = {
  active: boolean;
};

function readReducedMotion(): boolean | null {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return null;
}

export default function OnboardingMotion({ active }: Props) {
  const frameWidth = FRAME_WIDTH;
  const frameHeight = FRAME_HEIGHT;
  const [reduced, setReduced] = useState<boolean | null>(readReducedMotion);
  const [ready, setReady] = useState(false);
  const fellBack = useRef(false);
  const playback = useRef({ reduced, active });
  playback.current = { reduced, active };

  const player = useVideoPlayer(onboardingMotionVideo, (created) => {
    created.loop = true;
    created.muted = true;
    created.volume = 0;
    created.audioMixingMode = 'mixWithOthers';
  });

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) setReduced(value);
      })
      .catch(() => {
        if (mounted) setReduced(false);
      });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      setReduced(value);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const subscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'error' && onboardingMotionFallback != null && !fellBack.current) {
        fellBack.current = true;
        setReady(false);
        player.replace(onboardingMotionFallback);
        return;
      }
      if (status === 'readyToPlay') {
        setReady(true);
        const now = playback.current;
        if (now.reduced === false && now.active) {
          player.play();
        }
      }
    });
    return () => {
      subscription.remove();
    };
  }, [player]);

  useEffect(() => {
    player.muted = true;
    player.loop = true;
    if (reduced === false && active) {
      player.play();
    } else {
      player.pause();
    }
  }, [player, reduced, active]);

  const showPoster = reduced !== false || !ready;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { width: frameWidth, height: frameHeight }]}
    >
      {reduced === false && (
        <VideoView
          player={player}
          style={{ position: 'absolute', left: 0, top: 0, width: frameWidth, height: frameHeight }}
          nativeControls={false}
          contentFit="cover"
          playsInline
          allowsFullscreen={false}
          allowsPictureInPicture={false}
          surfaceType="textureView"
        />
      )}
      {showPoster ? (
        <Image
          source={poster}
          style={{ position: 'absolute', left: 0, top: 0, width: frameWidth, height: frameHeight }}
          resizeMode="cover"
          accessible={false}
          importantForAccessibility="no"
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={[colors.background, 'rgba(0,0,0,0)']}
        style={styles.fadeTop}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', colors.background]}
        style={styles.fadeBottom}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[colors.background, 'rgba(0,0,0,0)']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.fadeLeft}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', colors.background]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.fadeRight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: EDGE_FADE,
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: EDGE_FADE,
  },
  fadeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: EDGE_FADE,
  },
  fadeRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: EDGE_FADE,
  },
});
