import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { Button } from '../src/ui/Button';
import { Chip } from '../src/ui/Chip';
import { SettledMark } from '../src/ui/SettledMark';
import { MoneyText } from '../src/ui/MoneyText';
import { NumberPad } from '../src/ui/NumberPad';

test('MoneyText says the direction in words', async () => {
  await render(<MoneyText minor={4334n} currency="QAR" direction="owe" />);
  expect(screen.getByText(/You owe/)).toBeTruthy();
  expect(screen.getByText(/QAR 43\.34/)).toBeTruthy();
});

test('MoneyText for money owed to you', async () => {
  await render(<MoneyText minor={-500n} currency="QAR" direction="owed" />);
  expect(screen.getByText(/You are owed/)).toBeTruthy();
  expect(screen.getByText(/QAR 5\.00/)).toBeTruthy();
});

test('a disabled Button does not call onPress', async () => {
  const onPress = jest.fn();
  await render(<Button label="Save" onPress={onPress} variant="primary" disabled />);
  await fireEvent.press(screen.getByLabelText('Save'));
  expect(onPress).not.toHaveBeenCalled();
});

test('an enabled Button calls onPress', async () => {
  const onPress = jest.fn();
  await render(<Button label="Save" onPress={onPress} variant="primary" />);
  await fireEvent.press(screen.getByLabelText('Save'));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('NumberPad sends back when Delete is pressed', async () => {
  const onKey = jest.fn();
  await render(<NumberPad onKey={onKey} />);
  await fireEvent.press(screen.getByLabelText('Delete'));
  expect(onKey).toHaveBeenCalledWith('back');
});

test('NumberPad sends digits and the decimal point', async () => {
  const onKey = jest.fn();
  await render(<NumberPad onKey={onKey} />);
  await fireEvent.press(screen.getByLabelText('7'));
  await fireEvent.press(screen.getByLabelText('Decimal point'));
  expect(onKey.mock.calls).toEqual([['7'], ['.']]);
});

test('a selected Chip shows a check, not only a colour', async () => {
  await render(<Chip label="Home" icon="home" selected onPress={() => {}} />);
  expect(screen.getByTestId('chip-check', { includeHiddenElements: true })).toBeTruthy();
});

test('an unselected Chip shows no check', async () => {
  await render(<Chip label="Trip" selected={false} onPress={() => {}} />);
  expect(screen.queryByTestId('chip-check', { includeHiddenElements: true })).toBeNull();
});

test('SettledMark springs in from zero when it starts celebrating after mounting', async () => {
  const view = await render(<SettledMark celebrate={false} />);
  await view.rerender(<SettledMark celebrate />);
  const scale = (StyleSheet.flatten(screen.getByTestId('settled-check', { includeHiddenElements: true }).props.style).transform as { scale: number }[])[0]?.scale;
  expect(scale).toBeLessThan(1);
});
