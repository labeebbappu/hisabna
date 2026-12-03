import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { createGroup } from '@hisabna/app-core';
import { saved, seed, VILLA, villa, villaGroupOnly, withProfile } from './helpers/onboarding';

// jest-expo's expo-crypto mock returns undefined; give each call a real id.
let mockIds = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `id-${++mockIds}` }));

beforeEach(async () => {
  await AsyncStorage.clear();
});

async function open(state = villaGroupOnly()) {
  await seed(state);
  await renderRouter('./app', { initialUrl: `/groups/${VILLA}/members` });
  return screen.findByLabelText('Name');
}

test('lists You as owner and placeholders as not joined, with the helper text', async () => {
  await open();
  expect(screen.getByText('In this group')).toBeTruthy();
  expect(screen.getByText('You')).toBeTruthy();
  expect(screen.getByText('Owner')).toBeTruthy();
  expect(screen.getAllByText("Hasn't joined yet")).toHaveLength(2);
  expect(
    screen.getByText('They can claim this name later. You can split costs with them before they join.'),
  ).toBeTruthy();
  expect(screen.queryByText(/Invite by link/)).toBeNull();
});

test('adding Sara lists her as not joined yet and saves her', async () => {
  const field = await open(createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1));
  await fireEvent.changeText(field, 'Sara');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));

  expect(await screen.findByText('Sara')).toBeTruthy();
  expect(screen.getByText("Hasn't joined yet")).toBeTruthy();
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('');
  expect((await saved())?.groups[0]?.members.map((m) => m.name)).toEqual(['Khalid', 'Sara']);
});

test('adding sara again shows the duplicate message', async () => {
  const field = await open();
  await fireEvent.changeText(field, 'sara');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  expect(
    await screen.findByText('There is already a member called Sara. Use a different name, e.g. sara 2.'),
  ).toBeTruthy();
  expect(screen.getAllByText("Hasn't joined yet")).toHaveLength(2);
});

test('Add is disabled while the name is empty', async () => {
  await open();
  expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
});

test('a placeholder in no entry can be removed', async () => {
  await open();
  await fireEvent.press(screen.getByRole('button', { name: 'Remove Omar' }));
  expect(screen.queryByText('Omar')).toBeNull();
  expect((await saved())?.groups[0]?.members).toHaveLength(2);
});

test('removing someone in an expense shows a banner and keeps them', async () => {
  await open(villa());
  await fireEvent.press(screen.getByRole('button', { name: 'Remove Sara' }));
  expect(await screen.findByText(/Sara is part of an expense, so they can't be removed\./)).toBeTruthy();
  expect(screen.getByText('Sara')).toBeTruthy();
});

test('Done opens the group', async () => {
  await open();
  await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  expect(screen).toHavePathname(`/groups/${VILLA}`);
});
