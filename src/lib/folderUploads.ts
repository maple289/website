// Browser discovery is separate from storage: all methods produce one validated plan.
export type UploadSource = { path: string; file?: File; unreadable?: true };
export class UnreadableFileError extends Error {
  constructor() { super('Your device could not read this file. Check file permissions and security alerts.'); }
}

export class FolderReadTimeout extends Error {
  constructor(folder: string) { super(`Timed out reading folder “${folder}”. Nothing was uploaded. Please try again.`); }
}

// Browser directory APIs don't accept AbortSignal. Only the winning read can
// advance traversal. Each call owns its timer and abort listener.
async function waitForRead<T>(read: () => Promise<T>, signal: AbortSignal | undefined, timeout: number, timeoutError: () => Error): Promise<T> {
  signal?.throwIfAborted();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let abort: (() => void) | undefined;
  try {
    const limit = new Promise<never>((_, reject) => {
      abort = () => reject(signal?.reason);
      signal?.addEventListener('abort', abort, { once: true });
      timer = setTimeout(() => reject(timeoutError()), timeout);
    });
    const result = await Promise.race([read(), limit]);
    signal?.throwIfAborted();
    return result;
  } finally {
    clearTimeout(timer);
    if (abort) signal?.removeEventListener('abort', abort);
  }
}

export async function readLocalFile<T>(read: () => Promise<T>, signal?: AbortSignal, timeout = 60000): Promise<T> {
  try {
    return await waitForRead(read, signal, timeout, () => new UnreadableFileError());
  } catch {
    signal?.throwIfAborted();
    throw new UnreadableFileError();
  }
}

async function discoverFile(path: string, read: () => Promise<File>, signal?: AbortSignal): Promise<UploadSource> {
  try {
    const file = await readLocalFile(read, signal);
    if (file) return { path, file };
  } catch {
    signal?.throwIfAborted();
  }
  return { path, unreadable: true };
}
export type UploadSelection = { items: UploadSource[]; notice?: string };
type Entry = {
  name: string; isFile: boolean; isDirectory: boolean;
  file: (ok: (file: File) => void, fail: (error: DOMException) => void) => void;
  createReader: () => { readEntries: (ok: (entries: Entry[]) => void, fail: (error: DOMException) => void) => void };
};
export type DirectoryHandle = {
  kind: 'directory'; name: string;
  values: () => AsyncIterable<DirectoryHandle | { kind: 'file'; name: string; getFile: () => Promise<File> }>;
};
export const folderPickerNotice = 'This browser supplies files and their paths only. Empty folders are not included. For empty folders, use directory drag-and-drop where supported, or New folder.';

export function validateUploadPath(path: string): string {
  if (path.split('/').some(part => !part || ['.', '..', '.folder', '.keep'].includes(part) || /[\\\p{Cc}]/u.test(part))) {
    throw new Error(`Invalid upload path: ${path}`);
  }
  return path;
}

export function planUploads(sources: UploadSource[]): UploadSource[] {
  const entries = new Map<string, UploadSource>();
  const explicitPaths = new Set<string>();
  const directory = (path: string) => {
    if (entries.get(path)?.file || entries.get(path)?.unreadable) throw new Error(`A file and folder have the same path: ${path}`);
    entries.set(path, { path });
  };
  for (const source of sources) {
    validateUploadPath(source.path);
    if (explicitPaths.has(source.path)) throw new Error(`Duplicate upload path: ${source.path}`);
    explicitPaths.add(source.path);
    const parts = source.path.split('/');
    for (let i = 1; i < parts.length; i++) directory(parts.slice(0, i).join('/'));
    if (!source.file && !source.unreadable) directory(source.path);
    else {
      if (entries.has(source.path)) throw new Error(`Duplicate upload path: ${source.path}`);
      if (source.file && parts[parts.length - 1] !== source.file.name) throw new Error('File name does not match its upload path.');
      entries.set(source.path, source);
    }
  }
  return [...entries.values()].sort((a, b) => Number(!!a.file || !!a.unreadable) - Number(!!b.file || !!b.unreadable) || a.path.split('/').length - b.path.split('/').length);
}

