import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { addMember, createGroup } from '@hisabna/app-core';
import { pickContact, type PickResult } from '../src/contacts';
import { saved, seed, VILLA, villa, villaGroupOnly, withProfile } from './helpers/onboarding';
import { doubleTap } from './helpers/double-tap';

jest.mock('../src/contacts', () => ({ pickContact: jest.fn() }));
// These tests are a phone in Qatar: local numbers without +974 belong to Qatar (the test default is en-US).
jest.mock('../src/env', () => ({ ...jest.requireActual('../src/env'), deviceRegion: () => 'QA' }));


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

test('Return on the keyboard adds the name, and does nothing while the field is empty', async () => {
  const field = await open(createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1));
  await fireEvent(field, 'submitEditing');
  expect(screen.queryByText("Hasn't joined yet")).toBeNull();

  await fireEvent.changeText(field, 'Sara');
  await fireEvent(field, 'submitEditing');

  expect(await screen.findByText('Sara')).toBeTruthy();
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

test('a double tap on Add adds the member once, with no duplicate message', async () => {
  const field = await open(createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1));
  await fireEvent.changeText(field, 'Sara');
  await doubleTap(screen.getByRole('button', { name: 'Add' }));

  expect(await screen.findByText('Sara')).toBeTruthy();
  expect(screen.queryByText(/There is already a member called/)).toBeNull();
  expect((await saved())?.groups[0]?.members.map((m) => m.name)).toEqual(['Khalid', 'Sara']);
});

test('Add works again after a member is added', async () => {
  const field = await open(createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1));
  await fireEvent.changeText(field, 'Sara');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Omar');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  expect(await screen.findByText('Omar')).toBeTruthy();
  expect((await saved())?.groups[0]?.members.map((m) => m.name)).toEqual(['Khalid', 'Sara', 'Omar']);
});

test('Done from Group returns to that Group screen instead of stacking a second one', async () => {
  await seed(villaGroupOnly());
  await renderRouter('./app', { initialUrl: '/' });
  await act(() => router.push(`/groups/${VILLA}`));
  await fireEvent.press(await screen.findByRole('button', { name: 'Members' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Done' }));
  expect(screen).toHavePathname(`/groups/${VILLA}`);
  await act(() => router.back());
  expect(screen).toHavePathname('/');
});

// ── Choose from contacts ───────────────────────────────────────────────────────

const pick = pickContact as jest.Mock;

function picked(name: string, ...numbers: string[]): PickResult {
  return { kind: 'picked', contact: { name, phones: numbers.map((number, i) => ({ label: i === 0 ? 'mobile' : 'work', number })) } };
}

async function openEmpty() {
  return open(createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1));
}

async function choose(result: PickResult) {
  pick.mockResolvedValueOnce(result);
  await fireEvent.press(screen.getByRole('button', { name: 'Choose from contacts' }));
}

test('picking a contact with one number fills the name and shows the number', async () => {
  await openEmpty();
  await choose(picked('Sara Al-Kuwari', '5555 1234'));
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Sara Al-Kuwari');
  expect(screen.getByText('+974 5555 1234 · from contacts')).toBeTruthy();
});

test('Add saves the name and number, and the list shows the number', async () => {
  const field = await openEmpty();
  await choose(picked('Sara Al-Kuwari', '5555 1234'));
  await fireEvent.changeText(field, 'Sara');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));

  expect(await screen.findByText("Hasn't joined yet · +974 5555 1234")).toBeTruthy();
  expect(screen.queryByText('+974 5555 1234 · from contacts')).toBeNull();
  const sara = (await saved())?.groups[0]?.members.find((m) => m.name === 'Sara');
  expect(sara?.phone).toBe('+97455551234');
});

test('a contact with several numbers asks which one', async () => {
  await openEmpty();
  await choose(picked('Sara', '5555 1234', '+974 4444 9876'));
  expect(screen.getByText('Which number?')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: /^\+974 4444 9876/ }));
  expect(screen.getByText('+974 4444 9876 · from contacts')).toBeTruthy();
});

