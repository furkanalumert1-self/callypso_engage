import { NextResponse } from "next/server";
import { createUser } from "@/lib/server/users";
import { signSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "");
  const password = String(body?.password ?? "");
  const name = String(body?.name ?? "");
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }

  const result = createUser(email, password, name);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }

  const token = await signSession({
    sub: result.user.id,
    email: result.user.email,
    name: result.user.name,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  });

  const res = NextResponse.json({ ok: true, user: { id: result.user.id, email: result.user.email, name: result.user.name } });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
