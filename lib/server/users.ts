/**
 * In-memory user store — Node runtime only (uses `crypto` for password
 * hashing). No database is wired, so accounts live in this single server
 * instance's memory and reset on cold start or a new instance; kept on
 * `globalThis` so Next.js dev-mode hot reload doesn't wipe it between edits.
 * Wire Supabase auth (see app.config.ts) for real, durable accounts.
 */
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  salt: string;
  hash: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __callypsoUsers: Map<string, UserRecord> | undefined;
}

const users: Map<string, UserRecord> = globalThis.__callypsoUsers ?? new Map();
globalThis.__callypsoUsers = users;

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

function seedDemoUser() {
  const key = "demo@demo.app";
  if (users.has(key)) return;
  const salt = randomBytes(16).toString("hex");
  users.set(key, { id: "u_demo", email: key, name: "Alex Jordan", salt, hash: hashPassword("demodemo", salt) });
}
seedDemoUser();

export function findUser(email: string): UserRecord | undefined {
  return users.get(email.toLowerCase().trim());
}

export type AuthResult = { ok: true; user: UserRecord } | { ok: false; error: "invalid_email" | "weak_password" | "duplicate_email" | "not_found" | "invalid_password" };

export function createUser(email: string, password: string, name: string): AuthResult {
  const key = email.toLowerCase().trim();
  if (!key || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key)) return { ok: false, error: "invalid_email" };
  if (password.length < 8) return { ok: false, error: "weak_password" };
  if (users.has(key)) return { ok: false, error: "duplicate_email" };
  const salt = randomBytes(16).toString("hex");
  const user: UserRecord = { id: `u_${randomBytes(6).toString("hex")}`, email: key, name: name.trim() || key.split("@")[0], salt, hash: hashPassword(password, salt) };
  users.set(key, user);
  return { ok: true, user };
}

export function verifyUser(email: string, password: string): AuthResult {
  const user = findUser(email);
  if (!user) return { ok: false, error: "not_found" };
  const candidate = Buffer.from(hashPassword(password, user.salt), "hex");
  const actual = Buffer.from(user.hash, "hex");
  if (candidate.length !== actual.length || !timingSafeEqual(candidate, actual)) return { ok: false, error: "invalid_password" };
  return { ok: true, user };
}
