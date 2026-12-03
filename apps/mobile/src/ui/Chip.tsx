import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, space, TAP_MIN, type } from '../theme';

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>{selected ? `✓ ${label}` : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: TAP_MIN,
    minWidth: TAP_MIN,
    paddingHorizontal: space['space-4'],
    borderRadius: radius['radius-pill'],
    borderWidth: 1,
    borderColor: colors['line-strong'],
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent, borderColor: colors['accent-edge'] },
  pressed: { opacity: 0.8 },
  text: { ...type['body-sm'], fontWeight: '600', color: colors.text },
  selectedText: { color: colors['on-accent'] },
});