test('a contact with no name keeps the number and waits for a name', async () => {
  await openEmpty();
  await choose(picked('', '5555 1234'));
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('');
  expect(screen.getByText('+974 5555 1234 · from contacts')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
});

test('a contact with no number fills only the name', async () => {
  await openEmpty();
  await choose(picked('Noor'));
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Noor');
  expect(screen.queryByText(/· from contacts$/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  await screen.findByText("Hasn't joined yet");
  const noor = (await saved())?.groups[0]?.members.find((m) => m.name === 'Noor');
  expect(noor && 'phone' in noor).toBe(false);
});

test('Remove number drops the number but keeps the name', async () => {
  await openEmpty();
  await choose(picked('Sara', '5555 1234'));
  await fireEvent.press(screen.getByRole('button', { name: 'Remove number' }));
  expect(screen.queryByText(/· from contacts$/)).toBeNull();
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Sara');
});

test('a refused permission shows the banner and typing still works', async () => {
  const field = await openEmpty();
  await choose({ kind: 'denied' });
  expect(screen.getByText("Hisabna can't open your contacts. Allow contacts in Settings, or type the name.")).toBeTruthy();
  await fireEvent.changeText(field, 'Omar');
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  expect(await screen.findByText('Omar')).toBeTruthy();
});

test('a cancelled pick changes nothing', async () => {
  const field = await openEmpty();
  await fireEvent.changeText(field, 'Om');
  await choose({ kind: 'cancelled' });
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Om');
  expect(screen.queryByText(/· from contacts$/)).toBeNull();
});

test('the same number twice shows the duplicate message', async () => {
  const base = createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1);
  await open(addMember(base, VILLA, 'Sara', 'sara', 2, '+97455551234'));
  await choose(picked('Sara K', '00974 5555 1234'));
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  expect(await screen.findByText('Sara already has this number in this group.')).toBeTruthy();
});

test('cancelling Which number? drops the previous pick\'s number', async () => {
  await openEmpty();
  await choose(picked('Sara', '5555 1234'));
  await choose(picked('Ali', '6666 0000', '+974 4444 9876'));
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel', hidden: false }));
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Ali');
  expect(screen.queryByText(/· from contacts$/)).toBeNull();
});

test('a second pick replaces the first pick\'s name and number', async () => {
  await openEmpty();
  await choose(picked('Sara', '5555 1234'));
  await choose(picked('', '6666 0000'));
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('');
  expect(screen.getByText('+974 6666 0000 · from contacts')).toBeTruthy();
  expect(screen.queryByText('+974 5555 1234 · from contacts')).toBeNull();
});

test('typing a different person drops the picked number', async () => {
  const field = await openEmpty();
  await choose(picked('Sara', '5555 1234'));
  await fireEvent.changeText(field, '');
  await fireEvent.changeText(field, 'Omar');
  expect(screen.queryByText(/· from contacts$/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  await screen.findByText("Hasn't joined yet");
  const omar = (await saved())?.groups[0]?.members.find((m) => m.name === 'Omar');
  expect(omar && 'phone' in omar).toBe(false);
});

test('an unreadable number is explained in its own place, not as a name error', async () => {
  await openEmpty();
  await choose(picked('Bob', '12'));
  expect(screen.getByText("This phone number can't be read. Check it in your contacts.")).toBeTruthy();
  expect(screen.getByLabelText('Name').props.accessibilityHint).toBeUndefined();
});

test('Remove number also clears the duplicate message', async () => {
  const base = createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1);
  await open(addMember(base, VILLA, 'Sara', 'sara', 2, '+97455551234'));
  await choose(picked('Sara K', '5555 1234'));
  await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
  await screen.findByText('Sara already has this number in this group.');
  await fireEvent.press(screen.getByRole('button', { name: 'Remove number' }));
  expect(screen.queryByText('Sara already has this number in this group.')).toBeNull();
});

test('the same number written two ways is offered once', async () => {
  await openEmpty();
  await choose(picked('Sara', '5555 1234', '+974 5555 1234'));
  expect(screen.queryByText('Which number?')).toBeNull();
  expect(screen.getByText('+974 5555 1234 · from contacts')).toBeTruthy();
});
