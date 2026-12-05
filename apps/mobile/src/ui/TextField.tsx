import { useState } from 'react';
import { type ReturnKeyTypeOptions, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, space, TAP_MIN, type } from '../theme';

export function TextField({
  label,
  value,
  onChangeText,
  error,
  maxLength,
  onSubmitEditing,
  returnKeyType,
  onFocus,
  onBlur,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | null;
  maxLength?: number;
  onSubmitEditing?: () => void;
  returnKeyType?: ReturnKeyTypeOptions;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? undefined}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        // Return runs onSubmitEditing; keep the keyboard up when it does (adding several names in a row).
        submitBehavior={onSubmitEditing ? 'submit' : 'blurAndSubmit'}
        placeholderTextColor={colors['text-muted']}
        selectionColor={colors.accent}
        style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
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
    minHeight: TAP_MIN + space['space-3'],
    paddingHorizontal: space['space-4'],
    borderRadius: radius['radius-md'],
    borderWidth: 1,
    borderColor: colors['line-strong'],
    backgroundColor: colors.surface,
    color: colors.text,
  },
  inputFocused: { borderColor: colors.accent },
  inputError: { borderColor: colors.owe, borderWidth: 2 },
  error: { ...type['body-sm'], color: colors.owe },
});
