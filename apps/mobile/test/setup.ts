import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

// jest-expo's expo-crypto mock returns undefined from randomUUID; give each call a unique id.
jest.mock('expo-crypto', () => {
  let n = 0;
  return { randomUUID: () => `id-${++n}` };
});

// expo-contacts' native module can't load under Jest. Screens only reach it through src/contacts,
// which picks nothing by default; tests that pick a contact mock src/contacts themselves.
jest.mock('expo-contacts/legacy', () => ({
  requestPermissionsAsync: jest.fn(async () => ({ status: 'denied' })),
  presentContactPickerAsync: jest.fn(async () => null),
}));

// Print, sharing and file-system native modules can't load under Jest. Screens reach them only through
// src/statement/share, which tests of those screens mock; these defaults keep everything else loading.
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn(async () => ({ uri: 'file:///cache/test.pdf' })) }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(async () => false), shareAsync: jest.fn(async () => undefined) }));
jest.mock('expo-file-system', () => ({ File: class {}, Paths: { cache: { uri: 'file:///cache' } } }));
