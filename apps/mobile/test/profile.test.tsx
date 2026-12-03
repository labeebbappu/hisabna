import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { saved } from './helpers/onboarding';

// jest-expo's expo-crypto mock returns undefined; give each call a real id.
let mockIds = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `id-${++mockIds}` }));

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('Continue is disabled while the name is empty', async () => {
  await renderRouter('./app', { initialUrl: '/profile' });
  const cont = await screen.findByRole('button', { name: 'Continue' });
  expect(cont).toBeDisabled();
});

test('Continue is disabled when the name is only spaces or longer than 40 characters', async () => {
  await renderRouter('./app', { initialUrl: '/profile' });
  const field = await screen.findByLabelText('Name');
  await fireEvent.changeText(field, '   ');
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  await fireEvent.changeText(field, 'a'.repeat(41));
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  expect(screen.getByText('Use 40 characters or fewer.')).toBeTruthy();
});

test('shows the six currencies and the device time zone', async () => {
  await renderRouter('./app', { initialUrl: '/profile' });
  for (const code of ['QAR', 'SAR', 'AED', 'KWD', 'BHD', 'OMR']) {
    expect(await screen.findByRole('button', { name: code })).toBeTruthy();
  }
  expect(screen.getByText(/^Timezone: .+\. You can change both later\.$/)).toBeTruthy();
});

test('Continue saves the name and chosen currency, then opens Home', async () => {
  await renderRouter('./app', { initialUrl: '/profile' });
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Khalid');
  await fireEvent.press(screen.getByRole('button', { name: 'SAR' }));
  expect(screen.getByRole('button', { name: 'SAR' })).toBeSelected();
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

  const state = await saved();
  expect(state?.profile?.name).toBe('Khalid');
  expect(state?.profile?.defaultCurrency).toBe('SAR');
  expect(state?.profile?.id).toEqual(expect.any(String));
  expect(screen).toHavePathname('/');
});
