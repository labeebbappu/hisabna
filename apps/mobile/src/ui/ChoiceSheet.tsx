import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { haptic } from '../haptics';
import { PressScale } from '../motion';
import { colors, radius, space, TAP_MIN, type } from '../theme';
import { Button } from './Button';

export type Choice = { key: string; label: string; detail?: string };

/** A bottom sheet that asks the user to pick one of a few options, or cancel. */
export function ChoiceSheet({
  visible,
  title,
  options,
  onChoose,
  onCancel,
}: {
  visible: boolean;
  title: string;
  options: Choice[];
  onChoose: (key: string) => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.root}>
        <Pressable accessibilityLabel="Cancel" style={styles.backdrop} onPress={onCancel} />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.handle} />
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {options.map((o) => (
            <PressScale
              key={o.key}
              accessibilityRole="button"
              accessibilityLabel={o.detail ? `${o.label}, ${o.detail}` : o.label}
              onPress={() => {
                haptic.select();
                onChoose(o.key);
              }}
              style={(pressed) => [styles.option, pressed && styles.pressed]}
            >
              <Text style={styles.label}>{o.label}</Text>
              {o.detail ? <Text style={styles.detail}>{o.detail}</Text> : null}
            </PressScale>
          ))}
          <Button label="Cancel" variant="ghost" onPress={onCancel} />
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.bg, opacity: 0.7 },
  sheet: {
    gap: space['space-2'],
    padding: space['space-4'],
    borderTopLeftRadius: radius['radius-lg'],
    borderTopRightRadius: radius['radius-lg'],
    backgroundColor: colors.surface,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors['line-strong'],
    marginBottom: space['space-2'],
  },
  title: { ...type.title, fontWeight: '700', color: colors.text, marginBottom: space['space-2'] },
  option: {
    minHeight: TAP_MIN + space['space-2'],
    paddingHorizontal: space['space-4'],
    justifyContent: 'center',
    borderRadius: radius['radius-md'],
    backgroundColor: colors['surface-high'],
  },
  pressed: { opacity: 0.85 },
  label: { ...type.body, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  detail: { ...type['body-sm'], color: colors['text-muted'] },
});
