import { CheckSquare, Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatBytes } from '@/lib/types';
import { collectionsEnabled, mediaKey, mediaSize, type Media, type Selection } from '@/hooks/useMediaSelection';
import './MediaSelection.css';

export function SelectButton({ selection }: { selection: Selection }) {
  if (!collectionsEnabled || selection.active) return null;
  return (
    <button className="collection-button" onClick={selection.start} disabled={!selection.shown.length}>
      <CheckSquare size={17} />
      Select
    </button>
  );
}

export function Selectable({
  selection,
  row,
  children,
}: {
  selection: Selection;
  row: Media;
  children: ReactNode;
}) {
  if (!selection.active) return children;
  const checked = selection.keys.has(mediaKey(row));
  return (
    <div className="selectable-media" data-selected={checked}>
      <div
        ref={(node) => {
          if (node) node.inert = true;
        }}
      >
        {children}
      </div>
      <button
        role="checkbox"
        aria-label={'Select ' + row.item.file_name}
        aria-checked={checked}
        onClick={() => selection.toggle(row)}
      >
        <span>{checked && <Check size={18} />}</span>
      </button>
    </div>
  );
}

export function SelectionSummary({ selected }: { selected: Media[] }) {
  const total = selected.reduce((sum, row) => sum + (mediaSize(row) ?? 0), 0);
  const size = selected.some((row) => mediaSize(row) == null)
    ? 'Size unavailable'
    : total
      ? formatBytes(total)
      : '0 B';
  return <strong aria-live="polite">{selected.length} selected · {size}</strong>;
}

export function SelectionBar({ selection, children }: { selection: Selection; children?: ReactNode }) {
  if (!selection.active) return null;
  const { selected } = selection;
  return (
    <div className="selection-bar" role="region" aria-label="Selected media">
      <SelectionSummary selected={selected} />
      <button onClick={selection.toggleAll}>{selection.all ? 'Deselect all' : 'Select all shown'}</button>
      {selected.length > 0 && !selection.all && <button onClick={() => selection.retain([])}>Deselect all</button>}
      <button onClick={selection.cancel}>Cancel</button>
      {!!selected.length && children}
    </div>
  );
}
