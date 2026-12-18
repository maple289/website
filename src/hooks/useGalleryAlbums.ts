import { useState } from 'react';
import { type Filter } from './useGalleryView';
import { collectionsEnabled, type Media } from './useMediaSelection';
import type { Membership, Memberships } from '@/lib/galleryAlbums';

export type AlbumFilter = 'all' | 'none' | 'in';

export type CardAlbums = {
  entries: Membership[];
  add: () => void;
  manage: () => void;
};
export type AlbumTask = { mode: 'add' | 'manage'; rows: [Media] };

type Counts = Record<AlbumFilter, number>;
export type GalleryCounts = Partial<Record<'public' | 'private', Counts>>;
const zero = { all: 0, in: 0, none: 0 };

export function useGalleryAlbums(
  counts: GalleryCounts, owner: string | undefined, kind: Media['kind'], membership: Memberships,
) {
  // App remounts personal libraries when the signed-in account changes.
  const key = 'myhostage-gallery-albums:' + owner + ':' + kind;
  const [filter, update] = useState<AlbumFilter>(() => {
    try {
      const value = localStorage.getItem(key);
      if (value === 'none' || value === 'in') return value;
    } catch { /* Storage unavailable. */ }
    return 'all';
  });
  function setFilter(value: AlbumFilter) {
    update(value);
    try { localStorage.setItem(key, value); } catch { /* Keep this visit's preference. */ }
  }
  const [task, setTask] = useState<AlbumTask>();
  const enabled = collectionsEnabled && !!owner;
  const active = enabled ? filter : 'all';
  function countsFor(visibility: Filter) {
    if (visibility !== 'all') return counts[visibility] ?? zero;
    const a = counts.private ?? zero;
    const b = counts.public ?? zero;
    return { all: a.all + b.all, in: a.in + b.in, none: a.none + b.none };
  }
  function card(row: Media): CardAlbums | undefined {
    if (!enabled || row.item.owner_id !== owner) return;
    return {
      entries: Array.from(membership.get(row.item.id)?.values() ?? []),
      add: () => setTask({ mode: 'add', rows: [row] }),
      manage: () => setTask({ mode: 'manage', rows: [row] }),
    };
  }
  return { enabled, filter: active, countsFor, setFilter, card, task, setTask };
}

export type GalleryAlbums = Pick<ReturnType<typeof useGalleryAlbums>, 'enabled' | 'filter' | 'countsFor' | 'setFilter'>;
