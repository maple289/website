import { friendlyError } from '@/lib/operationErrors';
import { mediaTypeError, validateMediaFile } from '@/lib/mediaValidation';
import { TaskModal } from '@/components/TaskModal';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { PendingTransfer, type UploadPhase, uploadPhoto, uploadVideo } from '@/lib/mediaUploads';
import type { MediaGroup } from '@/hooks/useMediaGroups';

type Item = { file: File; status: 'Waiting' | 'Paused' | UploadPhase | 'Completed' | 'Failed'; progress: number; message?: string };
export function BatchUploadModal({ files, kind, visibility, group, onClose, onItemUploaded }: {
  files: File[]; kind: 'video' | 'photo'; visibility: 'private' | 'public'; group?: MediaGroup | null; onClose: () => void; onItemUploaded?: () => void;
}) {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>(() => files.map((file) => { const error = mediaTypeError(file, kind); return { file, status: error ? 'Failed' : 'Waiting', progress: 0, message: error ?? undefined }; }));
  const started = useRef(false);
  const refresh = useRef(onItemUploaded); refresh.current = onItemUploaded;
  const active = items.some((item) => !['Completed','Failed','Paused', ...(kind === 'video' ? ['Processing'] : [])].includes(item.status));
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const update = (index: number, patch: Partial<Item>) => setItems((current) => current.map((item, i) => i === index ? { ...item, ...patch } : item));
    let cursor = 0;
    const worker = async () => {
      while (cursor < files.length) {
        const index = cursor++; const file = files[index];
        update(index, { status: 'Validating' });
        try {
          if (!user) throw new Error('Please sign in to upload.');
          await validateMediaFile(file, kind);
          const options = { file, user, fileName: file.name.replace(/\.[^.]+$/, ''), visibility, groupId: group?.id, onProgress: (progress: number) => update(index, { progress }), onPhase: (status: UploadPhase) => update(index, { status }) };
          let warning: string | null | undefined;
          if (kind === 'photo') warning = await uploadPhoto(options);
          else {
            await uploadVideo(options);
          }
          update(index, { status: kind === 'video' ? 'Processing' : 'Completed', progress: kind === 'video' ? 95 : 100, message: kind === 'video' ? 'Processing on the server. You can continue browsing.' : warning ?? undefined });
          if (refresh.current) refresh.current();
          else window.dispatchEvent(new CustomEvent('media-uploaded', { detail: kind }));
        } catch (cause) {
          if (cause instanceof PendingTransfer) { update(index, { status: 'Paused', message: cause.message }); continue; }
          update(index, { status: 'Failed', message: friendlyError(cause, 'Upload failed. Please try again.') }); }
      }
    };
    void Promise.all([worker(), worker()]);
  }, [files, kind, user, visibility, group?.id]);
  useEffect(() => {
    if (!active) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [active]);
  return <TaskModal className="fixed inset-0 z-80 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label={`Upload ${kind}s`}>
    <div className="w-full max-w-lg rounded-2xl border border-[#3a3a3a] bg-[#181818] p-6 text-white shadow-2xl">
      <h2 className="text-lg font-semibold">Upload {kind}s</h2>{group && <p className="mt-2 text-sm">Upload to group: <strong>{group.name}</strong>. Private; you remain the owner.</p>}<p className="mt-1 text-sm text-[#aaa]">{group || visibility === 'private' ? 'Private' : 'Public'} · {items.filter((item) => item.status === 'Completed').length} of {items.length} completed · {items.filter(item => item.status === 'Failed').length} failed</p>
      <div className="my-5 max-h-[60vh] space-y-3 overflow-y-auto" aria-live="polite">{items.map((item, index) => <div key={index} className="rounded-xl border border-[#333] p-3">
        <p className="truncate text-sm font-medium" title={item.file.name}>{item.file.name}</p>
        <p className={`mt-1 text-xs ${item.status === 'Failed' ? 'text-red-300' : 'text-[#aaa]'}`}>{item.status}{item.status === 'Uploading' ? ` · ${item.progress}%` : ''}{item.message ? ` — ${item.message}` : ''}</p>
        <progress aria-label={`Upload progress for ${item.file.name}`} value={item.progress} max={100} className="mt-2 h-1.5 w-full accent-blue-500" />
      </div>)}</div>
      <button disabled={active} onClick={onClose} className="w-full rounded-xl fluent-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-50">{active ? 'Uploading…' : 'Done'}</button>
    </div>
  </TaskModal>;
}
