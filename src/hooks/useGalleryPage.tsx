import { useCallback, useEffect, useRef, useState } from 'react';
import type { Photo, Video } from '@/lib/types';
import { memberships, type Memberships } from '@/lib/galleryAlbums';
import { watchLibraryChanges } from '@/lib/albumSync';
import { galleryPage } from '@/lib/galleryPage';
import { useAuth } from './useAuth';
import { useGalleryAlbums, type GalleryCounts } from './useGalleryAlbums';
import { useGalleryView } from './useGalleryView';
import { collectionsEnabled } from './useMediaSelection';

const size = 30;
type Cursor = Pick<Video,'created_at'|'id'|'file_name'>;

export function useGalleryPage<T extends Photo | Video>(
  kind: 'photo' | 'video', search: string, personal: boolean, group?: string, enabled = true,
) {
  const { user } = useAuth();
  const owner = personal ? user?.id : undefined;
  const [items, setItems] = useState<T[]>([]);
  const [links, setLinks] = useState<Memberships>(new Map());
  const [counts, setCounts] = useState<GalleryCounts>();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState<Cursor>();
  const loaded = useRef(0);
  const generation = useRef(0);
  const busy = useRef(false);
  const sentinel = useRef<HTMLButtonElement>(null);
  const controls = useGalleryView(owner ? { owner, kind } : undefined);
  const albums = useGalleryAlbums(counts ?? {}, owner, kind, links);
  const query = JSON.stringify({
    p_kind: kind, p_scope: personal ? 'library' : group ? 'group' : 'public',
    p_group: group ?? null, p_search: search.trim(), p_visibility: controls.filter,
    p_album: albums.filter, p_sort: controls.sort,
  });
  const scope = user?.id + ':' + query;
  const load = useCallback(async (quiet = false, after?: Cursor) => {
    if (!enabled || (after && busy.current)) return;
    busy.current = true;
    if (!after) generation.current++;
    const version = generation.current;
    const valid = () => generation.current === version;
    setPending(true);
    setError(null);
    if (!after && !quiet) { setCurrent(''); setNext(undefined); setCounts(undefined); setLinks(new Map()); }
    const params = { ...JSON.parse(query), p_after: after ?? null };
    const failed = () => { if (valid()) setError('Could not refresh gallery details. Please retry.'); };
    try {
      if (!after && owner) {
        void galleryPage({ ...params, p_counts: true }).then(data => {
          if (valid()) setCounts(data);
        }).catch(failed);
      }
      // A focus/permission refresh should not drop a user back to the first row.
      const limit = quiet && !after ? Math.max(size, loaded.current) : size;
      const page: T[] = [];
      let cursor: Cursor | undefined;
      do {
        const result: T[] = await galleryPage(params);
        if (!valid()) return;
        page.push(...result.slice(0, size));
        const last = result[size - 1];
        cursor = result.length > size ? { id: last.id, created_at: last.created_at, file_name: last.file_name } : undefined;
        params.p_after = cursor;
      } while (cursor && page.length < limit);
      loaded.current = (after ? loaded.current : 0) + page.length;
      setNext(cursor);
      setItems(previous => Array.from(new Map([...(after ? previous : []), ...page].map(row => [row.id, row])).values()));
      setCurrent(scope);
      if (!after) setLinks(new Map());
      if (owner && collectionsEnabled) {
        void memberships(owner, kind, page.filter(row => row.owner_id === owner).map(row => row.id))
          .then(batch => { if (valid()) setLinks(prev => new Map([...prev, ...batch])); }).catch(failed);
      }
    } catch {
      if (!valid()) return;
      if (!after) { setItems([]); setNext(undefined); setCurrent(scope); }
      setError('Could not load ' + (group ? 'group' : personal ? 'your' : 'public') + ' ' + kind + 's. Please try again.');
    } finally {
      if (valid()) { busy.current = false; setPending(false); }
    }
  }, [enabled, group, kind, owner, personal, query, scope]);

  useEffect(() => {
    const version = generation;
    const refresh = () => { if (!document.hidden) void load(true); };
    const uploaded = (event: Event) => { if ((event as CustomEvent).detail === kind) refresh(); };
    void load();
    const stop = watchLibraryChanges(refresh);
    window.addEventListener('media-uploaded', uploaded);
    window.addEventListener('media-access-changed', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      version.current++;
      stop();
      window.removeEventListener('media-uploaded', uploaded);
      window.removeEventListener('media-access-changed', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [kind, load]);

  useEffect(() => {
    if (!sentinel.current || pending || error || !next || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) void load(true, next);
    }, { rootMargin: '300px' });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [next, pending, error, load]);

  const visible = enabled && current === scope ? items : [];
  const view = { ...controls, searched: { length: albums.countsFor('all').all } };
  const total = counts ? albums.countsFor(view.filter)[albums.filter] : visible.length;
  const more = next && current === scope && enabled && (
    <button ref={sentinel} className="mx-auto block min-h-11 px-5" disabled={pending}
      onClick={() => void load(true, next)}>{pending ? 'Loading…' : 'Load more'}</button>
  );
  return { items: visible, view, albums, total, more, setItems, setError, error, loading: enabled && current !== scope, load };
}
