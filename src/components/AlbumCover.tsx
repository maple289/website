import { Images } from 'lucide-react';
import type { Album } from '@/lib/mediaAlbums';
import { StorageImage } from './StorageImage';

export function AlbumCover({ media }: { media: Album['cover'] }) {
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
