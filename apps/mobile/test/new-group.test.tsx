import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { setProfile } from '@hisabna/app-core';
import { ME, saved, seed, withProfile } from './helpers/onboarding';
import { doubleTap } from './helpers/double-tap';


beforeEach(async () => {
  await AsyncStorage.clear();
});

test('Create group is disabled while the name is empty', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/groups/new' });
  expect(await screen.findByRole('button', { name: 'Create group' })).toBeDisabled();
});

test('Create group is disabled when the name is longer than 50 characters', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/groups/new' });
  await fireEvent.changeText(await screen.findByLabelText('Group name'), 'a'.repeat(51));
  expect(screen.getByRole('button', { name: 'Create group' })).toBeDisabled();
  expect(screen.getByText('Use 50 characters or fewer.')).toBeTruthy();
});

test('Home type and the profile currency are selected, and You is the owner', async () => {
  await seed(setProfile(withProfile(), { id: ME, name: 'Khalid', defaultCurrency: 'KWD', timeZone: 'Asia/Kuwait' }));
  await renderRouter('./app', { initialUrl: '/groups/new' });
  expect(await screen.findByRole('button', { name: 'Home' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'KWD' })).toBeSelected();
  expect(screen.getByText('You')).toBeTruthy();
  expect(screen.getByText('Owner')).toBeTruthy();
});

test('creating Villa 14 flatmates stores one QAR group with one owner, then opens Add members', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/groups/new' });
  await fireEvent.changeText(await screen.findByLabelText('Group name'), 'Villa 14 flatmates');
  await fireEvent.press(screen.getByRole('button', { name: 'Create group' }));

  const groups = (await saved())?.groups;
  expect(groups).toHaveLength(1);
  const group = groups?.[0];
  expect(group?.name).toBe('Villa 14 flatmates');
  expect(group?.type).toBe('home');
  expect(group?.currency).toBe('QAR');
  expect(group?.members).toEqual([expect.objectContaining({ id: ME, isOwner: true })]);
  expect(screen).toHavePathname(`/groups/${group?.id}/members`);
});

test('the chosen type is stored', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/groups/new' });
  await fireEvent.changeText(await screen.findByLabelText('Group name'), 'Katara weekend');
  await fireEvent.press(screen.getByRole('button', { name: 'Trip' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Create group' }));
  expect((await saved())?.groups[0]?.type).toBe('trip');
});

test('a double tap on Create group stores one group', async () => {
  await seed(withProfile());
  await renderRouter('./app', { initialUrl: '/groups/new' });
  await fireEvent.changeText(await screen.findByLabelText('Group name'), 'Villa 14 flatmates');
  await doubleTap(screen.getByRole('button', { name: 'Create group' }));

  expect(await screen.findByLabelText('Name')).toBeTruthy();
  expect((await saved())?.groups).toHaveLength(1);
});
