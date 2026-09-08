"use client";

/**
 * Browser Supabase client — for the future public /f/[id] and /u/[email]
 * pages, and any client component reading workspace data once connected.
 * Uses the anon key only; real access control lives in the RLS policies
 * and SECURITY DEFINER RPCs in supabase/migrations/0001_init.sql, not in
 * this file.
 *
 * Not wired into the app yet — lib/store.tsx (localStorage) is still the
 * live data layer. See isSupabaseConfigured() to gate any code that
 * starts using this.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

let browserClient: SupabaseClient | null = null;

/** Throws if called without NEXT_PUBLIC_SUPABASE_URL/ANON_KEY set — check
 * isSupabaseConfigured() first rather than letting this throw at runtime. */
export function getSupabaseBrowserClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  if (!browserClient) {
    browserClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  }
  return browserClient;
}
