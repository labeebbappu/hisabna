import { StyleSheet, Text } from 'react-native';
import { colors, space, type } from '../theme';

/** The small uppercase label above a section or a form group. */
export function SectionLabel({ text, header = true }: { text: string; header?: boolean }) {
  return (
    <Text accessibilityRole={header ? 'header' : undefined} style={styles.label}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    ...type.label,
    color: colors['text-muted'],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: space['space-2'],
  },
});
