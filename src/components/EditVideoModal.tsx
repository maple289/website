import { friendlyError } from '@/lib/operationErrors';
import { uploadValidatedPreview } from '@/lib/mediaUploads';
import { PHOTO_ACCEPT } from '@/lib/mediaValidation';
import { TaskModal } from '@/components/TaskModal';
import { useGuardedClose } from '@/hooks/useGuardedClose';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { useEffect, useRef, useState } from 'react';
import { Film, Image as ImageIcon, Loader2, Pencil, Upload, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Video } from '@/lib/types';
import { getPlayableUrl } from '@/lib/types';
import { dataUrlToBlob, isSupportedImage } from '@/lib/imageStorage';
import { MediaEditFields } from '@/components/MediaEditFields';
import { StorageImage } from '@/components/StorageImage';
import { resolveBucketPath } from '@/lib/storageSettings';
import { useVideoVolume } from '@/hooks/useVideoVolume';

type EditVideoModalProps = {
  video: Video;
  onClose: () => void;
  onSaved: () => void;
};

export function EditVideoModal({ video, onClose, onSaved }: EditVideoModalProps) {
  const { requestDelete } = useDeleteConfirmation();
  const savingRef = useRef(false);
  const pendingCleanup = useRef<{ path: string | null } | null>(null);
  const [fileName, setFileName] = useState(video.file_name);
  const [previewUrl, setPreviewUrl] = useState<string | null>(video.preview_url);
  const [previewChanged, setPreviewChanged] = useState(false);
  const [visibility, setVisibility] = useState<'private' | 'public'>(video.visibility);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showCapture, setShowCapture] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [captureReady, setCaptureReady] = useState(false);
  const [captureAttempt, setCaptureAttempt] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const close = useGuardedClose(onClose, fileName !== video.file_name || visibility !== video.visibility || previewChanged, saving);

  useVideoVolume(videoRef, videoUrl);

  useEffect(() => {
    if (!showCapture) return;
    let active = true;
    setVideoLoading(true); setVideoUrl(null); setVideoError(null); setCaptureReady(false);
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const url = await getPlayableUrl(video.id, data.session?.access_token);
        if (!active) return;
        if (!url) throw new Error('Video unavailable');
        setVideoUrl(url);
      } catch {
        if (active) setVideoError('Unable to load the video for capture. Check your connection and access, then try again.');
      } finally {
        if (active) setVideoLoading(false);
      }
    })();
    return () => { active = false; };
  }, [showCapture, video.id, captureAttempt]);

  const updateCaptureReady = () => {
    const element = videoRef.current;
    setCaptureReady(!!element && !element.seeking && element.readyState >= 2 && element.videoWidth > 0 && element.videoHeight > 0);
  };

  const captureFrame = () => {
    const vid = videoRef.current;
    if (savingRef.current) return;
    if (!vid || vid.seeking || vid.readyState < 2 || !vid.videoWidth || !vid.videoHeight) {
      setError('Wait for the selected video frame to load before capturing.');
      return;
    }
    try {
      vid.pause();
      const canvas = document.createElement('canvas');
      canvas.width = vid.videoWidth;
      canvas.height = vid.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      if (!dataUrl.startsWith('data:image/jpeg')) throw new Error('Frame unavailable');
      setPreviewUrl(dataUrl);
      setPreviewChanged(true);
      setError(null);
      setShowCapture(false);
    } catch {
      setError('Unable to capture this frame. Reload the video and try again, or upload a preview image.');
    }
  };

  const handlePreviewUpload = (f: File) => {
    if (!isSupportedImage(f)) {
      setError('Please select a supported image: JPEG, PNG, GIF, WebP, BMP, TIFF, HEIC, HEIF, or AVIF.');
      return;
    }
    if (f.size > 25 * 1024 * 1024) {
      setError('Preview images must be 25 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
      setPreviewChanged(true);
    };
    reader.readAsDataURL(f);
  };

  const saveChanges = async () => {
    if (savingRef.current) return;
    savingRef.current = true; setSaving(true); setError(null);
    let uploadedPreviewPath: string | null = null;
    try {
      // A cleanup retry must not upload a second replacement or resave the row.
      if (!pendingCleanup.current) {
        let nextPreviewPath = video.preview_path;
        if (previewChanged && previewUrl) {
          const source = await dataUrlToBlob(previewUrl);
          nextPreviewPath = await uploadValidatedPreview(new File([source], 'preview.webp', { type: source.type }),
            { id: video.owner_id }, video.id);
          uploadedPreviewPath = nextPreviewPath;
        } else if (previewChanged) nextPreviewPath = null;
        const { error: updateError } = await supabase.from('videos').update({ file_name: fileName.trim(),
          preview_url: previewChanged ? null : previewUrl, preview_path: nextPreviewPath, visibility,
        }).eq('id', video.id).eq('owner_id', video.owner_id).select('id').single();
        if (updateError) throw new Error('Unable to save this video. Check your permissions and try again.');
        pendingCleanup.current = { path: previewChanged && video.preview_path !== nextPreviewPath ? video.preview_path : null };
      }
      if (pendingCleanup.current.path) {
        const { error: cleanupError } = await supabase.storage.from(video.preview_bucket || 'user-images').remove([await resolveBucketPath(pendingCleanup.current.path, 'images', video.preview_bucket)]);
        if (cleanupError) throw new Error('Your changes were saved, but the old preview could not be deleted. Retry to finish cleanup.');
      }
      onSaved();
    } catch (cause) {
      if (uploadedPreviewPath && !pendingCleanup.current) {
        // Roll back only the uncommitted replacement created by this attempt.
        await supabase.storage.from(video.preview_bucket || 'user-images').remove([await resolveBucketPath(uploadedPreviewPath, 'images', video.preview_bucket)]).catch(() => {});
      }
      throw cause;
    } finally { savingRef.current = false; setSaving(false); }
  };
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(null);
    if (!fileName.trim()) { setError('Video name cannot be empty.'); return; }
    if (previewChanged && (video.preview_path || video.preview_url)) {
      await requestDelete({ title: previewUrl ? 'Replace preview image' : 'Delete preview image',
        message: `Are you sure you want to ${previewUrl ? 'replace' : 'delete'} the preview image for "${video.file_name}"?`,
        details: 'The existing preview will be removed. The video itself will be kept. Your other edits will also be saved.',
        confirmLabel: previewUrl ? 'Replace preview' : 'Delete preview', processingLabel: 'Saving…', onConfirm: saveChanges });
    } else {
      try { await saveChanges(); }
      catch (cause) { setError(friendlyError(cause, 'Could not save changes. Please try again.')); }
    }
  };

  return (
    <TaskModal aria-label="Edit video" className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2e2e2e] bg-[#181818] shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff3d46]/15 text-[#ff737b]"><Pencil size={20} /></div>
            <h2 className="text-lg font-semibold tracking-[-0.02em]">Edit Video</h2>
          </div>
          <button onClick={close} disabled={saving} className="rounded-full p-2 text-[#a7a7a7] hover:bg-[#2a2a2a] hover:text-white"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-7 pt-5">
          {/* Preview image section */}
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#9a9a9a]">Preview Image</label>
          <div className="mb-4 flex gap-3">
            <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-xl border border-[#3a3a3a] bg-[#121212]">
              <StorageImage
                storageBucket={video.preview_bucket}
                storagePath={previewChanged ? null : video.preview_path}
                legacyUrl={previewUrl}
                alt="Preview"
                className="h-full w-full object-cover"
                fallback={<div className="flex h-full w-full items-center justify-center text-[#555]"><ImageIcon size={24} /></div>}
              />
              {(previewUrl || (!previewChanged && video.preview_path)) && (
                <button type="button" disabled={saving} aria-label="Remove preview image (applied when saved)" onClick={() => { setPreviewUrl(null); setPreviewChanged(true); }} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"><X size={12} /></button>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <button type="button" disabled={saving} onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 rounded-lg border border-[#3a3a3a] px-3 py-2 text-xs font-medium text-[#ccc] transition hover:bg-[#272727]">
                <Upload size={14} /> Upload image
              </button>
              <button type="button" disabled={saving} onClick={() => setShowCapture(!showCapture)} className="flex items-center gap-2 rounded-lg border border-[#3a3a3a] px-3 py-2 text-xs font-medium text-[#ccc] transition hover:bg-[#272727]">
                <Film size={14} /> Capture from video
              </button>
              <input ref={fileInputRef} disabled={saving} type="file" accept={PHOTO_ACCEPT} className="hidden" onChange={(e) => e.target.files?.[0] && handlePreviewUpload(e.target.files[0])} />
            </div>
          </div>

          {showCapture && (
            <div className="mb-4 rounded-xl border border-[#3a3a3a] bg-[#121212] p-3">
              {videoLoading ? (
                <div className="flex h-40 items-center justify-center"><Loader2 size={24} className="animate-spin text-blue-600" /></div>
              ) : videoUrl && !videoError ? (
                <>
                  <video
                    ref={videoRef}
                    crossOrigin="anonymous"
                    src={videoUrl}
                    controls
                    playsInline
                    className="mb-2 w-full rounded-lg"
                    preload="metadata"
                    onLoadedData={updateCaptureReady}
                    onCanPlay={updateCaptureReady}
                    onSeeking={() => setCaptureReady(false)}
                    onSeeked={updateCaptureReady}
                    onEmptied={() => setCaptureReady(false)}
                    onError={() => { setCaptureReady(false); setVideoError('Unable to play the video for capture. Reload it and try again.'); }}
                  />
                  <p className="mb-2 text-xs text-[#888]">Play the video and pause at the frame you want, then click capture.</p>
                  <button type="button" disabled={!captureReady || saving} onClick={captureFrame} className="min-h-11 rounded-lg fluent-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">Capture current frame</button>
                </>
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-[#888]">
                  <p role="alert">{videoError || 'Unable to load video for capture.'}</p>
                  <button type="button" disabled={saving} onClick={() => setCaptureAttempt(value => value + 1)} className="min-h-11 rounded-lg border border-[#3a3a3a] px-4 py-2">Reload video</button>
                </div>
              )}
            </div>
          )}

          <MediaEditFields kind="Video" name={fileName} onNameChange={setFileName} visibility={visibility} onVisibilityChange={setVisibility} disabled={saving} />

          {error && <div role="alert" className="mb-4 rounded-lg border border-[#ff3d46]/30 bg-[#ff3d46]/10 px-4 py-3 text-sm text-[#ff8a90]">{error}</div>}

          <div className="flex gap-3">
            <button type="button" onClick={close} disabled={saving} className="h-11 flex-1 rounded-xl border border-[#3a3a3a] text-sm font-medium text-[#ccc] transition hover:bg-[#272727]">Cancel</button>
            <button type="submit" disabled={saving} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl fluent-primary text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Pencil size={16} />}
              Save changes
            </button>
          </div>
        </form>
      </div>
    </TaskModal>
  );
}
