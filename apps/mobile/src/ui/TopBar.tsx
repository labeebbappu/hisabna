import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { haptic } from '../haptics';
import { PressScale } from '../motion';
import { colors, space, TAP_MIN, type } from '../theme';
import { Icon, type IconName } from './Icon';

/** A round icon button for the top bar (Back, Close, Create). */
export function TopBarButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      scaleTo={0.9}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={(pressed) => [styles.icon, pressed && styles.pressed]}
    >
      <Icon name={icon} size={22} />
    </PressScale>
  );
}

export function TopBar({
  title,
  onBack,
  onClose,
  right,
  above,
}: {
  title: string;
  onBack?: () => void;
  onClose?: () => void;
  right?: ReactNode;
  /** A small line above a left-aligned title (Home's greeting). With it the title sits on the left. */
  above?: string;
}) {
  if (above !== undefined) {
    return (
      <View style={[styles.bar, styles.large]}>
        <View style={styles.grow}>
          <Text style={styles.above}>{above}</Text>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.largeTitle}>
            {title}
          </Text>
        </View>
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    );
  }
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {onBack ? <TopBarButton icon="chevron-left" label="Back" onPress={onBack} /> : null}
        {onClose ? <TopBarButton icon="x" label="Close" onPress={onClose} /> : null}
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
    minHeight: TAP_MIN + space['space-4'],
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space['space-4'],
    gap: space['space-2'],
  },
  large: { paddingTop: space['space-2'] },
  grow: { flex: 1 },
  side: { minWidth: TAP_MIN, flexDirection: 'row', alignItems: 'center', gap: space['space-2'] },
  right: { justifyContent: 'flex-end' },
  title: { ...type.title, fontWeight: '700', color: colors.text, flex: 1, textAlign: 'center' },
  above: { ...type['body-sm'], color: colors['text-muted'] },
  largeTitle: { ...type['display-l'], fontSize: 28, lineHeight: 34, color: colors.text },
  icon: {
    width: TAP_MIN,
    height: TAP_MIN,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: TAP_MIN / 2,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors['surface-high'] },
});
