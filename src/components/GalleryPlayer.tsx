import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';
import { TaskModal } from './TaskModal';
import type { Video } from '@/lib/types';

type PlayerModule = typeof import('./VideoPlayer');
let ready: PlayerModule | undefined;
let pending: Promise<PlayerModule> | undefined;

function loadPlayer() {
  pending ??= import('./VideoPlayer').then(module => (ready = module)).catch(error => {
    pending = undefined;
    throw error;
  });
  return pending;
}

// Wait for the first committed row to paint. No playable URL is requested here.
export function useWarmPlayer(hasCards: boolean) {
  useEffect(() => {
    if (!hasCards || pending) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => { void loadPlayer().catch(() => {}); });
    });
    return () => cancelAnimationFrame(frame);
  }, [hasCards]);
}

export function GalleryPlayer(props: { video: Video; onClose: () => void }) {
  const [module, setModule] = useState(ready);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (module) return;
    let active = true;
    void loadPlayer().then(value => { if (active) setModule(value); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [module]);
  if (module) return <module.VideoPlayer {...props} />;
  return createPortal(
    <TaskModal aria-label="Video player" className="fixed inset-0 z-70 flex items-center justify-center bg-black/85 text-white">
      <button className="absolute right-5 top-5 min-h-11 min-w-11" aria-label="Close video player" onClick={props.onClose}><X /></button>
      {failed ? <p role="alert">Unable to load the player. Close and try again.</p>
        : <Loader2 role="status" aria-label="Loading video player" className="animate-spin" />}
    </TaskModal>, document.body,
  );
}
