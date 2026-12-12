import { useState } from 'react';
import { matchesVisibility, type Filter } from './useGalleryView';
import { collectionsEnabled, type Media } from './useMediaSelection';
import type { Membership, Memberships } from '@/lib/galleryAlbums';

export type AlbumFilter = 'all' | 'none' | 'in';

export type CardAlbums = {
  entries: Membership[];
  add: () => void;
  manage: () => void;
};
export type AlbumTask = { mode: 'add' | 'manage'; rows: [Media] };

export function useGalleryAlbums<T extends Media['item']>(
  view: { visible: T[]; searched: T[] }, owner: string | undefined, kind: Media['kind'], membership: Memberships,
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
  const group = (item: T) => item.owner_id !== owner ? null : membership.has(item.id) ? 'in' : 'none';
  const visible = active === 'all' ? view.visible : view.visible.filter(item => group(item) === active);
  function countsFor(visibility: Filter) {
    const counts = { all: 0, in: 0, none: 0 };
    for (const item of view.searched) {
      if (!matchesVisibility(item, visibility)) continue;
      counts.all++;
      const membershipGroup = group(item);
      if (membershipGroup) counts[membershipGroup]++;
    }
    return counts;
  }
  function card(row: Media): CardAlbums | undefined {
    if (!enabled || row.item.owner_id !== owner) return;
    return {
      entries: Array.from(membership.get(row.item.id)?.values() ?? []),
      add: () => setTask({ mode: 'add', rows: [row] }),
      manage: () => setTask({ mode: 'manage', rows: [row] }),
    };
  }
  return { enabled, visible, filter: active, countsFor, setFilter, card, task, setTask };
}

export type GalleryAlbums = Pick<ReturnType<typeof useGalleryAlbums>, 'enabled' | 'filter' | 'countsFor' | 'setFilter'>;
