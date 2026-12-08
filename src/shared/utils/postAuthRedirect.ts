/**
 * Remembers where a guest was (e.g. a vacancy's application form) when they
 * were asked to log in or create an account, so that once they are
 * authenticated we can send them straight back there instead of the home page.
 *
 * Stored in sessionStorage so it survives the login → register → OTP hops
 * within the tab, and expires so a stale path never hijacks a later login.
 */
const STORAGE_KEY = 'postAuthRedirect';
const TTL_MS = 60 * 60 * 1000; // 1 hour

interface StoredRedirect {
  path: string;
  savedAt: number;
}

// Only allow same-origin, app-internal paths (no protocol-relative URLs).
const isSafePath = (path: string) => path.startsWith('/') && !path.startsWith('//');

export const savePostAuthRedirect = (path: string) => {
  if (!isSafePath(path)) return;
  try {
    const value: StoredRedirect = { path, savedAt: Date.now() };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode etc.) — fall back to default redirect.
  }
};

export const getPostAuthRedirect = (): string | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { path, savedAt } = JSON.parse(raw) as StoredRedirect;
    if (!isSafePath(path) || Date.now() - savedAt > TTL_MS) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return path;
  } catch {
    return null;
  }
};

export const clearPostAuthRedirect = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
};
