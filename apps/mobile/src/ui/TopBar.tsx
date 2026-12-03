import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space, TAP_MIN, type } from '../theme';

function IconButton({ glyph, label, onPress }: { glyph: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.icon, pressed && styles.pressed]}
    >
      <Text style={styles.glyph}>{glyph}</Text>
    </Pressable>
  );
}

export function TopBar({
  title,
  onBack,
  onClose,
  right,
}: {
  title: string;
  onBack?: () => void;
  onClose?: () => void;
  right?: ReactNode;
}) {
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {onBack ? <IconButton glyph="←" label="Back" onPress={onBack} /> : null}
        {onClose ? <IconButton glyph="✕" label="Close" onPress={onClose} /> : null}
      </View>
      <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: TAP_MIN + space['space-2'],
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space['space-2'],
  },
  side: { minWidth: TAP_MIN, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  title: { ...type.title, color: colors.text, flex: 1, textAlign: 'center' },
  icon: { minWidth: TAP_MIN, minHeight: TAP_MIN, alignItems: 'center', justifyContent: 'center', borderRadius: TAP_MIN / 2 },
  pressed: { backgroundColor: colors['surface-high'] },
  glyph: { ...type.title, color: colors.text },
});
