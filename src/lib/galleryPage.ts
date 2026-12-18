import { supabase } from './supabase';
import { authenticatedRequest } from './authSession';

export async function galleryPage(params: Record<string, unknown>) {
  const query = () => supabase.rpc('gallery_page', params);
  const { data, error } = params.p_scope === 'public' ? await query() : await authenticatedRequest(query);
  if (error) throw error;
  return data;
}
