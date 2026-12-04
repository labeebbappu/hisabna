import type { AppState } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import { shareStatement } from '../src/statement/share';
import { GROUP_ID, noEntries, OMAR, SARA, save, villa14 } from './helpers/settle';

jest.mock('../src/statement/share', () => ({ shareStatement: jest.fn() }));
const share = shareStatement as jest.Mock;

/** Villa 14 where Sara has a saved number. */
function withSaraPhone(): AppState {
  const s = villa14();
  return {
    ...s,
    groups: s.groups.map((g) => ({
      ...g,
      members: g.members.map((m) => (m.id === SARA ? { ...m, phone: '+97455551234' } : m)),
    })),
  };
}

async function openStatements(state: AppState = withSaraPhone()) {
  await save(state);
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/statements` });
  await screen.findByText('Send statements');
}

beforeEach(async () => {
  await AsyncStorage.clear();
  share.mockReset().mockResolvedValue('shared');
});

test('Balances opens Send statements', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/balances` });
  await fireEvent.press(await screen.findByRole('button', { name: 'Send statements' }));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/statements`);
});

test('Balances hides the button when everyone is settled', async () => {
  await save(noEntries());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/balances` });
  await screen.findByText('Simplify debts');
  expect(screen.queryByRole('button', { name: 'Send statements' })).toBeNull();
});

test("lists Sara and Omar with amounts and Sara's number, not You", async () => {
  await openStatements();
  const sara = screen.getByTestId(`statement-${SARA}`);
  expect(within(sara).getByText('Sara')).toBeTruthy();
  expect(within(sara).getByText('+974 5555 1234')).toBeTruthy();
  expect(within(sara).getByText('QAR 96.67')).toBeTruthy();
  const omar = screen.getByTestId(`statement-${OMAR}`);
  expect(within(omar).getByText('QAR 53.33')).toBeTruthy();
  expect(screen.queryByText('You')).toBeNull();
  expect(screen.getAllByRole('button', { name: 'Send' })).toHaveLength(2);
});

test("Send shares that person's statement and marks the row Shared", async () => {
  await openStatements();
  const omar = screen.getByTestId(`statement-${OMAR}`);
  await fireEvent.press(within(omar).getByRole('button', { name: 'Send' }));
  expect(share).toHaveBeenCalledTimes(1);
  expect(share.mock.calls[0]?.[0]).toMatchObject({ personName: 'Omar', balanceLine: 'Omar owes QAR 53.33 in total' });
  expect(await within(omar).findByText('Shared')).toBeTruthy();
});

test('a failed share shows the error and keeps Send', async () => {
  share.mockResolvedValue('failed');
  await openStatements();
  const omar = screen.getByTestId(`statement-${OMAR}`);
  await fireEvent.press(within(omar).getByRole('button', { name: 'Send' }));
  expect(await screen.findByText("Couldn't make the statement. Try again.")).toBeTruthy();
  expect(within(omar).getByRole('button', { name: 'Send' })).toBeEnabled();
});

test('while one statement is preparing, every Send waits', async () => {
  let finish: (v: string) => void = () => {};
  share.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  await openStatements();
  const omar = screen.getByTestId(`statement-${OMAR}`);
  await fireEvent.press(within(omar).getByRole('button', { name: 'Send' }));
  expect(within(omar).getByText('Preparing…')).toBeTruthy();
  const sara = screen.getByTestId(`statement-${SARA}`);
  await fireEvent.press(within(sara).getByRole('button', { name: 'Send' }));
  await fireEvent.press(within(omar).getByRole('button', { name: 'Preparing…' }));
  expect(share).toHaveBeenCalledTimes(1);
  await act(async () => finish('shared'));
});

test('the empty state when nobody has money to settle', async () => {
  await save(noEntries());
  await renderRouter('./app', { initialUrl: `/groups/${GROUP_ID}/statements` });
  expect(await screen.findByText('Everyone is settled. There are no statements to send.')).toBeTruthy();
});

test('an error while building a statement shows the error and frees every Send', async () => {
  share.mockRejectedValue(new Error('boom'));
  await openStatements();
  const omar = screen.getByTestId(`statement-${OMAR}`);
  await fireEvent.press(within(omar).getByRole('button', { name: 'Send' }));
  expect(await screen.findByText("Couldn't make the statement. Try again.")).toBeTruthy();
  for (const send of screen.getAllByRole('button', { name: 'Send' })) expect(send).toBeEnabled();
});
