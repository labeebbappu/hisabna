import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { GROUP_ID, save, villa14 } from './helpers/settle';
import { deserialize } from '@hisabna/app-core';
import { STATE_KEY } from '../src/store';
import { doubleTap } from './helpers/double-tap';

beforeEach(async () => {
  await AsyncStorage.clear();
});

async function openFromBalances() {
  await save(villa14());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/balances` });
  await fireEvent.press(await screen.findByLabelText('Settle up'));
  expect(await screen.findByText('You pay Sara')).toBeTruthy();
}

async function press(...keys: string[]) {
  for (const k of keys) await fireEvent.press(screen.getByLabelText(k));
}

test('prefills what I owe and recording it settles my debt', async () => {
  await openFromBalances();
  expect(screen.getByText('43.34')).toBeTruthy();
  expect(screen.getByTestId('amount-cursor', { includeHiddenElements: true })).toBeTruthy();
  expect(screen.getByLabelText('Amount, QAR 43.34')).toBeTruthy();
  expect(screen.getByLabelText('Fawran').props.accessibilityState).toMatchObject({ selected: true });
  expect(screen.getByText(/Hisabna doesn't move money\. Pay in your bank app, then record it here\./)).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Record payment of QAR 43.34'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/balances`);
  expect(await screen.findByLabelText('Omar pays Sara, QAR 53.33')).toBeTruthy();
  expect(screen.queryByText('You pay Sara')).toBeNull();
  expect(screen.queryByLabelText('Settle up')).toBeNull();
});

test('paying more than owed warns with the app-core copy', async () => {
  await openFromBalances();
  await press('Delete', 'Delete', 'Delete', 'Delete', 'Delete', '6', '3', 'Decimal point', '3', '4');
  expect(screen.getByText('63.34')).toBeTruthy();
  expect(
    screen.getByText(/This is QAR 20\.00 more than you owe\. Record anyway\? Sara will then owe you QAR 20\.00\./),
  ).toBeTruthy();
  expect(screen.getByLabelText('Record payment of QAR 63.34')).toBeTruthy();
});

test('an empty amount cannot be recorded', async () => {
  await openFromBalances();
  await press('Delete', 'Delete', 'Delete', 'Delete', 'Delete');
  expect(screen.getByLabelText('Record payment').props.accessibilityState).toMatchObject({ disabled: true });
});

test('Not yet goes back to Balances without recording', async () => {
  await openFromBalances();
  await fireEvent.press(screen.getByLabelText('Not yet'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/balances`);
  expect(await screen.findByText('You pay Sara')).toBeTruthy();
});

test('a double tap on Record payment records one payment', async () => {
  await openFromBalances();
  await doubleTap(screen.getByLabelText('Record payment of QAR 43.34'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/balances`);
  expect(await screen.findByLabelText('Omar pays Sara, QAR 53.33')).toBeTruthy();
  const saved = deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '');
  expect(saved.entries.filter((e) => e.kind === 'payment')).toHaveLength(1);
});
