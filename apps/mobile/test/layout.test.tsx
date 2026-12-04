import { emptyState, serialize, setProfile } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderRouter, screen } from 'expo-router/testing-library';
import { PERSISTENCE_ERROR, STATE_KEY } from '../src/store';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('without a profile the app opens Profile', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('What should we call you?')).toBeTruthy();
  expect(screen).toHavePathname('/profile');
});

test('with a profile the app opens Home', async () => {
  const state = setProfile(emptyState(), { id: 'me', name: 'Labeeb', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
  await AsyncStorage.setItem(STATE_KEY, serialize(state));
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('Your groups')).toBeTruthy();
  expect(screen).toHavePathname('/');
});

test('shows an error banner when saved data cannot be loaded', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('io'));
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText(new RegExp(PERSISTENCE_ERROR.replace(/[.?*+^$()[\]{}|\\]/g, '\\$&')))).toBeTruthy();
  jest.restoreAllMocks();
});

test('no banner when storage works', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('What should we call you?')).toBeTruthy();
  expect(screen.queryByText(/can't be saved/)).toBeNull();
});
