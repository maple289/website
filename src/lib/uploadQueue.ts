import * as tus from 'tus-js-client';
import { supabase, supabaseAnonKey } from './supabase';
import { uploadFailureMessage } from './uploadErrors';
import { readLocalFile } from './folderUploads';

export class UploadQueue {
  paused = false;
  current?: AbortController;
  private idle?: ReturnType<typeof setTimeout>;
  private wake?: () => void;
  pauseTransfer?: () => void;
  constructor(readonly signal: AbortSignal) {
    signal.addEventListener('abort', () => { this.current?.abort(); this.resume(); }, { once: true });
  }
  // Bound inactivity, not the duration of a large transfer or a deliberate pause.
  heartbeat() {
    clearTimeout(this.idle);
    const active = this.current;
    if (!active || active.signal.aborted || this.paused) return;
    this.idle = setTimeout(() => active.abort(new DOMException('No upload progress', 'TimeoutError')), 120000);
  }
  finishFile() { clearTimeout(this.idle); this.current = undefined; }
  pause() { this.paused = true; clearTimeout(this.idle); this.pauseTransfer?.(); }
  resume() { this.paused = false; this.heartbeat(); this.wake?.(); this.wake = undefined; }
  skip() { this.current?.abort(); this.resume(); }
  async ready() {
    while (this.paused) await new Promise<void>(resolve => { this.wake = resolve; });
    this.signal.throwIfAborted();
    this.current?.signal.throwIfAborted();
  }
}

const chunkSize = 6 * 1024 * 1024;

// Hash every byte in bounded chunks. Filename, size and mtime alone cannot
// establish that a reselected file has the same prefix as the saved upload.
async function resumeKey(file: File, identity: string, queue: UploadQueue) {
  if (!crypto.subtle) return null;
  const hash = async (input: BufferSource) => new Uint8Array(await crypto.subtle.digest('SHA-256', input));
  const hashes = new Uint8Array(32 * (1 + Math.ceil(file.size / chunkSize)));
  hashes.set(await hash(new TextEncoder().encode(identity)));
  for (let pos = 0; pos < file.size; pos += chunkSize) {
    await queue.ready();
    const block = await readLocalFile(() => file.slice(pos, pos + chunkSize).arrayBuffer(), queue.current?.signal);
    queue.heartbeat();
    hashes.set(await hash(block), (1 + pos / chunkSize) * 32);
  }
  return 'mh:tus:1:' + Array.from(await hash(hashes), b => b.toString(16).padStart(2,'0')).join('');
}

export function approvedSession(url: string, endpoint: string, origin: string) {
  try {
    const target = new URL(url);
    return !target.username && !target.password && !target.search && !target.hash &&
      [origin, new URL(endpoint).origin].includes(target.origin) &&
      /^\/storage\/v1\/upload\/resumable\/[A-Za-z0-9_=-]+$/.test(target.pathname);
  } catch { return false; }
}

export async function uploadResumableFile(file: File, bucket: string, path: string, progress: (value: number) => void, queue: UploadQueue) {
  const base = new URL(import.meta.env.VITE_SUPABASE_URL);
  const origin = base.origin;
  if (base.hostname.endsWith('.supabase.co')) base.hostname = base.hostname.split('.')[0]+'.storage.supabase.co';
  const endpoint = new URL('/storage/v1/upload/resumable', base).href;
  const owner = path.split('/')[0];
  const signal = queue.current!.signal;
  const key = await resumeKey(file, JSON.stringify([endpoint, bucket, path, file.size]), queue);
  function remember(url: string | null) {
    if (!key) return;
    try {
      if (url && approvedSession(url, endpoint, origin)) localStorage.setItem(key, url);
      else localStorage.removeItem(key);
    } catch { /* Memory-only when browser storage is unavailable. */ }
  }
  let url: string | null = null;
  try {
    const previous = key && localStorage.getItem(key);
    if (previous && approvedSession(previous, endpoint, origin)) {
      const encoded = previous.split('/').pop()!;
      const identity = atob(encoded.replace(/-/g,'+').replace(/_/g,'/'));
      const expected = bucket + '/' + path + '/';
      if (identity.startsWith(expected) && /^[0-9a-f-]{36}$/i.test(identity.slice(expected.length))) url = previous;
    }
  } catch { /* Ignore unknown formats. Never rewrite a saved origin. */ }
  for (;;) {
    await queue.ready();
    const result = await new Promise<'paused' | 'done'>((resolve, reject) => {
      let stopped = false;
      const detach = () => {
        stopped = true;
        signal.removeEventListener('abort', abort);
        queue.pauseTransfer = undefined;
      };
      const stop = (pause: boolean) => {
        if (stopped) return;
        detach();
        void upload.abort(false).then(() => pause ? resolve('paused') : reject(signal.reason), reject);
      };
      const abort = () => stop(false);
      const upload = new tus.Upload(file, {
        endpoint, uploadUrl: url, chunkSize, uploadDataDuringCreation: true,
        storeFingerprintForResuming: false, retryDelays: [0,3000,5000,10000,20000],
        metadata: {bucketName: bucket, objectName: path, contentType: file.type || 'application/octet-stream', cacheControl: '3600'},
        onBeforeRequest: async req => {
          const target = req.getURL();
          if (target !== endpoint && !approvedSession(target,endpoint,origin)) {
            remember(null); detach(); reject(new Error('Upload address changed. Reopen the site and try again.'));
            throw new Error('Invalid upload origin');
          }
          const {data:{session}} = await supabase.auth.getSession();
          if (stopped || signal.aborted) throw new Error('Stopped');
          if (!session || session.user.id !== owner) {
            detach(); reject(new Error('Sign in again to continue the upload.'));
            throw new Error('Session changed');
          }
          req.setHeader('authorization','Bearer '+session.access_token);
          req.setHeader('apikey',supabaseAnonKey);
          req.setHeader('x-upsert','false');
        },
        onAfterResponse: (req, res) => {
          const status = res.getStatus();
          if (req.getMethod() === 'HEAD' && (status < 200 || status >= 300)) {
            if (status === 404 || status === 410) { remember(null); url = null; return; }
            // tus-js-client can otherwise create a new session after a failed HEAD.
            detach(); reject(new Error(uploadFailureMessage(status)));
            throw new Error('Resume check unavailable');
          }
        },
        onShouldRetry: e => !stopped && (!e.originalResponse || [409,423,429].includes(e.originalResponse.getStatus()) || e.originalResponse.getStatus() >= 500),
        onUploadUrlAvailable: () => {
          if (!stopped && upload.url && approvedSession(upload.url,endpoint,origin)) {
            url = upload.url; remember(url);
          }
        },
        onProgress: (n,total) => { if (!stopped && total > 0) progress(Math.round(n / total * 100)); },
        onError: error => {
          if (stopped) return;
          detach();
          const status = error instanceof tus.DetailedError ? error.originalResponse?.getStatus() : 0;
          reject(new Error(url && url.split('/').pop()!.length > 260 && (!status || status === 400)
            ? 'The server may have rejected a long upload path. Try a shorter folder or file name.'
            : uploadFailureMessage(status)));
        },
        onSuccess: () => { if (!stopped) { detach(); remember(null); resolve('done'); } },
      });
      signal.addEventListener('abort',abort,{once:true});
      queue.pauseTransfer = () => stop(true);
      try { upload.start(); } catch (err) { detach(); reject(err); }
    });
    if (result === 'done') return;
  }
}
