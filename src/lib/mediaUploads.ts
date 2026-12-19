import { approvedSession } from './uploadQueue';
import * as tus from 'tus-js-client';
import { supabase } from '@/lib/supabase';
import { dataUrlToBlob } from '@/lib/imageStorage';
import { validateMediaFile } from '@/lib/mediaValidation';
import { uploadFailureMessage } from '@/lib/uploadErrors';
export type UploadPhase = 'Validating' | 'Uploading' | 'Processing' | 'Waiting for connection' | 'Upload received' | 'Ready';
type Options = { file: File; user: { id: string; email?: string }; fileName: string; visibility: 'private' | 'public'; groupId?: string; onProgress: (value: number) => void; previewImage?: string | null; onPhase?: (phase: UploadPhase) => void };
type StagingBucket = 'media-staging' | 'staging';

export async function uploadObject(bucket: string, path: string, file: Blob, mimeType: string, onProgress: (value: number) => void, signal?: AbortSignal): Promise<{ error: { message: string; status?: number } | null }> {
  const { data: { session } } = await supabase.auth.getSession();
  signal?.throwIfAborted();
  if (!session) return { error: { message: 'Please sign in again to upload.' } };
  return new Promise((resolve) => {
    const request = new XMLHttpRequest();
    request.open('POST', `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`);
    request.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
    request.setRequestHeader('apikey', import.meta.env.VITE_SUPABASE_ANON_KEY ?? '');
    request.setRequestHeader('Content-Type', mimeType || 'application/octet-stream');
    request.setRequestHeader('x-upsert', 'false');
    request.setRequestHeader('cache-control', 'max-age=3600');
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve({ error: null });
      else {
        const message = uploadFailureMessage(request.status);
        resolve({ error: { message, status: request.status } });
      }
    };
    request.onerror = () => resolve({ error: { message: uploadFailureMessage() } });
    request.timeout = 300000;
    request.ontimeout = () => resolve({ error: { message: uploadFailureMessage(0, true) } });
    request.onabort = () => resolve({ error: { message: 'Upload was cancelled before completion.' } });
    const abort = () => request.abort();
    signal?.addEventListener('abort', abort, { once: true });
    request.onloadend = () => signal?.removeEventListener('abort', abort);
    try { request.send(file); }
    catch (err) { signal?.removeEventListener('abort', abort); throw err; }
  });
}

export function captureVideoPreview(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    let finished = false;
    const finish = (preview: string | null) => {
      if (finished) return;
      finished = true; window.clearTimeout(timer); video.removeAttribute('src'); video.load(); URL.revokeObjectURL(url); resolve(preview);
    };
    const timer = window.setTimeout(() => finish(null), 10000);
    video.muted = true; video.preload = 'auto';
    video.onloadeddata = () => { video.currentTime = Math.min(0.1, (video.duration || 1) / 2); };
    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas'); canvas.width = video.videoWidth || 320; canvas.height = video.videoHeight || 180;
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL('image/jpeg', 0.8));
      } catch { finish(null); }
    };
    video.onerror = () => finish(null); video.src = url;
  });
}
async function validatedUpload(options: Options, kind: 'video' | 'photo' | 'preview', targetVideoId?: string): Promise<{ id?: string; path?: string }> {
  const { file, user, fileName, visibility, onProgress, onPhase } = options;
  if (!fileName.trim()) throw new Error('Please enter a file name.');
  onPhase?.('Validating');
  await validateMediaFile(file, kind === 'video' ? 'video' : 'photo');
  const previewBlob = options.previewImage && kind === 'video' ? await dataUrlToBlob(options.previewImage) : null;
  if (previewBlob) await validateMediaFile(new File([previewBlob], 'preview.webp', { type: previewBlob.type }), 'photo');
  const id = crypto.randomUUID();
  const { data: destination, error } = await supabase.rpc('prepare_media_upload', {
    p_id: id, p_kind: kind, p_video: targetVideoId ?? null,
    p_options: {
      file_name: fileName.trim(), visibility: options.groupId ? 'private' : visibility,
      group_id: options.groupId, bytes: file.size, preview_bytes: previewBlob?.size ?? 0,
      digest: await fileDigest(file),
    },
  });
  if (error) throw new Error(error.message);
  const intent = { ...destination, id } as UploadIntent;
  checkDestination(intent, user.id);
  onPhase?.('Uploading');
  // Stage the optional cover first. A resumed source never needs a generated
  // cover to be reconstructed from browser state.
  if (previewBlob) {
    const result = await uploadObject(intent.bucket, intent.prefix + '/preview', previewBlob, previewBlob.type, () => {});
    if (result.error) {
      window.dispatchEvent(new Event('media-intent'));
      throw new Error(result.error.message);
    }
  }
  let transferError: unknown;
  try {
    await sendSource(file, intent, user.id, pct => onProgress(Math.round(pct * .9)));
  } catch (cause) { transferError = cause; }
  window.dispatchEvent(new Event('media-intent'));
  onProgress(95);
  for (let attempt = 0; ; attempt++) {
    const { data, error: statusError } = await Promise.resolve(supabase.rpc('media_intent_status', {p_id:id}))
      .catch(() => ({data:null,error:true}));
    const job = data?.[0];
    if (statusError || !job) {
      onPhase?.('Waiting for connection');
    } else if (job.status === 'ready') {
      onProgress(100); onPhase?.('Ready');
      if (kind === 'video') window.dispatchEvent(new CustomEvent('media-processing', { detail: 'video' }));
      return job.result ?? { id };
    } else if (job.status === 'received' || job.status === 'processing') {
      onPhase?.(job.status === 'received' ? 'Upload received' : 'Processing');
      if (kind === 'video') {
        window.dispatchEvent(new CustomEvent('media-processing', { detail: 'video' }));
        return { id };
      }
    } else if (job.status === 'waiting' || job.status === 'missing_preview') {
      if (transferError && attempt >= 2) {
        if (kind === 'preview') throw transferError;
        throw new PendingTransfer(id);
      }
      onPhase?.('Waiting for connection');
    } else {
      throw new Error(job.error || 'Upload ' + job.status + '. Check your gallery.');
    }
    if (attempt >= 4 && (!job || statusError || job.status === 'waiting' || job.status === 'missing_preview')) throw new PendingTransfer(id);
    await new Promise(resolve => window.setTimeout(resolve,1500));
  }
}

