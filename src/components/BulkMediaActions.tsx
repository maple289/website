import { MediaShareModal } from './MediaShareModal';
import { TaskModal } from './TaskModal';
import { downloadMedia } from '@/lib/mediaDownload';
import { formatBytes } from '@/lib/types';
import { useEffect, useRef, useState } from 'react';
import { AddToAlbum } from './AddToAlbum';
import { albumRef, bulkMedia, manageAlbum, mediaRefs, type Album } from '@/lib/mediaAlbums';
import { useAuth } from '@/hooks/useAuth';
import { collectionsEnabled, mediaKey, mediaSize, type Media, type Selection } from '@/hooks/useMediaSelection';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { deleteMedia } from '@/lib/deleteMedia';
import { supabase } from '@/lib/supabase';
import { SelectionBar } from './MediaSelection';

function StorageEstimate({ rows }: { rows: Media[] }) {
  const ids = JSON.stringify(mediaRefs(rows));
  const [storage, setStorage] = useState<{ usage: number; estimate: number } | null>();
  useEffect(() => {
    let current = true;
    setStorage(undefined);
    void supabase.rpc('selected_media_storage', { p_items: JSON.parse(ids) }).then(({ data, error }) => {
      if (current)
        setStorage(error || !Number.isFinite(data?.usage) || !Number.isFinite(data?.estimate) ? null : data);
    });
    return () => {
      current = false;
    };
  }, [ids]);
  if (!storage) return <p>{storage === null ? 'Storage estimate unavailable.' : 'Checking storage…'}</p>;
  return (
    <p>
      My storage used · {storage.usage ? formatBytes(storage.usage) : '0 B'}
      <br />
      Estimated reduction after deletion · {storage.estimate ? formatBytes(storage.estimate) : '0 B'}
    </p>
  );
}

