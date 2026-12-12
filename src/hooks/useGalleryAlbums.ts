import { useState } from 'react';
import { collectionsEnabled, type Media } from './useMediaSelection';
import type { Membership, Memberships } from '@/lib/galleryAlbums';

export type AlbumFilter = 'all' | 'none' | 'in';

export type CardAlbums = {
  entries: Membership[];
  add: () => void;
  manage: () => void;
};
export type AlbumTask = { mode: 'add' | 'manage'; rows: [Media] };

export function useGalleryAlbums<T extends { id: string; owner_id: string }>(
  items: T[], owner: string | undefined, kind: Media['kind'], membership: Memberships,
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
  const counts = { all: items.length, in: 0, none: 0 };
  const visible = items.filter(item => {
    if (item.owner_id !== owner) return active === 'all';
    const group = membership.has(item.id) ? 'in' : 'none';
    counts[group]++;
    return active === 'all' || active === group;
  });
  function card(row: Media): CardAlbums | undefined {
    if (!enabled || row.item.owner_id !== owner) return;
    return {
      entries: Array.from(membership.get(row.item.id)?.values() ?? []),
      add: () => setTask({ mode: 'add', rows: [row] }),
      manage: () => setTask({ mode: 'manage', rows: [row] }),
    };
  }
  return { enabled, visible, filter: active, counts, setFilter, card, task, setTask };
}

export type GalleryAlbums = Pick<ReturnType<typeof useGalleryAlbums>, 'enabled' | 'filter' | 'counts' | 'setFilter'>;
