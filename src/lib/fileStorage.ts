import { friendlyError } from './operationErrors';
import { supabase } from './supabase';

export type FileLocation = { bucket: 'user-files' | 'users'; path: string; id: string | null };

// IIS filters these URL segments before Storage sees the request. Carry the
// key in authenticated upload metadata or the download body instead.
export function needsFixedFileUrl(path: string) {
  return path.includes('+') || /(?:^|\/)web\.config(?:\/|$)/i.test(path);
}
export type FileObject = { name: string; id: string | null; metadata: { size?: number; mimetype?: string } | null;
  created_at: string | null; updated_at: string | null };

// Paths presented in the file manager remain virtual owner-relative paths.
// The server resolves current permissions and the physical bucket/key each time.
export async function resolveFileLocation(path: string, write = false, signal?: AbortSignal): Promise<FileLocation> {
  const query = supabase.rpc('resolve_user_file_location', { p_path: path, p_write: write });
  const { data, error } = await (signal ? query.abortSignal(signal) : query);
  if (error) throw new Error(friendlyError(error));
  if (!data || !['user-files','users'].includes(data.bucket) || typeof data.path !== 'string'
    || data.path.split('/').some((part: string) => !part || part === '.' || part === '..' || /[\\\p{Cc}]/u.test(part))) {
    throw new Error('File storage is unavailable. Refresh the file list and try again.');
  }
  return data as FileLocation;
}

export function fileListingError(cause: unknown): string {
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : null;
  if (code === '57014') return 'Loading files timed out. Try again or use Recent to find uploaded files.';
  if (code === '42501' || code === 'PGRST301') return 'Access denied. Check your sign-in and folder permissions.';
  if (code === 'PGRST202' || code === '42883') return 'The file listing service is missing. Ask the administrator to check the database deployment.';
  return 'Could not load files. Check your connection and try again.';
}

export async function listFileObjects(path: string, limit = 100, offset = 0, signal?: AbortSignal) {
  const query = supabase.rpc('file_manager_objects', { p_folder: path, p_limit: limit, p_offset: offset });
  const { data, error } = await (signal ? query.abortSignal(signal) : query);
  return { data: data as FileObject[] | null, error };
}

// A continuation is explicit. Read only the signed-in owner's catalog, in
// pages, so skipping existing entries doesn't require a request per file.
export async function uploadInventory(owner: string, destination: string, signal: AbortSignal) {
  const existing = new Map<string, { is_folder: boolean; file_size: number; trashed_at: string | null }>();
  for (let offset = 0; ; offset += 1000) {
    signal.throwIfAborted();
    const { data, error } = await supabase.from('user_file_metadata')
      .select('object_path,is_folder,file_size,trashed_at').eq('owner_id', owner)
      .order('object_path').range(offset, offset + 999).abortSignal(signal);
    if (error) throw new Error(fileListingError(error));
    for (const row of data) {
      if (row.object_path.startsWith(destination)) existing.set(row.object_path.slice(destination.length), row);
    }
    if (data.length < 1000) return existing;
  }
}
