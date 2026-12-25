import { AUTH_API_URL } from "../config";
import { getSession, isExpired, setSession, syncFromStorage } from "../auth/session";

/** Shape every backend success response uses (ApiResponse in drive-common). */
interface ApiEnvelope<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Attach the access token and refresh it when needed. */
  auth?: boolean;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const decodeEntities = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

function errorMessage(body: unknown, res: Response): string {
  // Validation failures carry a generic message ("Invalid Data"); the useful
  // text is in errors[0].message.
  if (body && typeof body === "object" && "errors" in body && Array.isArray(body.errors)) {
    const first: unknown = body.errors[0];
    if (first && typeof first === "object" && "message" in first && typeof first.message === "string") {
      return first.message;
    }
  }
  if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
    return body.message;
  }
  // The services register their JSON error handler before the routes, so
  // errors currently reach Express's default handler, which replies with HTML.
  if (typeof body === "string") {
    const pre = body.match(/<pre>([\s\S]*?)<\/pre>/i)?.[1];
    const firstLine = decodeEntities((pre ?? "").split(/<br\s*\/?>/i)[0])
      .replace(/^\s*\w*Error:\s*/, "")
      .trim();
    if (firstLine) return firstLine;
  }
  return res.statusText || `Request failed with status ${res.status}`;
}

// One refresh at a time, shared by every request that needs it.
let refreshing: Promise<string | null> | null = null;

// Refresh tokens are single-use, so two tabs refreshing at once would make one
// of them fail and wipe the shared session. A Web Lock makes tabs take turns.
const withRefreshLock = <T>(fn: () => Promise<T>): Promise<T> =>
  navigator.locks ? navigator.locks.request("drive-refresh", fn) : fn();

function refreshAccessToken(): Promise<string | null> {
  const used = getSession()?.refreshToken;
  if (!used) return Promise.resolve(null);
  refreshing ??= (async () => {
    try {
      return await withRefreshLock(async () => {
        // Another tab may have refreshed (or signed out) while we waited.
        const latest = syncFromStorage();
        if (!latest?.refreshToken) return null;
        if (latest.refreshToken !== used) return latest.accessToken;

        const res = await fetch(`${AUTH_API_URL}/auth/refresh-session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: used }),
        });
        if (res.ok) {
          const body = (await parseBody(res)) as ApiEnvelope<{ access_token?: string; refresh_token?: string }> | null;
          const accessToken = body?.data?.access_token;
          const refreshToken = body?.data?.refresh_token;
          if (accessToken && refreshToken) {
            // The server rotates refresh tokens: the old one is dead from here on.
            setSession({ accessToken, refreshToken, email: latest.email });
            return accessToken;
          }
        }
        // Without Web Locks we can still lose a race; the winner has saved
        // its tokens by now, so adopt them instead of signing out.
        const winner = syncFromStorage();
        return winner?.refreshToken && winner.refreshToken !== used ? winner.accessToken : null;
      });
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

const sessionExpired = () => {
  setSession(null);
  return new HttpError(401, "Your session has expired. Please sign in again.");
};

async function getAccessToken(): Promise<string> {
  const session = getSession();
  if (!session) throw sessionExpired();
  if (!isExpired(session.accessToken)) return session.accessToken;
  const refreshed = await refreshAccessToken();
  if (!refreshed) throw sessionExpired();
  return refreshed;
}

export async function request<T>(url: string, { method = "GET", body, auth = false }: RequestOptions = {}): Promise<T> {
  const send = (token?: string) =>
    fetch(url, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res: Response;
  try {
    const token = auth ? await getAccessToken() : undefined;
    res = await send(token);

    if (res.status === 401 && auth) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        res = await send(refreshed);
      } else {
        const session = getSession();
        // Only sign out when the token really is dead. A 401 on a fresh
        // token is a server-side rejection and is reported as an error.
        if (!session || isExpired(session.accessToken)) throw sessionExpired();
      }
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(0, `Cannot reach ${new URL(url).host}. Is the service running?`);
  }

  const parsed = await parseBody(res);
  if (!res.ok) throw new HttpError(res.status, errorMessage(parsed, res));
  return (parsed as ApiEnvelope<T>).data;
}
