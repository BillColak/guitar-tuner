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
