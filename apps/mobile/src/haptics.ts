import * as Haptics from 'expo-haptics';

/** Fire and forget. A device (or test) without haptics stays silent instead of throwing. */
function safely(run: () => Promise<void> | undefined): void {
  Promise.resolve()
    .then(run)
    .catch(() => undefined);
}

export const haptic = {
  /** A light tick for ordinary presses. */
  tap: () => safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A selection change: a chip, a radio, a number key. */
  select: () => safely(() => Haptics.selectionAsync()),
  /** Something was saved or settled. */
  success: () => safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};

export type HapticKind = keyof typeof haptic;
