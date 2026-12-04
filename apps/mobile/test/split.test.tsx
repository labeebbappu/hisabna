import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { GROUP_ID, groupState, pressKeys, saveState } from './helpers/expense';

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveState(groupState());
});

async function openSplit() {
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/expense/new` });
  await screen.findByText('Villa 14 flatmates');
  await pressKeys(['1', '0', '0']);
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Karahi dinner');
  await fireEvent.press(screen.getByRole('button', { name: 'Split equally · 3 people' }));
  await screen.findByRole('button', { name: 'Exact' });
}

test('equal: shows each amount and the rounding note', async () => {
  await openSplit();
  expect(screen.getByText('QAR 33.34')).toBeTruthy();
  expect(screen.getAllByText('QAR 33.33')).toHaveLength(2);
  // Banner puts an info glyph before its text.
  expect(
    screen.getByText(/100\.00 doesn't divide evenly by 3\. The extra 0\.01 goes to the person who paid\.$/),
  ).toBeTruthy();
});

test('equal: untick Omar and the note goes away', async () => {
  await openSplit();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Omar' }));
  expect(screen.getAllByText('QAR 50.00')).toHaveLength(2);
  expect(screen.queryByText(/doesn't divide evenly/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('button', { name: 'Split equally · 2 people' })).toBeTruthy();
});

test('exact: amounts short block Done; corrected, the chip says Split unequally', async () => {
  await openSplit();
  await fireEvent.press(screen.getByRole('button', { name: 'Exact' }));
  expect(screen.getByText(/Type what each person owes\. The amounts must add up to QAR 100\.00\.$/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('You owe'), '30.00');
  await fireEvent.changeText(screen.getByLabelText('Sara owes'), '35.00');
  await fireEvent.changeText(screen.getByLabelText('Omar owes'), '15.00');

  expect(screen.getByText(/QAR 20\.00 left to assign\./)).toBeTruthy();
  expect(screen.getByText('QAR 80.00 of QAR 100.00 — QAR 20.00 left')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Done' })).toBeDisabled();

  await fireEvent.changeText(screen.getByLabelText('Omar owes'), '35.00');
  expect(screen.getByText('Shares add up to the total')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Done' })).toBeEnabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('button', { name: 'Split unequally' })).toBeTruthy();
  expect(screen.getByText('Sara 35.00 · Omar 35.00 · You 30.00')).toBeTruthy();
});
