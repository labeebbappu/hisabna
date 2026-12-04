import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { haptic } from '../haptics';
import { DURATION, useReducedMotion } from '../motion';
import { colors } from '../theme';
import { Icon } from './Icon';

const SIZE = 56;

/**
 * A check in a circle. With `celebrate`, it springs in, a ring ripples out once, and a success haptic plays —
 * the "settled up" moment. Decorative: the words next to it say it.
 */
export function SettledMark({ celebrate }: { celebrate: boolean }) {
  const reduced = useReducedMotion();
  const play = celebrate && !reduced;
  const scale = useRef(new Animated.Value(play ? 0 : 1)).current;
  const ring = useRef(new Animated.Value(play ? 0 : 1)).current;

  useEffect(() => {
    if (!celebrate) return;
    haptic.success();
    if (reduced) return;
    // The mark usually mounts before `celebrate` turns true, so start from nothing for the spring to show.
    scale.setValue(0);
    ring.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 14 }),
      Animated.timing(ring, {
        toValue: 1,
        duration: DURATION.slow * 2,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [celebrate, reduced, scale, ring]);

  const ringScale = ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] });
  const ringOpacity = ring.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.6, 0] });

  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {play ? <Animated.View style={[styles.ring, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} /> : null}
      <Animated.View testID="settled-check" style={[styles.circle, { transform: [{ scale }] }]}>
        <Icon name="check" size={30} color={colors['on-accent']} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 3, borderColor: colors.owed },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.owed,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
