import { deserialize } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Keyboard } from 'react-native';
import { mockKeyboard } from './helpers/keyboard';
import { STATE_KEY } from '../src/store';
import { createGroup, emptyState, setProfile } from '@hisabna/app-core';
import { GROUP_ID, groupState, ME, pressKeys, saveState } from './helpers/expense';
import { doubleTap } from './helpers/double-tap';

const NEW = `/groups/${GROUP_ID}/expense/new`;

afterEach(() => jest.restoreAllMocks());

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveState(groupState());
});

test('shows the group, the defaults and the equal split preview', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  expect(await screen.findByText('Villa 14 flatmates')).toBeTruthy();
  expect(screen.getByTestId('amount-cursor', { includeHiddenElements: true })).toBeTruthy();
  expect(screen.getByLabelText('Amount, QAR 0')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'You' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'Other' })).not.toBeSelected();
  expect(screen.getByRole('button', { name: 'Multiple' })).not.toBeSelected();
  expect(screen.getByText('Split equally between everyone · 3 people')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Split/ })).toBeNull();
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

const savedEntries = async () => deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '').entries;

async function startDinner(keys: string[]) {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(keys);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Dinner');
}

test('Other: choosing Sara makes her the payer; You switches back', async () => {
  await startDinner(['9', '0']);
  await fireEvent.press(screen.getByRole('button', { name: 'Other' }));
  expect(await screen.findByText('Who paid?')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Sara' }));
  expect(await screen.findByRole('button', { name: 'Sara' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'You' })).not.toBeSelected();

  await fireEvent.press(screen.getByRole('button', { name: 'You' }));
  expect(screen.getByRole('button', { name: 'You' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'Other' })).not.toBeSelected();
});

test('Other lists every member but you, and Cancel changes nothing', async () => {
  await startDinner(['9', '0']);
  await fireEvent.press(screen.getByRole('button', { name: 'Other' }));
  await screen.findByText('Who paid?');
  expect(screen.getByRole('button', { name: 'Sara' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Omar' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.getByRole('button', { name: 'You' })).toBeSelected();
});

test('Multiple: Sara 150 and You 50 of 200 saves both payers and splits between all three', async () => {
  await startDinner(['2', '0', '0']);
  await fireEvent.press(screen.getByRole('button', { name: 'Multiple' }));
  expect(await screen.findByText('Who paid?')).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sara' }));
  await fireEvent.changeText(screen.getByLabelText('You paid'), '50');
  await fireEvent.changeText(screen.getByLabelText('Sara paid'), '150');
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('button', { name: '2 people' })).toBeSelected();
  await fireEvent.press(screen.getByRole('button', { name: 'Save expense' }));
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}`));
  const [e] = await savedEntries();
  const paid = Object.fromEntries((e?.shares ?? []).map((x) => [x.personId, x.paid]));
  expect(paid).toEqual({ me: 5000n, sara: 15000n, omar: 0n });
  const owed = (e?.shares ?? []).map((x) => x.owed);
  expect(owed.every((o) => o > 0n)).toBe(true);
  expect(owed.reduce((a, b) => a + b, 0n)).toBe(20000n);
  expect(e?.kind === 'expense' ? e.splitWith : null).toEqual([ME, 'sara', 'omar']);
});

test('after Multiple, pressing You saves you as the only payer', async () => {
  await startDinner(['2', '0', '0']);
  await fireEvent.press(screen.getByRole('button', { name: 'Multiple' }));
  await screen.findByText('Who paid?');
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sara' }));
  await fireEvent.changeText(screen.getByLabelText('You paid'), '50');
  await fireEvent.changeText(screen.getByLabelText('Sara paid'), '150');
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'You' }));
  expect(screen.getByRole('button', { name: 'Multiple' })).not.toBeSelected();
  await fireEvent.press(screen.getByRole('button', { name: 'Save expense' }));
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}`));
  const [e] = await savedEntries();
  expect(e?.shares.find((x) => x.personId === ME)?.paid).toBe(20000n);
  expect(e?.shares.filter((x) => x.paid > 0n)).toHaveLength(1);
});

