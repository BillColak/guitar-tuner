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
