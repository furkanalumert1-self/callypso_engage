/**
 * Server-only Supabase client, using the service role key. Never import
 * this from a "use client" component — the service role key bypasses RLS
 * entirely, so it must only ever run in a Route Handler or Server
 * Component. SUPABASE_SERVICE_ROLE_KEY has no NEXT_PUBLIC_ prefix, so
 * Next never inlines it into a client bundle even if this were imported
 * by mistake; it would simply read as undefined there.
 *
 * Not wired into the app yet — see lib/supabase/client.ts and
 * supabase/migrations/0001_init.sql for the rest of the connection
 * scaffolding.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseServerConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

let serverClient: SupabaseClient | null = null;

/** Throws if called without NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY
 * set — check isSupabaseServerConfigured() first. */
export function getSupabaseServerClient(): SupabaseClient {
  if (!isSupabaseServerConfigured()) {
    throw new Error("Supabase is not configured — set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
  if (!serverClient) {
    serverClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });
  }
  return serverClient;
}
