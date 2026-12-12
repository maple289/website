import { getPlayableUrl } from './types';
import { supabase } from './supabase';
import { resolveBucketPath } from './storageSettings';
import { sharedImageUrl } from './sharedMedia';
import { mediaSize, type Media } from '@/hooks/useMediaSelection';

export function archiveName(original: string, used: Set<string>) {
  const clean =
    original
      .normalize('NFC')
      .replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu, '_')
      .replace(/^[. ]+|[. ]+$/g, '')
      .replace(/^(con|aux|prn|nul|com\d|lpt\d)(\.|$)/i, '_$&') || 'media';
  const encoder = new TextEncoder();
  const suffix = clean.match(/\.[a-z0-9]{1,12}$/i)?.[0] ?? '';
  const base = Array.from(clean.slice(0, clean.length - suffix.length));
  while (encoder.encode(base.join('') + suffix).length > 240) base.pop();
  const safe = base.join('') + suffix;
  const dot = safe.lastIndexOf('.');
  const stem = dot < 0 ? safe : safe.slice(0, dot),
    extension = dot < 0 ? '' : safe.slice(dot);
  let name = safe;
  for (let i = 2; used.has(name.toLowerCase()); i++) name = stem + ' (' + i + ')' + extension;
  used.add(name.toLowerCase());
  return name;
}

type Picker = (options: { suggestedName: string }) => Promise<FileSystemFileHandle>;
export async function downloadMedia(rows: Media[], signal: AbortSignal, progress: (text: string) => void) {
  const picker = (window as Window & { showSaveFilePicker?: Picker }).showSaveFilePicker;
  const limit = 128 * 1024 * 1024;
  const tooLarge = 'For downloads above 128 MiB, use a browser with direct file saving or choose fewer items.';
  if (!picker && rows.reduce((n, row) => n + (mediaSize(row) ?? 0), 0) > limit) throw new Error(tooLarge);
  const name = 'MyHostage.zip';
  const file = picker ? await picker.call(window, { suggestedName: name }) : null;
  const { ZipWriter } = await import('@zip.js/zip.js');
  const disk = await file?.createWritable();
  let total = 0;
  const chunks: BlobPart[] = [];
  const output = new WritableStream<Uint8Array>({
    async write(chunk) {
      signal.throwIfAborted();
      if (disk) await disk.write(new Uint8Array(chunk));
      else {
        total += chunk.byteLength;
        if (total > limit) throw new Error(tooLarge);
        chunks.push(new Uint8Array(chunk));
      }
    },
  });
  try {
    const zip = new ZipWriter(output, { level: 0, zip64: true, useWebWorkers: false, bufferedWrite: false });
    const used = new Set<string>();
    for (const [index, row] of rows.entries()) {
      signal.throwIfAborted();
      progress('Downloading ' + (index + 1) + ' of ' + rows.length + ' · ' + row.item.file_name);
      const url =
        row.kind === 'video'
          ? await getPlayableUrl(row.item.id, (await supabase.auth.getSession()).data.session?.access_token)
          : await sharedImageUrl(
              await resolveBucketPath(row.item.storage_path, 'images', row.item.storage_bucket),
            );
      if (!url) throw new Error('Media unavailable.');
      const response = await fetch(url, { signal, cache: 'no-store' });
      if (response.status !== 200 || !response.body)
        throw new Error('Could not download ' + row.item.file_name + '. Check access and retry.');
      const filename =
        row.kind === 'video' &&
        (row.item.processed_storage_path ||
          row.item.mime_type === 'video/mp4' ||
          !row.item.file_name.includes('.'))
          ? row.item.file_name.replace(/(\.[^.]*)?$/, '.mp4')
          : row.item.file_name;
      await zip.add(archiveName(filename, used), response.body, { signal });
    }
    await zip.close();
    signal.throwIfAborted();
    if (disk) await disk.close();
    else {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(chunks, { type: 'application/zip' }));
      link.download = name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    }
  } catch (error) {
    await disk?.abort().catch(() => {});
    throw error;
  }
}
