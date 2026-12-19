import { useEffect } from 'react';

type PlayerModule = typeof import('@/components/VideoPlayer');
export let ready: PlayerModule | undefined;
let pending: Promise<PlayerModule> | undefined;

export function loadPlayer() {
  pending ??= import('@/components/VideoPlayer').then(module => (ready = module)).catch(error => {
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
