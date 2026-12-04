import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { createGroup } from '@hisabna/app-core';
import { seed, villa, VILLA, villaAndSettled, withProfile } from './helpers/onboarding';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('with no groups it shows the empty state', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('No groups yet')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Create a group' })).toBeTruthy();
  expect(screen.queryByText('Join with a link or code')).toBeNull();
});

test('Create a group opens New group', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Create a group' }));
  expect(screen).toHavePathname('/groups/new');
});

test('with Villa 14 it shows the overall line and the group card', async () => {
  await seed(villa());
  await renderRouter('./app', { initialUrl: '/' });
  // The overall card reads the whole sentence; on screen it is the words above a large total.
  expect(await screen.findByLabelText('Overall, you owe QAR 43.34')).toBeTruthy();
  expect(screen.getByText('Overall, you owe')).toBeTruthy();
  expect(screen.getByText('Villa 14 flatmates')).toBeTruthy();
  expect(screen.getByText('Home · 3 members')).toBeTruthy();
  // The card shows the amount with the direction words under it, and says both in its label.
  expect(screen.getByText('↑ You owe')).toBeTruthy();
  expect(screen.getByRole('button', { name: /^Villa 14 flatmates, Home · 3 members, You owe QAR 43\.34$/ })).toBeTruthy();
  expect(screen.getByText('You pay Sara')).toBeTruthy();
});

test('a group card opens the group', async () => {
  await seed(villa());
  await renderRouter('./app', { initialUrl: '/' });
  await fireEvent.press(await screen.findByRole('button', { name: /^Villa 14 flatmates/ }));
  expect(screen).toHavePathname(`/groups/${VILLA}`);
});

test('the create icon opens New group', async () => {
  await seed(villa());
  await renderRouter('./app', { initialUrl: '/' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Create group' }));
  expect(screen).toHavePathname('/groups/new');
});

test('a new group with no entries shows as a card with no balance', async () => {
  await seed(createGroup(withProfile(), { name: 'Katara weekend', type: 'trip', currency: 'QAR' }, 'katara', 1));
  await renderRouter('./app', { initialUrl: '/' });
  expect(await screen.findByText('Katara weekend')).toBeTruthy();
  expect(screen.getByText('Trip · 1 member')).toBeTruthy();
  expect(screen.getByText('You are all settled up')).toBeTruthy();
  expect(screen.getByText('Settled up')).toBeTruthy();
  expect(screen.queryByText(/^Settled groups/)).toBeNull();
});

test('settled groups sit in a collapsed section that opens on tap', async () => {
  await seed(villaAndSettled());
  await renderRouter('./app', { initialUrl: '/' });
  const toggle = await screen.findByRole('button', { name: 'Settled groups (1)' });
  expect(toggle).toBeCollapsed();
  expect(screen.queryByText('Corniche picnic')).toBeNull();
  await fireEvent.press(toggle);
  expect(screen.getByText('Corniche picnic')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Settled groups (1)' })).toBeExpanded();
});
