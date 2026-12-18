import { friendlyError } from '@/lib/operationErrors';
import { mediaTypeError, PHOTO_ACCEPT } from '@/lib/mediaValidation';
import { TaskModal } from '@/components/TaskModal';
import { useGuardedClose } from '@/hooks/useGuardedClose';
import { BatchUploadModal } from '@/components/BatchUploadModal';
import { useRef, useState } from 'react';
import { Globe, Image as ImageIcon, Loader2, Lock, Upload, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { PendingTransfer, uploadPhoto } from '@/lib/mediaUploads';
import type { MediaGroup } from '@/hooks/useMediaGroups';

type PhotoUploadModalProps = {
  onClose: () => void;
  onUploaded: () => void;
  initialFiles?: File[];
  onItemUploaded?: () => void;
  group?: MediaGroup | null;
};

export function PhotoUploadModal({ onClose, onUploaded, initialFiles, onItemUploaded, group }: PhotoUploadModalProps) {
  const { user } = useAuth();
  const [batchFiles, setBatchFiles] = useState<File[]>(initialFiles ?? []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'public'>('private');
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [waiting, setWaiting] = useState('');
  const [phase, setPhase] = useState('Uploading');
  const [progress, setProgress] = useState(0);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const pending = useRef(false);


  const close = useGuardedClose(onClose, !!file || !!fileName || visibility !== 'private', uploading);

  const selectFile = (selectedFile: File) => {
    const typeError = mediaTypeError(selectedFile, 'photo');
    if (typeError) {
      setError(typeError);
      return;
    }
    if (selectedFile.size > 25 * 1024 * 1024) {
      setError('Images must be 25 MB or smaller.');
      return;
    }

    setPreviewFailed(false);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(selectedFile);
    setFile(selectedFile);
    setFileName(selectedFile.name.replace(/\.[^.]+$/, ''));
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    if (!file || !user) return;
    if (!fileName.trim()) {
      setError('Please enter a photo name.');
      return;
    }

    if (waiting) return;
    pending.current = true; setUploading(true); setError(null);
    try {
      await uploadPhoto({ file, user, fileName, visibility, groupId: group?.id, onProgress: setProgress, onPhase: setPhase });
      if (!onItemUploaded) window.dispatchEvent(new CustomEvent('media-uploaded', { detail: 'photo' }));
      onUploaded();
    } catch (cause) {
      if (cause instanceof PendingTransfer) setWaiting(cause.message);
      else setError(friendlyError(cause, 'Upload failed.'));
    }
    finally { pending.current = false; setUploading(false); }
  };

  if (batchFiles.length) return <BatchUploadModal files={batchFiles} kind="photo" visibility={visibility} group={group} onClose={onUploaded} onItemUploaded={onItemUploaded} />;

  return (
    <TaskModal aria-label="Upload photos" className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2e2e2e] bg-[#181818] shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff3d46]/15 text-[#ff737b]"><ImageIcon size={20} /></div>
            <h2 className="text-lg font-semibold">Upload Photo</h2>
          </div>
          <button disabled={uploading} onClick={close} className="rounded-full p-2 text-[#a7a7a7] hover:bg-[#2a2a2a] hover:text-white"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} action="#" className="px-6 pb-7 pt-5">
          {group && <p role="status" className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">Upload to group: <strong>{group.name}</strong>. You remain the owner. Current group members can access this private photo after processing.</p>}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              if (uploading) return;
              event.dataTransfer.dropEffect = 'copy';
              setDragOver(true);
            }}
            onDragLeave={(event) => {
              const nextTarget = event.relatedTarget;
              if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return;
              setDragOver(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragOver(false);
              if (uploading) return;
              if (event.dataTransfer.files.length) setBatchFiles(Array.from(event.dataTransfer.files));
            }}
            disabled={uploading}
            className={`flex min-h-52 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-[#121212] transition ${dragOver ? 'border-[#ff3d46] bg-[#ff3d46]/5' : 'border-[#3a3a3a] hover:border-[#555]'}`}
          >
            {previewUrl && !previewFailed ? <img src={previewUrl} onError={() => setPreviewFailed(true)} alt="Preview will be generated after upload if this browser cannot display the image." className="max-h-72 w-full object-contain" /> : (
              <div className="text-center text-[#777]"><Upload className="mx-auto mb-3" size={32} /><p className="text-sm">Drag and drop images here or click to browse</p><p className="mt-1 text-xs">JPEG, PNG, GIF, WebP, BMP, TIFF, HEIC/HEIF, AVIF · up to 25 MB</p></div>
            )}
          </button>
          <input ref={inputRef} type="file" multiple accept={PHOTO_ACCEPT} className="hidden" onChange={(event) => { const files = Array.from(event.target.files ?? []); if (files.length > 1) setBatchFiles(files); else if (files[0]) selectFile(files[0]); event.target.value = ''; }} />

          {file && (
            <>
              <label className="mb-2 mt-5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#9a9a9a]">Photo Name</label>
              <input value={fileName} onChange={(event) => setFileName(event.target.value)} className="mb-4 h-11 w-full rounded-xl border border-[#3a3a3a] bg-[#121212] px-4 text-sm outline-none focus:border-[#4b86ff]" />
              {!group && <><label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#9a9a9a]">Visibility</label>
              <div className="mb-5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setVisibility('private')} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium ${visibility === 'private' ? 'border-[#ff3d46] bg-[#ff3d46]/10 text-[#ff737b]' : 'border-[#3a3a3a] text-[#999]'}`}><Lock size={15} /> Private</button>
                <button type="button" onClick={() => setVisibility('public')} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium ${visibility === 'public' ? 'border-[#ff3d46] bg-[#ff3d46]/10 text-[#ff737b]' : 'border-[#3a3a3a] text-[#999]'}`}><Globe size={15} /> Public</button>
              </div></>}
            </>
          )}

          {waiting && <p role="status" className="mb-4 text-sm text-amber-300 wrap-anywhere">{waiting}</p>}
          {error && <div className="mb-4 rounded-lg border border-[#ff3d46]/30 bg-[#ff3d46]/10 px-4 py-3 text-sm text-[#ff8a90]">{error}</div>}
          <div className="flex gap-3">
            <button type="button" disabled={uploading} onClick={close} className="h-11 flex-1 rounded-xl border border-[#3a3a3a] text-sm font-medium text-[#ccc] hover:bg-[#272727]">Cancel</button>
            <button type="submit" disabled={!!waiting || !file || uploading} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff3d46] text-sm font-semibold text-white disabled:opacity-60">
              {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {uploading ? (phase === 'Uploading' ? `Uploading ${progress}%` : phase) + '…' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </TaskModal>
  );
}
