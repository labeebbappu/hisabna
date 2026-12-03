import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { GROUP_ID, groupState, pressKeys, saveState } from './helpers/expense';

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveState(groupState());
});

async function openPaidBy() {
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/expense/new` });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Karahi dinner');
  await fireEvent.press(screen.getByRole('button', { name: 'Paid by You' }));
  await screen.findByRole('button', { name: 'Multiple people' });
}

test('one person: choosing Sara makes her the payer', async () => {
  await openPaidBy();
  await fireEvent.press(screen.getByRole('radio', { name: 'Sara' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('button', { name: 'Paid by Sara' })).toBeTruthy();
});

test('multiple payers that fall short block Done', async () => {
  await openPaidBy();
  await fireEvent.press(screen.getByRole('button', { name: 'Multiple people' }));
  expect(screen.getByText(/Enter what each person paid\. The amounts must add up to QAR 100\.00\.$/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sara' }));
  await fireEvent.changeText(screen.getByLabelText('You paid'), '60.00');
  await fireEvent.changeText(screen.getByLabelText('Sara paid'), '10.00');

  expect(screen.getByText(/You are QAR 30\.00 short\./)).toBeTruthy();
  expect(screen.getByText('QAR 70.00 of QAR 100.00 — QAR 30.00 left')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Done' })).toBeDisabled();
});

test('multiple payers that add up enable Done and set the chip', async () => {
  await openPaidBy();
  await fireEvent.press(screen.getByRole('button', { name: 'Multiple people' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sara' }));
  await fireEvent.changeText(screen.getByLabelText('You paid'), '60.00');
  await fireEvent.changeText(screen.getByLabelText('Sara paid'), '40.00');

  expect(screen.getByText('Payments add up to the total')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Done' })).toBeEnabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('button', { name: 'Paid by 2 people' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save expense' })).toBeEnabled();
});
