import { act } from 'expo-router/testing-library';
import { Keyboard } from 'react-native';

/** Capture Keyboard listeners so a test can show and hide the system keyboard. */
export function mockKeyboard() {
  const listeners: Record<string, ((e: unknown) => void)[]> = {};
  const spy = jest.spyOn(Keyboard, 'addListener').mockImplementation((event, cb) => {
    (listeners[event] ??= []).push(cb as (e: unknown) => void);
    return { remove: () => {} } as ReturnType<typeof Keyboard.addListener>;
  });
  // Fire both the iOS "will" and the Android "did" events; the form listens to the ones its platform sends.
  const emit = (events: string[], height: number) =>
    act(async () => events.forEach((ev) => listeners[ev]?.forEach((cb) => cb({ endCoordinates: { height } }))));
  return {
    show: (height = 300) => emit(['keyboardWillShow', 'keyboardDidShow'], height),
    hide: () => emit(['keyboardWillHide', 'keyboardDidHide'], 0),
    restore: () => spy.mockRestore(),
  };
}
