import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../src/ui/Button';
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
