# Guitar Tuner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based guitar tuner that listens through the microphone, detects pitch in real time, and shows how sharp/flat a string is against standard tuning.

**Architecture:** Fully client-side Vite + React + TypeScript SPA. Web Audio API captures the mic into an `AnalyserNode`; the `pitchy` library converts each audio frame into a frequency + clarity; pure math in `pitch.ts` maps frequency → note + cents offset + nearest standard string; presentational React components render a horizontal cents meter, the detected note, and the six string indicators.

**Tech Stack:** Vite 5, React 18, TypeScript 5 (strict), `pitchy` 4 (McLeod Pitch Method), Vitest + Testing Library (jsdom).

## Global Constraints

- Package manager: `npm`. Module type: ESM (`"type": "module"`).
- TypeScript `strict: true`, `noUnusedLocals`, `noUnusedParameters` — no `any` leaks.
- Standard tuning only. Targets: E2 82.41, A2 110.00, D3 146.83, G3 196.00, B3 246.94, E4 329.63 Hz.
- Reference pitch: `A4 = 440 Hz`.
- "In tune" tolerance: within ±5 cents.
- Chromatic auto-detect — no manual string selection, no alternate tunings, no reference-tone playback, no backend (all YAGNI per spec).
- Unit tests cover the pure math in `pitch.ts` and the presentational components. Audio hooks are verified by type-check + manual run (per spec).

---

## File Structure

- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` — scaffold/config
- `src/main.tsx` — React entry point
- `src/App.tsx` — top-level wiring, start/stop, permission/error states, layout
- `src/App.css` — styles
- `src/lib/pitch.ts` — pure pitch math (no Web Audio); **pitch.test.ts** alongside
- `src/hooks/useMicrophone.ts` — mic + AudioContext + AnalyserNode lifecycle
- `src/hooks/usePitchDetection.ts` — rAF loop, pitchy, smoothing, clarity gating
- `src/components/TunerMeter.tsx` — horizontal cents meter (+ test)
- `src/components/NoteDisplay.tsx` — big note name + Hz (+ test)
- `src/components/StringSelector.tsx` — six string indicators (+ test)
- `src/test/setup.ts` — Testing Library jest-dom setup

---

## Task 1: Scaffold project + config + test infra

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/App.tsx` (placeholder), `src/test/setup.ts`, `src/test/smoke.test.ts`, `.gitignore`

**Interfaces:**
- Produces: a runnable Vite dev server and a working `npm test` (Vitest + jsdom + Testing Library).

- [ ] **Step 1: Create `.gitignore`**

```
node_modules
dist
*.local
.DS_Store
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "guitar-tuner",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "pitchy": "^4.1.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.1",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "jsdom": "^25.0.0",
    "typescript": "^5.5.4",
    "vite": "^5.4.2",
    "vitest": "^2.0.5"
  }
}
```

- [ ] **Step 3: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <title>Guitar Tuner</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"]
}
```

- [ ] **Step 5: Create `vite.config.ts`**

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

- [ ] **Step 6: Create `src/test/setup.ts`**

```ts
import '@testing-library/jest-dom';
```

- [ ] **Step 7: Create placeholder `src/App.tsx`**

```tsx
export default function App() {
  return <h1>Guitar Tuner</h1>;
}
```

- [ ] **Step 8: Create `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 9: Create `src/test/smoke.test.ts`**

```ts
import { test, expect } from 'vitest';

test('vitest is wired up', () => {
  expect(1 + 1).toBe(2);
});
```

- [ ] **Step 10: Install dependencies**

Run: `npm install`
Expected: completes without errors; `node_modules` created.

- [ ] **Step 11: Run the test suite**

Run: `npm test`
Expected: PASS — 1 test passed (`smoke.test.ts`).

- [ ] **Step 12: Verify the build type-checks**

