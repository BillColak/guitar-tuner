import { describe, test, expect } from 'vitest';
import {
  midiToFrequency,
  frequencyToNote,
  centsOff,
  nearestString,
  STANDARD_STRINGS,
} from './pitch';

describe('midiToFrequency', () => {
  test('A4 (midi 69) = 440 Hz', () => expect(midiToFrequency(69)).toBeCloseTo(440, 5));
  test('A2 (midi 45) = 110 Hz', () => expect(midiToFrequency(45)).toBeCloseTo(110, 3));
});

describe('frequencyToNote', () => {
  test('440 → A4', () => {
    const n = frequencyToNote(440);
    expect(n.noteName).toBe('A');
    expect(n.octave).toBe(4);
    expect(n.midi).toBe(69);
    expect(n.targetHz).toBeCloseTo(440, 5);
  });
  test('82.41 → E2', () => {
    const n = frequencyToNote(82.41);
    expect(n.noteName).toBe('E');
    expect(n.octave).toBe(2);
    expect(n.midi).toBe(40);
  });
  test('329.63 → E4', () => {
    const n = frequencyToNote(329.63);
    expect(n.noteName).toBe('E');
    expect(n.octave).toBe(4);
    expect(n.midi).toBe(64);
  });
});

describe('centsOff', () => {
  test('exact pitch = 0 cents', () => expect(centsOff(440, 440)).toBeCloseTo(0, 6));
  test('one semitone above ≈ +100 cents', () =>
    expect(centsOff(midiToFrequency(70), 440)).toBeCloseTo(100, 3));
  test('flat reads negative', () => expect(centsOff(438, 440)).toBeLessThan(0));
  test('sharp reads positive', () => expect(centsOff(442, 440)).toBeGreaterThan(0));
});

describe('nearestString', () => {
  test('midi 45 → A2', () => expect(nearestString(45).name).toBe('A2'));
  test('midi 64 → E4', () => expect(nearestString(64).name).toBe('E4'));
  test('midi 41 → E2 (closest)', () => expect(nearestString(41).name).toBe('E2'));
  test('has six strings', () => expect(STANDARD_STRINGS).toHaveLength(6));
});
