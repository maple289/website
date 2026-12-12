import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { albumRef, manageAlbum, mediaRefs } from '@/lib/mediaAlbums';
import type { Membership } from '@/lib/galleryAlbums';
import type { Media } from './useMediaSelection';

export function useAlbumRemoval() {
  const { requestDelete } = useDeleteConfirmation();
  return (album: Membership, rows: Media[], saved: () => void) => {
    const target = rows.length === 1 ? '“' + rows[0].item.file_name + '”' : rows.length + ' selected items';
    void requestDelete({
      title: 'Remove from Album',
      message: 'Remove ' + target + ' from “' + album.name + '”?',
      details: 'The originals and other album memberships will be preserved. Access through this album ends.',
      confirmLabel: 'Remove from Album',
      processingLabel: 'Removing…',
      onConfirm: async () => {
        await manageAlbum('remove', { ...albumRef(album), items: mediaRefs(rows) });
        saved();
      },
    });
  };
}
