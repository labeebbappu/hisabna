import { addExpense, createGroup, deserialize, getGroup, newDraft, recordPayment } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { STATE_KEY } from '../src/store';
import { doubleTap } from './helpers/double-tap';
import { mockKeyboard } from './helpers/keyboard';
import { ScrollView } from 'react-native';
import { pressKeys } from './helpers/expense';
import { GROUP_ID, ME, noEntries, SARA, save, villa14 } from './helpers/settle';

const EDIT = (id: string) => `/groups/${GROUP_ID}/expense/edit?entryId=${id}`;
const stored = async () => deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '');
const karahi = async () => (await stored()).entries.find((e) => e.id === 'karahi');

async function retype(amount: string[]) {
  for (let i = 0; i < 6; i++) await fireEvent.press(screen.getByLabelText('Delete'));
  await pressKeys(amount);
}

afterEach(() => jest.restoreAllMocks());

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('Edit on the detail screen opens this expense in the edit form', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/entries/karahi` });
  await fireEvent.press(await screen.findByLabelText('Edit'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/expense/edit`);
  expect(screen).toHaveSearchParams({ groupId: GROUP_ID, entryId: 'karahi' });
  expect(await screen.findByText('Edit expense')).toBeTruthy();
});

test('shows the expense prefilled; Save changes stays off until something changes', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('karahi') });
  expect(await screen.findByText('Edit expense')).toBeTruthy();
  expect(screen.getByLabelText('Amount, QAR 100.00')).toBeTruthy();
  expect(screen.getByLabelText('Description').props.value).toBe('Karahi dinner');
  expect(screen.getByRole('button', { name: 'You' })).toBeSelected();
  expect(screen.getByText('Split equally between everyone · 3 people')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  expect(screen.queryByText('What will change')).toBeNull();
});

test('a new amount shows what will change; Save writes one edit and opens the detail', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('karahi') });
  await screen.findByText('Edit expense');
  await retype(['1', '2', '0']);
  expect(screen.getByText('What will change')).toBeTruthy();
  expect(screen.getByText('Sara owes QAR 33.33')).toBeTruthy();
  expect(screen.getByText('Sara owes QAR 40.00')).toBeTruthy();
  expect(screen.getByText('You paid QAR 120.00 and owe QAR 40.00')).toBeTruthy();
  await doubleTap(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}/entries/karahi`));
  expect(await screen.findByText('You changed the amount QAR 100.00 → QAR 120.00')).toBeTruthy();
  const e = await karahi();
  expect(e?.total).toBe(12000n);
  expect(e?.history?.filter((h) => h.kind === 'edited')).toHaveLength(1);
});

test('choosing a new payer keeps the edit draft', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('karahi') });
  await screen.findByText('Edit expense');
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Karahi');
  await fireEvent.press(screen.getByRole('button', { name: 'Multiple' }));
  await screen.findByText('Who paid?');
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sara' }));
  await fireEvent.changeText(screen.getByLabelText('You paid'), '40');
  await fireEvent.changeText(screen.getByLabelText('Sara paid'), '60');
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByText('Edit expense')).toBeTruthy();
  expect(screen.getByLabelText('Description').props.value).toBe('Karahi');
  expect(screen.getByRole('button', { name: '2 people' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
});

test('Close discards the edit', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('karahi') });
  await screen.findByText('Edit expense');
  await retype(['5']);
  await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}/entries/karahi`));
  expect((await karahi())?.total).toBe(10000n);
});

test('an unknown entry cannot be edited', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('nope') });
  expect(await screen.findByText('This entry no longer exists.')).toBeTruthy();
});

test('a payment cannot be edited', async () => {
  const s = recordPayment(villa14(), { groupId: GROUP_ID, from: SARA, to: ME, amountText: '10', method: 'cash' }, 'p1', 50, '2026-12-03');
  await save(s);
  await renderRouter('./app', { initialUrl: EDIT('p1') });
  expect(await screen.findByText('Only expenses that are not deleted can be edited.')).toBeTruthy();
});

