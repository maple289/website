import { MessengerProvider } from '@/context/MessengerContext';
import { AlbumLibrary } from '@/components/AlbumLibrary';
/* eslint-disable react-refresh/only-export-components -- Isolated fixture. */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthContext } from '@/context/AuthContext';
import { DeleteConfirmationProvider } from '@/components/DeleteConfirmationProvider';

import { supabase } from '@/lib/supabase';

import '@/index.css';
import '@/components/MediaGallery.css';
const owner = location.hash === '#alternate-account'
  ? '22222222-2222-4222-8222-222222222222'
  : '11111111-1111-4111-8111-111111111111';
const user = {
  id: owner,
  email: 'fixture@example.test',
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
};
const session = {
  access_token: 'fixture',
  refresh_token: 'fixture',
  token_type: 'bearer',
  expires_in: 3600,
  user,
};
supabase.auth.getSession = async () => ({ data: { session }, error: null });
const okay = async () => ({ error: null });

import { VideoLibrary } from '@/components/VideoLibrary';
import { PhotoLibrary } from '@/components/PhotoLibrary';
const auth = {
  user,
  session,
  loading: false,
  configured: false,
  passwordSetup: null,
  signIn: okay,
  signUp: okay,
  requestRegistration: okay,
  completeInitialPassword: okay,
  cancelPasswordSetup: () => {},
  signOut: async () => {},
};
function Harness() {
  const [query, setQuery] = useState('');
  const page = location.search.slice(1);
  return (
    <AuthContext.Provider value={auth}>
      <MessengerProvider>
        <DeleteConfirmationProvider>
          <main className="media-page">
            <input aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
            {page === 'albums' ? (
              <AlbumLibrary search={query} />
            ) : page === 'video' ? (
              <VideoLibrary searchTerm={query} onClearSearch={() => setQuery('')} />
            ) : (
              <PhotoLibrary searchTerm={query} onClearSearch={() => setQuery('')} />
            )}
          </main>
        </DeleteConfirmationProvider>
      </MessengerProvider>
    </AuthContext.Provider>
  );
}
createRoot(document.getElementById('root')!).render(<Harness />);
