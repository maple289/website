import type { Media } from '@/hooks/useMediaSelection';
import { supabase } from './supabase';
import type { Album } from './mediaAlbums';

type Kind = Media['kind'];
export type Membership = Pick<Album, 'id' | 'name' | 'revision' | 'owner_id'>;
export type Memberships = Map<string, Map<string, Membership>>;
const pageSize = 250;
const batchSize = 80;

// RLS also allows recipients to read shared albums. Explicitly restrict this
// join to the signed-in user's own albums, including for shared gallery rows.
export async function memberships(owner: string, kind: Kind, ids?: string[]) {
  const result: Memberships = new Map();
  const column = kind === 'video' ? 'video_id' : 'photo_id';
  for (let start = 0; start < (ids?.length ?? 1); start += batchSize) {
    for (let offset = 0; ; offset += pageSize) {
      const query = supabase.from('album_items')
        .select('video_id,photo_id,media_albums!inner(id,name,owner_id,revision)')
        .eq('media_albums.owner_id', owner);
      if (ids) query.in(column, ids.slice(start, start + batchSize));
      else query.not(column, 'is', null);
      const { data, error } = await query.order('id').range(offset, offset + pageSize - 1);
      if (error) throw error;
      for (const row of data) {
        const id = row[column];
        const album = row.media_albums as unknown as Membership;
        if (!id || album?.owner_id !== owner) continue;
        const entries = result.get(id) ?? new Map<string, Membership>();
        entries.set(album.id, album);
        result.set(id, entries);
      }
      if (data.length < pageSize) break;
    }
  }
  return result;
}

export async function membershipCounts(owner: string, rows: Media[]) {
  const counts = new Map<string, number>();
  const groups = await Promise.all((['video', 'photo'] as const).map(kind =>
    memberships(owner, kind, rows.filter(row => row.kind === kind).map(row => row.item.id))));
  for (const group of groups) {
    for (const albums of group.values()) {
      for (const id of albums.keys()) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}