test('an expense opened for editing under another group cannot be edited', async () => {
  const s = createGroup(villa14(), { name: 'Trip', type: 'trip', currency: 'SAR' }, 'trip', 70);
  await save(s);
  await renderRouter('./app', { initialUrl: '/groups/trip/expense/edit?entryId=karahi' });
  expect(await screen.findByText('This entry no longer exists.')).toBeTruthy();
});

test('an expense split between only some people is re-split between everyone when edited', async () => {
  const base = noEntries();
  const draft = {
    ...newDraft(getGroup(base, GROUP_ID), ME, '2026-12-01'),
    description: 'Taxi',
    amountText: '30',
    split: { method: 'equal' as const, included: [ME, SARA] },
  };
  await save(addExpense(base, GROUP_ID, draft, 'taxi', 10));
  await renderRouter('./app', { initialUrl: EDIT('taxi') });
  await screen.findByText('Edit expense');
  expect(screen.getByText('Split equally between everyone · 3 people')).toBeTruthy();
  expect(screen.getByText('What will change')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(screen).toHavePathname(`/groups/${GROUP_ID}/entries/taxi`));
  const e = (await stored()).entries.find((x) => x.id === 'taxi');
  expect(e?.kind === 'expense' ? e.splitWith : null).toEqual([ME, SARA, 'omar']);
});

test('editing a bill Sara paid shows her name on Other, selected', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('kahramaa') });
  await screen.findByText('Edit expense');
  expect(screen.getByRole('button', { name: 'Sara' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'You' })).not.toBeSelected();
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
});

test('editing a bill two people paid shows Multiple as 2 people, unchanged', async () => {
  const base = noEntries();
  const draft = {
    ...newDraft(getGroup(base, GROUP_ID), ME, '2026-12-01'),
    description: 'Dinner',
    amountText: '200',
    paidBy: { mode: 'multiple' as const, amounts: { [ME]: '50', [SARA]: '150' } },
  };
  await save(addExpense(base, GROUP_ID, draft, 'dinner', 10));
  await renderRouter('./app', { initialUrl: EDIT('dinner') });
  await screen.findByText('Edit expense');
  expect(screen.getByRole('button', { name: '2 people' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
});

test('when the What will change card is out of view, a button above the pad scrolls to it', async () => {
  const kb = mockKeyboard();
  await save(villa14());
  await renderRouter('./app', { initialUrl: EDIT('karahi') });
  await screen.findByText('Edit expense');
  expect(screen.queryByRole('button', { name: 'See what will change' })).toBeNull();
  await retype(['1', '2', '0']);
  // Lay out a short viewport with the card below it.
  await fireEvent(screen.getByTestId('expense-form-scroll'), 'layout', { nativeEvent: { layout: { height: 300 } } });
  await fireEvent(screen.getByTestId('form-extra'), 'layout', { nativeEvent: { layout: { y: 500, height: 200 } } });
  expect(screen.getByRole('button', { name: 'See what will change' })).toBeTruthy();
  // While the on-screen keyboard is up the hint steps aside with the pad.
  await kb.show();
  expect(screen.queryByRole('button', { name: 'See what will change' })).toBeNull();
  await kb.hide();
  kb.restore();
  const scrollToEnd = jest.spyOn(ScrollView.prototype as unknown as { scrollToEnd: () => void }, 'scrollToEnd');
  await fireEvent.press(screen.getByRole('button', { name: 'See what will change' }));
  expect(scrollToEnd).toHaveBeenCalled();
  await fireEvent.scroll(screen.getByTestId('expense-form-scroll'), {
    nativeEvent: { contentOffset: { y: 420 }, contentSize: { height: 720 }, layoutMeasurement: { height: 300 } },
  });
  expect(screen.queryByRole('button', { name: 'See what will change' })).toBeNull();
});
