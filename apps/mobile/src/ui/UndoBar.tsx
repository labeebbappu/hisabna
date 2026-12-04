import { useEffect, useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { FadeIn, PressScale } from '../motion';
import { colors, radius, space, TAP_MIN, type } from '../theme';

/** A short-lived bar: "Deleted 'Groceries'." with Undo. Calls `onTimeout` after `ms`; Undo works once. */
export function UndoBar({
  text,
  onUndo,
  onTimeout,
  ms = 5000,
}: {
  text: string;
  onUndo: () => void;
  onTimeout: () => void;
  ms?: number;
}) {
  const done = useRef(false);
  const timeout = useRef(onTimeout);
  timeout.current = onTimeout;
  useEffect(() => {
    const t = setTimeout(() => {
      if (done.current) return;
      done.current = true;
      timeout.current();
    }, ms);
    return () => clearTimeout(t);
  }, [ms]);

  return (
    <FadeIn style={styles.bar}>
      <Text style={styles.text} numberOfLines={2} accessibilityLiveRegion="polite">
        {text}
      </Text>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel="Undo"
        onPress={() => {
          if (done.current) return;
          done.current = true;
          onUndo();
        }}
        style={(pressed) => [styles.undo, pressed && styles.pressed]}
      >
        <Text style={styles.undoText}>Undo</Text>
      </PressScale>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space['space-3'],
    paddingLeft: space['space-4'],
    paddingRight: space['space-2'],
    paddingVertical: space['space-2'],
    borderRadius: radius['radius-lg'],
    backgroundColor: colors.text,
  },
  text: { ...type.body, flex: 1, color: colors.bg },
  undo: { minHeight: TAP_MIN, paddingHorizontal: space['space-3'], justifyContent: 'center', borderRadius: radius['radius-pill'] },
  pressed: { opacity: 0.7 },
  undoText: { ...type.body, fontWeight: '700', color: colors.accent },
});
