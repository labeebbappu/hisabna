import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, space, TAP_MIN, type } from '../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [styles.base, styles[variant], pressed && !disabled && styles.pressed, disabled && styles.disabled]}
    >
      <Text style={[styles.label, variant === 'primary' ? styles.onAccent : styles.onSurface]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAP_MIN + space['space-1'],
    minWidth: TAP_MIN,
    paddingHorizontal: space['space-4'],
    borderRadius: radius['radius-pill'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors['surface-high'] },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
  label: { ...type.body, fontWeight: '600' },
  onAccent: { color: colors['on-accent'] },
  onSurface: { color: colors.text },
});
