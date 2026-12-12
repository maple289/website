import { BulkMediaActions } from './BulkMediaActions';
import { useMediaSelection } from '@/hooks/useMediaSelection';
import { SelectButton, Selectable } from './MediaSelection';
import { useGalleryView } from '@/hooks/useGalleryView';
import { usePhotoViewerHistory } from '@/hooks/usePhotoViewerHistory';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { deleteMedia } from '@/lib/deleteMedia';
import { MediaReactions } from './MediaReactions';
import { MediaContentMenu } from './MediaContentMenu';
import { FileDropArea } from '@/components/FileDropArea';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, Image as ImageIcon, Loader2, Lock, Plus, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Photo } from '@/lib/types';
import { formatBytes, timeAgo } from '@/lib/types';
import { StorageImage } from '@/components/StorageImage';
import { PhotoUploadModal } from '@/components/PhotoUploadModal';
import { EditPhotoModal } from '@/components/EditPhotoModal';
import { PhotoViewer } from '@/components/PhotoViewer';
import { GalleryError, GalleryToolbar } from '@/components/GalleryToolbar';
import { useAuth } from '@/hooks/useAuth';

export function PhotoLibrary({ searchTerm }: { searchTerm: string }) {
  const { user } = useAuth();
  const loadVersion = useRef(0);
  const { requestDelete } = useDeleteConfirmation();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [success, setSuccess] = useState('');
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [showUpload, setShowUpload] = useState(false);

  const load = useCallback(async (quiet = false) => {
    const version = ++loadVersion.current;
    if (!quiet) setLoading(true);
    if (!user) {
      setPhotos([]);
      setLoading(false);
      return;
    }
    const { data: shared, error: shareError } = await supabase.rpc('shared_media_ids', { p_type: 'photo' });
    if (version !== loadVersion.current) return;
    if (shareError) { setError('Could not load shared photos.'); setLoading(false); return; }
    const ids = Array.isArray(shared) ? shared.filter((id: unknown) => typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id)) : [];
    const query = supabase.from('photos').select('*');
    const { data, error: loadError } = await (ids.length ? query.or(`owner_id.eq.${user.id},id.in.(${ids.join(',')})`) : query.eq('owner_id', user.id)).order('created_at', { ascending: false });
    if (version !== loadVersion.current) return;
    setError(loadError ? 'Could not load your photos.' : null);
    if (!loadError) setPhotos(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { const versionRef = loadVersion; void load(); return () => { versionRef.current++; }; }, [load]);
  useEffect(() => {
    const changed = () => { void load(true); };
    const refresh = () => { void load(true); };
    window.addEventListener('media-access-changed', changed); window.addEventListener('focus', refresh);
    return () => { window.removeEventListener('media-access-changed', changed); window.removeEventListener('focus', refresh); };
  }, [load, user?.id]);

  useEffect(() => {
    const refresh = (event: Event) => { if ((event as CustomEvent).detail === 'photo') void load(); };
    window.addEventListener('media-uploaded', refresh);
    return () => window.removeEventListener('media-uploaded', refresh);
  }, [load]);

  const view = useGalleryView(photos, searchTerm);
  const filteredPhotos = view.visible;
  const selection = useMediaSelection(filteredPhotos.map(item => ({ kind: 'photo', item })),
    JSON.stringify([user?.id, searchTerm, view.sort, view.filter]));

  const remove = (photo: Photo) => {
    if (!user) return;
    void requestDelete({ title: 'Delete photo', message: `Are you sure you want to delete "${photo.file_name}"?`,
      details: 'The photo, preview, thumbnail and reactions will be permanently deleted. This cannot be undone.',
      onConfirm: async () => {
        await deleteMedia('photo', photo, user.id);
        setPhotos((current) => current.filter((item) => item.id !== photo.id));
        await load();
      },
    });
  };

  const { viewingIndex, openPhoto, closePhoto, onPhotoChange } = usePhotoViewerHistory(filteredPhotos, 'library');

  return (
    <FileDropArea mediaKind="photo" appearance="media" message="Drop photos here to upload" enabled={!!user && !showUpload && !editingPhoto && viewingIndex === null} onFiles={(files) => { setDroppedFiles(files); setShowUpload(true); }}>
    <div className="mg-page">
      <GalleryToolbar title="My Photos" scope="Personal & Shared Library" subtitle={`${filteredPhotos.length} ${filteredPhotos.length === 1 ? 'photo' : 'photos'} · Your uploads and photos shared with you or your groups.`} view={view} allowFilter actions={<><SelectButton selection={selection}/>
        <button onClick={() => { setDroppedFiles([]); setShowUpload(true); }} className="fluent-primary mg-upload"><Upload size={18} />Upload photo</button>
      </>} />
      <BulkMediaActions selection={selection} deleted={done=>setPhotos(prev=>prev.filter(p=>!done.has('photo:'+p.id)))} refresh={() => load(true)}/>
      {success && <div role="status" className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
      {error && <GalleryError message={error} onRetry={() => void load()} />}
      {loading ? <div className="flex justify-center py-24"><Loader2 className="animate-spin text-blue-600" /></div> : !error && filteredPhotos.length === 0 ? (
        <div className="mg-empty rounded-2xl border border-dashed py-24 text-center"><ImageIcon className="mx-auto mb-3 text-[#555]" size={38} /><p className="text-[#aaa]">{searchTerm ? 'No matching photos' : 'Your photo library is empty'}</p>{!searchTerm && <button onClick={() => { setDroppedFiles([]); setShowUpload(true); }} className="mx-auto mt-5 flex items-center gap-2 rounded-xl fluent-primary px-5 py-2.5 text-sm font-semibold"><Plus size={17} /> Upload photo</button>}</div>
      ) : (
        <div className="mg-grid" data-density={view.density}>
          {filteredPhotos.map((photo, index) => (
            <Selectable key={photo.id} row={{ kind: 'photo', item: photo }} selection={selection}>
            <article className="mg-card">
              <MediaContentMenu kind="photo" item={photo} onPreview={() => openPhoto(index)} onEdit={() => { setSuccess(''); setError(null); setEditingPhoto(photo); }} onDelete={() => remove(photo)} onChanged={() => void load()} />
              <button onClick={() => openPhoto(index)} className="mg-thumbnail" aria-label={`Open ${photo.file_name}`}>
                <StorageImage storageBucket={photo.storage_bucket} publicAccess={photo.visibility === 'public'} storagePath={photo.preview_path ?? photo.thumbnail_path ?? photo.storage_path} alt={photo.file_name} className="mg-image" loading="lazy" fallback={<ImageIcon className="mx-auto text-[#555]" />} />
                <span className={`mg-badge mg-privacy ${photo.visibility}`}>{photo.visibility === 'public' ? <Globe size={11} /> : <Lock size={11} />}{photo.visibility === 'public' ? 'Public' : 'Private'}</span>
              </button>
              <div className="mg-card-body"><h3 className="mg-title" title={photo.file_name}>{photo.file_name}</h3><p className="mg-meta">{formatBytes(photo.file_size)} · {timeAgo(photo.created_at)}</p>
                <MediaReactions mediaType="photo" mediaId={photo.id} mediaName={photo.file_name} />
              </div>
            </article>
            </Selectable>
          ))}
        </div>
      )}
      {editingPhoto && <div className="mg-dialog"><EditPhotoModal key={editingPhoto.id} photo={editingPhoto} onClose={() => setEditingPhoto(null)} onSaved={(updated) => { setPhotos((current) => current.map((photo) => photo.id === updated.id ? updated : photo)); setEditingPhoto(null); setError(null); setSuccess('Photo changes saved.'); }} /></div>}
      {showUpload && <div className="mg-dialog"><PhotoUploadModal initialFiles={droppedFiles} onItemUploaded={() => void load()} onClose={() => setShowUpload(false)} onUploaded={() => { setShowUpload(false); load(); }} /></div>}
      {viewingIndex !== null && viewingIndex < filteredPhotos.length && (
        <PhotoViewer photos={filteredPhotos} startIndex={viewingIndex} onClose={closePhoto} onPhotoChange={onPhotoChange} />
      )}
    </div>
    </FileDropArea>
  );
}
