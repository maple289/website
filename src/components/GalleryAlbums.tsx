import { Images } from 'lucide-react';
import type { AlbumTask, CardAlbums } from '@/hooks/useGalleryAlbums';
import { useAlbumRemoval } from '@/hooks/useAlbumRemoval';
import { TaskModal } from './TaskModal';
import { AddToAlbum } from './AddToAlbum';
import './GalleryAlbums.css';

export function AlbumBadge({ albums, name }: { albums?: CardAlbums; name: string }) {
  if (!albums?.entries.length) return null;
  const count = albums.entries.length;
  return (
    <button className="album-badge" onClick={albums.manage} aria-haspopup="dialog"
      aria-label={count + (count === 1 ? ' album for ' : ' albums for ') + name}
      title={albums.entries.map(album => album.name).join(', ')}>
      <Images size={15} />{count}
    </button>
  );
}

export function GalleryAlbumDialog({ task, albums, close, saved }: {
  task: AlbumTask; albums?: CardAlbums; close: () => void; saved: () => void;
}) {
  const remove = useAlbumRemoval();
  if (!albums) return null;
  if (task.mode === 'add') return <AddToAlbum rows={task.rows} close={close} saved={saved} />;
  const row = task.rows[0];
  return (
    <TaskModal className="chat-modal" aria-label="Manage Albums">
      <section className="chat-dialog">
        <header><h2>Albums for “{row.item.file_name}”</h2></header>
        <div className="chat-dialog-body">
          {!albums.entries.length && <p>Not in any albums.</p>}
          {albums.entries.map(album => (
            <div key={album.id} className="album-membership">
              <a href={'#/albums?id=' + album.id} onClick={close}>{album.name}</a>
              <button onClick={() => remove(album, task.rows, saved)} aria-label={'Remove from ' + album.name}>
                Remove from Album
              </button>
            </div>
          ))}
        </div>
        <footer>
          <button onClick={close}>Close</button>
          {(row.kind === 'photo' || row.item.processing_status === 'ready') && (
            <button className="chat-primary" onClick={albums.add}>Add to Album</button>
          )}
        </footer>
      </section>
    </TaskModal>
  );
}
