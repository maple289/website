import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useGuardedClose } from '@/hooks/useGuardedClose';
import type { Media } from '@/hooks/useMediaSelection';
import { listAlbums, type Album } from '@/lib/mediaAlbums';
import { useAlbumAddition } from '@/hooks/useAlbumAddition';
import { TaskModal } from './TaskModal';
import { membershipCounts } from '@/lib/galleryAlbums';
import { AlbumCover } from './AlbumCover';
import './Messenger.css';
import './GalleryAlbums.css';

export function AddToAlbum({ rows, close, saved }: { rows: Media[]; close: () => void; saved: () => void }) {
  const owner = useAuth().user!.id;
  const [albums, setAlbums] = useState<Album[]>([]);
  const [counts, setCounts] = useState<Map<string, number>>();
  const [ids, setIds] = useState<string[]>([]);
  const [create, setCreate] = useState(false);
  const [name, setName] = useState('');
  const [loadError, setLoadError] = useState('');
  const destinations = albums.filter((a) => ids.includes(a.id));
  const { busy, error, submit } = useAlbumAddition(rows, destinations, saved, create ? name : undefined);
  const [initialId, setInitialId] = useState<string>();
  const modified = initialId ? ids.length !== 1 || ids[0] !== initialId : ids.length > 0;
  const cancel = useGuardedClose(close, modified || !!name, busy);
  useEffect(() => {
    let active = true;
    void Promise.all([listAlbums(owner), membershipCounts(owner, rows)])
      .then(([items, existing]) => {
        if (active) {
          setCounts(existing);
          const mine = items.filter(item => item.owner_id === owner);
          setAlbums(mine);
          const target = new URLSearchParams(location.hash.split('?')[1]).get('album');
          if (target && existing.get(target) !== rows.length && mine.some(item => item.id === target)) {
            setInitialId(target);
            setIds([target]);
          }
        }
      })
      .catch(() => {
        if (active) setLoadError('Could not load albums.');
      });
    return () => {
      active = false;
    };
  }, [owner, rows]);
  return (
    <TaskModal className="chat-modal" aria-label="Add to Album">
      <section className="chat-dialog">
        <header>
          <h2>Add to Album · {rows.length} selected</h2>
        </header>
        <div className="chat-dialog-body">
          <label className="chat-check">
            <input
              type="checkbox"
              checked={create}
              disabled={busy}
              onChange={(e) => setCreate(e.target.checked)}
            />
            Create New Album
          </label>
          {!create && !counts && !loadError && <p role="status">Loading albums…</p>}
          {!create && counts && !albums.length && <p>Create your first album to add this selection.</p>}
          {create ? (
            <label>
              Album name
              <input value={name} maxLength={120} disabled={busy} onChange={(e) => setName(e.target.value)} />
            </label>
          ) : (
            albums.map((album) => {
              const existing = counts?.get(album.id) ?? 0;
              const full = existing === rows.length;
              return (
                <label key={album.id} className="chat-check">
                  <input
                    type="checkbox"
                    checked={full || ids.includes(album.id)}
                    disabled={busy || full}
                    onChange={(e) => {
                      setIds(e.target.checked ? [...ids, album.id] : ids.filter((id) => id !== album.id));
                    }}
                  />
                  <span className="album-mini"><AlbumCover media={album.cover} /></span>
                  <span className="album-details">
                    <strong>{album.name}</strong>
                    <span>{album.videos} videos · {album.photos} photos · {album.shared ? 'Shared' : album.link_active ? '24-hour link' : 'Private'}</span>
                    <span>{full ? 'Already added' : existing ? existing + ' of ' + rows.length + ' already added' : 'Not added'}</span>
                  </span>
                </label>
              );
            })
          )}
          {!create && ids.length > 20 && <p role="alert">Choose up to 20 albums.</p>}
          {(error || loadError) && <p role="alert">{error || loadError}</p>}
        </div>
        <footer>
          <button disabled={busy} onClick={cancel}>
            Cancel
          </button>
          <button
            className="chat-primary"
            disabled={busy || (create ? !name.trim() : !ids.length || ids.length > 20)}
            onClick={submit}
          >
            {busy ? 'Adding…' : 'Add to Album'}
          </button>
        </footer>
      </section>
    </TaskModal>
  );
}
