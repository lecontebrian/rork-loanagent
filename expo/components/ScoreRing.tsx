import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { getMotion, getPalette, getReducedMotion } from '@/lib/theme/runtime';

export default function ScoreRing({
  score,
  size = 120,
  max = 850,
  min = 300,
}: {
  score: number | null;
  size?: number;
  max?: number;
  min?: number;
}) {
  const motion = getMotion();
  const reduced = getReducedMotion();
  const palette = getPalette();
  const target = score == null ? 0 : Math.max(0, Math.min(1, (score - min) / (max - min)));
  const progress = useRef(new Animated.Value(reduced ? target : 0)).current;
  const [value, setValue] = useState(reduced ? target : 0);

  useEffect(() => {
    if (reduced) {
      progress.setValue(target);
      setValue(target);
      return;
    }
    const animation = motion.spring
      ? Animated.spring(progress, {
          toValue: target,
          tension: motion.tension,
          friction: motion.friction,
          useNativeDriver: false,
        })
      : Animated.timing(progress, {
          toValue: target,
          duration: motion.ringMs,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        });
    const id = progress.addListener(({ value: next }) => setValue(next));
    animation.start();
    return () => {
      animation.stop();
      progress.removeListener(id);
    };
  }, [motion, progress, reduced, target]);

  const stroke = Math.max(8, Math.round(size * 0.08));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * (1 - value);
  const glow = motion.glow > 0;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={score == null ? 'No score yet' : `Illustrative score ${score}`}
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: glow ? palette.primaryLight : 'transparent',
        shadowOpacity: glow ? motion.glow : 0,
        shadowRadius: glow ? 16 : 0,
        shadowOffset: { width: 0, height: 0 },
      }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.border}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.primary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dash}
          strokeLinecap="round"
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Text style={{ color: palette.text, fontSize: Math.round(size * 0.28), fontWeight: '800' }}>
          {score ?? '—'}
        </Text>
      </View>
    </View>
  );
}
