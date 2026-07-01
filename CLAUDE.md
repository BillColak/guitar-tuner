# Guitar Tuner

Client-side guitar tuner: Vite + React + TypeScript. Mic → Web Audio → `pitchy`
(pitch detection) → note / cents / nearest string. No backend. Standard tuning
(EADGBE) only, by design (YAGNI) — no alternate tunings or reference tones.

## Commands
- `npm run dev` — Vite dev server (falls back to :5174 if :5173 is busy)
- `npm test` — Vitest single run · `npm run test:watch` — watch mode
- `npm run build` — `tsc && vite build` · `npx tsc --noEmit` — type-check only

## Architecture (layered, single-responsibility)
- `src/lib/pitch.ts` — pure math, no Web Audio (A4=440); fully unit-tested
- `src/hooks/useMicrophone.ts` — audio lifecycle (getUserMedia → AudioContext → AnalyserNode)
- `src/hooks/usePitchDetection.ts` — rAF loop + `pitchy` + EMA smoothing + clarity gating
- `src/components/*` — purely presentational (TunerMeter, NoteDisplay, StringSelector)

## Testing
- Vitest + jsdom + Testing Library. Unit-test the pure math and presentational components.
- Audio/rAF hooks are NOT unit-tested (jsdom has no Web Audio) — verify via `tsc --noEmit` + manual run.
- Component tests query real rendered text/attributes via `data-testid`.

## Gotchas
- Call `await ctx.resume()` right after `new AudioContext()` — it's created after an
  `await`, so it can start suspended and yield silent audio.
- `getUserMedia` needs a secure context: localhost is exempt, production must be HTTPS.
- `fftSize = 4096` — needed to resolve low-E (82 Hz) reliably.
- Compute cents from `frequencyToNote().targetHz` (precise), NOT `STANDARD_STRINGS.frequency`
  (rounded; that field is for display/highlight only).
- Distinguish the two E strings (E2/E4) by `GuitarString.name` (unique), not `.note`.
- `data-in-tune` / `data-active` string values (`'true'`/`'false'`) are load-bearing — CSS selectors key on them.
