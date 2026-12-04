import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../theme';

export function Banner({ tone, text }: { tone: 'info' | 'error'; text: string }) {
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      accessibilityLiveRegion={tone === 'error' ? 'assertive' : 'polite'}
      style={[styles.banner, tone === 'error' ? styles.error : styles.info]}
    >
      <Text style={styles.text}>{tone === 'error' ? `⚠ ${text}` : `ⓘ ${text}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    padding: space['space-4'],
    borderRadius: radius['radius-sm'],
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  info: { borderColor: colors.line },
  error: { borderColor: colors.owe },
  text: { ...type['body-sm'], color: colors.text },
});
