import { deserialize } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { STATE_KEY } from '../src/store';
import { GROUP_ID, groupState, pressKeys, saveState } from './helpers/expense';
import { doubleTap } from './helpers/double-tap';

const NEW = `/groups/${GROUP_ID}/expense/new`;

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveState(groupState());
});

test('shows the group, the defaults and the equal split preview', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  expect(await screen.findByText('Villa 14 flatmates')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Paid by You' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Split equally · 3 people' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save expense' })).toBeDisabled();

  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Karahi dinner');
  expect(screen.getByText('Sara 33.33 · Omar 33.33 · You 33.34')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save expense' })).toBeEnabled();
});

test('Save stores one expense of 10000 and returns to the group', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Karahi dinner');
  await fireEvent.press(screen.getByRole('button', { name: 'Save expense' }));

  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}`));
  // The save is queued before navigating; the storage mock settles on the next ticks.
  const saved = deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '');
  expect(saved.entries).toHaveLength(1);
  const entry = saved.entries[0];
  expect(entry?.id).toMatch(/^id-\d+$/);
  expect(entry?.kind).toBe('expense');
  expect(entry?.total).toBe(10000n);
  expect(entry?.kind === 'expense' ? entry.description : null).toBe('Karahi dinner');
});

test('a third decimal cannot be typed in a QAR group', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '.', '2', '3', '4']);
  expect(screen.getByText('1.23')).toBeTruthy();
});

test('Close returns to the group without saving', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['5']);
  await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}`));
  const saved = deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '');
  expect(saved.entries).toHaveLength(0);
});

test('an unknown group says so', async () => {
  await renderRouter('./app', { initialUrl: '/groups/nope/expense/new' });
  expect(await screen.findByText(/This group no longer exists\./)).toBeTruthy();
});

test('a double tap on Save stores one expense', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Karahi dinner');
  await doubleTap(screen.getByRole('button', { name: 'Save expense' }));

  expect(screen).toHavePathname(`/groups/${GROUP_ID}`);
  expect(await screen.findByText('Karahi dinner')).toBeTruthy();
  const saved = deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '');
  expect(saved.entries).toHaveLength(1);
});

test('a description over 80 characters shows the length error and blocks Save', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  const field = screen.getByLabelText('Description');
  expect(field.props.maxLength).toBeUndefined();
  await fireEvent.changeText(field, 'a'.repeat(81));
  expect(screen.getByText('Use 80 characters or fewer.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save expense' })).toBeDisabled();
});

test('80 emoji fit in the description: length counts characters, not UTF-16 units', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  const field = screen.getByLabelText('Description');
  expect(field.props.maxLength).toBeUndefined();
  await fireEvent.changeText(field, '\u{1F355}'.repeat(80));
  expect(screen.queryByText('Use 80 characters or fewer.')).toBeNull();
  expect(screen.getByRole('button', { name: 'Save expense' })).toBeEnabled();
});
