import { notifyLibraryChange } from './albumSync';
import { supabase } from './supabase';
import type { Media } from '@/hooks/useMediaSelection';
import type { Photo, Video } from './types';

export type Album = {
  id: string;
  name: string;
  owner_id: string;
  description: string;
  revision: string;
  videos: number;
  photos: number;
  shared: boolean;
  link_active: boolean;
  cover: Photo | Video | null;
  video_id: string | null;
  created_at: string;
  updated_at: string;
};
export const albumRef = ({ id, revision }: Pick<Album, 'id' | 'revision'>) => ({ id, revision });
export const mediaRefs = (rows: Media[]) => rows.map(({ kind, item }) => ({ kind, id: item.id }));

// Keep the embedded relation a left join so non-members are returned too.
// Paging each type independently keeps both visible even in a mostly-video library.
export async function albumCandidates(album: Album, filter: string, search: string, page: number, signal: AbortSignal) {
  const size = filter === 'all' ? 24 : 48;
  const members = new Set<string>();
  async function load(kind: Media['kind']) {
    if (filter !== 'all' && filter !== kind) return { rows: [], more: false };
    const query = supabase.from(kind === 'video' ? 'videos' : 'photos')
      .select('*,album_items(album_id)')
      .eq('owner_id', album.owner_id)
      .eq('album_items.album_id', album.id);
    if (kind === 'video') query.eq('processing_status', 'ready');
    if (search) query.ilike('file_name', '%' + search.replace(/[\\%_]/g, '\\$&') + '%');
    const { data, error } = await query.order('created_at', { ascending: false }).order('id')
      .range(page * size, page * size + size).abortSignal(signal);
    if (error) throw error;
    const rows: Media[] = [];
    for (const { album_items, ...item } of data.slice(0, size)) {
      if (item.owner_id !== album.owner_id || (kind === 'video' && item.processing_status !== 'ready')) continue;
      if (album_items.length) members.add(kind + ':' + item.id);
      rows.push(kind === 'video' ? { kind, item: item as Video } : { kind, item: item as Photo });
    }
    return { rows, more: data.length > size };
  }
  const [videos, photos] = await Promise.all([load('video'), load('photo')]);
  const rows = [...videos.rows, ...photos.rows].sort((a, b) => b.item.created_at.localeCompare(a.item.created_at));
  return { rows, members, more: videos.more || photos.more };
}

export async function manageAlbum(action: string, data: object) {
  const result = await supabase.rpc('manage_album', { p_action: action, p_data: data });
  if (result.error || !result.data) throw new Error(result.error?.message || 'Could not confirm album changes.');
  notifyLibraryChange();
  return result.data as string;
}

export async function listAlbums(owner: string, shared = false) {
  const albums: Album[] = [];
  for (let offset = 0; ; offset += 100) {
    const query = supabase.from('album_summary').select('*');
    const { data, error } = await (shared ? query.neq('owner_id', owner) : query.eq('owner_id', owner))
      .order('id')
      .range(offset, offset + 99);
    if (error) throw error;
    albums.push(...data);
    if (data.length < 100) return albums;
  }
}

export async function albumPage(id: string, filter: string, page: number, search: string) {
  const { data, error } = await supabase.rpc('album_media_page', {
    p_album: id,
    p_filter: filter,
    p_page: page,
    p_search: search.trim(),
  });
  if (error) throw error;
  const items = data as unknown as { video: Video | null; photo: Photo | null }[];
  const rows: Media[] = [];
  for (const { video, photo } of items.slice(0, 48)) {
    if (video) rows.push({ kind: 'video', item: video });
    if (photo) rows.push({ kind: 'photo', item: photo });
  }
  return { rows, more: items.length > 48 };
}

export async function bulkMedia(rows: Media[], action: 'share' | 'public' | 'private', data: object = {}) {
  const items = rows.map(({ kind, item }) => ({ kind, id: item.id, visibility: item.visibility }));
  const result = await supabase.rpc('bulk_media', { p_items: items, p_action: action, p_data: data });
  if (result.error || result.data !== items.length)
    throw new Error(result.error?.message || 'Could not confirm media changes. Refresh to check.');
}
