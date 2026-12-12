import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ListFilter } from 'lucide-react';
import type { Filter } from '@/hooks/useGalleryView';
import type { AlbumFilter, GalleryAlbums } from '@/hooks/useGalleryAlbums';
import './GalleryFilter.css';

const visibilityOptions = [['all', 'All media'], ['public', 'Public'], ['private', 'Private']] as const;
const albumOptions = [['all', 'All Media'], ['none', 'Not in Albums'], ['in', 'In Albums']] as const;

type Filters = { visibility: Filter; membership: AlbumFilter };
const defaults: Filters = { visibility: 'all', membership: 'all' };

function describe({ visibility, membership }: Filters) {
  const media = visibility === 'public' ? 'Public media' : visibility === 'private' ? 'Private media' : '';
  const albums = membership === 'none' ? 'Not in albums' : membership === 'in' ? 'In albums' : '';
  return [media, albums].filter(Boolean).join(' · ') || 'All media';
}

export function GalleryFilter({ view, albums }: {
  view: { filter: Filter; setFilter: (value: Filter) => void };
  albums?: GalleryAlbums;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<Filters | null>(null);
  const active = { visibility: view.filter, membership: albums?.filter ?? 'all' };
  const summary = describe(active);
  const open = !!draft;
  const counts = draft && albums?.enabled ? albums.countsFor(draft.visibility) : null;

  function dismiss() {
    setDraft(null);
    trigger.current?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const dropdown = panel.current!;
    function position() {
      const rect = button.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = dropdown;
      const below = rect.bottom + 6;
      const above = rect.top - height - 6;
      const top = below + height > window.innerHeight - 8 && above >= 8 ? above : below;
      dropdown.style.top = Math.max(8, Math.min(top, window.innerHeight - height - 8)) + 'px';
      dropdown.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) + 'px';
    }
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setDraft(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    }
    position();
    dropdown.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
    document.addEventListener('pointerdown', outside, true);
    // Some touch and assistive activations deliver a click without pointerdown.
    document.addEventListener('click', outside, true);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape, true);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('click', outside, true);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape, true);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);

  return (
    <div className="mg-select-label gallery-filter" ref={root}>
      <span>Show</span>
      <button type="button" ref={trigger} aria-expanded={open} aria-controls={open ? id : undefined}
        aria-label={'Show ' + summary} title={summary} onClick={() => setDraft(open ? null : active)}>
        <ListFilter size={16} aria-hidden="true" />
        <span>{summary}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      {draft && (
        <div ref={panel} id={id} className="gallery-filter-panel" role="group" aria-label="Gallery filters">
          <div className="gallery-filter-options">
            <fieldset>
              <legend>Visibility</legend>
              {visibilityOptions.map(([value, label]) => (
                <label key={value}>
                  <input type="radio" name={id + '-visibility'} checked={draft.visibility === value}
                    onChange={() => setDraft({ ...draft, visibility: value })} />
                  {label}
                </label>
              ))}
            </fieldset>
            {counts && (
              <fieldset>
                <legend>Album membership</legend>
                {albumOptions.map(([value, label]) => (
                  <label key={value}>
                    <input type="radio" name={id + '-album'} checked={draft.membership === value}
                      onChange={() => setDraft({ ...draft, membership: value })} />
                    {label} ({counts[value]})
                  </label>
                ))}
              </fieldset>
            )}
          </div>
          <div className="gallery-filter-actions">
            <button type="button" onClick={() => setDraft(defaults)}>Reset filters</button>
            <button type="button" className="fluent-primary" onClick={() => {
              view.setFilter(draft.visibility);
              if (albums?.enabled) albums.setFilter(draft.membership);
              dismiss();
            }}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}
