import { useState } from 'react';

type GalleryItem = { file_name: string; created_at: string; visibility: 'public' | 'private' };
export type Sort = 'newest' | 'oldest' | 'name';
export type Filter = 'all' | 'public' | 'private';
export type Density = 'comfortable' | 'compact';

export function matchesVisibility(item: GalleryItem, filter: Filter) {
  return filter === 'all' || item.visibility === filter;
}

export function useGalleryView<T extends GalleryItem>(
  items: T[], searchTerm: string, personal?: { owner?: string; kind: 'video' | 'photo' },
) {
  const [sort, setSort] = useState<Sort>('newest');
  // Personal libraries remount on account changes. Public galleries have no key.
  const key = personal?.owner && 'myhostage-gallery-visibility:' + personal.owner + ':' + personal.kind;
  const [filter, updateFilter] = useState<Filter>(() => {
    try {
      const value = key && localStorage.getItem(key);
      if (value === 'private' || value === 'public') return value;
    } catch { /* Browser storage is optional. */ }
    return 'all';
  });
  function setFilter(value: Filter) {
    updateFilter(value);
    try { if (key) localStorage.setItem(key, value); } catch { /* Keep this visit's preference. */ }
  }
  const [density, setDensity] = useState<Density>(() => {
    try { return localStorage.getItem('myhostage-gallery-density') === 'compact' ? 'compact' : 'comfortable'; }
    catch { return 'comfortable'; }
  });
  const term = searchTerm.trim().toLowerCase();
  const searched = term ? items.filter(item => item.file_name.toLowerCase().includes(term)) : items;
  const visible = searched.filter(item => matchesVisibility(item, filter));
  visible.sort((a, b) => sort === 'name'
    ? a.file_name.localeCompare(b.file_name, undefined, { numeric: true, sensitivity: 'base' }) || b.created_at.localeCompare(a.created_at)
    : (sort === 'oldest' ? 1 : -1) * a.created_at.localeCompare(b.created_at));
  const changeDensity = (value: Density) => {
    setDensity(value);
    try { localStorage.setItem('myhostage-gallery-density', value); } catch { /* Preferences can remain local to this visit. */ }
  };
  return { searched, visible, sort, setSort, filter, setFilter, density, setDensity: changeDensity };
}

