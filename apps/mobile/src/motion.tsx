import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  LayoutAnimation,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/**
 * Motion rules for the app: only transform and opacity move, nothing runs longer than 300 ms,
 * and text always shows its final value at once (so screen readers never hear an in-between number).
 */
export const DURATION = { fast: 120, base: 200, slow: 280 } as const;
/** Delay between items of a list that fades in. Capped so long lists don't keep animating. */
const STAGGER = 40;
const STAGGER_MAX = 8;

// ── Reduce motion ──────────────────────────────────────────────────────────────
// One subscription for the whole app. The value starts false and only re-renders readers if it changes.
let reduced = false;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started) return;
  started = true;
  const set = (value: boolean) => {
    if (value === reduced) return;
    reduced = value;
    for (const l of listeners) l();
  };
  AccessibilityInfo.isReduceMotionEnabled?.()
    .then(set)
    .catch(() => undefined);
  AccessibilityInfo.addEventListener?.('reduceMotionChanged', set);
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True when the system "Reduce motion" setting is on. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => reduced);
}

/** Animate the next layout change (rows added or removed), unless Reduce motion is on. */
export function animateNextLayout(): void {
  if (reduced) return;
  LayoutAnimation.configureNext(LayoutAnimation.create(DURATION.base, 'easeInEaseOut', 'opacity'));
}

// ── PressScale ─────────────────────────────────────────────────────────────────

type PressScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  /** Style of the moving surface (background, padding, radius). May depend on the pressed state. */
  style?: StyleProp<ViewStyle> | ((pressed: boolean) => StyleProp<ViewStyle>);
  /** Style of the outer touch area (flex, alignment in the parent). */
  containerStyle?: StyleProp<ViewStyle>;
  /** Scale while pressed. */
  scaleTo?: number;
  children?: ReactNode;
};

/** A Pressable whose surface shrinks slightly while held and springs back. */
export function PressScale({ style, containerStyle, scaleTo = 0.97, onPressIn, onPressOut, children, ...rest }: PressScaleProps) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);

  const to = (value: number) => {
    if (reducedMotion) return;
    Animated.spring(scale, { toValue: value, useNativeDriver: true, speed: 40, bounciness: value === 1 ? 8 : 0 }).start();
  };

  return (
    <Pressable
      {...rest}
      style={containerStyle}
      onPressIn={(e) => {
        setPressed(true);
        to(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        to(1);
        onPressOut?.(e);
      }}
    >
      <Animated.View style={[typeof style === 'function' ? style(pressed) : style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

// ── FadeIn ─────────────────────────────────────────────────────────────────────

/** Fades and lifts its children in when first shown. `index` staggers items of a list. */
export function FadeIn({ index = 0, style, children }: { index?: number; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION.slow,
      delay: Math.min(index, STAGGER_MAX) * STAGGER,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
    // Runs once on mount: later re-renders must not replay the entrance.
  }, []);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  return <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

// ── Pop ────────────────────────────────────────────────────────────────────────

/** Gives its children a short pop whenever `value` changes (not on first show). */
export function Pop({ value, style, children }: { value: unknown; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const last = useRef(value);

  useEffect(() => {
    // Only a real change pops: not the first show, and not a Reduce motion switch.
    if (Object.is(last.current, value)) return;
    last.current = value;
    if (reducedMotion) return;
    scale.setValue(1);
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.08, duration: DURATION.fast, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 10 }),
    ]).start();
  }, [value, reducedMotion, scale]);

  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}
