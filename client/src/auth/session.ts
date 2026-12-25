// Holds the tokens issued by ums-service and notifies subscribers on change.
// Lives outside React so the HTTP layer can refresh or clear it directly.

export interface Session {
  accessToken: string;
  /** Opaque and single-use: every refresh returns a replacement. */
  refreshToken: string | null;
  /** The access token carries no email, so we keep the one used to sign in. */
  email: string;
}

export interface TokenPayload {
  sub: string; // user id
  sid?: string; // session id
  exp?: number; // seconds since epoch
}

const ACCESS_KEY = "drive.access_token";
const REFRESH_KEY = "drive.refresh_token";
const EMAIL_KEY = "drive.email";

type Listener = (session: Session | null) => void;
const listeners = new Set<Listener>();

export function decodeToken(token: string): TokenPayload | null {
  try {
    const part = token.split(".")[1];
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join(""),
    );
    const payload = JSON.parse(json);
    return payload && typeof payload.sub === "string" ? payload : null;
  } catch {
    return null;
  }
}

/** True when the token is malformed or expires within `skewSeconds`. */
export function isExpired(token: string, skewSeconds = 30): boolean {
  const exp = decodeToken(token)?.exp;
  if (!exp) return false; // no exp claim: let the server decide
  return exp * 1000 - skewSeconds * 1000 <= Date.now();
}

function read(): Session | null {
  try {
    const accessToken = localStorage.getItem(ACCESS_KEY);
    if (!accessToken || !decodeToken(accessToken)) return null;
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    // An expired access token is fine while a refresh token exists: the HTTP
    // layer refreshes on first use. Without one the user must sign in again.
    if (isExpired(accessToken, 0) && !refreshToken) return null;
    return { accessToken, refreshToken, email: localStorage.getItem(EMAIL_KEY) ?? "" };
  } catch {
    return null;
  }
}

let current: Session | null = read();

export const getSession = () => current;

/** Re-read localStorage: another tab may have refreshed or signed out since we last looked. */
export function syncFromStorage(): Session | null {
  current = read();
  return current;
}

export function setSession(session: Session | null) {
  current = session;
  try {
    if (session) {
      localStorage.setItem(ACCESS_KEY, session.accessToken);
      localStorage.setItem(EMAIL_KEY, session.email);
      if (session.refreshToken) localStorage.setItem(REFRESH_KEY, session.refreshToken);
      else localStorage.removeItem(REFRESH_KEY);
    } else {
      localStorage.removeItem(ACCESS_KEY);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(EMAIL_KEY);
    }
  } catch {
    // Storage unavailable (private mode); session stays in memory only.
  }
  listeners.forEach((l) => l(session));
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Keep tabs in sync: signing out in one tab signs out the others.
window.addEventListener("storage", (e) => {
  if (e.key !== ACCESS_KEY && e.key !== REFRESH_KEY && e.key !== null) return;
  current = read();
  listeners.forEach((l) => l(current));
});
