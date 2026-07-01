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