export class PendingTransfer extends Error {
  constructor(id: string) {
    super('Waiting for connection. Check upload ' + id + ' in your library before retrying.');
  }
}

export type UploadIntent = {
  id: string; bucket: StagingBucket; prefix: string; name: string; bytes: string;
  digest: string; kind: 'video' | 'photo'; status: string; error?: string;
};

const chunkBytes = 6 * 1024 * 1024;

// Hash every byte with bounded memory, including same-size, same-name files.
async function fileDigest(file: File) {
  const chunks: Uint8Array[] = [];
  const block = chunkBytes;
  for (let offset = 0; offset < file.size; offset += block) {
    const data = await file.slice(offset,offset+block).arrayBuffer();
    chunks.push(new Uint8Array(await crypto.subtle.digest('SHA-256',data)));
  }
  const hashes = new Uint8Array(chunks.length * 32);
  chunks.forEach((part,i) => hashes.set(part,i*32));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',hashes));
  return Array.from(digest, b => b.toString(16).padStart(2,'0')).join('');
}

function checkDestination(intent: Pick<UploadIntent, 'bucket' | 'id' | 'prefix'>, owner: string) {
  if (!['media-staging','staging'].includes(intent.bucket)
    || intent.prefix !== (intent.bucket === 'staging' ? 'uploads/' : '') + owner + '/' + intent.id) {
    throw new Error('Upload destination unavailable. Refresh your gallery.');
  }
}

async function sendSource(file: File, intent: UploadIntent, owner: string, progress: (pct:number)=>void) {
  checkDestination(intent, owner);
  const path = intent.prefix + '/source';
  if (file.size > chunkBytes) return uploadLargeFile(file, intent.bucket, path, file.type, progress);
  const { error } = await uploadObject(intent.bucket, path, file, file.type, progress);
  if (error) throw new Error(error.message);
}

export async function resumeMedia(file: File, intent: UploadIntent, owner: string, progress: (pct:number)=>void, fromStart = false) {
  if (intent.status !== 'waiting' || file.size !== Number(intent.bytes) || await fileDigest(file) !== intent.digest)
    throw new Error('Choose the same original file to resume.');
  await validateMediaFile(file,intent.kind);
  checkDestination(intent, owner);
  if (!fromStart && file.size > chunkBytes) {
    return uploadLargeFile(file, intent.bucket, intent.prefix + '/source', file.type, progress, owner);
  }
  await sendSource(file, intent, owner, progress);
}
export async function uploadVideo(options: Options) { await validatedUpload(options,'video'); }
export async function uploadPhoto(options: Options): Promise<null> { await validatedUpload(options,'photo'); return null; }
export async function uploadValidatedPreview(file: File, user: Options['user'], videoId: string): Promise<string> {
  const result = await validatedUpload({ file, user, fileName:file.name, visibility:'private', onProgress:()=>{} },'preview',videoId);
  if (!result.path) throw new Error('No validated preview was produced.');
  return result.path;
}
function transferLocation(bucket: StagingBucket, bucketPath: string) {
  const parsedSupabaseUrl = new URL(import.meta.env.VITE_SUPABASE_URL ?? '');
  const storageEndpoint = parsedSupabaseUrl.hostname.endsWith('.supabase.co')
    ? `https://${parsedSupabaseUrl.hostname.split('.')[0]}.storage.supabase.co/storage/v1/upload/resumable`
    : new URL('/storage/v1/upload/resumable', parsedSupabaseUrl).toString();

  const key = 'media-tus:' + storageEndpoint + ':' + bucket + ':' + bucketPath;
  let previous: string | null = null;
  try {
    const saved = localStorage.getItem(key);
    if (saved && approvedSession(saved,storageEndpoint,parsedSupabaseUrl.origin)) {
      const encoded = saved.split('/').pop()!;
      const identity = atob(encoded.replace(/-/g,'+').replace(/_/g,'/'));
      const expected = bucket + '/' + bucketPath + '/';
      if (identity.startsWith(expected) && /^[a-f0-9-]{36}$/i.test(identity.slice(expected.length))) previous = saved;
    }
  } catch { /* No usable session for this exact object. */ }
  return { key, previous, storageEndpoint, parsedSupabaseUrl };
}

