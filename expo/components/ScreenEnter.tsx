import React, { useEffect, useRef } from 'react';
import { Animated, Easing, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { getMotion, getReducedMotion, type MotionProfile } from '@/lib/theme/runtime';

function Reveal({
  delay,
  motion,
  children,
}: {
  delay: number;
  motion: MotionProfile;
  children: React.ReactNode;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const travel = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = motion.spring
      ? Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: motion.enterMs,
            delay,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(travel, {
            toValue: 0,
            delay,
            tension: motion.tension,
            friction: motion.friction,
            useNativeDriver: true,
          }),
        ])
      : Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: motion.enterMs,
            delay,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(travel, {
            toValue: 0,
            duration: motion.enterMs,
            delay,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]);
    animation.start();
    return () => animation.stop();
  }, [delay, motion, opacity, travel]);

  return (
    <Animated.View
      style={{
        opacity,
        transform: [
          { translateX: Animated.multiply(travel, motion.enterX) },
          { translateY: Animated.multiply(travel, motion.enterY) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

function revealChildren(children: React.ReactNode, motion: MotionProfile) {
  let count = 0;
  return React.Children.map(children, (child) => {
    if (!React.isValidElement(child) || count >= 8) return child;
    const delay = count * motion.staggerMs;
    count += 1;
    return (
      <Reveal key={child.key ?? delay} delay={delay} motion={motion}>
        {child}
      </Reveal>
    );
  });
}

function decorate(node: React.ReactNode, state: { done: boolean }, motion: MotionProfile): React.ReactNode {
  if (!React.isValidElement(node) || state.done) return node;
  const type = node.type as { displayName?: string; name?: string };
  const name = typeof node.type === 'string' ? node.type : type?.displayName || type?.name;
  const isScroll = node.type === ScrollView || name === 'ScrollView' || name === 'AnimatedScrollView';
  const childProps = node.props as { children?: React.ReactNode };
  if (isScroll && childProps.children) {
    state.done = true;
    return React.cloneElement(node, {}, revealChildren(childProps.children, motion));
  }
  if (childProps && childProps.children) {
    const next = React.Children.map(childProps.children, (child) => decorate(child, state, motion));
    return React.cloneElement(node, {}, next);
  }
  return node;
}

export function ScreenEnter({ children }: { children: React.ReactNode }) {
  const motion = getMotion();
  const reduced = getReducedMotion();
  const opacity = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const travel = useRef(new Animated.Value(reduced ? 0 : 1)).current;

  useEffect(() => {
    if (reduced) {
      opacity.setValue(1);
      travel.setValue(0);
      return;
    }
    const animation = motion.spring
      ? Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: Math.min(motion.enterMs, 320), useNativeDriver: true }),
          Animated.spring(travel, { toValue: 0, tension: motion.tension, friction: motion.friction, useNativeDriver: true }),
        ])
      : Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: motion.enterMs,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(travel, {
            toValue: 0,
            duration: motion.enterMs,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]);
    animation.start();
    return () => animation.stop();
  }, [motion, opacity, reduced, travel]);

  const content = reduced
    ? children
    : React.Children.map(children, (child) => decorate(child, { done: false }, motion));

  return (
    <Animated.View style={{ flex: 1, opacity, transform: [{ translateY: Animated.multiply(travel, reduced ? 0 : 8) }] }}>
      {content}
    </Animated.View>
  );
}

export function withScreenEnter<P extends object>(Component: React.ComponentType<P>) {
  function ThemeScreen(props: P) {
    return (
      <ScreenEnter>
        <Component {...props} />
      </ScreenEnter>
    );
  }
  ThemeScreen.displayName = `ThemeScreen(${Component.displayName || Component.name || 'Screen'})`;
  return ThemeScreen;
}

export function MotionCard({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const motion = getMotion();
  const reduced = getReducedMotion();
  const opacity = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const shift = useRef(new Animated.Value(reduced ? 0 : 1)).current;

  useEffect(() => {
    if (reduced) return;
    const delay = Math.min(index, 6) * motion.staggerMs;
    const animation = motion.spring
      ? Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: motion.enterMs, delay, useNativeDriver: true }),
          Animated.spring(shift, { toValue: 0, delay, tension: motion.tension, friction: motion.friction, useNativeDriver: true }),
        ])
      : Animated.timing(shift, {
          toValue: 0,
          duration: motion.enterMs,
          delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });
    if (!motion.spring) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.enterMs,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
    animation.start();
    return () => animation.stop();
  }, [index, motion, opacity, reduced, shift]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [
            { translateX: Animated.multiply(shift, motion.enterX || 12) },
            { scale: shift.interpolate({ inputRange: [0, 1], outputRange: [1, motion.pressScale] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function SheetEnter({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const motion = getMotion();
  const reduced = getReducedMotion();
  const shift = useRef(new Animated.Value(reduced ? 0 : 1)).current;

  useEffect(() => {
    if (reduced) return;
    const animation = motion.spring
      ? Animated.spring(shift, { toValue: 0, tension: motion.tension, friction: motion.friction, useNativeDriver: true })
      : Animated.timing(shift, {
          toValue: 0,
          duration: motion.enterMs,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });
    animation.start();
    return () => animation.stop();
  }, [motion, reduced, shift]);

  return (
    <Animated.View style={[style, { transform: [{ translateY: Animated.multiply(shift, reduced ? 0 : 72) }] }]}>
      {children}
    </Animated.View>
  );
}
