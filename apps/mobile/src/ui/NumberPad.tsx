import type { Key } from '@hisabna/app-core';
import { StyleSheet, Text, View } from 'react-native';
import { haptic } from '../haptics';
import { PressScale } from '../motion';
import { colors, radius, space, TAP_MIN, type } from '../theme';
import { Icon } from './Icon';

export type { Key };

const ROWS: readonly (readonly Key[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
];

const LABELS: Partial<Record<Key, string>> = { '.': 'Decimal point', back: 'Delete' };

export function NumberPad({ onKey }: { onKey: (key: Key) => void }) {
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((key) => (
            <PressScale
              key={key}
              accessibilityRole="button"
              accessibilityLabel={LABELS[key] ?? key}
              scaleTo={0.9}
              onPress={() => {
                haptic.select();
                onKey(key);
              }}
              containerStyle={styles.cell}
              style={(pressed) => [styles.key, pressed && styles.pressed]}
            >
              {key === 'back' ? <Icon name="delete" size={26} /> : <Text style={styles.glyph}>{key}</Text>}
            </PressScale>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: space['space-1'], paddingHorizontal: space['space-4'], paddingVertical: space['space-2'] },
  row: { flexDirection: 'row', gap: space['space-2'] },
  cell: { flex: 1 },
  key: {
    minHeight: TAP_MIN + space['space-3'],
    minWidth: TAP_MIN,
    borderRadius: radius['radius-md'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors['surface-high'] },
  glyph: { ...type.amount, color: colors.text },
});
