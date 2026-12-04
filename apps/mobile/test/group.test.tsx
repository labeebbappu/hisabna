import { deleteEntry, deserialize } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';
import { STATE_KEY } from '../src/store';
import { doubleTap } from './helpers/double-tap';
import { GROUP_ID, noEntries, onlyMe, save, villa14 } from './helpers/settle';

beforeEach(async () => {
  await AsyncStorage.clear();
});

const url = `/groups/${GROUP_ID}`;

test('shows my balance and the entries, newest first and grouped by day', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url });
  expect(await screen.findByText('Villa 14 flatmates')).toBeTruthy();
  expect(screen.getByText('QAR 43.34')).toBeTruthy();
  expect(screen.getByText('↑ You owe Sara')).toBeTruthy();

  const karahi = screen.getByLabelText(/^Karahi dinner/);
  expect(within(karahi).getByText('You paid QAR 100.00')).toBeTruthy();
  expect(within(karahi).getByText(/You lent/)).toBeTruthy();
  const groceries = screen.getByLabelText(/^Groceries/);
  expect(within(groceries).getByText('Omar paid QAR 90.00')).toBeTruthy();

  const order = screen.getAllByText(/^(Today|Yesterday|Groceries|Kahramaa bill|Karahi dinner)$/).map((n) => n.props.children);
  expect(order).toEqual(['Today', 'Groceries', 'Yesterday', 'Kahramaa bill', 'Karahi dinner']);
  expect(screen.getByLabelText('Add expense')).toBeTruthy();
});

test('Settle up and the Balances chip open Balances', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url });
  await fireEvent.press(await screen.findByLabelText('Settle up'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/balances`);
});

test('the Members chip opens Members', async () => {
  await save(villa14());
  await renderRouter('./app', { initialUrl: url });
  await fireEvent.press(await screen.findByLabelText('Members'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/members`);
});

test('with only you it says so and hides Add expense', async () => {
  await save(onlyMe());
  await renderRouter('./app', { initialUrl: url });
  expect(await screen.findByText("You're the only one here. Add members or share the link.")).toBeTruthy();
  expect(screen.getByLabelText('Add members')).toBeTruthy();
  expect(screen.queryByLabelText('Add expense')).toBeNull();
  expect(screen.queryByLabelText('Settle up')).toBeNull();
});

test('with no entries it asks for the first expense', async () => {
  await save(noEntries());
  await renderRouter('./app', { initialUrl: url });
  expect(await screen.findByText('No expenses yet. Add the first one.')).toBeTruthy();
  expect(screen.queryByLabelText('Settle up')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Add expense'));
  expect(screen).toHavePathname(`/groups/${GROUP_ID}/expense/new`);
});

describe('fixing mistakes', () => {
  const stored = async () => deserialize((await AsyncStorage.getItem(STATE_KEY)) ?? '');

  test('pressing a row opens its detail', async () => {
    await save(villa14());
    await renderRouter('./app', { initialUrl: url });
    await fireEvent.press(await screen.findByLabelText(/^Karahi dinner/));
    expect(screen).toHavePathname(`/groups/${GROUP_ID}/entries/karahi`);
  });

  test('a deleted entry is not listed; Deleted (1) opens to restore it', async () => {
    await save(deleteEntry(villa14(), 'karahi', Date.UTC(2026, 11, 4, 16, 40)));
    await renderRouter('./app', { initialUrl: url });
    expect(await screen.findByText('Groceries')).toBeTruthy();
    expect(screen.queryByText('Karahi dinner')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Deleted (1)'));
    expect(screen.getByText('Karahi dinner')).toBeTruthy();
    expect(screen.getByText('QAR 100.00 · Deleted 4 Dec, 7:40 pm')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Restore Karahi dinner'));
    expect(screen.queryByLabelText('Deleted (1)')).toBeNull();
    expect(screen.getByLabelText(/^Karahi dinner/)).toBeTruthy();
    const restored = (await stored()).entries.find((e) => e.id === 'karahi');
    expect(restored?.deletedAt).toBeUndefined();
  });

  test('after a delete the Undo bar names the entry, and Undo restores it once', async () => {
    await save(deleteEntry(villa14(), 'karahi', 60));
    await renderRouter('./app', { initialUrl: `${url}?deleted=karahi` });
    expect(await screen.findByText("Deleted 'Karahi dinner'.")).toBeTruthy();
    await doubleTap(screen.getByLabelText('Undo'));
    expect(screen.queryByText("Deleted 'Karahi dinner'.")).toBeNull();
    // The bar is for that one delete: the link no longer asks for it.
    expect(screen).toHaveSearchParams({ groupId: GROUP_ID });
    expect(screen.getByLabelText(/^Karahi dinner/)).toBeTruthy();
    const karahi = (await stored()).entries.find((e) => e.id === 'karahi');
    expect(karahi?.history?.filter((h) => h.kind === 'restored')).toHaveLength(1);
  });

  test('no Undo bar for an entry that is not deleted', async () => {
    await save(villa14());
    await renderRouter('./app', { initialUrl: `${url}?deleted=karahi` });
    expect(await screen.findByText('Groceries')).toBeTruthy();
    expect(screen.queryByLabelText('Undo')).toBeNull();
  });

  test('with every entry deleted it asks for the first expense and lists Deleted', async () => {
    let s = villa14();
    for (const id of ['karahi', 'kahramaa', 'groceries']) s = deleteEntry(s, id, 60);
    await save(s);
    await renderRouter('./app', { initialUrl: url });
    expect(await screen.findByText('No expenses yet. Add the first one.')).toBeTruthy();
    expect(screen.getByLabelText('Deleted (3)')).toBeTruthy();
    expect(screen.queryByText('Your balance')).toBeNull();
  });
});
