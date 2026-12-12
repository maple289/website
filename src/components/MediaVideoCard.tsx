import { AlbumBadge } from './GalleryAlbums';
import type { CardAlbums } from '@/hooks/useGalleryAlbums';
import { MediaReactions } from './MediaReactions';
import { MediaContentMenu } from './MediaContentMenu';
import { AlertCircle, CheckCircle2, Film, Globe, LoaderCircle, Lock, Play } from 'lucide-react';
import type { Video } from '@/lib/types';
import { formatBytes, timeAgo } from '@/lib/types';
import { StorageImage } from '@/components/StorageImage';
import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';

function VideoPoster({ video }: { video: Video }) {
  const user = useContext(AuthContext)?.user;
  const placeholder = <div className="mg-placeholder"><Film size={32} /></div>;
  return <StorageImage storageBucket={video.preview_bucket} storagePath={video.preview_path} legacyUrl={video.visibility === 'public' || user?.id === video.owner_id ? video.preview_url : null} publicAccess={video.visibility === 'public'} alt={video.file_name}
    loading="lazy" className="mg-image" fallback={placeholder} />;
}

export function MediaVideoCard({ video, albums, onPlay, onEdit, onDelete, showOwner = false }: {
  video: Video; albums?: CardAlbums; onPlay: () => void; onEdit?: () => void; onDelete?: () => void; showOwner?: boolean;
}) {
  const ready = video.processing_status === 'ready';
  const failed = video.processing_status === 'error';
  const status = ready ? 'Ready' : failed ? 'Processing Failed' : 'Processing';
  const seconds = Math.max(0, Math.floor(video.duration_seconds ?? 0));
  const duration = seconds >= 3600 ? `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}` : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return <article className="mg-card">
    <MediaContentMenu kind="video" item={video} onAddToAlbum={albums?.add} onPreview={onPlay} onEdit={onEdit} onDelete={onDelete} />
    <button className="mg-thumbnail mg-video-thumbnail" onClick={onPlay} disabled={!ready} aria-label={ready ? `Play ${video.file_name}` : `${video.file_name}: ${status}`}>
      {ready ? <VideoPoster key={`${video.id}:${video.preview_path}:${video.preview_url}`} video={video} /> : <div className="mg-placeholder mg-processing">
        {failed ? <AlertCircle size={28} /> : <LoaderCircle size={28} className="animate-spin" />}<span>{status}</span>
      </div>}
      {ready && <span className="mg-play"><Play size={18} fill="currentColor" /></span>}
      <span className={`mg-badge mg-privacy ${video.visibility}`}>
        {video.visibility === 'public' ? <Globe size={11} /> : <Lock size={11} />}{video.visibility === 'public' ? 'Public' : 'Private'}
      </span>
      {ready && video.duration_seconds != null && <span className="mg-duration">{duration}</span>}
    </button>
    <div className="mg-card-body">
      <div className="mg-status-row"><span className={`mg-state ${ready ? 'ready' : failed ? 'failed' : 'processing'}`} role="status">
        {ready ? <CheckCircle2 size={12} /> : failed ? <AlertCircle size={12} /> : <LoaderCircle size={12} className="animate-spin" />}{status}
      </span><AlbumBadge albums={albums} name={video.file_name} /></div>
      <h3 className="mg-title" title={video.file_name}>{video.file_name}</h3>
      <p className="mg-meta">{!showOwner && `${formatBytes(video.file_size)} · `}{timeAgo(video.created_at)}</p>
      {failed && video.processing_error && !showOwner && <p className="mg-error">{video.processing_error}</p>}
      <MediaReactions mediaType="video" mediaId={video.id} mediaName={video.file_name} />
    </div>
  </article>;
}
