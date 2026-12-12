import { SelectButton, Selectable } from './MediaSelection';
import { BulkMediaActions } from './BulkMediaActions';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Images } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { albumPage, albumRef, listAlbums, manageAlbum, type Album } from '@/lib/mediaAlbums';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { type Media, mediaKey, useMediaSelection } from '@/hooks/useMediaSelection';
import { usePhotoViewerHistory } from '@/hooks/usePhotoViewerHistory';
import { StorageImage } from './StorageImage';
import { MediaShareModal } from './MediaShareModal';
import { TemporaryShareModal } from './TemporaryShareModal';
import { AlbumForm } from './AlbumForm';
import { ContentContextMenu } from './ContentContextMenu';
import { PhotoViewer } from './PhotoViewer';
import { VideoPlayer } from './VideoPlayer';
import { formatBytes } from '@/lib/types';
import './Messenger.css';

function Cover({ media }: { media: Album['cover'] }) {
  const fallback = <Images className="mx-auto text-slate-400" size={38} />;
  if (!media) return fallback;
  const video = 'processing_status' in media;
  return (
    <StorageImage
      storageBucket={video ? media.preview_bucket : media.storage_bucket}
      storagePath={video ? media.preview_path : media.thumbnail_path || media.preview_path || media.storage_path}
      publicAccess={media.visibility === 'public'}
      alt=""
      loading="lazy"
      className="mg-image"
      fallback={fallback}
    />
  );
}