Run: `npm run build`
Expected: `tsc` reports no errors and `vite build` writes `dist/`.

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "chore: scaffold vite + react + ts guitar tuner with vitest"
```

---

## Task 2: Pitch math (`pitch.ts`)

**Files:**
- Create: `src/lib/pitch.ts`
- Test: `src/lib/pitch.test.ts`

**Interfaces:**
- Produces:
  - `const A4 = 440`
  - `midiToFrequency(midi: number): number`
  - `interface NoteInfo { noteName: string; octave: number; midi: number; targetHz: number }`
  - `frequencyToNote(hz: number): NoteInfo`
  - `centsOff(hz: number, targetHz: number): number`
  - `interface GuitarString { name: string; note: string; octave: number; midi: number; frequency: number }`
  - `const STANDARD_STRINGS: GuitarString[]`
  - `nearestString(midi: number): GuitarString`

- [ ] **Step 1: Write the failing test — `src/lib/pitch.test.ts`**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/pitch.test.ts`
Expected: FAIL — cannot resolve `./pitch` (module not found).

- [ ] **Step 3: Write `src/lib/pitch.ts`**

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/pitch.test.ts`
Expected: PASS — all tests green.

- [ ] **Step 5: Commit**

```bash
git add src/lib/pitch.ts src/lib/pitch.test.ts
git commit -m "feat: add pure pitch math (note, cents, nearest string)"
```

---

## Task 3: `<TunerMeter />` component

**Files:**
- Create: `src/components/TunerMeter.tsx`
- Test: `src/components/TunerMeter.test.tsx`

**Interfaces:**
- Consumes: nothing from other modules.
- Produces: `TunerMeter({ cents }: { cents: number | null })`. `cents === null` = idle. In tune when `|cents| <= 5`.

- [ ] **Step 1: Write the failing test — `src/components/TunerMeter.test.tsx`**

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/TunerMeter.test.tsx`
Expected: FAIL — cannot resolve `./TunerMeter`.

- [ ] **Step 3: Write `src/components/TunerMeter.tsx`**

```tsx
export const IN_TUNE_CENTS = 5;

interface TunerMeterProps {
  cents: number | null;
}

export function TunerMeter({ cents }: TunerMeterProps) {
  const active = cents != null;
  const clamped = active ? Math.max(-50, Math.min(50, cents)) : 0;
  const percent = 50 + clamped; // -50 → 0%, 0 → 50%, +50 → 100%
  const inTune = active && Math.abs(cents) <= IN_TUNE_CENTS;

  const status = !active
    ? 'Play a string'
    : inTune
      ? 'In tune'
      : cents < 0
        ? 'Flat'
        : 'Sharp';

  return (
    <div className="meter" data-testid="tuner-meter" data-in-tune={inTune}>
      <div className="meter-track">
        <div className="meter-center-line" />
        <div
          className="meter-marker"
          data-testid="meter-marker"
          style={{ left: `${percent}%` }}
        />
      </div>
      <div className="meter-readout">
        {active ? `${cents > 0 ? '+' : ''}${Math.round(cents)} cents` : '—'}
      </div>
      <div className="meter-status">{status}</div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/TunerMeter.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/TunerMeter.tsx src/components/TunerMeter.test.tsx
git commit -m "feat: add TunerMeter cents display component"
```

---

## Task 4: `<NoteDisplay />` component

**Files:**
- Create: `src/components/NoteDisplay.tsx`
- Test: `src/components/NoteDisplay.test.tsx`

**Interfaces:**
- Produces: `NoteDisplay({ note, frequency }: { note: string | null; frequency: number | null })`.

- [ ] **Step 1: Write the failing test — `src/components/NoteDisplay.test.tsx`**

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/NoteDisplay.test.tsx`
Expected: FAIL — cannot resolve `./NoteDisplay`.

- [ ] **Step 3: Write `src/components/NoteDisplay.tsx`**

```tsx
interface NoteDisplayProps {
  note: string | null;
  frequency: number | null;
}

