import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import { GROUP_ID, noEntries, onlyMe, save, villa14 } from './helpers/settle';

beforeEach(async () => {
  await AsyncStorage.clear();
});

const url = `/groups/${GROUP_ID}`;

test('shows my balance and the entries, newest first and grouped by day', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url });
  expect(await screen.findByText('Villa 14 flatmates')).toBeTruthy();
  expect(screen.getByText('QAR 43.34')).toBeTruthy();
  expect(screen.getByText('↑ You owe Sara')).toBeTruthy();

  const karahi = screen.getByLabelText(/^Karahi dinner/);
  expect(within(karahi).getByText('You paid QAR 100.00')).toBeTruthy();
  expect(within(karahi).getByText(/You lent/)).toBeTruthy();
  const groceries = screen.getByLabelText(/^Groceries/);
  expect(within(groceries).getByText('Omar paid QAR 90.00')).toBeTruthy();

  const order = screen.getAllByText(/^(Today|Yesterday|Groceries|Kahramaa bill|Karahi dinner)$/).map((n) => n.props.children);
  expect(order).toEqual(['Today', 'Groceries', 'Yesterday', 'Kahramaa bill', 'Karahi dinner']);
  expect(screen.getByLabelText('Add expense')).toBeTruthy();
});

test('Settle up and the Balances chip open Balances', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url });
  await fireEvent.press(await screen.findByLabelText('Settle up'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/balances`);
});

test('the Members chip opens Members', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url });
  await fireEvent.press(await screen.findByLabelText('Members'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/members`);
});

test('with only you it says so and hides Add expense', async () => {
  await save(onlyMe());
  await renderRouter('./app', { initialUrl: url });
  expect(await screen.findByText("You're the only one here. Add members or share the link.")).toBeTruthy();
  expect(screen.getByLabelText('Add members')).toBeTruthy();
  expect(screen.queryByLabelText('Add expense')).toBeNull();
  expect(screen.queryByLabelText('Settle up')).toBeNull();
});

test('with no entries it asks for the first expense', async () => {
  await save(noEntries());
  await renderRouter('./app', { initialUrl: url });
  expect(await screen.findByText('No expenses yet. Add the first one.')).toBeTruthy();
  expect(screen.queryByLabelText('Settle up')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Add expense'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/expense/new`);
});
