import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useGuardedClose } from '@/hooks/useGuardedClose';
import type { Media } from '@/hooks/useMediaSelection';
import { albumRef, listAlbums, manageAlbum, mediaRefs, type Album } from '@/lib/mediaAlbums';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { TaskModal } from './TaskModal';
import './Messenger.css';

export function AddToAlbum({ rows, close, saved }: { rows: Media[]; close: () => void; saved: () => void }) {
  const owner = useAuth().user!.id;
  const [albums, setAlbums] = useState<Album[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [create, setCreate] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [modified, setModified] = useState(false);
  const cancel = useGuardedClose(close, modified || !!name, busy);
  const { requestDelete } = useDeleteConfirmation();
  useEffect(() => {
    let active = true;
    void listAlbums(owner)
      .then((items) => {
        if (active) {
          setAlbums(items);
          const target = new URLSearchParams(location.hash.split('?')[1]).get('album');
          if (target && items.some((item) => item.id === target)) setIds([target]);
        }
      })
      .catch(() => {
        if (active) setError('Could not load albums.');
      });
    return () => {
      active = false;
    };
  }, [owner]);
  const destinations = albums.filter((a) => ids.includes(a.id));
  const shared = destinations.filter((a) => a.shared);
  async function save() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const items = mediaRefs(rows);
      if (create) await manageAlbum('create', { name, items });
      else
        await manageAlbum('add', {
          albums: destinations.map((a) => ({ ...albumRef(a), confirmShared: a.shared })),
          items,
        });
      saved();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function submit() {
    if (!create && shared.length) {
      void requestDelete({
        title: 'Add to shared albums',
        message:
          'Adding ' +
          rows.length +
          ' items to ' +
          shared.map((a) => a.name).join(', ') +
          ' will give existing album recipients access.',
        confirmLabel: 'Add and share',
        processingLabel: 'Adding…',
        tone: 'primary',
        onConfirm: save,
      });
    } else void save().catch((e) => setError(e.message));
  }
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
          {create ? (
            <label>
              Album name
              <input value={name} maxLength={120} disabled={busy} onChange={(e) => setName(e.target.value)} />
            </label>
          ) : (
            albums.map((album) => (
              <label key={album.id} className="chat-check">
                <input
                  type="checkbox"
                  checked={ids.includes(album.id)}
                  disabled={busy}
                  onChange={(e) => {
                    setModified(true);
                    setIds(e.target.checked ? [...ids, album.id] : ids.filter((id) => id !== album.id));
                  }}
                />
                {album.name}
                {album.shared ? ' · Shared' : ''}
              </label>
            ))
          )}
          {error && <p role="alert">{error}</p>}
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
            Add to Album
          </button>
        </footer>
      </section>
    </TaskModal>
  );
}
