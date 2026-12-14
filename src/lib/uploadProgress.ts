import type { UploadSource } from './folderUploads';

export type UploadItem = UploadSource & {
  state: 'waiting' | 'uploading' | 'done' | 'error' | 'cancelled' | 'skipped' | 'omitted';
  message?: string;
  progress?: number;
  retried?: boolean;
};

// The queue runs one item at a time, folders first. Keep the full plan out
// of React updates until it settles, even for tens of thousands of items.
export function createUploadBatch(sources: UploadSource[], previous: UploadItem[]) {
  let files = 0, folders = 0, waiting = 0, remaining = 0, pendingFolders = 0;
  let uploaded = 0, created = 0, skipped = 0, failed = 0, cancelled = 0, omitted = 0, unreadable = 0;
  let bytes = 0, transferred = 0, retried = 0;
  let active: UploadItem | undefined;
  const recentErrors: UploadItem[] = [];

  function count(item: UploadItem, delta: number) {
    const { state, file } = item;
    if (state === 'waiting' || state === 'uploading') {
      remaining += delta;
      if (!file && !item.unreadable) pendingFolders += delta;
      else if (state === 'waiting') waiting += delta;
    }
    if (state === 'done') {
      if (file) {
        uploaded += delta;
        transferred += delta * file.size;
      } else created += delta;
    } else if (state === 'skipped') {
      skipped += delta;
      if (file) bytes -= delta * file.size;
    } else if (state === 'error') {
      failed += delta;
      if (item.unreadable) unreadable += delta;
    }
    else if (state === 'cancelled') cancelled += delta;
    else if (state === 'omitted') omitted += delta;
  }

  const items = sources.map(({ path, file, unreadable }, index): UploadItem => {
    if (file || unreadable) { files++; bytes += file?.size ?? 0; } else folders++;
    const item: UploadItem = previous[index]?.state === 'done' ? previous[index] : { path, file, unreadable, state: 'waiting' };
    count(item, 1);
    return item;
  });

  function update(index: number, patch: Partial<UploadItem>) {
    const old = items[index];
    const item = { ...old, ...patch };
    if (item.retried && !old.retried) retried++;
    if (old.state !== item.state) {
      count(old, -1);
      count(item, 1);
    }
    items[index] = item;
    if (item.state === 'uploading') active = item;
    else if (active === old) active = undefined;
    if (item.state === 'error') {
      recentErrors.push(item);
      if (recentErrors.length > 9) recentErrors.shift();
    }
  }

  function stop(state: 'cancelled' | 'error', message: string) {
    items.forEach((item, index) => {
      if (item.state === 'waiting' || item.state === 'uploading') update(index, { state, message, progress: 0 });
    });
  }

  function snapshot(running: boolean) {
    const preparing = pendingFolders > 0 || !files;
    const partial = (active?.progress ?? 0) / 100;
    const fraction = preparing ? (folders - pendingFolders) / Math.max(1, folders)
      : bytes ? (transferred + (active?.file?.size ?? 0) * partial) / bytes
      : (files - remaining + partial) / files;
    const percent = Math.min(remaining ? 99 : 100, Math.floor(100 * fraction));
    const status = [];
    if (files) status.push(`${uploaded}/${files} files completed`);
    if (folders) status.push(`${created}/${folders} folders created`);
    status.push(`${failed} failed`);
    if (waiting) status.push(`${waiting} waiting`);
    if (omitted) status.push(`${omitted} skipped`);
    if (skipped) status.push(`${skipped} existing items kept`);
    if (cancelled) status.push(`${cancelled} cancelled`);
    if (retried) status.push(`${retried} retried after timeout`);
    if (!running) status.push(failed || cancelled || omitted ? 'Incomplete — check the destination before retrying.' : skipped ? 'Finished without replacing existing items.' : 'Upload complete');
    return {
      stage: preparing ? 'Preparing folders' : 'Uploading files',
      percent, remaining, failed, unreadable, summary: status.join(' · '),
      rows: running ? active ? [active, ...recentErrors] : [...recentErrors] : items,
    };
  }
  return { update, stop, snapshot };
}

export type UploadProgress = ReturnType<ReturnType<typeof createUploadBatch>['snapshot']>;
