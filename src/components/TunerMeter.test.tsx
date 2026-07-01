import { render, screen } from '@testing-library/react';
import { test, expect } from 'vitest';
import { TunerMeter } from './TunerMeter';

test('shows "In tune" when centered', () => {
  render(<TunerMeter cents={0} />);
  expect(screen.getByText('In tune')).toBeInTheDocument();
});

test('shows "Flat" and signed cents when below pitch', () => {
  render(<TunerMeter cents={-20} />);
  expect(screen.getByText('Flat')).toBeInTheDocument();
  expect(screen.getByText('-20 cents')).toBeInTheDocument();
});

test('shows "Sharp" with + sign when above pitch', () => {
  render(<TunerMeter cents={12} />);
  expect(screen.getByText('Sharp')).toBeInTheDocument();
  expect(screen.getByText('+12 cents')).toBeInTheDocument();
});

test('shows idle prompt when no pitch', () => {
  render(<TunerMeter cents={null} />);
  expect(screen.getByText('Play a string')).toBeInTheDocument();
});
