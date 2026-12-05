import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useReducedMotion } from '../motion';
import { colors, space } from '../theme';

/**
 * A blinking bar after an amount typed on the app's number pad, so it reads as a field you type into.
 * Hidden from screen readers (the amount's own label says it all); solid under Reduce motion.
 */
export function AmountCursor({ height }: { height: number }) {
  const reducedMotion = useReducedMotion();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    opacity.setValue(1);
    if (reducedMotion) return;
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0, duration: 500, delay: 300, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]),
    );
    blink.start();
    return () => blink.stop();
  }, [opacity, reducedMotion]);

  return (
    <Animated.View
      testID="amount-cursor"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.cursor, { height: height * 0.75, opacity }]}
    />
  );
}

const styles = StyleSheet.create({
  // The amount rows space their items 12 apart; pull the caret back so it sits against the digits.
  cursor: { width: 2, marginLeft: -space['space-2'], borderRadius: 1, backgroundColor: colors.accent },
});
