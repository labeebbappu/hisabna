import { render, screen } from '@testing-library/react-native';
import { Animated } from 'react-native';

let mockReduced = false;
jest.mock('../src/motion', () => ({ ...jest.requireActual('../src/motion'), useReducedMotion: () => mockReduced }));

import { AmountCursor } from '../src/ui/AmountCursor';

afterEach(() => jest.restoreAllMocks());

test('blinks, and is hidden from screen readers', async () => {
  mockReduced = false;
  const loop = jest.spyOn(Animated, 'loop');
  await render(<AmountCursor height={60} />);
  const cursor = screen.getByTestId('amount-cursor', { includeHiddenElements: true });
  expect(cursor.props.accessibilityElementsHidden).toBe(true);
  expect(cursor.props.importantForAccessibility).toBe('no-hide-descendants');
  expect(loop).toHaveBeenCalled();
});

test('sits close to the digits, pulling back the amount row gap', async () => {
  await render(<AmountCursor height={60} />);
  expect(screen.getByTestId('amount-cursor', { includeHiddenElements: true })).toHaveStyle({ marginLeft: -8 });
});

test('stays solid under Reduce motion', async () => {
  mockReduced = true;
  const loop = jest.spyOn(Animated, 'loop');
  await render(<AmountCursor height={60} />);
  expect(screen.getByTestId('amount-cursor', { includeHiddenElements: true })).toHaveStyle({ opacity: 1 });
  expect(loop).not.toHaveBeenCalled();
});
