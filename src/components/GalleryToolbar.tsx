import { GalleryFilter } from './GalleryFilter';
import type { GalleryAlbums } from '@/hooks/useGalleryAlbums';
import type { ReactNode } from 'react';
import { Grid2X2, LayoutGrid } from 'lucide-react';
import type { Sort, Filter, Density } from '@/hooks/useGalleryView';

export function GalleryToolbar({ title, scope, subtitle, view, albums, actions, recovery, allowFilter = false }: {
  title: string; scope: string; subtitle: string; actions?: ReactNode; recovery?: ReactNode; allowFilter?: boolean;
  albums?: GalleryAlbums;
  view: { sort: Sort; setSort: (value: Sort) => void; filter: Filter; setFilter: (value: Filter) => void; density: Density; setDensity: (value: Density) => void };
}) {
  return <div className="mg-toolbar">
    <div className="mg-heading"><p className="mg-eyebrow">{scope}</p><h1>{title}</h1><p className="mg-subtitle">{subtitle}</p></div>
    <div className="mg-toolbar-controls">
      <label className="mg-select-label"><span>Sort</span><select aria-label="Sort media" value={view.sort} onChange={event => view.setSort(event.target.value as Sort)}>
        <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option>
      </select></label>
      {allowFilter && <GalleryFilter view={view} albums={albums} />}
      <div className="mg-density" role="group" aria-label="Gallery density">
        <button aria-label="Comfortable gallery" title="Comfortable gallery" aria-pressed={view.density === 'comfortable'} onClick={() => view.setDensity('comfortable')}><LayoutGrid size={18} /></button>
        <button aria-label="Compact gallery" title="Compact gallery" aria-pressed={view.density === 'compact'} onClick={() => view.setDensity('compact')}><Grid2X2 size={18} /></button>
      </div>
      {actions}
    </div>
    {recovery}
  </div>;
}

export function GalleryError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="mg-load-error" role="alert"><p>{message}</p><button onClick={onRetry}>Retry</button></div>;
}

export function FilteredGalleryEmpty({ media, view, albums, searchTerm, onClearSearch }: {
  media: 'photos' | 'videos';
  view: { filter: Filter; setFilter: (value: Filter) => void; searched: { length: number } };
  albums: GalleryAlbums;
  searchTerm: string;
  onClearSearch?: () => void;
}) {
  const searching = !!searchTerm.trim();
  const visibility = view.filter === 'all' ? '' : view.filter + ' ';
  const membership = albums.filter === 'none' ? ' outside albums' : albums.filter === 'in' ? ' in albums' : '';
  const message = searching ? `No matching ${media}` : `No ${visibility}${media}${membership}`;
  const resetFilters = () => {
    view.setFilter('all');
    if (albums.enabled) albums.setFilter('all');
  };
  return <>
    <p role="status" className="text-base font-medium text-slate-700">{message}</p>
    <div className="mt-5 flex flex-wrap justify-center gap-2 px-3">
      {searching && onClearSearch && <button type="button" className="mg-upload fluent-primary" onClick={onClearSearch}>Clear search</button>}
      {!searching && <button type="button" className="mg-upload fluent-primary" onClick={resetFilters}>Show all {media}</button>}
      {searching && view.searched.length > 0 && <button type="button" className="mg-upload fluent-secondary border" onClick={resetFilters}>Reset filters</button>}
    </div>
  </>;
}