test('in a group of one, Other and Multiple are off', async () => {
  let s = setProfile(emptyState(), { id: ME, name: 'Labeeb', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
  s = createGroup(s, { name: 'Just me', type: 'home', currency: 'QAR' }, GROUP_ID, 1000);
  await saveState(s);
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Just me');
  expect(screen.getByRole('button', { name: 'Other' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Multiple' })).toBeDisabled();
  expect(screen.getByText('Split equally between everyone · 1 person')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'You' })).toBeSelected();
  await pressKeys(['5', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Lunch');
  expect(screen.getByText("This expense only involves you, so it doesn't change any balance.")).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save expense' })).toBeDisabled();
});

test('typing the description: one cursor, and the number pad steps aside for the keyboard', async () => {
  const kb = mockKeyboard();
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await fireEvent(screen.getByLabelText('Description'), 'focus');
  expect(screen.queryByTestId('amount-cursor', { includeHiddenElements: true })).toBeNull();
  // A hardware keyboard shows no on-screen keyboard: the pad stays.
  expect(screen.getByLabelText('Decimal point')).toBeTruthy();
  await kb.show();
  expect(screen.queryByLabelText('Decimal point')).toBeNull();
  await kb.hide();
  expect(screen.getByLabelText('Decimal point')).toBeTruthy();
  kb.restore();
});

test('tapping the amount leaves the description and brings back the cursor and the pad', async () => {
  const kb = mockKeyboard();
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await fireEvent(screen.getByLabelText('Description'), 'focus');
  await kb.show();
  await fireEvent.press(screen.getByLabelText('Amount, QAR 0'));
  expect(screen.getByLabelText('Decimal point')).toBeTruthy();
  expect(screen.getByTestId('amount-cursor', { includeHiddenElements: true })).toBeTruthy();
  kb.restore();
});

test('form errors show under the amount, above the description, so the pad never hides them', async () => {
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'a'.repeat(81));
  await fireEvent.press(screen.getByRole('button', { name: 'Multiple' }));
  await screen.findByText('Who paid?');
  await fireEvent.changeText(screen.getByLabelText('You paid'), '40');
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  const error = await screen.findByText(/You are QAR 60\.00 short\./);
  const tree = JSON.stringify(screen.toJSON());
  expect(tree.indexOf('You are QAR 60.00 short.')).toBeLessThan(tree.indexOf('"Description"'));
  expect(error).toBeTruthy();
});

test('when the keyboard goes away without the field losing focus (Android Back), the cursor comes back with the pad', async () => {
  const kb = mockKeyboard();
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await fireEvent(screen.getByLabelText('Description'), 'focus');
  await kb.show();
  await kb.hide();
  expect(screen.getByLabelText('Decimal point')).toBeTruthy();
  expect(screen.getByTestId('amount-cursor', { includeHiddenElements: true })).toBeTruthy();
});

test('a small bar from a hardware keyboard does not hide the number pad', async () => {
  const kb = mockKeyboard();
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  await fireEvent(screen.getByLabelText('Description'), 'focus');
  await kb.show(55);
  expect(screen.getByLabelText('Decimal point')).toBeTruthy();
});

test('tapping the amount closes the keyboard and says so to screen readers', async () => {
  const dismiss = jest.spyOn(Keyboard, 'dismiss');
  await renderRouter('./app', { initialUrl: NEW });
  await screen.findByText('Villa 14 flatmates');
  const amount = screen.getByLabelText('Amount, QAR 0');
  expect(amount.props.accessibilityHint).toBe('Closes the keyboard');
  await fireEvent.press(amount);
  expect(dismiss).toHaveBeenCalled();
});
