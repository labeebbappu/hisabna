import { act, fireEvent } from 'expo-router/testing-library';

type Element = Parameters<typeof fireEvent.press>[0];

/**
 * Press a button twice before React re-renders, as a fast double tap can on a device:
 * both presses run inside one act scope, so the second sees the same render as the first.
 */
export async function doubleTap(button: Element): Promise<void> {
  await act(async () => {
    await Promise.all([fireEvent.press(button), fireEvent.press(button)]);
  });
}
