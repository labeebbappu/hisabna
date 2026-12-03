import { emptyState, setProfile, type AppState } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { STATE_KEY, StoreProvider, UNREADABLE_KEY, useStore } from '../src/store';

type Store = ReturnType<typeof useStore>;

async function mount(children?: ReactNode) {
  const seen: { current: Store | null } = { current: null };
  function Probe() {
    seen.current = useStore();
    return null;
  }
  const view = await render(
    <StoreProvider storage={AsyncStorage}>
      <Probe />
      {children}
    </StoreProvider>,
  );
  return { seen, view };
}

async function ready(): Promise<Store> {
  const { seen } = await mount();
  await waitFor(() => expect(seen.current?.ready).toBe(true));
  return seen.current as Store;
}

const profile = { id: 'me', name: 'Labeeb', defaultCurrency: 'QAR' as const, timeZone: 'Asia/Qatar' };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('an update is saved and a fresh provider loads it', async () => {
  const first = await ready();
  await act(async () => {
    first.update((s) => setProfile(s, profile));
  });
  await waitFor(async () => expect(await AsyncStorage.getItem(STATE_KEY)).not.toBeNull());

  const second = await ready();
  expect(second.state.profile?.name).toBe('Labeeb');
});

test('unreadable saved state falls back to empty and is kept aside', async () => {
  await AsyncStorage.setItem(STATE_KEY, '{bad');

  const store = await ready();
  expect(store.state).toEqual<AppState>(emptyState());

  await act(async () => {
    store.update((s) => setProfile(s, profile));
  });
  await waitFor(async () => expect(await AsyncStorage.getItem(STATE_KEY)).not.toBe('{bad'));
  expect(await AsyncStorage.getItem(UNREADABLE_KEY)).toBe('{bad');
});

test('update lets AppError escape to the caller', async () => {
  const store = await ready();
  expect(() => store.update((s) => setProfile(s, { ...profile, name: '  ' }))).toThrow('Enter a name.');
});

test('if the unreadable copy cannot be kept aside, nothing is saved over it', async () => {
  const data = new Map<string, string>([[STATE_KEY, '{bad']]);
  const storage = {
    getItem: async (k: string) => data.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      if (k === UNREADABLE_KEY) throw new Error('disk full');
      data.set(k, v);
    },
  };
  const seen: { current: Store | null } = { current: null };
  function Probe() {
    seen.current = useStore();
    return null;
  }
  await render(
    <StoreProvider storage={storage}>
      <Probe />
    </StoreProvider>,
  );
  await waitFor(() => expect(seen.current?.ready).toBe(true));
  await act(async () => {
    seen.current?.update((s) => setProfile(s, profile));
  });
  expect(seen.current?.state.profile?.name).toBe('Labeeb');
  expect(data.get(STATE_KEY)).toBe('{bad');
});
