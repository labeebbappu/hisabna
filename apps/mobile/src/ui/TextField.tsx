import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, space, TAP_MIN, type } from '../theme';

export function TextField({
  label,
  value,
  onChangeText,
  error,
  maxLength,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | null;
  maxLength?: number;
}) {
  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? undefined}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        placeholderTextColor={colors['text-muted']}
        selectionColor={colors.accent}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space['space-2'] },
  label: { ...type.label, color: colors['text-muted'] },
  input: {
    ...type.body,
    minHeight: TAP_MIN + space['space-1'],
    paddingHorizontal: space['space-4'],
    borderRadius: radius['radius-sm'],
    borderWidth: 1,
    borderColor: colors['line-strong'],
    backgroundColor: colors.surface,
    color: colors.text,
  },
  inputError: { borderColor: colors.owe, borderWidth: 2 },
  error: { ...type['body-sm'], color: colors.owe },
});
