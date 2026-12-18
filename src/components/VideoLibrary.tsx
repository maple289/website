import { watchLibraryChanges } from '@/lib/albumSync';
import { GalleryAlbumDialog } from './GalleryAlbums';
import { useGalleryAlbums } from '@/hooks/useGalleryAlbums';
import { libraryData, type Memberships } from '@/lib/galleryAlbums';
import { BulkMediaActions } from './BulkMediaActions';
import { useMediaSelection } from '@/hooks/useMediaSelection';
import { SelectButton, Selectable } from './MediaSelection';
import { useGalleryView } from '@/hooks/useGalleryView';
import { VideoProcessingJobs } from '@/components/VideoProcessingJobs';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { deleteMedia } from '@/lib/deleteMedia';
import { FileDropArea } from '@/components/FileDropArea';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Library, Loader as Loader2, Plus, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Video } from '@/lib/types';
import { UploadModal } from '@/components/UploadModal';
import { EditVideoModal } from '@/components/EditVideoModal';
import { VideoPlayer } from '@/components/VideoPlayer';
import { MediaVideoCard } from '@/components/MediaVideoCard';
import { FilteredGalleryEmpty, GalleryError, GalleryToolbar } from '@/components/GalleryToolbar';
import { useAuth } from '@/hooks/useAuth';

