import { friendlyError } from '@/lib/operationErrors';
import { useRef, useState } from 'react';
import type { Media } from './useMediaSelection';
import { albumRef, manageAlbum, mediaRefs, type Album } from '@/lib/mediaAlbums';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';

export function useAlbumAddition(rows: Media[], destinations: Album[], saved: () => void, newName?: string) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { requestDelete } = useDeleteConfirmation();
  const shared = destinations.filter((a) => a.shared);
  async function save() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const items = mediaRefs(rows);
      if (newName !== undefined) await manageAlbum('create', { name: newName, items });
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
    if (newName === undefined && shared.length) {
      void requestDelete({
        title: 'Add to shared albums',
        message:
          'Adding ' +
          rows.length +
          (rows.length === 1 ? ' item to ' : ' items to ') +
          shared.map((a) => a.name).join(', ') +
          ' will give existing album recipients access.',
        confirmLabel: 'Add and share',
        processingLabel: 'Adding…',
        tone: 'primary',
        onConfirm: save,
      });
    } else void save().catch((e) => setError(friendlyError(e)));
  }
  return { busy, error, submit };
}
