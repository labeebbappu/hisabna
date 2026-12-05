import { act } from 'expo-router/testing-library';
import { Keyboard } from 'react-native';

/** Capture Keyboard listeners so a test can show and hide the system keyboard. */
export function mockKeyboard() {
  const listeners: Record<string, (() => void)[]> = {};
  const spy = jest.spyOn(Keyboard, 'addListener').mockImplementation((event, cb) => {
    (listeners[event] ??= []).push(cb as () => void);
    return { remove: () => {} } as ReturnType<typeof Keyboard.addListener>;
  });
  const emit = (event: string) => act(async () => listeners[event]?.forEach((cb) => cb()));
  return { show: () => emit('keyboardDidShow'), hide: () => emit('keyboardDidHide'), restore: () => spy.mockRestore() };
}
