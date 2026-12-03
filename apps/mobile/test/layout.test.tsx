import { emptyState, serialize, setProfile } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderRouter, screen } from 'expo-router/testing-library';
import { STATE_KEY } from '../src/store';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('without a profile the app opens Profile', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('Profile')).toBeTruthy();
  expect(screen).toHavePathname('/profile');
});

test('with a profile the app opens Home', async () => {
  const state = setProfile(emptyState(), { id: 'me', name: 'Labeeb', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
  await AsyncStorage.setItem(STATE_KEY, serialize(state));
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('Home')).toBeTruthy();
  expect(screen).toHavePathname('/');
});
