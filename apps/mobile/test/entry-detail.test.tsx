import { createGroup, deleteEntry, deserialize, entryDetail, recordPayment, type AppState } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Alert, type AlertButton } from 'react-native';
import { STATE_KEY } from '../src/store';
import { GROUP_ID, ME, SARA, save, villa14 } from './helpers/settle';

const url = (id: string) => `/groups/${GROUP_ID}/entries/${id}`;

async function saved(): Promise<AppState> {
  const text = await AsyncStorage.getItem(STATE_KEY);
  if (text === null) throw new Error('nothing saved');
  return deserialize(text);
}

/** Press the named button of the last Alert, inside act like a real press. */
async function pressAlertButton(spy: jest.SpyInstance, text: string) {
  const buttons = spy.mock.calls.at(-1)?.[2] as AlertButton[];
  const button = buttons.find((b) => b.text === text);
  if (!button) throw new Error(`no ${text} button`);
  await act(async () => {
    button.onPress?.();
  });
}

let alert: jest.SpyInstance;
beforeEach(async () => {
  await AsyncStorage.clear();
  alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => alert.mockRestore());

test('shows the expense, its split, and its history', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url('karahi') });
  expect(await screen.findByText('Karahi dinner')).toBeTruthy();
  expect(screen.getByText('QAR 100.00')).toBeTruthy();
  expect(screen.getByText(/· Villa 14 flatmates$/)).toBeTruthy();
  expect(screen.getByText('Split equally')).toBeTruthy();
  expect(screen.getByText('You paid QAR 100.00 and owe QAR 33.34')).toBeTruthy();
  expect(screen.getByText('Sara owes QAR 33.33')).toBeTruthy();
  expect(screen.getByText('History')).toBeTruthy();
  expect(screen.getByText('You added this expense')).toBeTruthy();
});

test('Delete asks first, then deletes and goes back to the group with Undo', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url('karahi') });
  await fireEvent.press(await screen.findByLabelText('Delete'));
  expect(alert).toHaveBeenCalledWith(
    "Delete 'Karahi dinner'?",
    'Balances will update. You can restore it from Deleted in this group.',
    expect.any(Array),
  );
  await pressAlertButton(alert, 'Delete');
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}`));
  expect(screen).toHaveSearchParams({ groupId: GROUP_ID, deleted: 'karahi' });
  expect(entryDetail(await saved(), 'karahi').deleted).toBe(true);
});

test('Cancel keeps the expense', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url('karahi') });
  await fireEvent.press(await screen.findByLabelText('Delete'));
  await pressAlertButton(alert, 'Cancel');
  expect(screen).toHavePathname(url('karahi'));
});

test('a payment has no Edit and its delete says no money moves', async () => {
  const s = recordPayment(villa14(), { groupId: GROUP_ID, from: SARA, to: ME, amountText: '33.33', method: 'fawran' }, 'p1', 50, '2026-12-03');
  await save(s);
  await renderRouter('./app', { initialUrl: url('p1') });
  expect(await screen.findByText('Sara paid you QAR 33.33')).toBeTruthy();
  expect(screen.getByText('Recorded · Fawran')).toBeTruthy();
  expect(screen.queryByLabelText('Edit')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Delete'));
  expect(alert).toHaveBeenCalledWith(
    'Delete this payment?',
    'Balances will update. You can restore it from Deleted in this group. This only removes the record. It does not send or refund any money.',
    expect.any(Array),
  );
});

test('a deleted expense says so and can be restored', async () => {
  await save(deleteEntry(villa14(), 'karahi', 60));
  await renderRouter('./app', { initialUrl: url('karahi') });
  expect(await screen.findByText('This expense is deleted.')).toBeTruthy();
  expect(screen.queryByLabelText('Edit')).toBeNull();
  expect(screen.queryByLabelText('Delete')).toBeNull();
  expect(screen.getByText('You deleted this expense')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Restore'));
  expect(await screen.findByText('You restored this expense')).toBeTruthy();
  expect(screen.queryByText('This expense is deleted.')).toBeNull();
  expect(entryDetail(await saved(), 'karahi').deleted).toBe(false);
});

test('an unknown entry shows a banner', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url('nope') });
  expect(await screen.findByText('This entry no longer exists.')).toBeTruthy();
});

test('an entry opened under another group shows the stale-link banner', async () => {
  let s = villa14();
  s = createGroup(s, { name: 'Trip', type: 'trip', currency: 'SAR' }, 'trip', 70);
  await save(s);
  await renderRouter('./app', { initialUrl: '/groups/trip/entries/karahi' });
  expect(await screen.findByText('This entry no longer exists.')).toBeTruthy();
  expect(screen.queryByText('Karahi dinner')).toBeNull();
});
