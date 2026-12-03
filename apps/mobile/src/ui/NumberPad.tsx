import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, TAP_MIN, type } from '../theme';

// TODO(controller): replace with `import type { Key } from '@hisabna/app-core'` once Task 2 lands.
export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

const ROWS: readonly (readonly Key[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
];

const LABELS: Partial<Record<Key, string>> = { '.': 'Decimal point', back: 'Delete' };
const GLYPHS: Partial<Record<Key, string>> = { back: '⌫' };

export function NumberPad({ onKey }: { onKey: (key: Key) => void }) {
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={LABELS[key] ?? key}
              onPress={() => onKey(key)}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              <Text style={styles.glyph}>{GLYPHS[key] ?? key}</Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: space['space-2'], padding: space['space-2'] },
  row: { flexDirection: 'row', gap: space['space-2'] },
  key: {
    flex: 1,
    minHeight: TAP_MIN + space['space-2'],
    minWidth: TAP_MIN,
    borderRadius: radius['radius-sm'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors['surface-high'] },
  glyph: { ...type.amount, color: colors.text },
});
