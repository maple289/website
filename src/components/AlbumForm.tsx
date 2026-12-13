import { friendlyError } from '@/lib/operationErrors';
import { useRef, useState } from 'react';
import { TaskModal } from './TaskModal';
import { useGuardedClose } from '@/hooks/useGuardedClose';
import { albumRef, manageAlbum, type Album } from '@/lib/mediaAlbums';

export function AlbumForm({
  album,
  close,
  saved,
}: {
  album?: Album;
  close: () => void;
  saved: (id: string) => void;
}) {
  const [name, setName] = useState(album?.name ?? '');
  const [description, setDescription] = useState(album?.description ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const cancel = useGuardedClose(
    close,
    name !== (album?.name ?? '') || description !== (album?.description ?? ''),
    busy,
  );
  async function submit() {
    if (lock.current || !name.trim()) return;
    lock.current = true;
    setBusy(true);
    try {
      saved(await manageAlbum(album ? 'edit' : 'create', { ...(album && albumRef(album)), name, description }));
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <TaskModal className="chat-modal" aria-label={album ? 'Edit album' : 'New album'}>
      <form
        className="chat-dialog"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <header>
          <h2>{album ? 'Edit album' : 'New album'}</h2>
        </header>
        <div className="chat-dialog-body">
          <label>
            Album name
            <input
              required
              maxLength={120}
              disabled={busy}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Description
            <textarea
              maxLength={2000}
              disabled={busy}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          {error && <p role="alert">{error}</p>}
        </div>
        <footer>
          <button type="button" disabled={busy} onClick={cancel}>
            Cancel
          </button>
          <button className="chat-primary" disabled={busy || !name.trim()}>
            Save
          </button>
        </footer>
      </form>
    </TaskModal>
  );
}
