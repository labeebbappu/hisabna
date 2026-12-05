import { StyleSheet, Text, View } from 'react-native';
import { haptic } from '../haptics';
import { PressScale } from '../motion';
import { colors, radius, space, TAP_MIN, type } from '../theme';
import { Icon, type IconName } from './Icon';

/** A filled pill: accent when selected, raised surface otherwise. Selection is also exposed to screen readers. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
  disabled = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  disabled?: boolean;
}) {
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      scaleTo={0.94}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      style={(pressed) => [styles.chip, selected && styles.selected, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={styles.content}>
        {selected ? (
          // A check as well as the colour, so the selection never relies on colour alone.
          <Icon name="check" size={16} color={colors['on-accent']} testID="chip-check" />
        ) : icon ? (
          <Icon name={icon} size={16} color={colors.text} />
        ) : null}
        <Text style={[styles.text, selected && styles.selectedText]}>{label}</Text>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: TAP_MIN,
    minWidth: TAP_MIN,
    paddingHorizontal: space['space-4'],
    borderRadius: radius['radius-pill'],
    backgroundColor: colors['surface-high'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'] },
  selected: { backgroundColor: colors.accent },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.4 },
  text: { ...type['body-sm'], fontWeight: '700', color: colors.text },
  selectedText: { color: colors['on-accent'] },
});
