import { createGroup, emptyState, serialize, setProfile, type AppState } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { STATE_KEY, type Storage, StoreProvider, UNREADABLE_KEY, useStore } from '../src/store';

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
  expect(seen.current?.persistence).toBe('blocked');
  await act(async () => {
    seen.current?.update((s) => setProfile(s, profile));
  });
  expect(seen.current?.state.profile?.name).toBe('Labeeb');
  expect(data.get(STATE_KEY)).toBe('{bad');
});

function memoryStorage(seed: [string, string][] = []) {
  const data = new Map<string, string>(seed);
  return {
    data,
    getItem: jest.fn(async (k: string) => data.get(k) ?? null),
    setItem: jest.fn(async (k: string, v: string) => {
      data.set(k, v);
    }),
  };
}

async function mountWith(storage: Storage) {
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
  return seen;
}

test('persistence starts ok after a normal load', async () => {
  const seen = await mountWith(memoryStorage());
  expect(seen.current?.persistence).toBe('ok');
});

test('persistence is blocked when getItem rejects, and nothing is saved', async () => {
  const storage = memoryStorage();
  storage.getItem.mockRejectedValueOnce(new Error('io'));
  const seen = await mountWith(storage);
  expect(seen.current?.persistence).toBe('blocked');
  await act(async () => {
    seen.current?.update((s) => setProfile(s, profile));
  });
  expect(seen.current?.state.profile?.name).toBe('Labeeb');
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(seen.current?.persistence).toBe('blocked');
});

test('persistence is failed when setItem rejects, and back to ok after a later save works', async () => {
  const storage = memoryStorage();
  storage.setItem.mockRejectedValueOnce(new Error('disk full'));
  const seen = await mountWith(storage);
  await act(async () => {
    seen.current?.update((s) => setProfile(s, profile));
  });
  await waitFor(() => expect(seen.current?.persistence).toBe('failed'));
  await act(async () => {
    seen.current?.update((s) => setProfile(s, { ...profile, name: 'Labeeb B' }));
  });
  await waitFor(() => expect(seen.current?.persistence).toBe('ok'));
  expect(storage.data.get(STATE_KEY)).toContain('Labeeb B');
});

test('a second unreadable load keeps the first backup', async () => {
  const storage = memoryStorage([
    [STATE_KEY, '{bad-second'],
    [UNREADABLE_KEY, '{bad-first'],
  ]);
  const seen = await mountWith(storage);
  expect(seen.current?.state).toEqual<AppState>(emptyState());
  expect(seen.current?.persistence).toBe('ok');
  expect(storage.data.get(UNREADABLE_KEY)).toBe('{bad-first');
  expect(storage.setItem).not.toHaveBeenCalledWith(UNREADABLE_KEY, expect.anything());
});

test('saved state naming someone outside the group is kept aside and the app starts empty', async () => {
  let s = setProfile(emptyState(), profile);
  s = createGroup(s, { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 1000);
  const text = serialize(s).replace(
    '"entries":[]',
    '"entries":[{"id":"e1","groupId":"g1","kind":"payment","from":"ghost","to":"me","method":"cash","total":"100","date":"2026-12-03","createdAt":2000,"shares":[{"personId":"ghost","paid":"100","owed":"0"},{"personId":"me","paid":"0","owed":"100"}]}]',
  );
  const storage = memoryStorage([[STATE_KEY, text]]);
  const seen = await mountWith(storage);
  expect(seen.current?.state).toEqual<AppState>(emptyState());
  expect(storage.data.get(UNREADABLE_KEY)).toBe(text);
});
