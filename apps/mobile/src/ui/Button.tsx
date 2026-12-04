import { StyleSheet, Text, View } from 'react-native';
import { haptic, type HapticKind } from '../haptics';
import { PressScale } from '../motion';
import { colors, radius, space, TAP_MIN, type } from '../theme';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  feedback = 'tap',
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
  /** The haptic played on press: `success` for actions that save or settle. */
  feedback?: HapticKind;
}) {
  const onAccent = variant === 'primary';
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={
        disabled
          ? undefined
          : () => {
              haptic[feedback]();
              onPress();
            }
      }
      style={(pressed) => [
        styles.base,
        styles[variant],
        pressed && !disabled && styles.pressed,
        disabled && (onAccent ? styles.disabledPrimary : styles.disabled),
      ]}
    >
      <View style={styles.content}>
        {icon ? <Icon name={icon} size={20} color={onAccent && !disabled ? colors['on-accent'] : colors.text} /> : null}
        <Text style={[styles.label, onAccent ? styles.onAccent : styles.onSurface, disabled && onAccent && styles.mutedLabel]}>
          {label}
        </Text>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAP_MIN + space['space-3'],
    minWidth: TAP_MIN,
    paddingHorizontal: space['space-6'],
    borderRadius: radius['radius-pill'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: space['space-2'] },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors['surface-high'] },
  ghost: { backgroundColor: 'transparent' },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors['line-strong'] },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.4 },
  // A disabled primary turns neutral instead of a dimmed yellow, which reads as muddy on the dark background.
  disabledPrimary: { backgroundColor: colors['surface-high'] },
  mutedLabel: { color: colors['text-muted'] },
  label: { ...type.body, fontWeight: '700' },
  onAccent: { color: colors['on-accent'] },
  onSurface: { color: colors.text },
});
