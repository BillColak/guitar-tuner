# Guitar Tuner — Design

**Date:** 2026-07-01
**Status:** Approved

## Summary

A browser-based guitar tuner. The user plays a string; the app listens through
the microphone, detects the pitch in real time, and shows how sharp or flat the
note is against the nearest standard-tuning target. Fully client-side — no
backend, deployable as static files.

## Goals

- Live microphone pitch detection with a clear, low-latency readout.
- Auto-detect (chromatic) mode: the user plays any string and the app snaps to
  the nearest note automatically — no tapping required.
- Standard 6-string tuning targets highlighted: E2, A2, D3, G3, B3, E4.
- A horizontal cents meter that turns green when the string is in tune.

## Non-Goals (YAGNI)

- No alternate tunings (Drop D, open tunings, etc.).
- No reference-tone playback.
- No manual string selection / locking.
- No accounts, persistence, or backend.

## Stack

- **Build/tooling:** Vite
- **UI:** React + TypeScript
- **Audio:** Web Audio API (`getUserMedia`, `AudioContext`, `AnalyserNode`)
- **Pitch detection:** [`pitchy`](https://www.npmjs.com/package/pitchy)
  (McLeod Pitch Method) — accurate on monophonic guitar notes, rejects noise and
  octave errors for us with minimal code.
- **Tests:** Vitest

## Core Flow

1. User lands on the tuner and taps **"Start Tuning"**.
2. Browser prompts for microphone permission via `getUserMedia`.
3. Mic stream feeds an `AudioContext` + `AnalyserNode`.
4. On each animation frame, grab the time-domain buffer and run pitch detection
   → `{ frequency (Hz), clarity }`.
5. Convert Hz → nearest note name + octave, and compute the **cents offset** from
   that note's true pitch.
6. Map the detected note to the nearest of the six standard strings and highlight
   it.
7. The horizontal meter renders the cents offset; within ±5 cents of center it
   turns green and reads "In tune".

## Components

Each unit has one purpose, a clear interface, and can be understood in isolation.

### `pitch.ts` (pure, no Web Audio)
The math core — fully unit-testable.
- `A4 = 440` reference constant.
- `frequencyToNote(hz)` → `{ noteName, octave, midi, targetHz }` for the nearest
  equal-tempered note.
- `centsOff(hz, targetHz)` → signed cents (negative = flat, positive = sharp).
- `STANDARD_STRINGS` — table of the six strings with names + frequencies
  (E2 82.41, A2 110.00, D3 146.83, G3 196.00, B3 246.94, E4 329.63).
- `nearestString(midiOrHz)` → which standard string the detected note maps to.

### `useMicrophone()` (hook)
Owns the audio lifecycle: requests the mic, creates/tears down the
`AudioContext` and `AnalyserNode`, exposes `start()` / `stop()` and status
(`idle` | `requesting` | `active` | `denied` | `unsupported`).

### `usePitchDetection(analyser)` (hook)
Runs the `requestAnimationFrame` loop, pulls buffers from the analyser, calls
`pitchy`, and returns `{ frequency, clarity }`. Applies light smoothing/debounce
so the reading doesn't jitter, and gates on a clarity threshold so background
noise/silence doesn't produce garbage.

### `<TunerMeter />`
Horizontal bar with a center target line; a marker slides left (flat) / right
(sharp) based on cents. Shows the cents number and an in-tune (green) state.

### `<StringSelector />`
The six string indicators (E A D G B E); highlights the string currently being
detected.

### `<NoteDisplay />`
Large note name (e.g., "A2") plus the live Hz readout.

### `<App />`
Wires the Start/Stop button, permission and error states, and overall layout.

## Error & Edge Handling

- **Permission denied:** clear message + a retry button.
- **No/weak signal:** idle "Play a string" state, driven by the clarity value.
- **No Web Audio support:** graceful unsupported message.
- **Noise rejection:** ignore frames below the clarity threshold so we don't
  render meaningless notes.
- **Jitter:** smooth the frequency reading across frames.

## Testing

- **Unit (Vitest):** the pure `pitch.ts` functions — `frequencyToNote`,
  `centsOff`, `nearestString` — including known reference values (A4 = 440 → 0
  cents, mid-points, flat/sharp signs, and each standard string frequency). This
  is where a bug would actually mislead the user, so it gets real coverage.
- **Manual:** the audio + DOM glue is thin; verify by running the app and tuning
  against a real or reference tone.

## Deliverable

A runnable Vite dev server (`npm run dev`) showing the tuner, plus a passing
`npm test` for the pitch math.
