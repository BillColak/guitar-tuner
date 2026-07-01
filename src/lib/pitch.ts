export const A4 = 440;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export interface NoteInfo {
  noteName: string;
  octave: number;
  midi: number;
  targetHz: number;
}

export interface GuitarString {
  name: string;
  note: string;
  octave: number;
  midi: number;
  frequency: number;
}

// MIDI 69 = A4 = 440 Hz. freq = 440 * 2^((midi - 69) / 12)
export function midiToFrequency(midi: number): number {
  return A4 * Math.pow(2, (midi - 69) / 12);
}

export function frequencyToNote(hz: number): NoteInfo {
  const midi = Math.round(69 + 12 * Math.log2(hz / A4));
  const noteName = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return { noteName, octave, midi, targetHz: midiToFrequency(midi) };
}

// Signed cents: negative = flat, positive = sharp.
export function centsOff(hz: number, targetHz: number): number {
  return 1200 * Math.log2(hz / targetHz);
}

export const STANDARD_STRINGS: GuitarString[] = [
  { name: 'E2', note: 'E', octave: 2, midi: 40, frequency: 82.41 },
  { name: 'A2', note: 'A', octave: 2, midi: 45, frequency: 110.0 },
  { name: 'D3', note: 'D', octave: 3, midi: 50, frequency: 146.83 },
  { name: 'G3', note: 'G', octave: 3, midi: 55, frequency: 196.0 },
  { name: 'B3', note: 'B', octave: 3, midi: 59, frequency: 246.94 },
  { name: 'E4', note: 'E', octave: 4, midi: 64, frequency: 329.63 },
];

export function nearestString(midi: number): GuitarString {
  return STANDARD_STRINGS.reduce((best, s) =>
    Math.abs(s.midi - midi) < Math.abs(best.midi - midi) ? s : best,
  );
}
