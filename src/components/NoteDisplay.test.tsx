import { render, screen } from '@testing-library/react';
import { test, expect } from 'vitest';
import { NoteDisplay } from './NoteDisplay';

test('renders note name and frequency', () => {
  render(<NoteDisplay note="A2" frequency={110.0} />);
  expect(screen.getByTestId('note-name')).toHaveTextContent('A2');
  expect(screen.getByTestId('note-hz')).toHaveTextContent('110.0 Hz');
});

test('renders placeholder when idle', () => {
  render(<NoteDisplay note={null} frequency={null} />);
  expect(screen.getByTestId('note-name')).toHaveTextContent('—');
});
