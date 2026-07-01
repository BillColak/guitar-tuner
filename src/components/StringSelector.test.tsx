import { render, screen } from '@testing-library/react';
import { test, expect } from 'vitest';
import { StringSelector } from './StringSelector';

test('renders all six strings', () => {
  render(<StringSelector activeMidi={null} />);
  expect(screen.getByTestId('string-selector').children).toHaveLength(6);
});

test('highlights the nearest string to the detected note', () => {
  render(<StringSelector activeMidi={45} />); // A2
  expect(screen.getByTestId('string-A2')).toHaveAttribute('data-active', 'true');
  expect(screen.getByTestId('string-E2')).toHaveAttribute('data-active', 'false');
});

test('highlights E4 (not E2) for the high E string', () => {
  render(<StringSelector activeMidi={64} />); // E4
  expect(screen.getByTestId('string-E4')).toHaveAttribute('data-active', 'true');
  expect(screen.getByTestId('string-E2')).toHaveAttribute('data-active', 'false');
});

test('highlights nothing when idle', () => {
  render(<StringSelector activeMidi={null} />);
  expect(screen.getByTestId('string-A2')).toHaveAttribute('data-active', 'false');
});