export function BulkMediaActions({
  selection,
  refresh,
  album,
  deleted,
}: {
  deleted: (done: Set<string>) => void;
  album?: Album;
  selection: Selection;
  refresh: () => Promise<void>;
}) {
  const { user } = useAuth();
  const { requestDelete } = useDeleteConfirmation();
  const rows = selection.selected;
  const videos = rows.filter((row) => row.kind === 'video').length;
  const photos = rows.length - videos;
  const shared = rows.filter((row) => row.item.owner_id !== user?.id);
  const owned = !!user && !shared.length;
  const [adding, setAdding] = useState<Media[]>([]);
  const [error, setError] = useState('');
  const [sharing, setSharing] = useState<Media[]>([]);
  const [info, setInfo] = useState(false);
  const [progress, setProgress] = useState('');
  const download = useRef<AbortController>();
  useEffect(() => () => download.current?.abort(), []);
  async function archive() {
    if (download.current) return;
    const controller = new AbortController();
    download.current = controller;
    setProgress('Preparing ZIP…');
    setError('');
    try {
      await downloadMedia(rows, controller.signal, setProgress);
    } catch (e) {
      if (!controller.signal.aborted && (e as Error).name !== 'AbortError') setError((e as Error).message);
    } finally {
      download.current = undefined;
      setProgress('');
    }
  }
  function visibility(next: 'private' | 'public') {
    const changed = rows.filter((row) => row.item.visibility !== next);
    if (!owned || !changed.length) return;
    void requestDelete({
      title: 'Make ' + next,
      message: 'Make ' + changed.length + ' selected items ' + next + '?',
      details:
        (next === 'public' ? 'Anyone will be able to view them.' : 'These items will leave the public library.') +
        ' Direct grants, groups, albums and temporary links stay unchanged.',
      confirmLabel: 'Make ' + next,
      processingLabel: 'Updating…',
      tone: 'primary',
      onConfirm: async () => {
        await bulkMedia(changed, next);
        saved();
      },
    });
  }
  const ready = rows.every((row) => row.kind === 'photo' || row.item.processing_status === 'ready');
  const limited = rows.length > 500;
  function saved() {
    setSharing([]);
    setAdding([]);
    selection.cancel();
    void refresh();
  }
  function remove() {
    if (!album || !owned) return;
    void requestDelete({
      title: 'Remove from Album',
      message: 'Remove ' + rows.length + ' selected items from “' + album.name + '”?',
      details: 'The originals and other album memberships will be preserved. Access through this album ends.',
      confirmLabel: 'Remove from Album',
      processingLabel: 'Removing…',
      onConfirm: async () => {
        await manageAlbum('remove', { ...albumRef(album), items: mediaRefs(rows) });
        saved();
      },
    });
  }
  function confirmDelete() {
    if (!user || !owned || !rows.length) return;
    const remaining = new Map(rows.map((row) => [mediaKey(row), row]));
    const label = rows.every((row) => row.kind === rows[0].kind)
      ? rows[0].kind + (rows.length === 1 ? '' : 's')
      : 'media items';
    const done = new Set<string>();
    const unavailable: string[] = [];
    const progress = () => done.size + ' of ' + rows.length + ' deleted';
    void requestDelete({
      title: 'Delete permanently',
      message: 'Permanently delete ' + rows.length + ' ' + label + '?',
      details:
        'Originals, stored versions, previews, reactions and shares will be deleted. These items will be removed from every album. This cannot be undone.',
      confirmLabel: 'Delete permanently',
      progress,
      onConfirm: async () => {
        const queue = Array.from(remaining.values());
        const errors: string[] = [];
        async function worker() {
          for (let row = queue.shift(); row; row = queue.shift()) {
            try {
              await deleteMedia(row.kind, row.item, user!.id);
              remaining.delete(mediaKey(row));
              done.add(mediaKey(row));
            } catch (error) {
              // A lost response or deletion in another session can leave no
              // accessible row. Never report a missing row as confirmed cleanup.
              const check = await supabase
                .from(row.kind === 'video' ? 'videos' : 'photos')
                .select('id')
                .eq('id', row.item.id)
                .eq('owner_id', user!.id)
                .maybeSingle();
              if (!check.error && !check.data) {
                remaining.delete(mediaKey(row));
                unavailable.push(row.item.file_name);
                continue;
              }
              errors.push(
                row.item.file_name + ' — ' + (error instanceof Error ? error.message : 'Deletion failed'),
              );
            }
          }
        }
        await Promise.all([worker(), worker()]);
        deleted(done);
        selection.retain([...remaining.values()]);
        await refresh();
        const notice = unavailable.length
          ? ' ' +
            unavailable.length +
            ' already removed or inaccessible. Cleanup could not be verified for ' +
            unavailable.slice(0, 3).join(', ') +
            '.'
          : '';
        if (errors.length)
          throw new Error(
            progress() +
              '.' +
              notice +
              ' ' +
              errors.length +
              ' failed. ' +
              errors.slice(0, 3).join(' · ') +
              ' Retry to finish the remaining items.',
          );
        if (notice) setError(progress() + '.' + notice);
        selection.cancel();
      },
    });
  }
  const destination =
    collectionsEnabled && !album && new URLSearchParams(location.hash.split('?')[1]).get('album');
  return (
    <>
      {destination && (
        <p className="mb-4 text-sm text-slate-600">
          Select your media, then choose Add to Album.{' '}
          <a className="text-blue-700 underline" href={'#/albums?id=' + encodeURIComponent(destination)}>
            Return to album
          </a>
        </p>
      )}
      <SelectionBar selection={selection}>
        {!!shared.length && (
          <span role="status">{shared.length} shared by others. Select only your own media to manage it.</span>
        )}
        {limited && <span>Choose up to 500 items per operation.</span>}
        {!ready && <span>Processing items can only be deleted.</span>}
        <button disabled={limited || !ready} onClick={() => void archive()}>
          Download ZIP
        </button>
        <button disabled={!owned || limited || !ready} onClick={() => setSharing(rows)}>
          Share
        </button>
        <button disabled={!owned || limited || !ready} onClick={() => setAdding(rows)}>
          Add to Album
        </button>
        {album && owned && (
          <button disabled={limited} onClick={remove}>
            Remove from Album
          </button>
        )}
        {album && owned && rows.length === 1 && (
          <button
            onClick={() =>
              void manageAlbum('cover', { ...albumRef(album), items: mediaRefs(rows) })
                .then(saved)
                .catch((e) => setError(e.message))
            }
          >
            Set as cover
          </button>
        )}
        <details>
          <summary>More Actions</summary>
          <button onClick={() => setInfo(true)}>Media information</button>
          {(['public', 'private'] as const).map((value) => (
            <button
              key={value}
              disabled={!owned || limited || !ready || rows.every((r) => r.item.visibility === value)}
              onClick={() => visibility(value)}
            >
              Make {value}
            </button>
          ))}
        </details>

        <button className="danger" disabled={!owned || limited} onClick={confirmDelete}>
          Delete permanently
        </button>
      </SelectionBar>
      {error && (
        <p role="alert" className="p-3 text-red-700">
          {error}{' '}
          <button className="collection-button" onClick={() => setError('')}>
            Dismiss
          </button>
        </p>
      )}
      {progress && (
        <TaskModal className="chat-modal" aria-label="Download ZIP">
          <section className="chat-dialog">
            <p role="status" className="chat-dialog-body">
              {progress}
            </p>
            <footer>
              <button onClick={() => download.current?.abort()}>Stop download</button>
            </footer>
          </section>
        </TaskModal>
      )}
      {info && (
        <TaskModal className="chat-modal" aria-label="Media information">
          <section className="chat-dialog">
            <header>
              <h2>
                {videos} {videos === 1 ? 'video' : 'videos'} · {photos} {photos === 1 ? 'photo' : 'photos'}
              </h2>
            </header>
            <div className="chat-dialog-body">
              <p>Media sizes exclude additional storage such as thumbnails. Space recovered can differ.</p>
              {owned && !limited && !!rows.length && <StorageEstimate rows={rows} />}
              {rows.map((r) => (
                <p key={mediaKey(r)}>
                  {r.item.file_name} · {formatBytes(mediaSize(r))} ·{' '}
                  {r.item.owner_id === user?.id ? 'Owned' : 'Shared by another user'}
                </p>
              ))}
            </div>
            <footer>
              <button onClick={() => setInfo(false)}>Close</button>
            </footer>
          </section>
        </TaskModal>
      )}
      {!!sharing.length && (
        <MediaShareModal kind="selection" rows={sharing} onClose={() => setSharing([])} onSaved={saved} />
      )}
      {!!adding.length && <AddToAlbum rows={adding} close={() => setAdding([])} saved={saved} />}
    </>
  );
}
