import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import { GROUP_ID, save, villa14 } from './helpers/settle';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('lists the payments to settle, with Settle up only on mine', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/balances` });
  const mine = await screen.findByLabelText('You pay Sara, QAR 43.34');
  expect(within(mine).getByLabelText('Settle up')).toBeTruthy();
  const omar = screen.getByLabelText('Omar pays Sara, QAR 53.33');
  expect(within(omar).queryByLabelText('Settle up')).toBeNull();
  expect(screen.getAllByLabelText('Settle up')).toHaveLength(1);
});

test("shows each person's balance in words", async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/balances` });
  // Each row reads the full sentence; on screen it is the name, the amount and a short verb.
  expect(await screen.findByLabelText('Sara gets back QAR 96.67 in total')).toBeTruthy();
  expect(screen.getByLabelText('You owe QAR 43.34 in total')).toBeTruthy();
  expect(screen.getByLabelText('Omar owes QAR 53.33 in total')).toBeTruthy();
  expect(screen.getByText('↓ Gets back')).toBeTruthy();
  expect(screen.getByText('↑ Owe')).toBeTruthy();
  expect(screen.getByText('Simplify debts')).toBeTruthy();
  expect(screen.getByText('Hisabna records payments. Money moves in your bank app or Fawran.')).toBeTruthy();
});

test('Settle up opens Record a payment for that debt', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/balances` });
  await fireEvent.press(await screen.findByLabelText('Settle up'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/settle`);
  expect(screen).toHaveSearchParams({ groupId: GROUP_ID, from: 'me', to: 'sara' });
});
