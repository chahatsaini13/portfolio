// Small helpers shared by components.

// localStorage / sessionStorage can throw (private mode, blocked cookies),
// so every access is wrapped. If it fails, the site still works.
export function safeGet(store, key) {
  try { return window[store].getItem(key); } catch { return null; }
}
export function safeSet(store, key, value) {
  try { window[store].setItem(key, value); } catch { /* ignore */ }
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
