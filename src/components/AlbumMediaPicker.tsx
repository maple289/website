import { useEffect, useState } from 'react';
import { useAlbumAddition } from '@/hooks/useAlbumAddition';
import { useGuardedClose } from '@/hooks/useGuardedClose';
import { mediaKey, useMediaSelection } from '@/hooks/useMediaSelection';
import { albumCandidates, type Album } from '@/lib/mediaAlbums';
import { AlbumCover } from './AlbumCover';
import { TaskModal } from './TaskModal';
import { SelectionSummary } from './MediaSelection';
import './AlbumMediaPicker.css';

type Results = Awaited<ReturnType<typeof albumCandidates>>;

export function AlbumMediaPicker({ album, close, saved }: {
  album: Album;
  close: () => void;
  saved: () => void;
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ scope: string; data: Results | null }>();
  const term = search.trim();
  const scope = JSON.stringify([album.id, filter, term, page, retry]);
  const data = result?.scope === scope ? result.data : undefined;
  const available = data?.rows.filter((row) => !data.members.has(mediaKey(row))) ?? [];
  const selection = useMediaSelection(available, scope);
  const count = selection.selected.length;
  const { busy, error, submit } = useAlbumAddition(selection.selected, [album], saved);
  const cancel = useGuardedClose(close, count > 0, busy);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(async () => {
      try {
        const next = await albumCandidates(album, filter, term, page, signal);
        if (!signal.aborted) setResult({ scope, data: next });
      } catch {
        if (!signal.aborted) setResult({ scope, data: null });
      }
    }, term ? 250 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [album, filter, page, term, scope]);

  return (
    <TaskModal className="chat-modal" aria-label={'Add media to ' + album.name}>
      <section className="chat-dialog album-picker">
        <header><h2>Add media to “{album.name}”</h2></header>
        <div className="album-picker-controls">
          <input type="search" placeholder="Search media" aria-label="Search media" maxLength={200}
            value={search} disabled={busy} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          <select aria-label="Media type" value={filter} disabled={busy}
            onChange={(e) => { setFilter(e.target.value); setPage(0); }}>
            <option value="all">All Media</option>
            <option value="video">Videos</option>
            <option value="photo">Photos</option>
          </select>
          <button disabled={busy || !available.length} onClick={selection.toggleAll}>
            {selection.all ? 'Deselect all' : 'Select all shown'}
          </button>
        </div>
        <div className="chat-dialog-body" key={scope}>
          {data === undefined ? <p role="status">Loading media…</p> : data === null ? (
            <p role="alert">Could not load your media. <button onClick={() => setRetry(retry + 1)}>Retry</button></p>
          ) : (
            <>
              {!data.rows.length && <p role="status">No matching photos or ready videos.</p>}
              <div className="album-picker-grid">
                {data.rows.map((row) => {
                  const key = mediaKey(row);
                  const member = data.members.has(key);
                  const selected = selection.keys.has(key);
                  return (
                    <label key={key} className="mg-card" data-selected={selected}>
                      <span className="mg-thumbnail">
                        <AlbumCover media={row.item} />
                        <input type="checkbox" checked={member || selected} disabled={member || busy}
                          aria-label={(member ? 'Already added ' : 'Select ') + row.kind + ' ' + row.item.file_name}
                          onChange={() => selection.toggle(row)} />
                        <span className="mg-badge mg-privacy">{member ? 'Already added' : row.kind}</span>
                      </span>
                      <span className="mg-title" title={row.item.file_name}>{row.item.file_name}</span>
                    </label>
                  );
                })}
              </div>
              {(page > 0 || data.more) && (
                <div className="collection-controls">
                  <button disabled={!page || busy} onClick={() => setPage(page - 1)}>Previous</button>
                  Page {page + 1}
                  <button disabled={!data.more || busy} onClick={() => setPage(page + 1)}>Next</button>
                </div>
              )}
            </>
          )}
        </div>
        {error && <p role="alert" className="px-4 text-red-700">{error}</p>}
        <footer>
          <SelectionSummary selected={selection.selected} />
          <button disabled={busy} onClick={cancel}>Cancel</button>
          <button className="chat-primary" disabled={!count || busy} onClick={submit}>
            {busy ? 'Adding…' : count ? 'Add ' + count + (count === 1 ? ' item' : ' items') : 'Add media'}
          </button>
        </footer>
      </section>
    </TaskModal>
  );
}