export function NoteDisplay({ note, frequency }: NoteDisplayProps) {
  return (
    <div className="note-display">
      <div className="note-name" data-testid="note-name">{note ?? '—'}</div>
      <div className="note-hz" data-testid="note-hz">
        {frequency != null ? `${frequency.toFixed(1)} Hz` : ''}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/NoteDisplay.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/NoteDisplay.tsx src/components/NoteDisplay.test.tsx
git commit -m "feat: add NoteDisplay component"
```

---

## Task 5: `<StringSelector />` component

**Files:**
- Create: `src/components/StringSelector.tsx`
- Test: `src/components/StringSelector.test.tsx`

**Interfaces:**
- Consumes: `STANDARD_STRINGS`, `nearestString` from `../lib/pitch`.
- Produces: `StringSelector({ activeMidi }: { activeMidi: number | null })`.

- [ ] **Step 1: Write the failing test — `src/components/StringSelector.test.tsx`**

```tsx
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

test('highlights nothing when idle', () => {
  render(<StringSelector activeMidi={null} />);
  expect(screen.getByTestId('string-A2')).toHaveAttribute('data-active', 'false');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/StringSelector.test.tsx`
Expected: FAIL — cannot resolve `./StringSelector`.

- [ ] **Step 3: Write `src/components/StringSelector.tsx`**

```tsx
import { STANDARD_STRINGS, nearestString } from '../lib/pitch';

interface StringSelectorProps {
  activeMidi: number | null;
}

export function StringSelector({ activeMidi }: StringSelectorProps) {
  const active = activeMidi != null ? nearestString(activeMidi) : null;
  return (
    <div className="string-selector" data-testid="string-selector">
      {STANDARD_STRINGS.map((s) => (
        <div
          key={s.name}
          className="string-dot"
          data-testid={`string-${s.name}`}
          data-active={active?.name === s.name}
        >
          <span className="string-note">{s.note}</span>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/StringSelector.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/StringSelector.tsx src/components/StringSelector.test.tsx
git commit -m "feat: add StringSelector component"
```

---

## Task 6: `useMicrophone()` hook

**Files:**
- Create: `src/hooks/useMicrophone.ts`

**Interfaces:**
- Produces:
  - `type MicStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported'`
  - `interface Microphone { status: MicStatus; analyser: AnalyserNode | null; start: () => Promise<void>; stop: () => void }`
  - `useMicrophone(): Microphone`
- Note: no unit test — Web Audio isn't available in jsdom. Verified by type-check now and manual run in Task 8 (per spec).

- [ ] **Step 1: Write `src/hooks/useMicrophone.ts`**

```ts
import { useCallback, useRef, useState } from 'react';

export type MicStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported';

export interface Microphone {
  status: MicStatus;
  analyser: AnalyserNode | null;
  start: () => Promise<void>;
  stop: () => void;
}

export function useMicrophone(): Microphone {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined') {
      setStatus('unsupported');
      return;
    }
    setStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const node = ctx.createAnalyser();
      node.fftSize = 4096; // long enough window to resolve low E (82 Hz) reliably
      source.connect(node);
      setAnalyser(node);
      setStatus('active');
    } catch {
      setStatus('denied');
    }
  }, []);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    void ctxRef.current?.close();
    streamRef.current = null;
    ctxRef.current = null;
    setAnalyser(null);
    setStatus('idle');
  }, []);

  return { status, analyser, start, stop };
}
```

- [ ] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useMicrophone.ts
git commit -m "feat: add useMicrophone audio lifecycle hook"
```

---

## Task 7: `usePitchDetection()` hook

**Files:**
- Create: `src/hooks/usePitchDetection.ts`

**Interfaces:**
- Consumes: an `AnalyserNode | null` (from `useMicrophone`), `pitchy`'s `PitchDetector`.
- Produces:
  - `interface PitchReading { frequency: number | null; clarity: number }`
  - `usePitchDetection(analyser: AnalyserNode | null): PitchReading`
- `frequency` is `null` until a confident (clarity ≥ 0.9) pitch is found; smoothed with an exponential moving average to reduce jitter.
- Note: no unit test — depends on Web Audio + rAF. Verified by type-check now and manual run in Task 8.

- [ ] **Step 1: Write `src/hooks/usePitchDetection.ts`**

```ts
import { useEffect, useRef, useState } from 'react';
import { PitchDetector } from 'pitchy';

const CLARITY_THRESHOLD = 0.9;
const SMOOTHING = 0.15; // EMA factor: higher = snappier, lower = smoother

export interface PitchReading {
  frequency: number | null;
  clarity: number;
}

export function usePitchDetection(analyser: AnalyserNode | null): PitchReading {
  const [reading, setReading] = useState<PitchReading>({ frequency: null, clarity: 0 });
  const smoothed = useRef<number | null>(null);

  useEffect(() => {
    if (!analyser) {
      smoothed.current = null;
      setReading({ frequency: null, clarity: 0 });
      return;
    }

    const detector = PitchDetector.forFloat32Array(analyser.fftSize);
    const input = new Float32Array(detector.inputLength);
    const sampleRate = analyser.context.sampleRate;
    let raf = 0;

    const tick = () => {
      analyser.getFloatTimeDomainData(input);
      const [pitch, clarity] = detector.findPitch(input, sampleRate);

      if (clarity >= CLARITY_THRESHOLD && pitch > 0) {
        smoothed.current =
          smoothed.current == null
            ? pitch
            : smoothed.current + SMOOTHING * (pitch - smoothed.current);
        setReading({ frequency: smoothed.current, clarity });
      } else {
        smoothed.current = null;
        setReading({ frequency: null, clarity });
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [analyser]);

  return reading;
}
```

- [ ] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/usePitchDetection.ts
git commit -m "feat: add usePitchDetection rAF loop with smoothing"
```

---

## Task 8: Wire up `<App />` + styles + full verification

**Files:**
- Modify: `src/App.tsx` (replace placeholder)
- Create: `src/App.css`

**Interfaces:**
- Consumes: `useMicrophone`, `usePitchDetection`, `frequencyToNote`, `centsOff`, `TunerMeter`, `NoteDisplay`, `StringSelector`.

- [ ] **Step 1: Replace `src/App.tsx`**

```tsx
import { useMicrophone } from './hooks/useMicrophone';
import { usePitchDetection } from './hooks/usePitchDetection';
import { frequencyToNote, centsOff } from './lib/pitch';
import { TunerMeter } from './components/TunerMeter';
import { NoteDisplay } from './components/NoteDisplay';
import { StringSelector } from './components/StringSelector';
import './App.css';

export default function App() {
  const mic = useMicrophone();
  const { frequency } = usePitchDetection(mic.analyser);

  const noteInfo = frequency != null ? frequencyToNote(frequency) : null;
  const cents =
    noteInfo && frequency != null ? centsOff(frequency, noteInfo.targetHz) : null;
  const noteLabel = noteInfo ? `${noteInfo.noteName}${noteInfo.octave}` : null;

  return (
    <main className="app">
      <h1>Guitar Tuner</h1>

      {mic.status === 'active' ? (
        <>
          <NoteDisplay note={noteLabel} frequency={frequency} />
          <TunerMeter cents={cents} />
          <StringSelector activeMidi={noteInfo?.midi ?? null} />
          <button className="btn btn-secondary" onClick={mic.stop}>
            Stop
          </button>
        </>
      ) : (
        <div className="start-panel">
          {mic.status === 'denied' && (
            <p className="error">
              Microphone access was denied. Please allow it in your browser and try again.
            </p>
          )}
          {mic.status === 'unsupported' && (
            <p className="error">Your browser doesn&apos;t support microphone audio.</p>
          )}
          <p className="hint">Play a string and the tuner will guide you to standard tuning.</p>
          <button
            className="btn btn-primary"
            onClick={mic.start}
            disabled={mic.status === 'requesting'}
          >
            {mic.status === 'requesting' ? 'Requesting mic…' : 'Start Tuning'}
          </button>
        </div>
      )}
    </main>
  );
}
```

- [ ] **Step 2: Create `src/App.css`**

```css
:root {
  color-scheme: dark;
  --bg: #0f1115;
  --panel: #1a1d24;
  --text: #f2f4f8;
  --muted: #8b93a3;
  --accent: #4f9dff;
  --green: #3ad07a;
  --red: #ff6b6b;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
}

.app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  padding: 2rem 1.25rem 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  text-align: center;
}

h1 { font-size: 1.5rem; font-weight: 600; margin: 0; letter-spacing: 0.01em; }

.start-panel { display: flex; flex-direction: column; gap: 1rem; margin-top: 3rem; }
.hint { color: var(--muted); margin: 0; }
.error { color: var(--red); margin: 0; }

.btn {
  border: none;
  border-radius: 999px;
  padding: 0.85rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.05s ease, opacity 0.15s ease;
}
.btn:active { transform: scale(0.97); }
.btn:disabled { opacity: 0.6; cursor: default; }
.btn-primary { background: var(--accent); color: #001227; }
.btn-secondary { background: var(--panel); color: var(--text); }

/* Note display */
.note-display { display: flex; flex-direction: column; gap: 0.25rem; }
.note-name { font-size: 4.5rem; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.note-hz { color: var(--muted); font-size: 1rem; min-height: 1.2em; }

/* Meter */
.meter { width: 100%; display: flex; flex-direction: column; gap: 0.6rem; }
.meter-track {
  position: relative;
  height: 56px;
  background: var(--panel);
  border-radius: 12px;
  overflow: hidden;
}
.meter-center-line {
  position: absolute;
  left: 50%; top: 0; bottom: 0;
  width: 2px;
  background: var(--muted);
  transform: translateX(-50%);
}
.meter-marker {
  position: absolute;
  top: 50%;
  width: 6px;
  height: 40px;
  background: var(--accent);
  border-radius: 3px;
  transform: translate(-50%, -50%);
  transition: left 0.08s linear, background 0.15s ease;
}
.meter[data-in-tune='true'] .meter-marker { background: var(--green); }
.meter[data-in-tune='true'] .meter-status { color: var(--green); }
.meter-readout { font-size: 1.25rem; font-variant-numeric: tabular-nums; }
.meter-status { color: var(--muted); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.08em; }

/* String selector */
.string-selector { display: flex; gap: 0.6rem; width: 100%; justify-content: space-between; }
.string-dot {
  flex: 1;
  aspect-ratio: 1;
  max-width: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--panel);
  border-radius: 50%;
  font-weight: 600;
  color: var(--muted);
  border: 2px solid transparent;
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}
.string-dot[data-active='true'] {
  color: var(--text);
  border-color: var(--accent);
  background: #23303f;
}
```

- [ ] **Step 3: Run the full test suite**

Run: `npm test`
Expected: PASS — all pitch + component tests green.

- [ ] **Step 4: Verify the production build**

Run: `npm run build`
Expected: `tsc` clean, `vite build` writes `dist/` with no errors.

- [ ] **Step 5: Manual verification (real mic)**

Run: `npm run dev`, open the printed URL (e.g. http://localhost:5173).
Check:
- "Start Tuning" prompts for mic permission.
- Playing/ humming a low E moves the marker and shows a note near "E2".
- Marker turns green and reads "In tune" near the target; "Flat"/"Sharp" otherwise.
- The matching string dot highlights.
- "Stop" returns to the start panel.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx src/App.css
git commit -m "feat: wire up tuner UI (mic, meter, note, strings) with styles"
```

---

## Self-Review Notes

- **Spec coverage:** live mic (Tasks 6–7) · chromatic auto-detect (Task 7 + App) · standard-tuning targets & highlight (Tasks 2, 5) · horizontal cents meter with green in-tune state (Task 3) · permission/unsupported/idle states (Tasks 6, 8) · noise/jitter handling (Task 7) · Vitest math + component coverage (Tasks 2–5). All spec sections map to a task.
- **Type consistency:** `MicStatus`/`Microphone` (Task 6) consumed unchanged in App; `PitchReading.frequency` (Task 7) feeds `frequencyToNote`/`centsOff` (Task 2); `NoteInfo.midi` feeds `StringSelector.activeMidi` → `nearestString` (Tasks 2, 5, 8). `IN_TUNE_CENTS = 5` matches the ±5 global constraint.
- **No placeholders:** every code step contains full source.