export async function savedUploadOffset(intent: Pick<UploadIntent, 'bucket' | 'id' | 'prefix' | 'bytes'>, owner: string, signal: AbortSignal) {
  checkDestination(intent,owner);
  const total = Number(intent.bytes);
  if (total <= chunkBytes) return 'single' as const;
  const { previous } = transferLocation(intent.bucket,intent.prefix + '/source');
  if (!previous) return 'missing' as const;
  const {data:{session}} = await supabase.auth.getSession();
  if (!session || session.user.id !== owner) throw new Error('Session changed');
  const response = await fetch(previous, {
    method: 'HEAD', signal, cache: 'no-store', redirect: 'error', credentials: 'omit',
    headers: { 'Tus-Resumable': '1.0.0', apikey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
      authorization: 'Bearer ' + session.access_token },
  });
  const offset = response.headers.get('Upload-Offset');
  const length = response.headers.get('Upload-Length');
  if (!response.ok || !offset || !/^[0-9]+$/.test(offset) || !Number.isSafeInteger(Number(offset)) ||
      !Number.isSafeInteger(total) || Number(offset) > total || (length !== null && Number(length) !== total)) {
    throw new Error('Upload position unavailable');
  }
  return Number(offset);
}

async function uploadLargeFile(
  file: File,
  bucket: StagingBucket,
  bucketPath: string,
  mimeType: string,
  onProgress?: (pct: number) => void,
  resumeOnly?: string,
): Promise<void> {
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error('You must be signed in to upload.');

  const { key, previous, storageEndpoint, parsedSupabaseUrl } = transferLocation(bucket,bucketPath);
  if (resumeOnly && (!previous || session.user.id !== resumeOnly)) {
    throw new Error('The saved session is unavailable. Use the original browser and account.');
  }
  await new Promise<void>((resolve, reject) => {
    const upload = new tus.Upload(file, {
      // tus-js-client reconciles Upload-Offset by HEAD before sending any PATCH.
      uploadUrl: previous ?? undefined,
      onUploadUrlAvailable: () => {
        if (upload.url && approvedSession(upload.url,storageEndpoint,parsedSupabaseUrl.origin)) {
          try { localStorage.setItem(key,upload.url); } catch { /* current tab only */ }
        }
      },
      // A failed HEAD must never silently turn Resume into a fresh POST.
      endpoint: resumeOnly ? undefined : storageEndpoint,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      storeFingerprintForResuming: false,
      onBeforeRequest: async req => {
        if (req.getURL() !== storageEndpoint && !approvedSession(req.getURL(), storageEndpoint, parsedSupabaseUrl.origin)) {
          throw new Error('Upload address changed.');
        }
        const {data:{session: fresh}} = await supabase.auth.getSession();
        if (!fresh || fresh.user.id !== session.user.id) throw new Error('Sign in again to continue.');
        req.setHeader('authorization', 'Bearer '+fresh.access_token);
        req.setHeader('apikey', anonKey);
        req.setHeader('x-upsert', 'false');
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: chunkBytes,
      metadata: {
        bucketName: bucket,
        objectName: bucketPath,
        contentType: mimeType || 'application/octet-stream',
        cacheControl: '3600',
      },
      onError: (error) => reject(new Error(uploadFailureMessage('originalResponse' in error ? error.originalResponse?.getStatus() ?? 0 : 0))),
      onProgress: (bytesUploaded, bytesTotal) => {
        onProgress?.(Math.round((bytesUploaded / bytesTotal) * 100));
      },
      onSuccess: () => {
        try { localStorage.removeItem(key); } catch { /* no saved session */ }
        resolve();
      },
    });
    upload.start();
  });
}
