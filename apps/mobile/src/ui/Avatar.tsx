import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme';

const SIZE = 40;

/** First character of the name (code point aware, so an emoji stays whole). */
export function initialOf(name: string): string {
  const first = [...name.trim()][0];
  return first ? first.toUpperCase() : '?';
}

export function Avatar({ name }: { name: string }) {
  return (
    <View style={styles.circle} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={styles.text}>{initialOf(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors['surface-high'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { ...type.body, fontWeight: '600', color: colors.text },
});
