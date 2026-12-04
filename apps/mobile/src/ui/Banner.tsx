import { StyleSheet, Text, View } from 'react-native';
import { FadeIn } from '../motion';
import { colors, radius, space, type } from '../theme';
import { Icon } from './Icon';

export function Banner({ tone, text }: { tone: 'info' | 'error'; text: string }) {
  const error = tone === 'error';
  return (
    <FadeIn>
      <View
        accessibilityRole={error ? 'alert' : 'summary'}
        accessibilityLiveRegion={error ? 'assertive' : 'polite'}
        style={[styles.banner, error && styles.error]}
      >
        <Icon name={error ? 'alert-triangle' : 'info'} size={18} color={error ? colors.owe : colors['text-muted']} />
        <Text style={styles.text}>{text}</Text>
      </View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space['space-3'],
    padding: space['space-4'],
    borderRadius: radius['radius-md'],
    backgroundColor: colors.surface,
  },
  error: { borderWidth: 1, borderColor: colors.owe },
  text: { ...type['body-sm'], color: colors.text, flex: 1 },
});
