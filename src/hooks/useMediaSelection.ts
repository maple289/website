import { useEffect, useState } from 'react';
import type { Photo, Video } from '@/lib/types';

const noKeys = new Set<string>();
export const collectionsEnabled = import.meta.env.VITE_MEDIA_COLLECTIONS === 'true';
export type Media = { kind: 'video'; item: Video } | { kind: 'photo'; item: Photo };
export const mediaKey = ({ kind, item }: Media) => kind + ':' + item.id;
export const mediaSize = (media: Media) =>
  media.kind === 'video' ? (media.item.processed_file_size ?? media.item.file_size) : media.item.file_size;

export function useMediaSelection(shown: Media[], scope: string) {
  const [state, setState] = useState<{ scope: string; keys: Set<string> } | null>(null);
  const active = state?.scope === scope;
  const keys = active ? state.keys : noKeys;
  const selected = shown.filter((row) => keys.has(mediaKey(row)));
  const cancel = () => setState(null);
  useEffect(() => {
    if (state && !active) setState(null);
    else if (active && keys.size !== selected.length) setState({ scope, keys: new Set(selected.map(mediaKey)) });
  }, [active, keys, scope, selected, state]);
  useEffect(() => {
    if (!active) return;
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !document.querySelector('[aria-modal="true"],[role="menu"]')
      )
        setState(null);
    };
    window.addEventListener('keydown', escape);
    window.addEventListener('popstate', cancel);
    return () => {
      window.removeEventListener('keydown', escape);
      window.removeEventListener('popstate', cancel);
    };
  }, [active]);
  function toggle(row: Media) {
    const next = new Set(keys);
    const key = mediaKey(row);
    if (!next.delete(key)) next.add(key);
    setState({ scope, keys: next });
  }
  const all = shown.length > 0 && selected.length === shown.length;
  return {
    active,
    selected,
    all,
    keys,
    toggle,
    cancel,
    shown,
    start: () => setState({ scope, keys: new Set() }),
    toggleAll: () => setState({ scope, keys: new Set(all ? [] : shown.map(mediaKey)) }),
    retain: (rows: Media[]) => setState({ scope, keys: new Set(rows.map(mediaKey)) }),
  };
}
export type Selection = ReturnType<typeof useMediaSelection>;
