import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { UndoBar } from '../src/ui/UndoBar';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('times out after 5 seconds, once, and Undo does nothing after that', async () => {
  const onUndo = jest.fn();
  const onTimeout = jest.fn();
  await render(<UndoBar text="Deleted 'Karahi dinner'." onUndo={onUndo} onTimeout={onTimeout} />);
  expect(screen.getByText("Deleted 'Karahi dinner'.")).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(4900);
  });
  expect(onTimeout).not.toHaveBeenCalled();
  await act(async () => {
    jest.advanceTimersByTime(200);
  });
  expect(onTimeout).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByLabelText('Undo'));
  expect(onUndo).not.toHaveBeenCalled();
});

test('Undo works once and stops the timeout', async () => {
  const onUndo = jest.fn();
  const onTimeout = jest.fn();
  await render(<UndoBar text="Deleted 'Karahi dinner'." onUndo={onUndo} onTimeout={onTimeout} />);
  await fireEvent.press(screen.getByLabelText('Undo'));
  await fireEvent.press(screen.getByLabelText('Undo'));
  await act(async () => {
    jest.advanceTimersByTime(6000);
  });
  expect(onUndo).toHaveBeenCalledTimes(1);
  expect(onTimeout).not.toHaveBeenCalled();
});
