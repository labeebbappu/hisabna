import * as Contacts from 'expo-contacts/legacy';
import { Platform } from 'react-native';
import { pickContact } from '../src/contacts';

jest.mock('expo-contacts/legacy', () => ({
  requestPermissionsAsync: jest.fn(),
  presentContactPickerAsync: jest.fn(),
}));

const request = Contacts.requestPermissionsAsync as jest.Mock;
const present = Contacts.presentContactPickerAsync as jest.Mock;

function onPlatform(os: 'ios' | 'android') {
  Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
}

beforeEach(() => {
  request.mockReset().mockResolvedValue({ status: 'granted' });
  present.mockReset();
  onPlatform('ios');
});

test('a cancelled pick returns cancelled', async () => {
  present.mockResolvedValue(null);
  await expect(pickContact()).resolves.toEqual({ kind: 'cancelled' });
});

test('a picker that throws counts as cancelled', async () => {
  present.mockRejectedValue(new Error('boom'));
  await expect(pickContact()).resolves.toEqual({ kind: 'cancelled' });
});

test('Android asks for permission first and reports a refusal', async () => {
  onPlatform('android');
  request.mockResolvedValue({ status: 'denied' });
  await expect(pickContact()).resolves.toEqual({ kind: 'denied' });
  expect(present).not.toHaveBeenCalled();
});

test('iOS opens the picker without asking', async () => {
  present.mockResolvedValue({ name: 'Sara', phoneNumbers: [] });
  await pickContact();
  expect(request).not.toHaveBeenCalled();
});

test('builds the name from first and last name when name is empty', async () => {
  present.mockResolvedValue({ name: '', firstName: 'Sara', lastName: 'K', phoneNumbers: [] });
  await expect(pickContact()).resolves.toEqual({ kind: 'picked', contact: { name: 'Sara K', phones: [] } });
});

test('keeps only phones with a number, label defaulting to "phone"', async () => {
  present.mockResolvedValue({
    name: 'Sara',
    phoneNumbers: [{ label: 'mobile', number: '+974 5555 1234' }, { number: '' }, { digits: '44441234' }],
  });
  await expect(pickContact()).resolves.toEqual({
    kind: 'picked',
    contact: {
      name: 'Sara',
      phones: [
        { label: 'mobile', number: '+974 5555 1234' },
        { label: 'phone', number: '44441234' },
      ],
    },
  });
});
