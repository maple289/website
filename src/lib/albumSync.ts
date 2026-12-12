// Local callbacks refresh the initiating view. Notify other tabs without
// persisting any account, media or album identifiers.
const key = 'myhostage-library-changed';

export function notifyLibraryChange() {
  try { localStorage.setItem(key, String(Date.now()) + Math.random()); }
  catch { /* Other tabs still refresh on focus. */ }
}

export function watchLibraryChanges(refresh: () => void) {
  let timer: number;
  function changed(event: StorageEvent) {
    if (event.key !== key) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(refresh, 150);
  }
  window.addEventListener('storage', changed);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('storage', changed);
  };
}