function currentId() {
  return new URLSearchParams(location.hash.split('?')[1]).get('id');
}
export function AlbumLibrary({ search }: { search: string }) {
  const owner = useAuth().user!.id;
  const [shared, setShared] = useState(() => location.hash.includes('shared=1'));
  const [share, setShare] = useState<Album>();
  const [link, setLink] = useState<Album>();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [sort, setSort] = useState<'name' | 'created_at' | 'updated_at'>('updated_at');
  const [id, setId] = useState(currentId);
  const [editing, setEditing] = useState<Album | 'new'>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const version = useRef(0);
  const { requestDelete } = useDeleteConfirmation();
  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      const list = await listAlbums(owner, shared);
      if (request === version.current) {
        setAlbums(list);
        setError('');
      }
    } catch {
      if (request === version.current) {
        setAlbums([]);
        setError('Could not load albums. Please refresh.');
      }
    } finally {
      if (request === version.current) setLoading(false);
    }
  }, [owner, shared]);
  useEffect(() => {
    const requestVersion = version;
    function changed() {
      setShared(location.hash.includes('shared=1'));
      setId(currentId());
      void refresh();
    }
    changed();
    window.addEventListener('hashchange', changed);
    window.addEventListener('media-access-changed', changed);
    window.addEventListener('focus', changed);
    const timer = window.setInterval(() => {
      if (shared && !document.hidden) void refresh();
    }, 30000);
    return () => {
      window.clearInterval(timer);
      requestVersion.current++;
      window.removeEventListener('hashchange', changed);
      window.removeEventListener('media-access-changed', changed);
      window.removeEventListener('focus', changed);
    };
  }, [refresh, shared]);
  function remove(album: Album) {
    void requestDelete({
      title: 'Delete album',
      message: 'Delete “' + album.name + '” and its memberships?',
      details: 'All original videos and photos will be preserved. Album access and links will end.',
      confirmLabel: 'Delete album',
      onConfirm: async () => {
        await manageAlbum('delete', albumRef(album));
        await refresh();
      },
    });
  }
  const current = albums.find((album) => album.id === id);
  const shown = albums
    .filter((album) => (album.owner_id !== owner) === shared)
    .filter((album) => (album.name + ' ' + album.description).toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort].localeCompare(a[sort])));
  return (
    <section className="mg-page">
      {error && <p role="alert">{error}</p>}
      {id ? (
        <>
          <a className="collection-button" href={shared ? '#/albums?shared=1' : '#/albums'}>
            Back to {shared ? 'Albums Shared with Me' : 'My Albums'}
          </a>
          {current ? (
            <AlbumContents key={JSON.stringify([id, search])} album={current} refresh={refresh} search={search} />
          ) : (
            !loading && <p>Album unavailable.</p>
          )}
        </>
      ) : (
        <>
          <div className="mg-toolbar">
            <h1>{shared ? 'Albums Shared with Me' : 'My Albums'}</h1>
            <div className="collection-controls">
              <select
                aria-label="Sort albums"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
              >
                <option value="updated_at">Last modified</option>
                <option value="created_at">Newest first</option>
                <option value="name">Name A–Z</option>
              </select>
              <a className="collection-button" href={shared ? '#/albums' : '#/albums?shared=1'}>
                {shared ? 'My Albums' : 'Albums Shared with Me'}
              </a>
              {!shared && (
                <button className="collection-button" onClick={() => setEditing('new')}>
                  New Album
                </button>
              )}
            </div>
          </div>
          {!loading && !shown.length && !error && (
            <p className="mg-empty p-12 text-center">
              {search ? 'No matching albums' : 'Your albums will appear here.'}
            </p>
          )}
          <div className="mg-grid">
            {shown.map((album) => (
              <article className="mg-card relative" key={album.id}>
                {album.owner_id === owner && (
                  <ContentContextMenu
                    className="content-menu-card"
                    name={album.name}
                    actions={[
                      { id: 'edit', label: 'Edit album', run: () => setEditing(album) },
                      { id: 'share', label: 'Share album', run: () => setShare(album) },
                      {
                        id: 'link',
                        label: album.link_active ? 'Manage 24-hour share link' : 'Create 24-hour share link',
                        disabled: !album.link_active && !album.photos && !album.videos,
                        run: () => setLink(album),
                      },
                      { id: 'delete', label: 'Delete album', danger: true, run: () => remove(album) },
                    ]}
                  />
                )}
                <a href={'#/albums?id=' + album.id + (shared ? '&shared=1' : '')} className="block">
                  <div className="mg-thumbnail">
                    <Cover media={album.cover} />
                  </div>
                  <div className="mg-card-body">
                    <h3 className="mg-title">{album.name}</h3>
                    <p className="mg-meta">
                      {album.videos} videos · {album.photos} photos ·{' '}
                      {album.shared ? 'Shared' : album.link_active ? '24-hour link' : 'Private'}
                    </p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </>
      )}
      {share && (
        <MediaShareModal
          kind="album"
          album={share}
          onClose={() => setShare(undefined)}
          onSaved={() => {
            setShare(undefined);
            void refresh();
          }}
        />
      )}
      {link && (
        <TemporaryShareModal
          target={{ type: 'album', id: link.id, name: link.name }}
          onClose={() => {
            setLink(undefined);
            void refresh();
          }}
        />
      )}
      {editing && (
        <AlbumForm
          album={editing === 'new' ? undefined : editing}
          close={() => setEditing(undefined)}
          saved={() => {
            setEditing(undefined);
            void refresh();
          }}
        />
      )}
    </section>
  );
}

function AlbumContents({
  album,
  refresh,
  search,
}: {
  search: string;
  album: Album;
  refresh: () => Promise<void>;
}) {
  const owner = useAuth().user!.id;
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<Media[]>([]);
  const [more, setMore] = useState(false);
  const [playing, setPlaying] = useState('');
  const [error, setError] = useState('');
  const selection = useMediaSelection(rows, JSON.stringify([album.id, filter, page, search]));
  const photos = rows.flatMap((row) => (row.kind === 'photo' ? [row.item] : []));
  const viewer = usePhotoViewerHistory(photos, 'album-' + album.id);
  const video = rows.find((row) => row.kind === 'video' && row.item.id === playing);
  useEffect(() => {
    let active = true;
    void albumPage(album.id, filter, page, search)
      .then((result) => {
        if (!active) return;
        setRows(result.rows);
        setMore(result.more);
        setError('');
        if (!result.rows.length && page) setPage(page - 1);
      })
      .catch(() => {
        if (active) {
          setRows([]);
          setError('Could not load album contents.');
        }
      });
    return () => {
      active = false;
    };
  }, [album, filter, page, search]);
  function changePage(next: number) {
    setRows([]);
    setMore(false);
    setPage(next);
  }
  return (
    <>
      <div className="mg-toolbar">
        <div className="mg-heading">
          <h1>{album.name}</h1>
          <p className="mg-subtitle">
            {album.owner_id !== owner ? 'Shared with me · Read only · ' : ''}
            {album.description}
          </p>
        </div>
        <div className="collection-controls">
          <select
            aria-label="Album media"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              changePage(0);
            }}
          >
            <option value="all">All Media</option>
            <option value="video">Videos</option>
            <option value="photo">Photos</option>
          </select>
          {!selection.active && album.owner_id === owner && (
            <>
              <a className="collection-button" href={'#/library?album=' + album.id}>
                Add videos
              </a>
              <a className="collection-button" href={'#/photos?album=' + album.id}>
                Add photos
              </a>
            </>
          )}
          <SelectButton selection={selection} />
          <button className="collection-button" onClick={() => void refresh()}>
            Refresh
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <BulkMediaActions
        album={album}
        selection={selection}
        deleted={(done) => setRows((prev) => prev.filter((r) => !done.has(mediaKey(r))))}
        refresh={refresh}
      />
      {!rows.length && !error && (
        <p className="mg-empty p-10 text-center">
          {album.owner_id === owner
            ? 'No media to show. Select items in My Photos or My Videos and choose Add to Album.'
            : 'No media to show.'}
        </p>
      )}
      <div className="mg-grid">
        {rows.map((row) => (
          <Selectable key={mediaKey(row)} row={row} selection={selection}>
            <article className="mg-card">
              <button
                className="mg-thumbnail"
                aria-label={'Open ' + row.item.file_name}
                onClick={() => {
                  if (row.kind === 'video') setPlaying(row.item.id);
                  else viewer.openPhoto(photos.indexOf(row.item));
                }}
              >
                <Cover media={row.item} />
                <span className="mg-badge mg-privacy">{row.kind}</span>
              </button>
              <div className="mg-card-body">
                <h3 className="mg-title">{row.item.file_name}</h3>
                <p className="mg-meta">{formatBytes(row.item.file_size)}</p>
              </div>
            </article>
          </Selectable>
        ))}
      </div>
      <div className="collection-controls">
        {page > 0 && <button onClick={() => changePage(page - 1)}>Previous</button>}
        {more && <button onClick={() => changePage(page + 1)}>Next</button>}
      </div>
      {video?.kind === 'video' && <VideoPlayer video={video.item} onClose={() => setPlaying('')} />}
      {viewer.viewingIndex !== null && (
        <PhotoViewer
          photos={photos}
          startIndex={viewer.viewingIndex}
          onPhotoChange={viewer.onPhotoChange}
          onClose={viewer.closePhoto}
        />
      )}
    </>
  );
}
