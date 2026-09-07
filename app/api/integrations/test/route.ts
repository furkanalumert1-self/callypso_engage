import { NextResponse } from "next/server";
import appConfig from "@/app.config";

export const runtime = "nodejs";

type Status = "connected" | "invalid" | "missing" | "unverifiable" | "error";

/**
 * Server-side integration reachability check. Runs only on the server so
 * secrets never reach the client. Two integrations have a well-known public
 * REST endpoint we can genuinely call (Resend, Supabase); the rest only get
 * a real env-var presence/format check, since testing an unspecified SMS/
 * WhatsApp/commerce/consent-registry vendor's API generically isn't possible
 * — we report that honestly instead of pretending to verify it.
 */
async function testResend(): Promise<{ status: Status; message: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { status: "missing", message: "RESEND_API_KEY not set." };
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (res.ok) return { status: "connected", message: "Resend API reachable, key accepted." };
    if (res.status === 401 || res.status === 403) return { status: "invalid", message: `Resend rejected the key (HTTP ${res.status}).` };
    return { status: "error", message: `Resend returned HTTP ${res.status}.` };
  } catch {
    return { status: "error", message: "Could not reach Resend (network error)." };
  }
}

async function testSupabase(): Promise<{ status: Status; message: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { status: "missing", message: "Supabase URL or anon key not set." };
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      cache: "no-store",
    });
    if (res.ok) return { status: "connected", message: "Supabase REST endpoint reachable, key accepted." };
    if (res.status === 401 || res.status === 403) return { status: "invalid", message: `Supabase rejected the key (HTTP ${res.status}).` };
    return { status: "error", message: `Supabase returned HTTP ${res.status}.` };
  } catch {
    return { status: "error", message: "Could not reach Supabase (network error)." };
  }
}

/** Generic vendor-agnostic integrations: we only know the env var names, not
 * a specific provider's API, so we can verify presence/shape but not
 * actually authenticate — reported as "unverifiable" rather than faked. */
function testGeneric(envVars: string[]): { status: Status; message: string } {
  const missing = envVars.filter((v) => !process.env[v]);
  if (missing.length > 0) return { status: "missing", message: `Missing: ${missing.join(", ")}` };
  return { status: "unverifiable", message: "All keys present, but this provider isn't specified — wire a vendor-specific check to verify the connection for real." };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const key = body?.key as string | undefined;
  const integration = appConfig.integrations.find((i) => i.key === key);
  if (!integration) return NextResponse.json({ status: "error", message: "Unknown integration." }, { status: 400 });

  const result =
    key === "email_provider" ? await testResend()
    : key === "supabase" ? await testSupabase()
    : testGeneric(integration.envVars);

  return NextResponse.json(result);
}
