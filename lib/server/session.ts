/**
 * Stateless, signed session tokens (HMAC-SHA256 over base64url JSON) using
 * Web Crypto so the same code verifies a session in both the Node API
 * routes and the Edge middleware — no shared server-side session store to
 * keep in sync across runtimes.
 *
 * SESSION_SECRET should be set in production (.env.local); it falls back to
 * a fixed dev-only value so the kit still runs with zero config. Because
 * this is a serverless deployment with no database, sessions (and the user
 * accounts in lib/server/users.ts) live in a single server instance's
 * memory and reset on cold start / a new instance. Wire Supabase auth for
 * real, durable multi-instance sessions.
 */
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const SESSION_SECRET = process.env.SESSION_SECRET || "dev-only-insecure-secret-change-me";

export const SESSION_COOKIE = "callypso_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

function toB64Url(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let str = "";
  for (const b of arr) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): ArrayBuffer {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const str = atob(b64);
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i);
  return bytes.buffer;
}

async function hmacKey() {
  return crypto.subtle.importKey("raw", encoder.encode(SESSION_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  exp: number; // epoch seconds
}

export async function signSession(payload: SessionPayload): Promise<string> {
  const key = await hmacKey();
  const body = toB64Url(encoder.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
  return `${body}.${toB64Url(sig)}`;
}

export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const key = await hmacKey();
    const valid = await crypto.subtle.verify("HMAC", key, fromB64Url(sig), encoder.encode(body));
    if (!valid) return null;
    const payload = JSON.parse(decoder.decode(fromB64Url(body))) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