export function selectFiles(files: FileList | File[], folder = false): UploadSelection {
  const items = Array.from(files).map(file => {
    if (folder && (!file.webkitRelativePath || !file.webkitRelativePath.includes('/'))) throw new Error('Folder paths are unavailable. Use Add files or a supported desktop browser.');
    return { path: folder ? file.webkitRelativePath : file.name, file };
  });
  if (folder && !items.length) throw new Error('No files were supplied. Empty folders cannot be uploaded using this browser’s folder selector. Use New folder.');
  return { items: planUploads(items), notice: folder ? folderPickerNotice : undefined };
}

export async function selectDirectory(handle: DirectoryHandle, signal?: AbortSignal, readTimeout = 60000): Promise<UploadSelection> {
  const items: UploadSource[] = [];
  async function visit(directory: DirectoryHandle, path: string): Promise<void> {
    signal?.throwIfAborted();
    validateUploadPath(path); items.push({ path });
    const iterator = directory.values()[Symbol.asyncIterator]();
    try {
      for (;;) {
        const next = await waitForRead(() => iterator.next(), signal, readTimeout, () => new FolderReadTimeout(directory.name));
        if (next.done) break;
        const child = next.value;
        if (child.kind === 'directory') await visit(child, `${path}/${child.name}`);
        else items.push(await discoverFile(`${path}/${child.name}`, () => child.getFile(), signal));
      }
    } catch (error) {
      // return() may itself wait for a stuck next(). Never block cancellation on it.
      void Promise.resolve().then(() => iterator.return?.()).catch(() => {});
      throw error;
    }
  }
  await visit(handle, handle.name);
  signal?.throwIfAborted();
  return { items: planUploads(items) };
}

// Capture entries while the drop event's data store is readable, BEFORE awaiting.
// Directory readers return batches (often 100 entries); read until the empty batch.
export async function selectDrop(data: DataTransfer, signal?: AbortSignal, readTimeout = 60000): Promise<UploadSelection> {
  signal?.throwIfAborted();
  const dropped = Array.from(data.items).filter(item => item.kind === 'file').map(item => ({
    entry: item.webkitGetAsEntry?.() as Entry | null, file: item.getAsFile(), type: item.type,
  }));
  if (!dropped.length) throw new Error('Directory information is unavailable. Use Add files or Add Folder.');
  const items: UploadSource[] = [];
  async function visit(entry: Entry, parent = ''): Promise<void> {
    signal?.throwIfAborted();
    const path = parent + entry.name; validateUploadPath(path);
    if (entry.isDirectory) {
      items.push({ path });
      const reader = entry.createReader();
      for (;;) {
        const children = await waitForRead(
          () => new Promise<Entry[]>((ok, fail) => reader.readEntries(ok, fail)),
          signal, readTimeout, () => new FolderReadTimeout(entry.name),
        );
        if (!children.length) break;
        for (const child of children) await visit(child, path + '/');
      }
    } else if (entry.isFile) items.push(await discoverFile(path, () => new Promise<File>((ok, fail) => entry.file(ok, fail)), signal));
    else throw new Error(`Cannot identify dropped item: ${path}. Use Add files or Add Folder.`);
  }
  for (const item of dropped) {
    signal?.throwIfAborted();
    if (item.entry) await visit(item.entry);
    else if (item.file && item.type) items.push({ path: item.file.name, file: item.file });
    else throw new Error('This browser cannot identify dropped directories or untyped files safely. Use Add files or Add Folder.');
  }
  signal?.throwIfAborted();
  return { items: planUploads(items) };
}

export async function runUploadPlan(items: UploadSource[], perform: (item: UploadSource, index: number) => Promise<void>, failed: (index: number, error: Error) => void, signal?: AbortSignal) {
  const blocked = new Set<string>();
  for (const [index, item] of items.entries()) {
    signal?.throwIfAborted();
    try {
      if (item.unreadable) throw new UnreadableFileError();
      if ([...blocked].some(path => item.path.startsWith(path + '/'))) throw new Error('Parent folder failed. Its contents were not uploaded.');
      await perform(item, index);
    } catch (cause) {
      signal?.throwIfAborted();
      if (!item.file && !item.unreadable) blocked.add(item.path);
      failed(index, cause instanceof Error ? cause : new Error('Upload failed. Check the destination before retrying.'));
    }
  }
}