export function VideoLibrary({ searchTerm, onClearSearch }: { searchTerm: string; onClearSearch?: () => void }) {
  const { user } = useAuth();
  const [membership, setMembership] = useState<Memberships>(new Map());
  const loadVersion = useRef(0);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [playingVideo, setPlayingVideo] = useState<Video | null>(null);
  const { requestDelete, isOpen: deletingVideo } = useDeleteConfirmation();

  const load = useCallback(async (quiet = false) => {
    const version = ++loadVersion.current;
    if (!quiet) setLoading(true);
    setError(null);
    if (!user) {
      setVideos([]);
      setLoading(false);
      return;
    }
    const { data: shared, error: shareError } = await supabase.rpc('shared_media_ids', { p_type: 'video' });
    if (version !== loadVersion.current) return;
    if (shareError) { setError('Could not load shared videos.'); setLoading(false); return; }
    const ids = Array.isArray(shared) ? shared.filter((id: unknown) => typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id)) : [];
    try {
      const [data, links] = await libraryData('video', user.id, ids);
      if (version !== loadVersion.current) return;
      setError(null);
      setMembership(links);
      setVideos(data);
      setPlayingVideo(current => current && !data.some(v => v.id === current.id) ? null : current);
    } catch {
      if (version !== loadVersion.current) return;
      setError('Could not load your videos.');
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { const versionRef = loadVersion; void load(); return () => { versionRef.current++; }; }, [load]);
  useEffect(() => {
    const changed = () => { void load(true); };
    const refresh = () => { void load(true); };
    const stopWatching = watchLibraryChanges(changed);
    window.addEventListener('media-access-changed', changed); window.addEventListener('focus', refresh);
    return () => { stopWatching(); window.removeEventListener('media-access-changed', changed); window.removeEventListener('focus', refresh); };
  }, [load, user?.id]);

  // Auto-refresh while any video is still processing
  useEffect(() => {
    if (!videos.some(v => v.processing_status === 'processing')) return;
    const interval = setInterval(() => void load(true), 5000);
    return () => clearInterval(interval);
  }, [videos, load]);

  useEffect(() => {
    const refresh = (event: Event) => { if ((event as CustomEvent).detail === 'video') void load(); };
    window.addEventListener('media-uploaded', refresh);
    return () => window.removeEventListener('media-uploaded', refresh);
  }, [load]);

  const view = useGalleryView(videos, searchTerm, { owner: user?.id, kind: 'video' });
  const albums = useGalleryAlbums(view, user?.id, 'video', membership);
  const filteredVideos = albums.visible;
  const constrained = !!searchTerm.trim() || view.filter !== 'all' || albums.filter !== 'all';
  const selection = useMediaSelection(filteredVideos.map(item => ({ kind: 'video', item })),
    JSON.stringify([user?.id, searchTerm, view.sort, view.filter, albums.filter]));

  const confirmDelete = (video: Video) => {
    if (!user) return;
    void requestDelete({ title: 'Delete video', message: `Are you sure you want to delete "${video.file_name}"?`,
      details: 'The video, its stored versions, preview and reactions will be permanently deleted. This cannot be undone.',
      onConfirm: async () => {
        await deleteMedia('video', video, user.id);
        setVideos((current) => current.filter((item) => item.id !== video.id));
        await load(true);
      },
    });
  };

  return (
    <FileDropArea mediaKind="video" appearance="media" message="Drop videos here to upload" enabled={!!user && !albums.task && !showUpload && !editingVideo && !playingVideo && !deletingVideo} onFiles={(files) => { setDroppedFiles(files); setShowUpload(true); }}>
    <div className="mg-page">
      <GalleryToolbar title="My Videos" scope="Personal & Shared Library" subtitle={`${filteredVideos.length} ${filteredVideos.length === 1 ? 'video' : 'videos'} · Your uploads and videos shared with you or your groups.`} view={view} albums={albums} allowFilter actions={<><SelectButton selection={selection}/>
        <button onClick={() => { setDroppedFiles([]); setShowUpload(true); }} className="fluent-primary mg-upload"><Upload size={18} />Upload video</button>
      </>} />
      {albums.task && <GalleryAlbumDialog task={albums.task} albums={albums.card(albums.task.rows[0])}
        close={() => albums.setTask(undefined)} saved={() => { albums.setTask(undefined); void load(true); }} />}
      <BulkMediaActions selection={selection} deleted={done=>setVideos(prev=>prev.filter(v=>!done.has('video:'+v.id)))} refresh={() => load(true)}/>
      {error && <GalleryError message={error} onRetry={() => void load()} />}

      <VideoProcessingJobs searchTerm={searchTerm} visibleIds={videos.map(video => video.id)} />

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 size={26} className="animate-spin text-blue-600" /></div>
      ) : !error && filteredVideos.length === 0 ? (
        <div className="mg-empty rounded-2xl border border-dashed py-20 text-center">
          <Library className="mx-auto mb-3 text-[#555]" size={36} />
          {constrained ? <FilteredGalleryEmpty media="videos" view={view} albums={albums} searchTerm={searchTerm} onClearSearch={onClearSearch} /> : <>
            <p className="text-base font-medium text-[#aaa]">Your library is empty</p>
            <p className="mt-1 text-sm text-[#888]">Upload your first video to get started.</p>
            <button onClick={() => { setDroppedFiles([]); setShowUpload(true); }} className="mt-5 flex items-center gap-2 rounded-xl fluent-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 mx-auto"><Plus size={18} /> Upload video</button>
          </>}
        </div>
      ) : (
        <div className="mg-grid" data-density={view.density}>
          {filteredVideos.map((v) => (
            <Selectable key={v.id} row={{ kind: 'video', item: v }} selection={selection}>
            <MediaVideoCard
              video={v}
              albums={albums.card({ kind: 'video', item: v })}
              onPlay={() => setPlayingVideo(v)}
              onEdit={() => setEditingVideo(v)}
              onDelete={() => confirmDelete(v)}
            />
            </Selectable>
          ))}
        </div>
      )}

      {showUpload && (
        <div className="mg-dialog"><UploadModal initialFiles={droppedFiles} onItemUploaded={() => void load()} onClose={() => setShowUpload(false)} onUploaded={() => { setShowUpload(false); load(); }} /></div>
      )}

      {editingVideo && (
        <div className="mg-dialog"><EditVideoModal
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
          onSaved={() => { setEditingVideo(null); load(); }}
        /></div>
      )}

      {playingVideo && (
        <VideoPlayer video={playingVideo} onClose={() => setPlayingVideo(null)} />
      )}


    </div>
    </FileDropArea>
  );
}
