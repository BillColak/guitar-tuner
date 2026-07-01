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
