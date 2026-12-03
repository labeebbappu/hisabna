import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { saved } from './helpers/onboarding';
import { pressKeys } from './helpers/expense';

beforeEach(async () => {
  await AsyncStorage.clear();
});

// Two people: on one phone you can only record payments that involve you.
test('the one-phone cycle: profile, group, expense, settle up, settled', async () => {
  // 1. Profile, then an empty Home.
  await renderRouter('./app', { initialUrl: '/profile' });
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Khalid');
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  expect(await screen.findByText('No groups yet')).toBeTruthy();
  expect(screen).toHavePathname('/');

  // 2. A group with Sara, and no expenses yet.
  await fireEvent.press(screen.getByRole('button', { name: 'Create a group' }));
  await fireEvent.changeText(await screen.findByLabelText('Group name'), 'Flat');
  await fireEvent.press(screen.getByRole('button', { name: 'Create group' }));
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Sara');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  expect(await screen.findByText('Sara')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByText('No expenses yet. Add the first one.')).toBeTruthy();
  const groupId = (await saved())?.groups[0]?.id;
  expect(screen).toHavePathname(`/groups/${groupId}`);

  // 3. Sara paid 100.00 for Dinner, split equally: I owe her 50.00.
  await fireEvent.press(screen.getByLabelText('Add expense'));
  await screen.findByRole('button', { name: 'Paid by You' });
  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Dinner');
  await fireEvent.press(screen.getByRole('button', { name: 'Paid by You' }));
  await fireEvent.press(await screen.findByRole('radio', { name: 'Sara' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('button', { name: 'Paid by Sara' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Split equally · 2 people' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Save expense' }));
  expect(await screen.findByText('↑ You owe Sara')).toBeTruthy();
  // The balance card comes first; the Dinner row also shows my QAR 50.00 share.
  expect(screen.getAllByText('QAR 50.00')[0]).toBeTruthy();
  expect(screen.getByText('Your balance')).toBeTruthy();
  expect(screen).toHavePathname(`/groups/${groupId}`);

  // 4. Settle up through Balances and record the 50.00.
  await fireEvent.press(screen.getByLabelText('Settle up'));
  expect(await screen.findByLabelText('You pay Sara, QAR 50.00')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Settle up'));
  await fireEvent.press(await screen.findByLabelText('Record payment of QAR 50.00'));

  // 5. Nothing left to settle, in Balances, the group and Home.
  expect(screen).toHavePathname(`/groups/${groupId}/balances`);
  expect(await screen.findByText('Everyone is settled.')).toBeTruthy();
  expect(screen.queryByLabelText(/pays? Sara/)).toBeNull();
  expect(screen.queryByLabelText('Settle up')).toBeNull();
  expect((await saved())?.entries.map((e) => e.kind)).toEqual(['expense', 'payment']);

  await fireEvent.press(screen.getByLabelText('Back'));
  expect(await screen.findByText('You are all settled up')).toBeTruthy();
  expect(screen).toHavePathname(`/groups/${groupId}`);

  await fireEvent.press(screen.getByLabelText('Back'));
  expect(screen).toHavePathname('/');
  const toggle = await screen.findByRole('button', { name: 'Settled groups (1)' });
  expect(screen.getByText('You are all settled up')).toBeTruthy();
  await fireEvent.press(toggle);
  expect(screen.getByText('Flat')).toBeTruthy();
});
