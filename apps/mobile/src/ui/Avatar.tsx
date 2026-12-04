import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme';

const SIZES = { sm: 32, md: 40, lg: 72 } as const;
export type AvatarSize = keyof typeof SIZES;

/** First character of the name (code point aware, so an emoji stays whole). */
export function initialOf(name: string): string {
  const first = [...name.trim()][0];
  return first ? first.toUpperCase() : '?';
}

/**
 * A round initial. Always pass the person's real name (not "You"), so the letter is the same on every screen;
 * `me` marks the user's own avatar in accent.
 */
export function Avatar({
  name,
  me = false,
  size = 'md',
  ring = false,
}: {
  name: string;
  me?: boolean;
  size?: AvatarSize;
  /** A border in the background colour, for overlapping stacks. */
  ring?: boolean;
}) {
  const d = SIZES[size];
  return (
    <View
      style={[
        styles.circle,
        { width: d, height: d, borderRadius: d / 2 },
        me && styles.me,
        ring && styles.ring,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[size === 'lg' ? styles.textLg : size === 'sm' ? styles.textSm : styles.text, me && styles.meText]}>
        {initialOf(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { backgroundColor: colors['surface-high'], alignItems: 'center', justifyContent: 'center' },
  me: { backgroundColor: colors.accent },
  ring: { borderWidth: 2, borderColor: colors.surface },
  text: { ...type.body, fontWeight: '700', color: colors.text },
  textSm: { ...type['body-sm'], fontWeight: '700', color: colors.text },
  textLg: { ...type['display-l'], color: colors.text },
  meText: { color: colors['on-accent'] },
});
